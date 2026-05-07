import Elysia from 'elysia'
import { DomainError } from '@/use-cases/errors/domain-error'
import { InvitationNotFoundError } from '@/use-cases/errors/invitation-not-found.error'
import { ProductAlreadyExistsError } from '@/use-cases/errors/product-already-exists.error'
import { ProductNotFoundError } from '@/use-cases/errors/product-not-found.error'

/**
 * Centralized DomainError → HTTP status code mapping.
 *
 * Rule: every new `DomainError` subclass MUST be imported here and
 * mapped in `statusFor()`. Otherwise it silently becomes a 500.
 *
 * Routes never use try/catch for domain errors — they only `throw`.
 */
function statusFor(error: DomainError): number {
  if (error instanceof ProductNotFoundError) return 404
  if (error instanceof InvitationNotFoundError) return 404
  if (error instanceof ProductAlreadyExistsError) return 409
  return 400
}

export const errorHandlerPlugin = new Elysia({
  name: 'error-handler',
}).onError(({ error, status }) => {
  if (error instanceof DomainError) {
    return status(statusFor(error), {
      code: error.code,
      message: error.message,
    })
  }
})
