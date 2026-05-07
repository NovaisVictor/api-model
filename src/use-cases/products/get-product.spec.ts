import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryProductsRepository } from '@/repositories/in-memory/in-memory-products.repository'
import { ProductNotFoundError } from '@/use-cases/errors/product-not-found.error'
import { GetProductUseCase } from './get-product'

describe('GetProductUseCase', () => {
  let productsRepository: InMemoryProductsRepository
  let sut: GetProductUseCase

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository()
    sut = new GetProductUseCase(productsRepository)
  })

  it('should return the product when it belongs to the organization', async () => {
    const created = await productsRepository.create({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    const { product } = await sut.execute({
      id: created.id,
      organizationId: 'org-1',
    })

    expect(product.id).toBe(created.id)
    expect(product.name).toBe('Notebook')
  })

  it('should throw ProductNotFoundError when product does not exist', async () => {
    await expect(
      sut.execute({ id: 'missing-id', organizationId: 'org-1' }),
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
      sut.execute({ id: created.id, organizationId: 'org-2' }),
    ).rejects.toBeInstanceOf(ProductNotFoundError)
  })
})
