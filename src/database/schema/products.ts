import { randomUUIDv7 } from 'bun'
import { relations } from 'drizzle-orm'
import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { organizations } from './organizations'

export const products = pgTable(
  'products',
  {
    id: uuid('id')
      .primaryKey()
      .$defaultFn(() => randomUUIDv7()),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description'),
    priceInCents: integer('price_in_cents').notNull(),
    sku: text('sku').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index('products_organizationId_idx').on(table.organizationId),
    uniqueIndex('products_organizationId_sku_uidx').on(
      table.organizationId,
      table.sku,
    ),
  ],
)

export const productsRelations = relations(products, ({ one }) => ({
  organizations: one(organizations, {
    fields: [products.organizationId],
    references: [organizations.id],
  }),
}))
