type OpenAPISchema = {
  components?: Record<string, unknown>
  paths?: Record<string, unknown>
  [key: string]: unknown
}

/**
 * Corrige schemas do Better Auth que têm type: ["array", "null"] sem "items"
 *
 * O Better Auth gera arrays nullable sem definir o tipo dos items,
 * o que causa erros em ferramentas como Kubb, Orval, etc.
 */
export function patchOpenAPISchema<T extends OpenAPISchema>(schema: T): T {
  const patchArrayTypes = (obj: unknown): void => {
    if (!obj || typeof obj !== 'object') return

    for (const key of Object.keys(obj as Record<string, unknown>)) {
      const value = (obj as Record<string, unknown>)[key]

      if (
        value &&
        typeof value === 'object' &&
        'type' in value &&
        Array.isArray((value as Record<string, unknown>).type)
      ) {
        const typeArray = (value as Record<string, unknown>).type as string[]
        const hasArray = typeArray.includes('array')
        const hasItems = 'items' in value

        if (hasArray && !hasItems) {
          ;(value as Record<string, unknown>).items = { type: 'string' }
        }
      }

      if (typeof value === 'object') {
        patchArrayTypes(value)
      }
    }
  }

  const patchedSchema = JSON.parse(JSON.stringify(schema)) as T

  if (patchedSchema.paths) {
    patchArrayTypes(patchedSchema.paths)
  }
  if (patchedSchema.components) {
    patchArrayTypes(patchedSchema.components)
  }

  return patchedSchema
}
