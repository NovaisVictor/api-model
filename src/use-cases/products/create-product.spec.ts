import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryProductsRepository } from '@/repositories/in-memory/in-memory-products.repository'
import { ProductAlreadyExistsError } from '@/use-cases/errors/product-already-exists.error'
import { CreateProductUseCase } from './create-product'

describe('CreateProductUseCase', () => {
  let productsRepository: InMemoryProductsRepository
  let sut: CreateProductUseCase

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository()
    sut = new CreateProductUseCase(productsRepository)
  })

  it('should create a product with given name, sku, price and organization', async () => {
    const { product } = await sut.execute({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    expect(product.id).toBeTypeOf('string')
    expect(product.organizationId).toBe('org-1')
    expect(product.name).toBe('Notebook')
    expect(product.priceInCents).toBe(250000)
    expect(product.sku).toBe('NB-001')
    expect(product.description).toBeNull()
    expect(productsRepository.items).toHaveLength(1)
  })

  it('should accept an optional description', async () => {
    const { product } = await sut.execute({
      organizationId: 'org-1',
      name: 'Notebook',
      description: '15-inch laptop',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    expect(product.description).toBe('15-inch laptop')
  })

  it('should throw ProductAlreadyExistsError when SKU duplicates within the same organization', async () => {
    await sut.execute({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    await expect(
      sut.execute({
        organizationId: 'org-1',
        name: 'Other Notebook',
        priceInCents: 300000,
        sku: 'NB-001',
      }),
    ).rejects.toBeInstanceOf(ProductAlreadyExistsError)
  })

  it('should allow the same SKU across different organizations', async () => {
    await sut.execute({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    const { product } = await sut.execute({
      organizationId: 'org-2',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    expect(product.organizationId).toBe('org-2')
    expect(productsRepository.items).toHaveLength(2)
  })
})
