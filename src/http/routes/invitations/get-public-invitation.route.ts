import Elysia, { t } from 'elysia'
import { makeGetPublicInvitation } from '@/use-cases/invitations/factories/make-get-public-invitation'

const publicInvitationResponseSchema = t.Object({
  id: t.String({ format: 'uuid' }),
  email: t.String(),
  role: t.Union([t.String(), t.Null()]),
  status: t.String(),
  expiresAt: t.Union([t.Date(), t.String()]),
  organizationId: t.String({ format: 'uuid' }),
  organizationName: t.String(),
  organizationSlug: t.String(),
})

/**
 * Public route — no `auth` macro.
 *
 * Returns a public-safe projection of the invitation so the sign-up-via-invite
 * flow can show "you were invited to {organizationName} as {role}" before the
 * user has an account.
 */
export const getPublicInvitationRoute = new Elysia().get(
  '/invitations/:invitationId',
  async ({ params }) => {
    const useCase = makeGetPublicInvitation()
    const { invitation } = await useCase.execute({
      invitationId: params.invitationId,
    })
    return invitation
  },
  {
    params: t.Object({
      invitationId: t.String({ format: 'uuid' }),
    }),
    response: { 200: publicInvitationResponseSchema },
    detail: { tags: ['Invitations'] },
  },
)
