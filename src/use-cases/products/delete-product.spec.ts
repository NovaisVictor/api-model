import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryProductsRepository } from '@/repositories/in-memory/in-memory-products.repository'
import { ProductNotFoundError } from '@/use-cases/errors/product-not-found.error'
import { DeleteProductUseCase } from './delete-product'

describe('DeleteProductUseCase', () => {
  let productsRepository: InMemoryProductsRepository
  let sut: DeleteProductUseCase

  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository()
    sut = new DeleteProductUseCase(productsRepository)
  })

  it('should remove the product when it belongs to the organization', async () => {
    const created = await productsRepository.create({
      organizationId: 'org-1',
      name: 'Notebook',
      priceInCents: 250000,
      sku: 'NB-001',
    })

    await sut.execute({ id: created.id, organizationId: 'org-1' })

    expect(productsRepository.items).toHaveLength(0)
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
    expect(productsRepository.items).toHaveLength(1)
  })
})
