import { DrizzleProductsRepository } from '@/repositories/drizzle/drizzle-products.repository'
import { UpdateProductUseCase } from '../update-product'

export function makeUpdateProduct() {
  const productsRepository = new DrizzleProductsRepository()
  return new UpdateProductUseCase(productsRepository)
}
