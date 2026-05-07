import { DomainError } from './domain-error'

export class ProductAlreadyExistsError extends DomainError {
  readonly code = 'PRODUCT_ALREADY_EXISTS'

  constructor(sku: string) {
    super(`Product with SKU "${sku}" already exists in this organization`)
  }
}
