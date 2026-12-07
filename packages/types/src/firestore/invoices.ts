import { z } from "zod";
import { MoneySchema } from "../money.js";
import {
  AddressSchema,
  allInCurrency,
  AuditFieldsSchema,
  CurrencySchema,
  IsoDateSchema,
  SoftDeleteFieldsSchema,
} from "./common.js";

/** Positive decimal with up to 3 places, e.g. "1", "2.5" (hours), "0.125". Never a float. */
export const QuantitySchema = z
  .string()
  .regex(/^(?:0|[1-9]\d*)(?:\.\d{1,3})?$/, "Quantity must be a decimal string")
  .refine((value) => /[1-9]/.test(value), "Quantity must be greater than 0");

export const InvoiceLineItemSchema = z.object({
  id: z.string().min(1).max(64),
  description: z.string().min(1).max(500),
  quantity: QuantitySchema,
  unitPrice: MoneySchema,
  /** Tax rate in basis points: 750 = 7.5%. */
  taxRateBps: z.number().int().min(0).max(10_000),
  productId: z.string().max(128).nullable(),
  /** quantity x unitPrice, rounded half-up to minor units, computed by the API. */
  lineTotal: MoneySchema,
});
export type InvoiceLineItem = z.infer<typeof InvoiceLineItemSchema>;

export const InvoiceStatusSchema = z.enum([
  "draft",
  "sent",
  "partially_paid",
  "paid",
  "overdue",
  "void",
]);
export type InvoiceStatus = z.infer<typeof InvoiceStatusSchema>;

/** Payment reference used as the Stellar memo, e.g. "SOS-7K3F9Q2M". */
export const PaymentReferenceSchema = z.string().regex(/^SOS-[A-Z0-9]{8}$/);

/** businesses/{businessId}/invoices/{invoiceId} */
export const InvoiceSchema = z
  .object({
    number: z.string().regex(/^[A-Z0-9-]{1,10}-\d{4,}$/),
    status: InvoiceStatusSchema,
    customerId: z.string().min(1).max(128),
    /** Customer details frozen when the invoice is sent. */
    customerSnapshot: z.object({
      name: z.string().min(1).max(200),
      companyName: z.string().max(200).nullable(),
      email: z.email(),
      address: AddressSchema.nullable(),
    }),
    currency: CurrencySchema,
    lineItems: z.array(InvoiceLineItemSchema).min(1).max(100),
    subtotal: MoneySchema,
    discountTotal: MoneySchema,
    taxTotal: MoneySchema,
    total: MoneySchema,
    amountPaid: MoneySchema,
    amountDue: MoneySchema,
    issueDate: IsoDateSchema,
    dueDate: IsoDateSchema,
    notes: z.string().max(2000).nullable(),
    terms: z.string().max(2000).nullable(),
    /** Stellar memo assigned on send; payments carrying it are matched to this invoice. */
    paymentReference: PaymentReferenceSchema.nullable(),
    receivingWalletId: z.string().max(128).nullable(),
    /** Random capability id in the public payment link (/pay/{publicLinkId}). */
    publicLinkId: z.string().max(64).nullable(),
    pdfPath: z.string().max(500).nullable(),
    source: z.enum(["manual", "agent"]),
    agentRunId: z.string().max(128).nullable(),
    sentAt: z.date().nullable(),
    paidAt: z.date().nullable(),
    voidedAt: z.date().nullable(),
    voidReason: z.string().max(500).nullable(),
    ...AuditFieldsSchema.shape,
    ...SoftDeleteFieldsSchema.shape,
  })
  .refine(
    (invoice) =>
      allInCurrency(
        [
          invoice.subtotal,
          invoice.discountTotal,
          invoice.taxTotal,
          invoice.total,
          invoice.amountPaid,
          invoice.amountDue,
          ...invoice.lineItems.flatMap((line) => [
            line.unitPrice,
            line.lineTotal,
          ]),
        ],
        invoice.currency,
      ),
    {
      error: "Every amount must be in the invoice currency",
      path: ["currency"],
    },
  )
  .refine((invoice) => invoice.dueDate >= invoice.issueDate, {
    error: "dueDate must not be before issueDate",
    path: ["dueDate"],
  });
export type Invoice = z.infer<typeof InvoiceSchema>;
