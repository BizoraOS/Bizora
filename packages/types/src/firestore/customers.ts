import { z } from "zod";
import {
  AddressSchema,
  AuditFieldsSchema,
  CountryCodeSchema,
  CurrencySchema,
  SoftDeleteFieldsSchema,
} from "./common.js";

/** businesses/{businessId}/customers/{customerId} */
export const CustomerSchema = z.object({
  name: z.string().min(1).max(200),
  /** Lowercased name for prefix search (orderBy + startAt). */
  nameLower: z.string().min(1).max(200),
  companyName: z.string().max(200).nullable(),
  email: z.email(),
  phone: z.string().max(40).nullable(),
  address: AddressSchema.nullable(),
  country: CountryCodeSchema.nullable(),
  taxId: z.string().max(50).nullable(),
  defaultCurrency: CurrencySchema.nullable(),
  notes: z.string().max(2000).nullable(),
  /** Archived customers are hidden from pickers but keep their history. */
  archivedAt: z.date().nullable(),
  ...AuditFieldsSchema.shape,
  ...SoftDeleteFieldsSchema.shape,
});
export type Customer = z.infer<typeof CustomerSchema>;
