import Elysia from 'elysia'
import { betterAuthPlugin } from '@/http/plugins/better-auth'
import { makeGetProduct } from '@/use-cases/products/factories/make-get-product'
import { productIdParamsSchema, productResponseSchema } from './schemas'

export const getProductRoute = new Elysia().use(betterAuthPlugin).get(
  '/products/:productId',
  async ({ params, organization }) => {
    const useCase = makeGetProduct()
    const { product } = await useCase.execute({
      id: params.productId,
      organizationId: organization.id,
    })
    return product
  },
  {
    activeOrg: true,
    params: productIdParamsSchema,
    response: { 200: productResponseSchema },
    detail: { tags: ['Products'] },
  },
)
