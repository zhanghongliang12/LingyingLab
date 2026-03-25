<template>
  <div class="panel-row-card">
    <div class="panel-preview-wrap">
      <div class="panel-preview">
        <img
          v-if="panel.imageUrl"
          :src="panel.imageUrl"
          :alt="'Panel ' + (panel.panelIndex + 1)"
          class="w-full h-full object-cover"
        />
        <span v-else class="text-sm text-[var(--glass-text-tertiary)]">{{ panel.panelIndex + 1 }}</span>
      </div>
      <div class="panel-index-badge">#{{ panel.panelNumber ?? panel.panelIndex + 1 }}</div>
    </div>

    <div class="panel-main-content">
      <PanelEditForm
        :panel-data="localData"
        :is-saving="isSaving"
        :save-status="saveStatus"
        :save-error-message="saveErrorMessage"
        @update="onFormUpdate"
        @open-character-picker="$emit('openCharacterPicker')"
        @open-location-picker="$emit('openLocationPicker')"
        @remove-character="(i) => $emit('removeCharacter', i)"
        @retry-save="$emit('retrySave')"
      />
    </div>

    <div class="panel-action-column">
      <div class="panel-action-grid">
        <button
          type="button"
          class="panel-action-btn"
          :disabled="!panel.imageUrl"
          @click="$emit('openImageEdit')"
        >
          {{ t('workspaceDetail.storyboardStage.panel.modifyImage') }}
        </button>
        <button
          type="button"
          class="panel-action-btn"
          :disabled="inserting || varianting"
          @click="$emit('insertAfter')"
        >
          {{ t('workspaceDetail.storyboardStage.insertAfter') }}
        </button>
        <button
          type="button"
          class="panel-action-btn panel-action-btn-accent"
          :disabled="varianting"
          @click="$emit('variant')"
        >
          {{ varianting ? t('workspaceDetail.storyboardStage.generatingVariant') : t('workspaceDetail.storyboardStage.panelVariant') }}
        </button>
        <button
          type="button"
          class="panel-action-btn panel-action-btn-danger"
          @click="$emit('deletePanel')"
        >
          {{ t('workspaceDetail.storyboardStage.deletePanel') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import PanelEditForm from './PanelEditForm.vue'
import type { PanelEditData } from './PanelEditForm.vue'
import type { StoryboardPanel } from '@/composables/useScriptStage'

const props = defineProps<{
  panel: StoryboardPanel
  storyboardId: string
  projectId: string
  isSaving?: boolean
  saveStatus?: 'idle' | 'saving' | 'error'
  saveErrorMessage?: string | null
  inserting?: boolean
  varianting?: boolean
}>()

const emit = defineEmits<{
  update: [data: Partial<PanelEditData>]
  openImageEdit: []
  openCharacterPicker: []
  openLocationPicker: []
  removeCharacter: [index: number]
  retrySave: []
  insertAfter: []
  variant: []
  deletePanel: []
}>()

const { t } = useI18n()

const localData = ref<PanelEditData>(panelToEditData(props.panel))

watch(
  () => props.panel,
  (p) => {
    localData.value = panelToEditData(p)
  },
  { deep: true }
)

function panelToEditData(p: StoryboardPanel): PanelEditData {
  return {
    id: p.id,
    panelIndex: p.panelIndex ?? 0,
    panelNumber: p.panelNumber ?? null,
    shotType: p.shotType ?? null,
    cameraMove: p.cameraMove ?? null,
    description: p.description ?? null,
    location: p.location ?? null,
    characters: p.characters ?? null,
    videoPrompt: p.videoPrompt ?? null,
  }
}

function onFormUpdate(updates: Partial<PanelEditData>): void {
  localData.value = { ...localData.value, ...updates }
  emit('update', updates)
}
</script>

<style scoped>
.panel-row-card {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr) 130px;
  gap: 0.7rem;
  border-radius: 0.8rem;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  padding: 0.65rem;
}

.panel-preview-wrap {
  position: relative;
}

.panel-preview {
  aspect-ratio: 9 / 16;
  width: 100%;
  max-height: 170px;
  border-radius: 0.6rem;
  overflow: hidden;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.panel-index-badge {
  position: absolute;
  left: 0.5rem;
  top: 0.5rem;
  border-radius: 9999px;
  background: rgba(30, 41, 59, 0.72);
  color: #f8fafc;
  font-size: 0.7rem;
  line-height: 1;
  padding: 0.3rem 0.55rem;
}

.panel-main-content {
  min-width: 0;
}

.panel-action-column {
  display: flex;
}

.panel-action-grid {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  width: 100%;
}

.panel-action-btn {
  border: 1px solid #dbe5f0;
  border-radius: 9999px;
  padding: 0.35rem 0.55rem;
  background: #f8fafc;
  color: #475569;
  font-size: 0.75rem;
  line-height: 1.1;
  transition: transform 120ms ease, box-shadow 120ms ease, opacity 120ms ease;
}

.panel-action-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(100, 116, 139, 0.18);
}

.panel-action-btn-accent {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1d4ed8;
}

.panel-action-btn-danger {
  background: #fef2f2;
  border-color: #fecaca;
  color: #b91c1c;
}

.panel-action-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (max-width: 1100px) {
  .panel-row-card {
    grid-template-columns: 1fr;
  }

  .panel-preview {
    max-height: 180px;
  }

  .panel-action-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
