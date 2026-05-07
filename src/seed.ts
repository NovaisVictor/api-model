import { randomUUIDv7 } from 'bun'
import { and, eq } from 'drizzle-orm'
import { db } from './database/client'
import { accounts } from './database/schema/accounts'
import { members } from './database/schema/members'
import { organizations } from './database/schema/organizations'
import { users } from './database/schema/users'
import { env } from './env'

const ADMIN_USER = {
  name: 'Admin',
  email: 'admin@example.com',
  password: 'Admin@2025',
  role: 'admin',
}

const DEFAULT_ORGANIZATION = {
  name: 'Default Organization',
  slug: 'default',
  logo: null,
}

async function ensureAdminUser() {
  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.email, ADMIN_USER.email))
    .limit(1)

  if (existing) {
    if (existing.role !== ADMIN_USER.role) {
      await db
        .update(users)
        .set({ role: ADMIN_USER.role })
        .where(eq(users.id, existing.id))
    }
    return existing
  }

  const userId = randomUUIDv7()
  const now = new Date()

  const [created] = await db
    .insert(users)
    .values({
      id: userId,
      name: ADMIN_USER.name,
      email: ADMIN_USER.email,
      emailVerified: true,
      role: ADMIN_USER.role,
      createdAt: now,
      updatedAt: now,
    })
    .returning()

  const passwordHash = await Bun.password.hash(ADMIN_USER.password)

  await db.insert(accounts).values({
    id: randomUUIDv7(),
    accountId: userId,
    providerId: 'credential',
    userId,
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  })

  return created
}

async function ensureDefaultOrganization(userId: string) {
  const [existing] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.slug, DEFAULT_ORGANIZATION.slug))
    .limit(1)

  let organization = existing

  if (!organization) {
    const [created] = await db
      .insert(organizations)
      .values({
        id: randomUUIDv7(),
        name: DEFAULT_ORGANIZATION.name,
        slug: DEFAULT_ORGANIZATION.slug,
        logo: DEFAULT_ORGANIZATION.logo,
        createdAt: new Date(),
      })
      .returning()
    organization = created
  }

  const [memberExists] = await db
    .select()
    .from(members)
    .where(
      and(
        eq(members.organizationId, organization.id),
        eq(members.userId, userId),
      ),
    )
    .limit(1)

  if (!memberExists) {
    await db.insert(members).values({
      id: randomUUIDv7(),
      organizationId: organization.id,
      userId,
      role: 'owner',
      createdAt: new Date(),
    })
  }

  return organization
}

async function main() {
  if (env.NODE_ENV === 'production') {
    console.log('⏭️  Seed skipped in production')
    process.exit(0)
  }

  console.log('🌱 Seeding database...')

  const user = await ensureAdminUser()
  console.log(`👤 Admin user: ${user.email} (${user.id})`)

  const org = await ensureDefaultOrganization(user.id)
  console.log(`🏢 Organization: ${org.slug} (${org.id})`)

  console.log('✅ Seed complete')
  console.log(`\nLogin credentials:`)
  console.log(`  email:    ${ADMIN_USER.email}`)
  console.log(`  password: ${ADMIN_USER.password}`)
  process.exit(0)
}

main().catch((err) => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
