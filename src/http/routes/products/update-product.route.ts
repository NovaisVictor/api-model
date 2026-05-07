import Elysia from 'elysia'
import { betterAuthPlugin } from '@/http/plugins/better-auth'
import { makeUpdateProduct } from '@/use-cases/products/factories/make-update-product'
import {
  productIdParamsSchema,
  productResponseSchema,
  updateProductBodySchema,
} from './schemas'

export const updateProductRoute = new Elysia().use(betterAuthPlugin).patch(
  '/products/:productId',
  async ({ params, body, organization }) => {
    const useCase = makeUpdateProduct()
    const { product } = await useCase.execute({
      id: params.productId,
      organizationId: organization.id,
      ...body,
    })
    return product
  },
  {
    activeOrg: true,
    params: productIdParamsSchema,
    body: updateProductBodySchema,
    response: { 200: productResponseSchema },
    detail: { tags: ['Products'] },
  },
)
