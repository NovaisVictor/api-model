import { randomUUID } from 'node:crypto'
import type {
  CreateProductInput,
  ListProductsFilters,
  ProductsRepository,
  UpdateProductInput,
} from '../products.repository'
import type { Product } from '../products.schema'

export class InMemoryProductsRepository implements ProductsRepository {
  public items: Product[] = []

  async findById(id: string): Promise<Product | null> {
    return this.items.find((item) => item.id === id) ?? null
  }

  async findByOrganizationAndSku(
    organizationId: string,
    sku: string,
  ): Promise<Product | null> {
    return (
      this.items.find(
        (item) => item.organizationId === organizationId && item.sku === sku,
      ) ?? null
    )
  }

  async findAllByOrganization(
    filters: ListProductsFilters,
  ): Promise<Product[]> {
    return this.items.filter((item) => {
      if (item.organizationId !== filters.organizationId) return false
      if (filters.search) {
        const term = filters.search.toLowerCase()
        return (
          item.name.toLowerCase().includes(term) ||
          item.sku.toLowerCase().includes(term)
        )
      }
      return true
    })
  }

  async create(input: CreateProductInput): Promise<Product> {
    const now = new Date()
    const product: Product = {
      id: randomUUID(),
      organizationId: input.organizationId,
      name: input.name,
      description: input.description ?? null,
      priceInCents: input.priceInCents,
      sku: input.sku,
      createdAt: now,
      updatedAt: now,
    }
    this.items.push(product)
    return product
  }

  async update(id: string, input: UpdateProductInput): Promise<Product> {
    const index = this.items.findIndex((item) => item.id === id)
    if (index === -1) {
      throw new Error(`Product ${id} not found in InMemoryProductsRepository`)
    }
    const current = this.items[index]
    const updated: Product = {
      ...current,
      name: input.name ?? current.name,
      description:
        input.description === undefined
          ? current.description
          : input.description,
      priceInCents: input.priceInCents ?? current.priceInCents,
      sku: input.sku ?? current.sku,
      updatedAt: new Date(),
    }
    this.items[index] = updated
    return updated
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((item) => item.id !== id)
  }
}
