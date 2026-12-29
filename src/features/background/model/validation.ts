import { isRecord } from '@/shared/lib/validation'

import type { BackgroundValue } from './types'

import { isUnsplashSettings } from '../sources/unsplash/settings'

export function isBackgroundValue(value: unknown): value is BackgroundValue {
  return isRecord(value)
    && typeof value.url === 'string'
    && value.source === 'unsplash'
    && isRecord(value.sources)
    && isUnsplashSettings(value.sources.unsplash)
}
