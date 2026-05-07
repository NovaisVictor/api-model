import type { ProductsRepository } from '@/repositories/products.repository'
import type { Product } from '@/repositories/products.schema'

export interface ListProductsRequest {
  organizationId: string
  search?: string
}

export interface ListProductsResponse {
  products: Product[]
}

export class ListProductsUseCase {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async execute(request: ListProductsRequest): Promise<ListProductsResponse> {
    const products = await this.productsRepository.findAllByOrganization({
      organizationId: request.organizationId,
      search: request.search,
    })

    return { products }
  }
}
