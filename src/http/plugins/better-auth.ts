import Elysia from 'elysia'
import { auth } from '@/auth'
import { patchOpenAPISchema } from '@/lib/openapi-patch'

export const betterAuthPlugin = new Elysia({ name: 'better-auth' })
  .mount(auth.handler)
  .macro({
    auth: {
      async resolve({ status, request: { headers } }) {
        const session = await auth.api.getSession({ headers })

        if (!session) {
          return status(401, { message: 'Unauthorized' })
        }

        return session
      },
    },
    authWith2FA: {
      async resolve({ status, request: { headers } }) {
        const session = await auth.api.getSession({ headers })
        if (!session) {
          return status(401, { message: 'Unauthorized' })
        }
        if (!session.user.twoFactorEnabled) {
          return status(403, {
            message: '2FA_REQUIRED',
            error:
              'You must enable two-factor authentication to access this resource',
          })
        }
        return session
      },
    },
    activeOrg: {
      async resolve({ status, request: { headers } }) {
        const session = await auth.api.getSession({ headers })
        if (!session) {
          return status(401, { message: 'Unauthorized' })
        }

        if (!session.session.activeOrganizationId) {
          return status(400, { message: 'No active organization' })
        }

        const organization = await auth.api.getFullOrganization({ headers })
        if (!organization) {
          return status(404, { message: 'Active organization not found' })
        }

        return {
          user: session.user,
          organization: {
            id: organization.id,
            slug: organization.slug,
          },
        }
      },
    },
  })

let _schema: Awaited<ReturnType<typeof auth.api.generateOpenAPISchema>>
const getSchema = async () =>
  (_schema ??= patchOpenAPISchema(await auth.api.generateOpenAPISchema()))

export const OpenAPI = {
  getPaths: (prefix = '/auth') =>
    getSchema().then(({ paths }) => {
      const reference: typeof paths = Object.create(null)

      for (const path of Object.keys(paths)) {
        const key = prefix + path
        reference[key] = paths[path]

        for (const method of Object.keys(paths[path])) {
          const operation = (reference[key] as any)[method]

          operation.tags = ['Better Auth']
        }
      }

      return reference
    }) as Promise<any>,
  components: getSchema().then(({ components }) => components) as Promise<any>,
} as const
