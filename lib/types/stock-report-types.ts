import { z } from "zod";

const DateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid");

export const StockReportQuerySchema = z.object({
  startDate: DateSchema.optional(),
  endDate: DateSchema.optional(),
});

export const StockReportRowSchema = z.object({
  id: z.string(),
  sku: z.string(),
  name: z.string(),
  unit: z.string(),
  openingStock: z.number(),
  stockIn: z.number(),
  stockOut: z.number(),
  closingStock: z.number(),
});

export type StockReportQuery = z.infer<typeof StockReportQuerySchema>;
export type StockReportRow = z.infer<typeof StockReportRowSchema>;
