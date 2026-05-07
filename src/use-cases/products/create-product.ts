import type { ProductsRepository } from '@/repositories/products.repository'
import type { Product } from '@/repositories/products.schema'
import { ProductAlreadyExistsError } from '@/use-cases/errors/product-already-exists.error'

export interface CreateProductRequest {
  organizationId: string
  name: string
  description?: string | null
  priceInCents: number
  sku: string
}

export interface CreateProductResponse {
  product: Product
}

export class CreateProductUseCase {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async execute(request: CreateProductRequest): Promise<CreateProductResponse> {
    const existing = await this.productsRepository.findByOrganizationAndSku(
      request.organizationId,
      request.sku,
    )

    if (existing) {
      throw new ProductAlreadyExistsError(request.sku)
    }

    const product = await this.productsRepository.create({
      organizationId: request.organizationId,
      name: request.name,
      description: request.description ?? null,
      priceInCents: request.priceInCents,
      sku: request.sku,
    })

    return { product }
  }
}
