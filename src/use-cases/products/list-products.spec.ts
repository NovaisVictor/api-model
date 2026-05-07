import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryProductsRepository } from '@/repositories/in-memory/in-memory-products.repository'
import { ListProductsUseCase } from './list-products'

describe('ListProductsUseCase', () => {
  let productsRepository: InMemoryProductsRepository
  let sut: ListProductsUseCase

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository()
    sut = new ListProductsUseCase(productsRepository)
  })

  it('should return only products from the given organization', async () => {
    await productsRepository.create({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })
    await productsRepository.create({
      organizationId: 'org-2',
      name: 'Phone',
      priceInCents: 500000,
      sku: 'PH-001',
    })

    const { products } = await sut.execute({ organizationId: 'org-1' })

    expect(products).toHaveLength(1)
    expect(products[0].name).toBe('Notebook')
  })

  it('should filter by search term matching name or sku', async () => {
    await productsRepository.create({
      organizationId: 'org-1',
      name: 'Notebook Pro',
      priceInCents: 250000,
      sku: 'NB-001',
    })
    await productsRepository.create({
      organizationId: 'org-1',
      name: 'Phone',
      priceInCents: 500000,
      sku: 'PH-001',
    })

    const { products } = await sut.execute({
      organizationId: 'org-1',
      search: 'note',
    })

    expect(products).toHaveLength(1)
    expect(products[0].name).toBe('Notebook Pro')
  })

  it('should return an empty array when organization has no products', async () => {
    const { products } = await sut.execute({ organizationId: 'org-1' })
    expect(products).toEqual([])
  })
})
