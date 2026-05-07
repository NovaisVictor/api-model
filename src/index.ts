import cors from '@elysiajs/cors'
import openapi from '@elysiajs/openapi'
import { Elysia } from 'elysia'
import { env } from './env'
import { betterAuthPlugin, OpenAPI } from './http/plugins/better-auth'
import { errorHandlerPlugin } from './http/plugins/error-handler'
import { healthRoutes } from './http/routes/health'
import { invitationsRoutes } from './http/routes/invitations'
import { productsRoutes } from './http/routes/products'

const app = new Elysia()
  .use(
    cors({
      origin: [env.APP_URL, 'http://localhost:3000'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  )
  .use(
    openapi({
      documentation: {
        openapi: '3.1.0',
        components: await OpenAPI.components,
        paths: await OpenAPI.getPaths(),
      },
    }),
  )
  .use(healthRoutes)
  .use(betterAuthPlugin)
  .use(errorHandlerPlugin)
  .use(productsRoutes)
  .use(invitationsRoutes)
  .listen(env.PORT)

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
)
