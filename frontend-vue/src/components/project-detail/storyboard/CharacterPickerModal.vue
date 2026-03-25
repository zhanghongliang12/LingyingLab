<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" @click.self="$emit('close')">
    <div class="bg-[var(--glass-bg-surface)] rounded-xl shadow-xl max-w-md w-full max-h-[70vh] flex flex-col">
      <div class="p-4 border-b border-[var(--glass-stroke-base)]">
        <h3 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('workspaceDetail.storyboardStage.panel.selectCharacter') }}</h3>
      </div>
      <div class="p-4 overflow-y-auto flex-1">
        <p v-if="characters.length === 0" class="py-6 text-center text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.storyboardStage.panel.noCharacterAssets') }}</p>
        <div v-else class="space-y-3">
          <div
            v-for="char in characters"
            :key="char.id"
            class="rounded-lg border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-muted)]/50 p-3"
          >
            <h5 class="text-sm font-medium text-[var(--glass-text-primary)] mb-2">{{ char.name }}</h5>
            <div class="flex flex-wrap gap-2">
              <template v-if="(char.appearances && char.appearances.length) > 0">
                <button
                  v-for="(app, idx) in char.appearances"
                  :key="app.id || idx"
                  type="button"
                  class="px-3 py-1.5 text-xs rounded-md transition-colors"
                  :class="isSelected(char.name, app.changeReason ?? defaultAppearanceLabel) ? 'bg-[var(--glass-tone-info-bg)] text-[var(--glass-tone-info-fg)]' : 'bg-[var(--glass-bg-surface)] text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]'"
                  :disabled="isSelected(char.name, app.changeReason ?? defaultAppearanceLabel)"
                  @click="select(char.name, app.changeReason ?? defaultAppearanceLabel)"
                >
                  {{ app.changeReason ?? defaultAppearanceLabel }}
                </button>
              </template>
              <button
                v-else
                type="button"
                class="px-3 py-1.5 text-xs rounded-md transition-colors"
                :class="isSelected(char.name, defaultAppearanceLabel) ? 'bg-[var(--glass-tone-info-bg)] text-[var(--glass-tone-info-fg)]' : 'bg-[var(--glass-bg-surface)] text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]'"
                :disabled="isSelected(char.name, defaultAppearanceLabel)"
                @click="select(char.name, defaultAppearanceLabel)"
              >
                {{ defaultAppearanceLabel }}
              </button>
            </div>
          </div>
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
import type { ProjectCharacter } from '@/composables/useProjectAssets'

const props = defineProps<{
  characters: ProjectCharacter[]
  currentCharacters: Array<{ name: string; appearance: string }>
}>()

const emit = defineEmits<{
  select: [name: string, appearance: string]
  close: []
}>()

const { t } = useI18n()
const defaultAppearanceLabel = t('workspaceDetail.storyboardStage.panel.defaultAppearance')

function isSelected(name: string, appearance: string): boolean {
  return props.currentCharacters?.some((c) => c.name === name && c.appearance === appearance) ?? false
}

function select(name: string, appearance: string): void {
  emit('select', name, appearance)
  emit('close')
}
</script>
