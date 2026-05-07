import { and, eq, or, sql } from 'drizzle-orm'
import { db } from '@/database/client'
import { products } from '@/database/schema/products'
import type {
  CreateProductInput,
  ListProductsFilters,
  ProductsRepository,
  UpdateProductInput,
} from '../products.repository'
import type { Product } from '../products.schema'

export class DrizzleProductsRepository implements ProductsRepository {
  async findById(id: string): Promise<Product | null> {
    const [row] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1)
    return row ?? null
  }

  async findByOrganizationAndSku(
    organizationId: string,
    sku: string,
  ): Promise<Product | null> {
    const [row] = await db
      .select()
      .from(products)
      .where(
        and(eq(products.organizationId, organizationId), eq(products.sku, sku)),
      )
      .limit(1)
    return row ?? null
  }

  async findAllByOrganization(
    filters: ListProductsFilters,
  ): Promise<Product[]> {
    const baseCondition = eq(products.organizationId, filters.organizationId)
    const searchCondition = filters.search
      ? or(
          sql`${products.name} ILIKE ${`%${filters.search}%`}`,
          sql`${products.sku} ILIKE ${`%${filters.search}%`}`,
        )
      : undefined

    return db
      .select()
      .from(products)
      .where(
        searchCondition ? and(baseCondition, searchCondition) : baseCondition,
      )
      .orderBy(products.createdAt)
  }

  async create(input: CreateProductInput): Promise<Product> {
    const [row] = await db
      .insert(products)
      .values({
        organizationId: input.organizationId,
        name: input.name,
        description: input.description ?? null,
        priceInCents: input.priceInCents,
        sku: input.sku,
      })
      .returning()
    return row
  }

  async update(id: string, input: UpdateProductInput): Promise<Product> {
    const [row] = await db
      .update(products)
      .set({
        ...(input.name !== undefined && { name: input.name }),
        ...(input.description !== undefined && {
          description: input.description,
        }),
        ...(input.priceInCents !== undefined && {
          priceInCents: input.priceInCents,
        }),
        ...(input.sku !== undefined && { sku: input.sku }),
      })
      .where(eq(products.id, id))
      .returning()
    return row
  }

  async delete(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id))
  }
}
