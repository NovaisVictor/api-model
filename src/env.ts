import z from 'zod'

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'homolog', 'production'])
    .default('development'),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.url(),
  APP_URL: z.url(),
  DATABASE_URL: z.url().startsWith('postgresql://'),
  RESEND_API_KEY: z.string(),
  PUBLIC_API_KEY: z.string().min(16),
  PORT: z.coerce.number().int().min(1).default(8080),
})

export const env = envSchema.parse(process.env)
