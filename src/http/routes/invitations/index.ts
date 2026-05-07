import Elysia from 'elysia'
import { getPublicInvitationRoute } from './get-public-invitation.route'

export const invitationsRoutes = new Elysia().use(getPublicInvitationRoute)
