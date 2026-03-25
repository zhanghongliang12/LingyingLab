<template>
  <div class="storyboard-stage-shell max-w-6xl space-y-5">
    <div class="flex items-center justify-between flex-wrap gap-4">
      <h2 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('workspaceDetail.stageStoryboard') }}</h2>
      <button type="button" class="next-stage-btn" @click="$emit('next')">
        {{ t('workspaceDetail.scriptStage.nextToVideos') }}
      </button>
    </div>

    <template v-if="!selectedEpisodeId">
      <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.episode') }} {{ t('workspaceDetail.loading') }}</p>
    </template>

    <div v-else-if="sbLoading && storyboards.length === 0" class="py-8 text-center text-[var(--glass-text-tertiary)]">
      {{ t('workspaceDetail.loading') }}
    </div>

    <template v-else-if="storyboards.length === 0">
      <p class="text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.storyboardStage.noStoryboards') }}</p>
    </template>

    <div v-else class="space-y-5">
      <p class="text-sm text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.storyboardStage.count', { count: storyboards.length }) }}</p>
      <div class="space-y-4">
        <div v-for="(sb, sbIdx) in storyboards" :key="sb.id" class="storyboard-group-card space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="group-badge">
              {{ t('workspaceDetail.storyboardStage.group') }} {{ sbIdx + 1 }}
            </span>
            <button
              type="button"
              class="delete-group-btn"
              :disabled="deletingGroupId === sb.id"
              @click="confirmDeleteGroup(sb)"
            >
              {{ t('workspaceDetail.storyboardStage.deleteGroup') }}
            </button>
          </div>
          <div class="flex flex-col gap-4">
            <StoryboardPanelCard
              v-for="(panel, pIdx) in (sb.panels || [])"
              :key="panel.id ?? pIdx"
              :panel="panel"
              :storyboard-id="sb.id"
              :project-id="projectId"
              :is-saving="savingPanelIds.has(panel.id ?? '')"
              :save-status="getSaveStatus(panel.id)"
              :save-error-message="saveErrorByPanelId[panel.id ?? ''] ?? null"
              :inserting="insertPanelState !== null"
              :varianting="variantingPanelId === (panel.id ?? '')"
              @update="(u) => onPanelUpdate(sb.id, panel, u)"
              @open-image-edit="editingPanel = { storyboardId: sb.id, panelIndex: panel.panelIndex ?? pIdx }"
              @open-character-picker="assetPickerPanel = { storyboardId: sb.id, panelId: panel.id ?? '', type: 'character' }"
              @open-location-picker="assetPickerPanel = { storyboardId: sb.id, panelId: panel.id ?? '', type: 'location' }"
              @remove-character="(i) => onRemoveCharacter(sb.id, panel, i)"
              @retry-save="() => savePanel(sb.id, panel)"
              @insert-after="openInsertModal(sb, panel, pIdx)"
              @variant="() => runPanelVariant(sb.id, panel)"
              @delete-panel="() => confirmDeletePanel(panel.id)"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Character / Location picker -->
    <CharacterPickerModal
      v-if="assetPickerPanel?.type === 'character'"
      :characters="projectAssets.characters"
      :current-characters="getPanelCharacters(assetPickerPanel.panelId)"
      @select="onSelectCharacter"
      @close="assetPickerPanel = null"
    />
    <LocationPickerModal
      v-if="assetPickerPanel?.type === 'location'"
      :locations="projectAssets.locations"
      :current-location="getPanelLocation(assetPickerPanel.panelId)"
      @select="onSelectLocation"
      @close="assetPickerPanel = null"
    />

    <!-- Image edit modal -->
    <ImageEditModal
      v-if="editingPanel"
      :project-id="projectId"
      @submit="onImageEditSubmit"
      @close="editingPanel = null"
    />

    <!-- Insert panel modal -->
    <InsertPanelModal
      v-if="insertPanelState"
      :open="true"
      :prev-panel-number="insertPanelState.prevPanelNumber"
      :next-panel-number="insertPanelState.nextPanelNumber"
      :inserting="insertingPanel"
      @close="insertPanelState = null"
      @submit="onInsertPanelSubmit"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'
