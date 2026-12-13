import { revalidatePath, revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

export function revalidatePortfolioPaths(tags: string[]): void {
  try {
    for (const tag of tags) {
      revalidateTag(tag, 'max')
    }
    revalidatePath('/', 'layout')
  } catch {
    // Ignore when invoked outside a Next.js request/cache context (e.g. CLI scripts or tests)
  }
}

export function createCollectionRevalidationHooks(tags: string[]): {
  afterChange: CollectionAfterChangeHook[]
  afterDelete: CollectionAfterDeleteHook[]
} {
  return {
    afterChange: [
      ({ doc }) => {
        revalidatePortfolioPaths(tags)
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidatePortfolioPaths(tags)
        return doc
      },
    ],
  }
}

export function createGlobalRevalidationHooks(tags: string[]): {
  afterChange: GlobalAfterChangeHook[]
} {
  return {
    afterChange: [
      ({ doc }) => {
        revalidatePortfolioPaths(tags)
        return doc
      },
    ],
  }
}
