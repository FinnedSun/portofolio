const WORDS_PER_MINUTE = 200

function countWordsInNode(node: unknown): number {
  if (!node || typeof node !== 'object') {
    return 0
  }

  const record = node as Record<string, unknown>
  let total = 0

  if (typeof record.text === 'string') {
    const trimmed = record.text.trim()
    if (trimmed.length > 0) {
      total += trimmed.split(/\s+/).length
    }
  }

  if (Array.isArray(record.children)) {
    for (const child of record.children) {
      total += countWordsInNode(child)
    }
  }

  return total
}

export function calculateReadingTimeMinutes(lexicalJson: unknown): number {
  if (!lexicalJson || typeof lexicalJson !== 'object') {
    return 1
  }

  const root = (lexicalJson as Record<string, unknown>).root ?? lexicalJson
  const wordCount = countWordsInNode(root)

  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE))
}
