import { z } from "zod";

/** The only error shape services/api returns (see AGENTS.md, "API errors"). */
export const ApiErrorSchema = z.object({
  error: z.object({
    /** Stable, machine-readable code, e.g. "VALIDATION_FAILED", "NOT_FOUND". */
    code: z.string(),
    /** Human-readable summary. Safe to show; never contains internals. */
    message: z.string(),
    /** Optional structured context, e.g. per-field validation issues. */
    details: z.unknown().optional(),
    /** Matches the X-Request-Id header and the server log lines for this request. */
    requestId: z.string(),
  }),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;
