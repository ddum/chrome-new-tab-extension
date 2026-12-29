<script lang="ts" setup>
import { Download, Upload } from '@lucide/vue'
import { shallowRef } from 'vue'

import { useSettingsTransfer } from '@/features/settings/model/useSettingsTransfer'
import { Button } from '@/shared/ui/button'

const { importSettings, exportSettings } = useSettingsTransfer()
const importError = shallowRef(false)

async function handleImport() {
  importError.value = false
  try {
    await importSettings()
  }
  catch {
    importError.value = true
  }
}
</script>

<template>
  <Button variant="outline" @click="handleImport">
    <Upload :size="14" />
    Импорт
  </Button>
  <Button variant="outline" @click="exportSettings">
    <Download :size="14" />
    Экспорт
  </Button>
  <p v-if="importError" role="alert">
    Не удалось импортировать настройки. Проверьте формат файла.
  </p>
</template>
