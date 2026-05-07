import type { Product } from './products.schema'

export interface ListProductsFilters {
  organizationId: string
  search?: string
}

export interface CreateProductInput {
  organizationId: string
  name: string
  description?: string | null
  priceInCents: number
  sku: string
}

export interface UpdateProductInput {
  name?: string
  description?: string | null
  priceInCents?: number
  sku?: string
}

export interface ProductsRepository {
  findById(id: string): Promise<Product | null>
  findByOrganizationAndSku(
    organizationId: string,
    sku: string,
  ): Promise<Product | null>
  findAllByOrganization(filters: ListProductsFilters): Promise<Product[]>
  create(input: CreateProductInput): Promise<Product>
  update(id: string, input: UpdateProductInput): Promise<Product>
  delete(id: string): Promise<void>
}
