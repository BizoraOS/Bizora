import { z } from "zod";

/** Firestore-safe document id: URL-safe characters only, never "/" or "." segments. */
const documentId = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/, "Invalid id");

/** A business (tenant). Every tenant document is scoped by one. */
export const BusinessIdSchema = documentId.brand<"BusinessId">();
export type BusinessId = z.infer<typeof BusinessIdSchema>;

/** A user, i.e. a Firebase Auth uid. */
export const UserIdSchema = documentId.brand<"UserId">();
export type UserId = z.infer<typeof UserIdSchema>;
