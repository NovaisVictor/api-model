import Elysia, { t } from 'elysia'
import { betterAuthPlugin } from '@/http/plugins/better-auth'
import { makeListProducts } from '@/use-cases/products/factories/make-list-products'
import { listProductsQuerySchema, productResponseSchema } from './schemas'

export const listProductsRoute = new Elysia().use(betterAuthPlugin).get(
  '/products',
  async ({ organization, query }) => {
    const useCase = makeListProducts()
    const { products } = await useCase.execute({
      organizationId: organization.id,
      search: query.search,
    })
    return { products }
  },
  {
    activeOrg: true,
    query: listProductsQuerySchema,
    response: { 200: t.Object({ products: t.Array(productResponseSchema) }) },
    detail: { tags: ['Products'] },
  },
)
