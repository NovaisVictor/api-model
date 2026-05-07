import type { InvitationRepository } from '@/repositories/invitation.repository'
import type { PublicInvitation } from '@/repositories/invitation.schema'
import { InvitationNotFoundError } from '@/use-cases/errors/invitation-not-found.error'

export interface GetPublicInvitationRequest {
  invitationId: string
}

export interface GetPublicInvitationResponse {
  invitation: PublicInvitation
}

/**
 * Returns a public-safe projection of an invitation by id.
 *
 * Public route — does NOT require an authenticated session, because the
 * sign-up-via-invite flow needs to read the invitation before the user has
 * an account. Only safe fields are exposed (no inviter id, etc).
 */
export class GetPublicInvitationUseCase {
  constructor(private readonly invitationRepository: InvitationRepository) {}

  async execute(
    request: GetPublicInvitationRequest,
  ): Promise<GetPublicInvitationResponse> {
    const invitation = await this.invitationRepository.findPublicById(
      request.invitationId,
    )

    if (!invitation) {
      throw new InvitationNotFoundError(request.invitationId)
    }

    return { invitation }
  }
}
