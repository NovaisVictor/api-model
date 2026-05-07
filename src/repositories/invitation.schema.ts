import { z } from 'zod'

/**
 * Public-safe projection of an invitation.
 *
 * This is the payload returned by the unauthenticated `GET /invitations/:id`
 * endpoint, used by the sign-up-via-invite flow before the user has a session.
 *
 * Sensitive fields (e.g. `inviterId`) are deliberately excluded.
 */
export const publicInvitationSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  role: z.string().nullable(),
  status: z.string(),
  expiresAt: z.date(),
  organizationId: z.uuid(),
  organizationName: z.string(),
  organizationSlug: z.string(),
})

export type PublicInvitation = z.infer<typeof publicInvitationSchema>
