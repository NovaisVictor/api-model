import type { PublicInvitation } from './invitation.schema'

export interface InvitationRepository {
  findPublicById(id: string): Promise<PublicInvitation | null>
}
