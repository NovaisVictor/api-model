import { DrizzleProductsRepository } from '@/repositories/drizzle/drizzle-products.repository'
import { ListProductsUseCase } from '../list-products'

export function makeListProducts() {
  const productsRepository = new DrizzleProductsRepository()
  return new ListProductsUseCase(productsRepository)
}
