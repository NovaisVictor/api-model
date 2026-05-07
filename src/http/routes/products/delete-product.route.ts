import Elysia from 'elysia'
import { betterAuthPlugin } from '@/http/plugins/better-auth'
import { makeDeleteProduct } from '@/use-cases/products/factories/make-delete-product'
import { productIdParamsSchema } from './schemas'

export const deleteProductRoute = new Elysia().use(betterAuthPlugin).delete(
  '/products/:productId',
  async ({ params, organization, status }) => {
    const useCase = makeDeleteProduct()
    await useCase.execute({
      id: params.productId,
      organizationId: organization.id,
    })
    return status(204)
  },
  {
    activeOrg: true,
    params: productIdParamsSchema,
    detail: { tags: ['Products'] },
  },
)
