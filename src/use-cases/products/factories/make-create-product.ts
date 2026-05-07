import { DrizzleProductsRepository } from '@/repositories/drizzle/drizzle-products.repository'
import { CreateProductUseCase } from '../create-product'

export function makeCreateProduct() {
  const productsRepository = new DrizzleProductsRepository()
  return new CreateProductUseCase(productsRepository)
}
