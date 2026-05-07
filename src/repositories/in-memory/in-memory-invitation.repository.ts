import type { InvitationRepository } from '../invitation.repository'
import type { PublicInvitation } from '../invitation.schema'

export class InMemoryInvitationRepository implements InvitationRepository {
  public items: PublicInvitation[] = []

  async findPublicById(id: string): Promise<PublicInvitation | null> {
    return this.items.find((item) => item.id === id) ?? null
  }
}
