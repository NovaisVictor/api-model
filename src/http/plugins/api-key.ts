import Elysia from 'elysia'
import { env } from '@/env'

export const apiKeyPlugin = new Elysia({ name: 'api-key' }).macro({
  apiKey: {
    resolve({ status, request: { headers } }) {
      const provided = headers.get('x-api-key')
      if (!provided || provided !== env.PUBLIC_API_KEY) {
        return status(401, { message: 'Invalid or missing API key' })
      }
      return {}
    },
  },
})
