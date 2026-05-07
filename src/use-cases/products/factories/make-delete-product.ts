import { DrizzleProductsRepository } from '@/repositories/drizzle/drizzle-products.repository'
import { DeleteProductUseCase } from '../delete-product'

export function makeDeleteProduct() {
  const productsRepository = new DrizzleProductsRepository()
  return new DeleteProductUseCase(productsRepository)
}
