import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryProductsRepository } from '@/repositories/in-memory/in-memory-products.repository'
import { ProductAlreadyExistsError } from '@/use-cases/errors/product-already-exists.error'
import { ProductNotFoundError } from '@/use-cases/errors/product-not-found.error'
import { UpdateProductUseCase } from './update-product'

describe('UpdateProductUseCase', () => {
  let productsRepository: InMemoryProductsRepository
  let sut: UpdateProductUseCase

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository()
    sut = new UpdateProductUseCase(productsRepository)
  })

  it('should update name, description and price of an existing product', async () => {
    const created = await productsRepository.create({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    const { product } = await sut.execute({
      id: created.id,
      organizationId: 'org-1',
      name: 'Notebook Pro',
      description: 'Updated description',
      priceInCents: 300000,
    })

    expect(product.name).toBe('Notebook Pro')
    expect(product.description).toBe('Updated description')
    expect(product.priceInCents).toBe(300000)
    expect(product.sku).toBe('NB-001')
  })

  it('should throw ProductNotFoundError when product does not exist', async () => {
    await expect(
      sut.execute({
        id: 'missing-id',
        organizationId: 'org-1',
        name: 'Anything',
      }),
    ).rejects.toBeInstanceOf(ProductNotFoundError)
  })

  it('should throw ProductNotFoundError when product belongs to a different organization', async () => {
    const created = await productsRepository.create({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    await expect(
      sut.execute({
        id: created.id,
        organizationId: 'org-2',
        name: 'Anything',
      }),
    ).rejects.toBeInstanceOf(ProductNotFoundError)
  })

  it('should throw ProductAlreadyExistsError when new SKU conflicts within the same organization', async () => {
    await productsRepository.create({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })
    const other = await productsRepository.create({
      organizationId: 'org-1',
      name: 'Phone',
      priceInCents: 500000,
      sku: 'PH-001',
    })

    await expect(
      sut.execute({
        id: other.id,
        organizationId: 'org-1',
        sku: 'NB-001',
      }),
    ).rejects.toBeInstanceOf(ProductAlreadyExistsError)
  })

  it('should allow keeping the same SKU on update', async () => {
    const created = await productsRepository.create({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    const { product } = await sut.execute({
      id: created.id,
      organizationId: 'org-1',
      sku: 'NB-001',
      priceInCents: 280000,
    })

    expect(product.sku).toBe('NB-001')
    expect(product.priceInCents).toBe(280000)
  })
})
