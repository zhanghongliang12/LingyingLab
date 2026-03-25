<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" @click.self="$emit('close')">
    <div class="bg-[var(--glass-bg-surface)] rounded-xl shadow-xl max-w-md w-full max-h-[70vh] flex flex-col">
      <div class="p-4 border-b border-[var(--glass-stroke-base)]">
        <h3 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('workspaceDetail.storyboardStage.panel.selectLocation') }}</h3>
      </div>
      <div class="p-4 overflow-y-auto flex-1">
        <p v-if="locations.length === 0" class="py-6 text-center text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.storyboardStage.panel.noLocationAssets') }}</p>
        <div v-else class="grid grid-cols-2 gap-3">
          <button
            v-for="loc in locations"
            :key="loc.id"
            type="button"
            class="rounded-lg border px-3 py-3 text-left transition-colors"
            :class="currentLocation === loc.name ? 'border-[var(--glass-tone-info-fg)] bg-[var(--glass-tone-info-bg)] text-[var(--glass-tone-info-fg)]' : 'border-[var(--glass-stroke-base)] bg-[var(--glass-bg-muted)]/50 text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]'"
            @click="select(loc.name)"
          >
            <span class="font-medium text-[var(--glass-text-primary)]">{{ loc.name }}</span>
            <span v-if="currentLocation === loc.name" class="block text-xs mt-1">{{ t('workspaceDetail.storyboardStage.panel.selected') }}</span>
          </button>
        </div>
      </div>
      <div class="p-4 border-t border-[var(--glass-stroke-base)]">
        <button type="button" class="glass-btn-base glass-btn-soft w-full" @click="$emit('close')">{{ t('common.cancel') }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { ProjectLocation } from '@/composables/useProjectAssets'

defineProps<{
  locations: ProjectLocation[]
  currentLocation: string | null
}>()

const emit = defineEmits<{
  select: [name: string]
  close: []
}>()

const { t } = useI18n()

function select(name: string): void {
  emit('select', name)
  emit('close')
}
</script>
