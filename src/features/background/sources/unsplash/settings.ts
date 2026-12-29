import { isNonEmptyString, isRecord } from '@/shared/lib/validation'

export interface UnsplashSettings {
  tags: string[]
  accessKey: string
}

export const UNSPLASH_DEFAULT_SETTINGS: UnsplashSettings = {
  tags: [],
  accessKey: '',
}

export function isUnsplashSettings(value: unknown): value is UnsplashSettings {
  if (!isRecord(value) || typeof value.accessKey !== 'string' || !Array.isArray(value.tags)) {
    return false
  }

  return value.tags.every(isNonEmptyString) && new Set(value.tags).size === value.tags.length
}
