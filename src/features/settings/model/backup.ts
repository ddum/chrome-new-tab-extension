import type { InjectionKey } from 'vue'

import { inject } from 'vue'

import type { AppValue } from '@/shared/model/app-snapshot/types'

import { isRecord } from '@/shared/lib/validation'
import { useAppSnapshot } from '@/shared/model/app-snapshot/useAppSnapshot'

export type BackupValidators = {
  [Key in keyof AppValue]: (value: unknown) => value is AppValue[Key]
}

export const backupValidatorsKey: InjectionKey<BackupValidators> = Symbol('backupValidators')

function isBackup(value: unknown, validators: BackupValidators): value is Partial<AppValue> {
  if (!isRecord(value)) {
    return false
  }

  const sections = Object.entries(value)
  return sections.length > 0 && sections.every(([key, section]) =>
    Object.hasOwn(validators, key) && validators[key as keyof AppValue](section),
  )
}

export function useSettingsBackup() {
  const validators = inject(backupValidatorsKey)
  if (!validators) {
    throw new Error('Backup validators are not provided')
  }

  const appValue = useAppSnapshot()

  function toJson() {
    return JSON.stringify(appValue.value)
  }

  const fromJson = (contents: string) => {
    const parsed: unknown = JSON.parse(contents)
    if (!isBackup(parsed, validators)) {
      throw new Error('Некорректный файл настроек')
    }

    appValue.value = { ...appValue.value, ...parsed }
  }

  return {
    toJson,
    fromJson,
  }
}
