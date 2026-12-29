import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect } from 'vitest'
import { createApp } from 'vue'

import { BACKUP_VALIDATORS } from '@/app/settings-backup'
import { useBackgroundStore } from '@/features/background/model/store'
import { useLinksStore } from '@/features/links/model/store'
import { STORAGE_KEY } from '@/shared/config/app'

import { backupValidatorsKey, useSettingsBackup } from '../backup'

let backup: ReturnType<typeof useSettingsBackup>

const background = {
  url: 'new-url',
  source: 'unsplash',
  sources: {
    unsplash: { tags: ['nature'], accessKey: '' },
  },
}

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  const app = createApp({})
  app.provide(backupValidatorsKey, BACKUP_VALIDATORS)
  backup = app.runWithContext(useSettingsBackup)
})

afterEach(() => {
  localStorage.clear()
})

describe('резервное копирование настроек', () => {
  it('fromJson заменяет переданные секции', () => {
    const value = { background, links: { items: [] } }

    backup.fromJson(JSON.stringify(value))
    expect(backup.toJson()).toBe(JSON.stringify(value))
  })

  it('импорт фона сохраняет ссылки', () => {
    const backgroundStore = useBackgroundStore()
    const linksStore = useLinksStore()

    backgroundStore.setUrl('kept-url')
    linksStore.addLink('url', 'title')

    backup.fromJson(JSON.stringify({ background }))

    expect(backgroundStore.url).toBe('new-url')
    expect(backgroundStore.sources.unsplash.tags).toEqual(['nature'])
    expect(linksStore.items).toEqual([{ url: 'url', title: 'title' }])
  })

  it('импорт ссылок сохраняет фон и порядок ссылок из файла', () => {
    const backgroundStore = useBackgroundStore()
    backgroundStore.setUrl('kept-url')
    const items = [{ url: 'b', title: 'B' }, { url: 'a', title: 'A' }]
    backup.fromJson(JSON.stringify({ links: { items } }))

    expect(backgroundStore.url).toBe('kept-url')
    expect(useLinksStore().items).toEqual(items)
  })

  it.each([
    '{',
    'null',
    '[]',
    '{}',
    '{"link":[]}',
    '{"constructor":{}}',
    '{"links":null}',
    '{"links":{"items":[{"url":1,"title":"title"}]}}',
    '{"links":{"items":[{"url":"","title":"title"}]}}',
    '{"links":{"items":[{"url":"a","title":"  "}]}}',
    '{"links":{"items":[{"url":"a","title":"A"},{"url":"a","title":"B"}]}}',
    '{"background":{"url":"bad-url"}}',
    JSON.stringify({ background: { ...background, source: 'unknown' } }),
    JSON.stringify({ background: { ...background, sources: { unsplash: { tags: [] } } } }),
    JSON.stringify({ background, links: {} }),
    ...[[1], ['  '], ['a', 'a']].map(tags => JSON.stringify({
      background: { ...background, sources: { unsplash: { tags, accessKey: '' } } },
    })),
  ])('fromJson сохраняет текущие настройки при ошибке в %s', (contents) => {
    useBackgroundStore().setUrl('kept-url')
    useLinksStore().addLink('kept-link', 'title')
    const before = backup.toJson()
    const storedBefore = localStorage.getItem(STORAGE_KEY)

    expect(() => backup.fromJson(contents)).toThrow()
    expect(backup.toJson()).toBe(before)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(storedBefore)
  })
})