import { useClips, useStoryboards, type StoryboardPanel } from '@/composables/useScriptStage'
import { useProjectAssets } from '@/composables/useProjectAssets'
import StoryboardPanelCard from './storyboard/StoryboardPanelCard.vue'
import CharacterPickerModal from './storyboard/CharacterPickerModal.vue'
import LocationPickerModal from './storyboard/LocationPickerModal.vue'
import ImageEditModal from './storyboard/ImageEditModal.vue'
import InsertPanelModal from './storyboard/InsertPanelModal.vue'
import type { PanelEditData } from './storyboard/PanelEditForm.vue'

const props = defineProps<{
  projectId: string
  selectedEpisodeId: string | null
}>()

defineEmits<{
  next: []
}>()

const { t } = useI18n()

const projectIdRef = computed(() => props.projectId)
const episodeIdRef = computed(() => props.selectedEpisodeId)

const { storyboards, loading: sbLoading, refetch: refetchStoryboards } = useStoryboards(projectIdRef, episodeIdRef)
const { characters: projectAssetsChars, locations: projectAssetsLocs } = useProjectAssets(projectIdRef)
const projectAssets = reactive({ characters: projectAssetsChars.value, locations: projectAssetsLocs.value })
watch(projectAssetsChars, (v) => { projectAssets.characters = v })
watch(projectAssetsLocs, (v) => { projectAssets.locations = v })

useClips(projectIdRef, episodeIdRef)

const editingPanel = ref<{ storyboardId: string; panelIndex: number } | null>(null)
const assetPickerPanel = ref<{ storyboardId: string; panelId: string; type: 'character' | 'location' } | null>(null)
const panelDrafts = ref<Record<string, Partial<PanelEditData>>>({})
const savingPanelIds = ref<Set<string>>(new Set())
const saveErrorByPanelId = ref<Record<string, string>>({})

const insertPanelState = ref<{
  storyboardId: string
  afterPanelIndex: number
  prevPanelNumber: number
  nextPanelNumber: number | null
} | null>(null)
const insertingPanel = ref(false)
const variantingPanelId = ref<string | null>(null)
const deletingGroupId = ref<string | null>(null)

let saveTimeout: ReturnType<typeof setTimeout> | null = null
const pendingSaves = ref<Set<string>>(new Set())

function getSaveStatus(panelId: string | undefined): 'idle' | 'saving' | 'error' {
  if (!panelId) return 'idle'
  if (savingPanelIds.value.has(panelId)) return 'saving'
  if (saveErrorByPanelId.value[panelId]) return 'error'
  return 'idle'
}

function getPanelCharacters(panelId: string): Array<{ name: string; appearance: string }> {
  const draft = panelDrafts.value[panelId]
  if (!draft?.characters) {
    const panel = findPanel(panelId)
    const raw = panel?.characters
    if (!raw || typeof raw !== 'string') return []
    try {
      const parsed = JSON.parse(raw) as Array<{ name?: string; appearance?: string }>
      return Array.isArray(parsed) ? parsed.map((c) => ({ name: c.name ?? '', appearance: c.appearance ?? '' })) : []
    } catch {
      return []
    }
  }
  try {
    const parsed = JSON.parse(draft.characters) as Array<{ name?: string; appearance?: string }>
    return Array.isArray(parsed) ? parsed.map((c) => ({ name: c.name ?? '', appearance: c.appearance ?? '' })) : []
  } catch {
    return []
  }
}

function getPanelLocation(panelId: string): string | null {
  const draft = panelDrafts.value[panelId]
  if (draft?.location !== undefined) return draft.location ?? null
  return findPanel(panelId)?.location ?? null
}

function findPanel(panelId: string): StoryboardPanel | undefined {
  for (const sb of storyboards.value) {
    const p = sb.panels?.find((pan) => pan.id === panelId)
    if (p) return p
  }
  return undefined
}

function findPanelAndStoryboard(panelId: string): { panel: StoryboardPanel; storyboardId: string } | null {
  for (const sb of storyboards.value) {
    const p = sb.panels?.find((pan) => pan.id === panelId)
    if (p) return { panel: p, storyboardId: sb.id }
  }
  return null
}

