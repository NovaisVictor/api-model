import { eq } from 'drizzle-orm'
import { db } from '@/database/client'
import { invitations } from '@/database/schema/invitations'
import { organizations } from '@/database/schema/organizations'
import type { InvitationRepository } from '../invitation.repository'
import type { PublicInvitation } from '../invitation.schema'

export class DrizzleInvitationRepository implements InvitationRepository {
  async findPublicById(id: string): Promise<PublicInvitation | null> {
    const [row] = await db
      .select({
        id: invitations.id,
        email: invitations.email,
        role: invitations.role,
        status: invitations.status,
        expiresAt: invitations.expiresAt,
        organizationId: invitations.organizationId,
        organizationName: organizations.name,
        organizationSlug: organizations.slug,
      })
      .from(invitations)
      .innerJoin(
        organizations,
        eq(invitations.organizationId, organizations.id),
      )
      .where(eq(invitations.id, id))
      .limit(1)
    return row ?? null
  }
}
