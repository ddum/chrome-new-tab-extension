import { isNonEmptyString, isRecord } from '@/shared/lib/validation'

import type { LinksValue } from './types'

export function isLinksValue(value: unknown): value is LinksValue {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    return false
  }

  const urls = new Set<string>()
  for (const item of value.items) {
    if (!isRecord(item) || !isNonEmptyString(item.url) || !isNonEmptyString(item.title)) {
      return false
    }
    if (urls.has(item.url)) {
      return false
    }
    urls.add(item.url)
  }
  return true
}
