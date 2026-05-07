import { DomainError } from './domain-error'

export class InvitationNotFoundError extends DomainError {
  readonly code = 'INVITATION_NOT_FOUND'

  constructor(invitationId: string) {
    super(`Invitation ${invitationId} not found`)
  }
}
