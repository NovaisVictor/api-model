import Elysia from 'elysia'
import { createProductRoute } from './create-product.route'
import { deleteProductRoute } from './delete-product.route'
import { getProductRoute } from './get-product.route'
import { listProductsRoute } from './list-products.route'
import { updateProductRoute } from './update-product.route'

export const productsRoutes = new Elysia()
  .use(createProductRoute)
  .use(listProductsRoute)
  .use(getProductRoute)
  .use(updateProductRoute)
  .use(deleteProductRoute)
