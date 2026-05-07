import { passkey } from '@better-auth/passkey'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { admin, openAPI, organization, twoFactor } from 'better-auth/plugins'
import { db } from './database/client'
import { env } from './env'
import { FROM_EMAIL, resend } from './lib/email'

const APP_NAME = 'Novais Stack'

export const auth = betterAuth({
  basePath: '/auth',
  trustedOrigins: [env.APP_URL, 'http://localhost:3000'],
  database: drizzleAdapter(db, {
    provider: 'pg',
    usePlural: true,
    camelCase: false,
  }),
  advanced: {
    database: {
      generateId: false,
    },
    defaultCookieAttributes: {
      sameSite: env.NODE_ENV === 'development' ? 'lax' : 'none',
      secure: env.NODE_ENV !== 'development',
    },
  },
  plugins: [
    openAPI(),
    organization({
      allowUserToCreateOrganization: async (user) => {
        return user.role === 'admin'
      },
      sendInvitationEmail: async (data) => {
        const inviteLink = `${env.APP_URL}/invite/${data.id}`

        console.log(`📧 Invitation link for ${data.email}: ${inviteLink}`)

        try {
          await resend.emails.send({
            from: FROM_EMAIL,
            to: data.email,
            subject: `You were invited to ${data.organization.name}`,
            html: `<p>You were invited to join <strong>${data.organization.name}</strong>.</p><p><a href="${inviteLink}">Accept invitation</a></p>`,
          })
          console.log(`✅ Invitation sent to ${data.email}`)
        } catch (error) {
          console.error(
            `❌ Failed to send invitation (link is still valid above):`,
            error,
          )
          if (env.NODE_ENV === 'production') throw error
        }
      },
    }),
    admin(),
    passkey({
      rpID: new URL(env.APP_URL).hostname,
      rpName: APP_NAME,
      origin: env.APP_URL,
    }),
    twoFactor({
      issuer: APP_NAME,
    }),
  ],
  emailAndPassword: {
    enabled: true,
    authSignIn: true,
    password: {
      hash: (password: string) => Bun.password.hash(password),
      verify: ({ password, hash }) => Bun.password.verify(password, hash),
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
})
