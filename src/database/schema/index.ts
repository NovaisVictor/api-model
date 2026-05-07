import { accounts, accountsRelations } from './accounts'
import { invitations, invitationsRelations } from './invitations'
import { members, membersRelations } from './members'
import { organizations, organizationsRelations } from './organizations'
import { passkeys, passkeysRelations } from './pass-keys'
import { products, productsRelations } from './products'
import { sessions, sessionsRelations } from './sessions'
import { twoFactors, twoFactorsRelations } from './two-factors'
import { users, usersRelations } from './users'
import { verifications } from './verifications'

export const schema = {
  // Tables
  users,
  accounts,
  sessions,
  verifications,
  invitations,
  organizations,
  members,
  passkeys,
  twoFactors,
  products,

  // Relations
  usersRelations,
  accountsRelations,
  sessionsRelations,
  invitationsRelations,
  organizationsRelations,
  membersRelations,
  passkeysRelations,
  twoFactorsRelations,
  productsRelations,
}
