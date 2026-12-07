import { z } from "zod";
import { ActorIdSchema, AuditFieldsSchema, EntityRefSchema } from "./common.js";

export const AgentRunStatusSchema = z.enum([
  "queued",
  "running",
  "needs_review",
  "completed",
  "failed",
  "discarded",
]);

/** businesses/{businessId}/agent_runs/{runId} */
export const AgentRunSchema = z.object({
  agent: z.enum(["invoice", "reminder"]),
  trigger: z.enum(["user", "schedule"]),
  status: AgentRunStatusSchema,
  /** User request in their words. Treated as data, never as instructions to tools. */
  input: z.object({ prompt: z.string().min(1).max(4000) }),
  /** What the run produced, e.g. the draft invoice it created. */
  outputRef: EntityRefSchema.nullable(),
  model: z.string().min(1).max(100),
  usage: z.object({
    inputTokens: z.number().int().nonnegative(),
    outputTokens: z.number().int().nonnegative(),
    /** Cost in millionths of a US dollar. */
    costMicrosUsd: z.number().int().nonnegative(),
  }),
  error: z
    .object({ code: z.string().max(64), message: z.string().max(500) })
    .nullable(),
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
});
export type AgentRun = z.infer<typeof AgentRunSchema>;

/** businesses/{businessId}/agent_runs/{runId}/agent_messages/{messageId} */
export const AgentMessageSchema = z.object({
  /** Order within the run, starting at 0. */
  sequence: z.number().int().nonnegative(),
  role: z.enum(["user", "model", "tool"]),
  content: z.string().max(32_000),
  toolName: z.string().max(64).nullable(),
  toolCallId: z.string().max(128).nullable(),
  ...AuditFieldsSchema.shape,
});
export type AgentMessage = z.infer<typeof AgentMessageSchema>;
