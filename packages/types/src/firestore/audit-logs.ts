import { z } from "zod";
import {
  ActorIdSchema,
  AuditFieldsSchema,
  EntityRefSchema,
  RoleSchema,
} from "./common.js";

/**
 * businesses/{businessId}/audit_logs/{logId}: append-only record of security- and
 * money-relevant actions (approvals, role changes, wallet actions, exports).
 */
export const AuditLogSchema = z.object({
  /** Dotted verb, e.g. "invoice.sent", "withdrawal.approved", "member.role_changed". */
  action: z.string().regex(/^[a-z_]+(?:\.[a-z_]+)+$/),
  actor: ActorIdSchema,
  actorRole: RoleSchema.nullable(),
  target: EntityRefSchema,
  /** Matches X-Request-Id and the API log lines for the request. */
  requestId: z.string().max(128).nullable(),
  /** Small, non-secret summary of what changed. Never secrets or full documents. */
  changes: z.record(z.string(), z.unknown()).nullable(),
  ...AuditFieldsSchema.shape,
});
export type AuditLog = z.infer<typeof AuditLogSchema>;
