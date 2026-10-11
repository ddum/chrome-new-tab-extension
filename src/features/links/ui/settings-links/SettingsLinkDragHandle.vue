<script lang="ts" setup>
import { GripVertical } from '@lucide/vue'
</script>

<template>
  <span
    class="
      link-drag-handle inline-flex cursor-grab items-center rounded p-1
      text-foreground-muted hover:bg-surface-muted
    "
    role="button"
    aria-label="Переместить"
  >
    <GripVertical :size="13" />
  </span>
</template>
