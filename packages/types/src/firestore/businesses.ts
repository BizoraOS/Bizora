import { z } from "zod";
import { UserIdSchema } from "../ids.js";
import {
  ActorIdSchema,
  AddressSchema,
  AuditFieldsSchema,
  CountryCodeSchema,
  CurrencySchema,
  RoleSchema,
  SoftDeleteFieldsSchema,
} from "./common.js";

/** businesses/{businessId} */
export const BusinessSchema = z.object({
  name: z.string().min(1).max(120),
  legalName: z.string().max(200).nullable(),
  country: CountryCodeSchema,
  /** IANA zone, e.g. "Africa/Lagos". Drives due dates and scheduled reminders. */
  timezone: z.string().min(1).max(64),
  defaultCurrency: CurrencySchema,
  /** Cloud Storage object path, served through short-lived signed URLs. */
  logoPath: z.string().max(500).nullable(),
  address: AddressSchema.nullable(),
  taxId: z.string().max(50).nullable(),
  invoiceSettings: z.object({
    numberPrefix: z.string().regex(/^[A-Z0-9-]{1,10}$/),
    defaultDueDays: z.number().int().min(0).max(365),
    footerNote: z.string().max(500).nullable(),
  }),
  ownerUid: UserIdSchema,
  status: z.enum(["active", "suspended"]),
  kycStatus: z.enum(["not_started", "pending", "verified", "rejected"]),
  plan: z.enum(["free"]),
  ...AuditFieldsSchema.shape,
  ...SoftDeleteFieldsSchema.shape,
});
export type Business = z.infer<typeof BusinessSchema>;

/** businesses/{businessId}/members/{uid}: the source of truth for roles. */
export const MemberSchema = z.object({
  role: RoleSchema,
  email: z.email(),
  displayName: z.string().max(120).nullable(),
  invitedBy: ActorIdSchema.nullable(),
  joinedAt: z.date(),
  ...AuditFieldsSchema.shape,
  ...SoftDeleteFieldsSchema.shape,
});
export type Member = z.infer<typeof MemberSchema>;

/** businesses/{businessId}/invitations/{invitationId} */
export const InvitationSchema = z.object({
  email: z.email(),
  /** Ownership is transferred, never granted by invitation. */
  role: RoleSchema.exclude(["owner"]),
  status: z.enum(["pending", "accepted", "revoked", "expired"]),
  /** SHA-256 of the emailed token; the token itself is never stored. */
  tokenHash: z.string().regex(/^[a-f0-9]{64}$/),
  expiresAt: z.date(),
  acceptedBy: UserIdSchema.nullable(),
  acceptedAt: z.date().nullable(),
  ...AuditFieldsSchema.shape,
});
export type Invitation = z.infer<typeof InvitationSchema>;
