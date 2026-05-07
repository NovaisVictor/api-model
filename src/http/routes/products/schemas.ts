import { t } from 'elysia'

export const productResponseSchema = t.Object({
  id: t.String({ format: 'uuid' }),
  organizationId: t.String({ format: 'uuid' }),
  name: t.String(),
  description: t.Union([t.String(), t.Null()]),
  priceInCents: t.Integer(),
  sku: t.String(),
  createdAt: t.Union([t.Date(), t.String()]),
  updatedAt: t.Union([t.Date(), t.String()]),
})

export const createProductBodySchema = t.Object({
  name: t.String({ minLength: 1 }),
  description: t.Optional(t.Union([t.String(), t.Null()])),
  priceInCents: t.Integer({ minimum: 0 }),
  sku: t.String({ minLength: 1 }),
})

export const updateProductBodySchema = t.Object({
  name: t.Optional(t.String({ minLength: 1 })),
  description: t.Optional(t.Union([t.String(), t.Null()])),
  priceInCents: t.Optional(t.Integer({ minimum: 0 })),
  sku: t.Optional(t.String({ minLength: 1 })),
})

export const listProductsQuerySchema = t.Object({
  search: t.Optional(t.String()),
})

export const productIdParamsSchema = t.Object({
  productId: t.String({ format: 'uuid' }),
})
