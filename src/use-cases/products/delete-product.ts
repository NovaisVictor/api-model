import type { ProductsRepository } from '@/repositories/products.repository'
import { ProductNotFoundError } from '@/use-cases/errors/product-not-found.error'

export interface DeleteProductRequest {
  id: string
  organizationId: string
}

export class DeleteProductUseCase {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async execute(request: DeleteProductRequest): Promise<void> {
    const product = await this.productsRepository.findById(request.id)

    if (!product || product.organizationId !== request.organizationId) {
      throw new ProductNotFoundError(request.id)
    }

    await this.productsRepository.delete(request.id)
  }
}