function onPanelUpdate(storyboardId: string, panel: StoryboardPanel, updates: Partial<PanelEditData>): void {
  const id = panel.id ?? ''
  if (!id) return
  panelDrafts.value[id] = { ...panelDrafts.value[id], ...updates }
  scheduleSave(id, storyboardId, panel)
}

function scheduleSave(panelId: string, storyboardId: string, panel: StoryboardPanel): void {
  pendingSaves.value.add(panelId)
  if (saveTimeout) clearTimeout(saveTimeout)
  saveTimeout = setTimeout(() => {
    const ids = [...pendingSaves.value]
    pendingSaves.value.clear()
    saveTimeout = null
    ids.forEach((id) => {
      const found = findPanelAndStoryboard(id)
      if (found) savePanel(found.storyboardId, found.panel)
    })
  }, 600)
}

async function savePanel(storyboardId: string, panel: StoryboardPanel): Promise<void> {
  const panelId = panel.id ?? ''
  if (!panelId) return
  const draft = panelDrafts.value[panelId] ?? {}
  const merged = {
    storyboardId,
    panelIndex: panel.panelIndex ?? 0,
    panelNumber: draft.panelNumber ?? panel.panelNumber ?? null,
    shotType: draft.shotType ?? panel.shotType ?? null,
    cameraMove: draft.cameraMove ?? panel.cameraMove ?? null,
    description: draft.description ?? panel.description ?? null,
    location: draft.location ?? panel.location ?? null,
    characters: draft.characters !== undefined ? draft.characters : panel.characters ?? null,
    videoPrompt: draft.videoPrompt ?? panel.videoPrompt ?? null,
  }

  savingPanelIds.value = new Set(savingPanelIds.value).add(panelId)
  saveErrorByPanelId.value = { ...saveErrorByPanelId.value, [panelId]: '' }
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/panel/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(merged),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      saveErrorByPanelId.value = { ...saveErrorByPanelId.value, [panelId]: (data.detail as string) || (data.message as string) || t('workspaceDetail.storyboardStage.panel.saveFailed') }
      return
    }
    delete saveErrorByPanelId.value[panelId]
    delete panelDrafts.value[panelId]
    await refetchStoryboards()
  } finally {
    const next = new Set(savingPanelIds.value)
    next.delete(panelId)
    savingPanelIds.value = next
  }
}

function onRemoveCharacter(storyboardId: string, panel: StoryboardPanel, index: number): void {
  const id = panel.id ?? ''
  if (!id) return
  const list = getPanelCharacters(id)
  list.splice(index, 1)
  panelDrafts.value[id] = { ...panelDrafts.value[id], characters: JSON.stringify(list) }
  scheduleSave(id, storyboardId, panel)
}

function onSelectCharacter(name: string, appearance: string): void {
  const picker = assetPickerPanel.value
  if (!picker || picker.type !== 'character') return
  const list = getPanelCharacters(picker.panelId)
  list.push({ name, appearance })
  panelDrafts.value[picker.panelId] = { ...panelDrafts.value[picker.panelId], characters: JSON.stringify(list) }
  const found = findPanelAndStoryboard(picker.panelId)
  if (found) scheduleSave(picker.panelId, found.storyboardId, found.panel)
  assetPickerPanel.value = null
}

function onSelectLocation(name: string): void {
  const picker = assetPickerPanel.value
  if (!picker || picker.type !== 'location') return
  panelDrafts.value[picker.panelId] = { ...panelDrafts.value[picker.panelId], location: name }
  const found = findPanelAndStoryboard(picker.panelId)
  if (found) scheduleSave(picker.panelId, found.storyboardId, found.panel)
  assetPickerPanel.value = null
}

async function onImageEditSubmit(prompt: string, images: string[], assets: Array<{ id: string; name: string; type: 'character' | 'location'; imageUrl?: string | null }>): Promise<void> {
  if (!editingPanel.value) return
  const { storyboardId, panelIndex } = editingPanel.value
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/modify-storyboard-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storyboardId,
        panelIndex,
        modifyPrompt: prompt,
        extraImageUrls: images,
        selectedAssets: assets,
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert((data.detail as string) || (data.message as string) || '修图提交失败')
      return
    }
    editingPanel.value = null
    await refetchStoryboards()
  } catch (e) {
    alert(e instanceof Error ? e.message : '修图提交失败')
  }
}

