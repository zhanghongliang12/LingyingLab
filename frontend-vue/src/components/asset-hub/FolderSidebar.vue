<template>
  <div class="w-56 flex-shrink-0">
    <div class="glass-surface p-4 rounded-xl">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-medium text-[var(--glass-text-secondary)]">{{ t('assetHub.folders') }}</h3>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary h-8 w-8 rounded-full flex items-center justify-center"
          :title="t('assetHub.newFolder')"
          @click="$emit('create')"
        >
          <span class="text-lg leading-none">+</span>
        </button>
      </div>
      <div class="space-y-1">
        <button
          type="button"
          class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm transition-colors"
          :class="selectedFolderId === null ? 'bg-[var(--glass-tone-info-bg)] text-[var(--glass-tone-info-fg)]' : 'text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]'"
          @click="$emit('select', null)"
        >
          <span class="truncate">{{ t('assetHub.allAssets') }}</span>
        </button>
        <div
          v-for="folder in folders"
          :key="folder.id"
          class="group flex items-center gap-2 px-3 py-2 rounded-lg transition-colors"
          :class="selectedFolderId === folder.id ? 'bg-[var(--glass-tone-info-bg)] text-[var(--glass-tone-info-fg)]' : 'text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]'"
        >
          <button
            type="button"
            class="flex-1 flex items-center gap-2 text-left text-sm min-w-0"
            @click="$emit('select', folder.id)"
          >
            <span class="truncate">{{ folder.name }}</span>
          </button>
          <div class="hidden group-hover:flex items-center gap-0.5">
            <button
              type="button"
              class="glass-btn-base glass-btn-soft h-6 w-6 rounded flex items-center justify-center text-xs"
              :title="t('assetHub.editFolder')"
              @click.stop="$emit('edit', folder)"
            >
              ✎
            </button>
            <button
              type="button"
              class="glass-btn-base glass-btn-soft h-6 w-6 rounded flex items-center justify-center text-xs text-red-600"
              :title="t('assetHub.deleteFolder')"
              @click.stop="$emit('delete', folder.id)"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { GlobalFolder } from '@/composables/useGlobalAssets'

defineProps<{
  folders: GlobalFolder[]
  selectedFolderId: string | null
}>()

defineEmits<{
  select: [folderId: string | null]
  create: []
  edit: [folder: GlobalFolder]
  delete: [folderId: string]
}>()

const { t } = useI18n()
</script>
