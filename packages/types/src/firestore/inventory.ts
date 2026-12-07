import { z } from "zod";
import { MoneySchema } from "../money.js";
import {
  AuditFieldsSchema,
  EntityRefSchema,
  SoftDeleteFieldsSchema,
} from "./common.js";

/** businesses/{businessId}/products/{productId} (post-MVP: inventory) */
export const ProductSchema = z.object({
  name: z.string().min(1).max(200),
  nameLower: z.string().min(1).max(200),
  sku: z.string().max(64).nullable(),
  description: z.string().max(2000).nullable(),
  unitPrice: MoneySchema,
  /** Unit label shown on invoices, e.g. "pcs", "hour", "kg". */
  unit: z.string().min(1).max(20),
  trackInventory: z.boolean(),
  /** Current stock in whole units; maintained by the API from inventory_movements. */
  stockQuantity: z.number().int(),
  reorderPoint: z.number().int().nonnegative().nullable(),
  archivedAt: z.date().nullable(),
  ...AuditFieldsSchema.shape,
  ...SoftDeleteFieldsSchema.shape,
});
export type Product = z.infer<typeof ProductSchema>;

/** businesses/{businessId}/inventory_movements/{movementId}: append-only stock ledger. */
export const InventoryMovementSchema = z.object({
  productId: z.string().min(1).max(128),
  type: z.enum(["purchase", "sale", "adjustment", "return"]),
  /** Signed change in whole units; never 0. */
  quantityDelta: z
    .number()
    .int()
    .refine((delta) => delta !== 0, "quantityDelta must not be 0"),
  /** Stock level after this movement, for fast history views. */
  balanceAfter: z.number().int(),
  unitCost: MoneySchema.nullable(),
  reference: EntityRefSchema.nullable(),
  note: z.string().max(500).nullable(),
  ...AuditFieldsSchema.shape,
});
export type InventoryMovement = z.infer<typeof InventoryMovementSchema>;