function openInsertModal(
  sb: { id: string; panels?: StoryboardPanel[] },
  panel: StoryboardPanel,
  pIdx: number
): void {
  const panels = sb.panels ?? []
  const next = panels[pIdx + 1]
  insertPanelState.value = {
    storyboardId: sb.id,
    afterPanelIndex: panel.panelIndex ?? pIdx,
    prevPanelNumber: panel.panelNumber ?? (panel.panelIndex ?? pIdx) + 1,
    nextPanelNumber: next != null ? (next.panelNumber ?? (next.panelIndex ?? pIdx + 1) + 1) : null,
  }
}

async function onInsertPanelSubmit(_userInput: string): Promise<void> {
  const state = insertPanelState.value
  if (!state || !props.selectedEpisodeId) return
  insertingPanel.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/insert-panel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        episodeId: props.selectedEpisodeId,
        storyboardId: state.storyboardId,
        afterPanelIndex: state.afterPanelIndex,
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert((data.detail as string) || (data.message as string) || '插入失败')
      return
    }
    insertPanelState.value = null
    await refetchStoryboards()
  } finally {
    insertingPanel.value = false
  }
}

async function runPanelVariant(storyboardId: string, panel: StoryboardPanel): Promise<void> {
  const panelId = panel.id
  if (!panelId) return
  variantingPanelId.value = panelId
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/panel-variant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storyboardId,
        insertAfterPanelId: panelId,
        sourcePanelId: panelId,
        variant: { video_prompt: panel.videoPrompt ?? '' },
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert((data.detail as string) || (data.message as string) || '生成变体失败')
      return
    }
    await refetchStoryboards()
  } finally {
    variantingPanelId.value = null
  }
}

function confirmDeletePanel(panelId: string | undefined): void {
  if (!panelId) return
  if (!window.confirm(t('workspaceDetail.storyboardStage.confirmDeletePanel'))) return
  void deletePanel(panelId)
}

async function deletePanel(panelId: string): Promise<void> {
  try {
    const res = await apiFetch(
      `/api/novel-promotion/${props.projectId}/panel?panelId=${encodeURIComponent(panelId)}`,
      { method: 'DELETE' }
    )
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert((data.detail as string) || (data.message as string) || '删除失败')
      return
    }
    await refetchStoryboards()
  } catch (e) {
    alert(e instanceof Error ? e.message : '删除失败')
  }
}

function confirmDeleteGroup(sb: { id: string; panels?: StoryboardPanel[] }): void {
  if (!window.confirm(t('workspaceDetail.storyboardStage.confirmDeleteGroup'))) return
  void deleteGroup(sb.id)
}

async function deleteGroup(storyboardId: string): Promise<void> {
  deletingGroupId.value = storyboardId
  try {
    const res = await apiFetch(
      `/api/novel-promotion/${props.projectId}/storyboard-group?storyboardId=${encodeURIComponent(storyboardId)}`,
      { method: 'DELETE' }
    )
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      alert((data.detail as string) || (data.message as string) || '删除分镜组失败')
      return
    }
    await refetchStoryboards()
  } finally {
    deletingGroupId.value = null
  }
}
</script>

<style scoped>
.storyboard-stage-shell {
  border-radius: 1rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  padding: 1rem;
}

.storyboard-group-card {
  border-radius: 0.9rem;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  padding: 0.75rem;
}

.group-badge {
  font-size: 0.75rem;
  line-height: 1;
  font-weight: 500;
  color: #0369a1;
  background: #e0f2fe;
  border: 1px solid #bae6fd;
  border-radius: 9999px;
  padding: 0.35rem 0.65rem;
}

.next-stage-btn {
  border: 1px solid #93c5fd;
  border-radius: 9999px;
  padding: 0.45rem 0.9rem;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 0.875rem;
  font-weight: 500;
}

.delete-group-btn {
  border: 1px solid #fecaca;
  border-radius: 9999px;
  padding: 0.35rem 0.75rem;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 0.75rem;
}
</style>
