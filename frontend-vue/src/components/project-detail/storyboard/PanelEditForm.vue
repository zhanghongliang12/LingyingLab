<template>
  <div class="space-y-2">
    <div v-if="saveStatus === 'saving' || isSaving" class="text-xs text-[var(--glass-tone-info-fg)] flex items-center gap-1">
      <span class="inline-block w-2 h-2 rounded-full bg-current animate-pulse" />{{ t('workspaceDetail.storyboardStage.panel.saving') }}
    </div>
    <div v-else-if="saveStatus === 'error'" class="flex flex-wrap items-center gap-2">
      <span class="text-xs text-red-600">{{ saveErrorMessage || t('workspaceDetail.storyboardStage.panel.saveFailed') }}</span>
      <button v-if="saveStatus === 'error'" type="button" class="glass-btn-base glass-btn-soft px-2 py-1 text-xs" @click="emit('retrySave')">{{ t('workspaceDetail.storyboardStage.panel.retrySave') }}</button>
    </div>

    <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div>
        <label class="block text-xs font-medium text-[var(--glass-text-secondary)] mb-0.5">{{ t('workspaceDetail.storyboardStage.panel.shotType') }}</label>
        <input
          :value="panelData.shotType ?? ''"
          class="glass-input-base w-full px-2 py-1.5 text-sm"
          :placeholder="t('workspaceDetail.storyboardStage.panel.shotTypePlaceholder')"
          @input="emit('update', { shotType: ($event.target as HTMLInputElement).value || null })"
        />
      </div>
      <div>
        <label class="block text-xs font-medium text-[var(--glass-text-secondary)] mb-0.5">{{ t('workspaceDetail.storyboardStage.panel.cameraMove') }}</label>
        <input
          :value="panelData.cameraMove ?? ''"
          class="glass-input-base w-full px-2 py-1.5 text-sm"
          :placeholder="t('workspaceDetail.storyboardStage.panel.cameraMovePlaceholder')"
          @input="emit('update', { cameraMove: ($event.target as HTMLInputElement).value || null })"
        />
      </div>
    </div>

    <div>
      <label class="block text-xs font-medium text-[var(--glass-text-secondary)] mb-0.5">{{ t('workspaceDetail.storyboardStage.panel.sceneDescription') }}</label>
      <textarea
        :value="panelData.description ?? ''"
        class="glass-input-base w-full px-2 py-1.5 text-sm resize-none"
        rows="2"
        @input="emit('update', { description: ($event.target as HTMLTextAreaElement).value || null })"
      />
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <label class="block text-xs font-medium text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.storyboardStage.panel.location') }}</label>
      <input
        :value="panelData.location ?? ''"
        class="glass-input-base flex-1 min-w-0 px-2 py-1.5 text-sm"
        :placeholder="t('workspaceDetail.storyboardStage.panel.locationPlaceholder')"
        @input="emit('update', { location: ($event.target as HTMLInputElement).value || null })"
      />
      <button type="button" class="glass-btn-base glass-btn-soft px-2 py-1.5 text-xs" @click="emit('openLocationPicker')">{{ t('workspaceDetail.storyboardStage.panel.selectLocation') }}</button>
    </div>

    <div>
      <div class="flex items-center gap-2 mb-0.5">
        <span class="text-xs font-medium text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.storyboardStage.panel.characters') }}</span>
        <button type="button" class="glass-btn-base glass-btn-soft px-2 py-1 text-xs" @click="emit('openCharacterPicker')">{{ t('workspaceDetail.storyboardStage.panel.selectCharacter') }}</button>
      </div>
      <div v-if="charactersList.length > 0" class="flex flex-wrap gap-1">
        <span
          v-for="(c, i) in charactersList"
          :key="i"
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--glass-bg-muted)] text-xs text-[var(--glass-text-secondary)]"
        >
          {{ c.name }}{{ c.appearance ? ` (${c.appearance})` : '' }}
          <button type="button" class="hover:text-red-600" @click="emit('removeCharacter', i)">×</button>
        </span>
      </div>
    </div>

    <div>
      <label class="block text-xs font-medium text-[var(--glass-text-secondary)] mb-0.5">{{ t('workspaceDetail.storyboardStage.panel.videoPrompt') }}</label>
      <textarea
        :value="panelData.videoPrompt ?? ''"
        class="glass-input-base w-full px-2 py-1.5 text-sm resize-none"
        rows="2"
        :placeholder="t('workspaceDetail.storyboardStage.panel.videoPromptPlaceholder')"
        @input="emit('update', { videoPrompt: ($event.target as HTMLTextAreaElement).value || null })"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export interface PanelEditData {
  id?: string
  panelIndex: number
  panelNumber?: number | null
  shotType?: string | null
  cameraMove?: string | null
  description?: string | null
  location?: string | null
  characters?: string | null
  videoPrompt?: string | null
}

const props = defineProps<{
  panelData: PanelEditData
  isSaving?: boolean
  saveStatus?: 'idle' | 'saving' | 'error'
  saveErrorMessage?: string | null
}>()

const emit = defineEmits<{
  update: [updates: Partial<PanelEditData>]
  openCharacterPicker: []
  openLocationPicker: []
  removeCharacter: [index: number]
  removeLocation: []
  retrySave: []
}>()

const { t } = useI18n()

const charactersList = computed(() => {
  const raw = props.panelData.characters
  if (!raw || typeof raw !== 'string') return []
  try {
    const parsed = JSON.parse(raw) as Array<{ name?: string; appearance?: string }>
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
})
</script>
