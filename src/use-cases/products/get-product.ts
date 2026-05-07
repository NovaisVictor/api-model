import type { ProductsRepository } from '@/repositories/products.repository'
import type { Product } from '@/repositories/products.schema'
import { ProductNotFoundError } from '@/use-cases/errors/product-not-found.error'

export interface GetProductRequest {
  id: string
  organizationId: string
}

export interface GetProductResponse {
  product: Product
}

export class GetProductUseCase {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async execute(request: GetProductRequest): Promise<GetProductResponse> {
    const product = await this.productsRepository.findById(request.id)

    if (!product || product.organizationId !== request.organizationId) {
      throw new ProductNotFoundError(request.id)
    }

    return { product }
  }
}
