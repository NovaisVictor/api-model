import Elysia from 'elysia'
import { betterAuthPlugin } from '@/http/plugins/better-auth'
import { makeCreateProduct } from '@/use-cases/products/factories/make-create-product'
import { createProductBodySchema, productResponseSchema } from './schemas'

export const createProductRoute = new Elysia().use(betterAuthPlugin).post(
  '/products',
  async ({ body, organization, status }) => {
    const useCase = makeCreateProduct()
    const { product } = await useCase.execute({
      organizationId: organization.id,
      ...body,
    })
    return status(201, product)
  },
  {
    activeOrg: true,
    body: createProductBodySchema,
    response: { 201: productResponseSchema },
    detail: { tags: ['Products'] },
  },
)
