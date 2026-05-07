import { DrizzleProductsRepository } from '@/repositories/drizzle/drizzle-products.repository'
import { GetProductUseCase } from '../get-product'

export function makeGetProduct() {
  const productsRepository = new DrizzleProductsRepository()
  return new GetProductUseCase(productsRepository)
}
