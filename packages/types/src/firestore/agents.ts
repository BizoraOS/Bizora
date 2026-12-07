import { z } from "zod";
import { UserIdSchema } from "../ids.js";
import {
  ActorIdSchema,
  AuditFieldsSchema,
  EntityRefSchema,
  RoleSchema,
} from "./common.js";

/* Design: docs/agents/agents.md. */

export const AgentNameSchema = z.enum([
  "invoice",
  "payment",
  "business_analyst",
  "bookkeeping",
  "customer_support",
]);
export type AgentName = z.infer<typeof AgentNameSchema>;

/** created → running ⇄ waiting_for_approval → completed | failed */
export const AgentRunStatusSchema = z.enum([
  "created",
  "running",
  "waiting_for_approval",
  "completed",
  "failed",
]);
export type AgentRunStatus = z.infer<typeof AgentRunStatusSchema>;

/** Why a completed run ended. Errors are `failed`, never an outcome. */
export const AgentRunOutcomeSchema = z.enum([
  "succeeded",
  "rejected",
  "cancelled",
  "expired",
]);

export const AgentErrorCodeSchema = z.enum([
  "MODEL_ERROR",
  "TOOL_ERROR",
  "INVALID_OUTPUT",
  "STEP_LIMIT",
  "BUDGET_EXCEEDED",
  "TIMEOUT",
]);

/** read: no side effects. draft: internal drafts only. gated: needs human approval. */
export const ToolClassSchema = z.enum(["read", "draft", "gated"]);
export type ToolClass = z.infer<typeof ToolClassSchema>;

/** e.g. "invoice.v3": bumped on any change to prompt, tools, output schema or model. */
export const PromptVersionSchema = z.string().regex(/^[a-z_]+\.v\d+$/);

const ToolNameSchema = z.string().regex(/^[a-z][a-z0-9_]{1,63}$/);
const IdSchema = z.string().min(1).max(128);
const ErrorSchema = z.object({
  code: z.string().max(64),
  message: z.string().max(500),
});

/** businesses/{businessId}/agent_runs/{runId} */
export const AgentRunSchema = z
  .object({
    agent: AgentNameSchema,
    trigger: z.enum(["user", "schedule", "event"]),
    status: AgentRunStatusSchema,
    outcome: AgentRunOutcomeSchema.nullable(),
    /** User request in their words. Treated as data, never as instructions to tools. */
    input: z.object({ prompt: z.string().min(1).max(4000) }),
    promptVersion: PromptVersionSchema,
    /** Pinned model id from the agent's config. */
    model: z.string().min(1).max(100),
    /** Approval requests still awaiting a decision. */
    pendingApprovals: z.number().int().nonnegative(),
    /** What the run produced, e.g. the draft invoice it created. */
    outputRef: EntityRefSchema.nullable(),
    usage: z.object({
      inputTokens: z.number().int().nonnegative(),
      outputTokens: z.number().int().nonnegative(),
      /** Cost in millionths of a US dollar. */
      costMicrosUsd: z.number().int().nonnegative(),
    }),
    error: z
      .object({ code: AgentErrorCodeSchema, message: z.string().max(500) })
      .nullable(),
    /** How the user treated the drafted output; feeds the agent quality metric. */
    review: z
      .object({
        decision: z.enum(["accepted", "edited", "rejected"]),
        reviewedBy: ActorIdSchema,
        reviewedAt: z.date(),
      })
      .nullable(),
    startedAt: z.date().nullable(),
    completedAt: z.date().nullable(),
    ...AuditFieldsSchema.shape,
  })
  .refine((run) => (run.status === "completed") === (run.outcome !== null), {
    error: "outcome is set exactly when status is completed",
    path: ["outcome"],
  })
  .refine((run) => (run.status === "failed") === (run.error !== null), {
    error: "error is set exactly when status is failed",
    path: ["error"],
  })
  .refine(
    (run) =>
      run.status === "waiting_for_approval" || run.pendingApprovals === 0,
    {
      error: "only waiting runs have pending approvals",
      path: ["pendingApprovals"],
    },
  );
export type AgentRun = z.infer<typeof AgentRunSchema>;

const messageBase = {
  /** Order within the run, starting at 0. */
  sequence: z.number().int().nonnegative(),
  ...AuditFieldsSchema.shape,
};

/**
 * businesses/{businessId}/agent_runs/{runId}/agent_messages/{messageId}
 * Append-only transcript of a run, discriminated by `role`.
 */
export const AgentMessageSchema = z.discriminatedUnion("role", [
  z.object({
    role: z.literal("user"),
    content: z.string().min(1).max(32_000),
    ...messageBase,
  }),
  z.object({
    role: z.literal("model"),
    /** Interim text, or the final answer as JSON validated against the agent's output schema. */
    content: z.string().max(32_000),
    ...messageBase,
  }),
  z.object({
    role: z.literal("tool_call"),
    toolName: ToolNameSchema,
    toolCallId: IdSchema,
    toolClass: ToolClassSchema,
    /** Arguments after validation against the tool's zod input schema. */
    arguments: z.record(z.string(), z.unknown()),
    ...messageBase,
  }),
  z.object({
    role: z.literal("tool_result"),
    toolCallId: IdSchema,
    ok: z.boolean(),
    /** JSON result; large results are truncated with a reference. null on error. */
    result: z.unknown(),
    error: ErrorSchema.nullable(),
    ...messageBase,
  }),
  z.object({
    role: z.literal("approval_request"),
    toolCallId: IdSchema,
    approvalId: IdSchema,
    /** The gated tool, e.g. "request_send_invoice". */
    action: ToolNameSchema,
    /** Exactly what the approval card shows. */
    preview: z.object({
      title: z.string().min(1).max(200),
      lines: z.array(z.string().max(500)).max(20),
    }),
    /** SHA-256 of the action payload; re-verified before executing. */
    payloadHash: z.string().regex(/^[a-f0-9]{64}$/),
    requiredRole: RoleSchema,
    expiresAt: z.date(),
    ...messageBase,
  }),
  z.object({
    role: z.literal("approval_decision"),
    approvalId: IdSchema,
    decision: z.enum(["approved", "rejected"]),
    decidedBy: UserIdSchema,
    reason: z.string().max(500).nullable(),
    /** Result of executing the approved action (null when rejected). */
    executionResult: z
      .object({
        ok: z.boolean(),
        ref: EntityRefSchema.nullable(),
        error: ErrorSchema.nullable(),
      })
      .nullable(),
    ...messageBase,
  }),
]);
export type AgentMessage = z.infer<typeof AgentMessageSchema>;
