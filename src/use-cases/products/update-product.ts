import type { ProductsRepository } from '@/repositories/products.repository'
import type { Product } from '@/repositories/products.schema'
import { ProductAlreadyExistsError } from '@/use-cases/errors/product-already-exists.error'
import { ProductNotFoundError } from '@/use-cases/errors/product-not-found.error'

export interface UpdateProductRequest {
  id: string
  organizationId: string
  name?: string
  description?: string | null
  priceInCents?: number
  sku?: string
}

export interface UpdateProductResponse {
  product: Product
}

export class UpdateProductUseCase {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async execute(request: UpdateProductRequest): Promise<UpdateProductResponse> {
    const current = await this.productsRepository.findById(request.id)

    if (!current || current.organizationId !== request.organizationId) {
      throw new ProductNotFoundError(request.id)
    }

    if (request.sku && request.sku !== current.sku) {
      const existing = await this.productsRepository.findByOrganizationAndSku(
        request.organizationId,
        request.sku,
      )
      if (existing) {
        throw new ProductAlreadyExistsError(request.sku)
      }
    }

    const product = await this.productsRepository.update(request.id, {
      name: request.name,
      description: request.description,
      priceInCents: request.priceInCents,
      sku: request.sku,
    })

    return { product }
  }
}
