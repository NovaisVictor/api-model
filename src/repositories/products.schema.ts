import { z } from 'zod'

export const productSchema = z.object({
  id: z.uuid(),
  organizationId: z.uuid(),
  name: z.string().min(1),
  description: z.string().nullable(),
  priceInCents: z.number().int().nonnegative(),
  sku: z.string().min(1),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type Product = z.infer<typeof productSchema>
