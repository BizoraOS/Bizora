import { z } from "zod";
import { BusinessIdSchema } from "../ids.js";
import {
  AuditFieldsSchema,
  EntityRefSchema,
  RoleSchema,
  SoftDeleteFieldsSchema,
} from "./common.js";

/** The only part of a user document the client may write. */
export const UserPreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  locale: z.string().min(2).max(35),
});
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

/** users/{uid} */
export const UserSchema = z.object({
  email: z.email(),
  displayName: z.string().max(120).nullable(),
  photoUrl: z.url().nullable(),
  defaultBusinessId: BusinessIdSchema.nullable(),
  /** Denormalised for the business switcher. Source of truth: businesses/{id}/members/{uid}. */
  memberships: z.record(z.string(), RoleSchema),
  /** Bumped by the API after custom claims change; the client then refreshes its ID token. */
  claimsVersion: z.number().int().nonnegative(),
  preferences: UserPreferencesSchema,
  ...AuditFieldsSchema.shape,
  ...SoftDeleteFieldsSchema.shape,
});
export type User = z.infer<typeof UserSchema>;

export const NotificationTypeSchema = z.enum([
  "invoice_paid",
  "invoice_partially_paid",
  "invoice_overdue",
  "payment_unmatched",
  "agent_draft_ready",
  "withdrawal_pending_approval",
  "withdrawal_completed",
  "member_invited",
]);

/** users/{uid}/notifications/{notificationId} */
export const UserNotificationSchema = z.object({
  businessId: BusinessIdSchema,
  type: NotificationTypeSchema,
  title: z.string().min(1).max(120),
  body: z.string().max(500),
  /** In-app path to open, e.g. "/invoices/abc". */
  link: z.string().startsWith("/").max(300).nullable(),
  subject: EntityRefSchema.nullable(),
  /** The only field the client may set (once, to the server time). */
  readAt: z.date().nullable(),
  ...AuditFieldsSchema.shape,
});
export type UserNotification = z.infer<typeof UserNotificationSchema>;
