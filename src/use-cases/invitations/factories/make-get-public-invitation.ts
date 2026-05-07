import { DrizzleInvitationRepository } from '@/repositories/drizzle/drizzle-invitation.repository'
import { GetPublicInvitationUseCase } from '../get-public-invitation'

export function makeGetPublicInvitation() {
  const invitationRepository = new DrizzleInvitationRepository()
  return new GetPublicInvitationUseCase(invitationRepository)
}
