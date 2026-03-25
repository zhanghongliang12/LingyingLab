<template>
  <div class="glass-surface p-6 rounded-xl max-w-5xl space-y-6">
    <div class="flex items-center justify-between flex-wrap gap-4">
      <h2 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('workspaceDetail.videosStage.title') }}</h2>
      <div class="flex gap-2">
        <button type="button" class="glass-btn-base glass-btn-soft px-4 py-2" @click="$emit('back')">
          {{ t('workspaceDetail.videosStage.backToStoryboard') }}
        </button>
      </div>
    </div>

    <template v-if="!selectedEpisodeId">
      <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.episode') }} {{ t('workspaceDetail.loading') }}</p>
    </template>

    <template v-else>
      <p v-if="!videoModel" class="text-[var(--glass-tone-warning-fg)]">{{ t('workspaceDetail.videosStage.noVideoModel') }}</p>

      <div class="flex flex-wrap gap-3 mb-4">
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2"
          :disabled="!videoModel || generating"
          @click="runGenerateAll"
        >
          {{ generating ? t('workspaceDetail.videosStage.generating') : t('workspaceDetail.videosStage.generateAll') }}
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-soft px-4 py-2"
          :disabled="loadingUrls"
          @click="fetchVideoUrls"
        >
          {{ loadingUrls ? t('workspaceDetail.loading') : t('workspaceDetail.videosStage.getList') }}
        </button>
      </div>

      <p v-if="submitMessage" class="text-sm text-[var(--glass-tone-info-fg)]">{{ submitMessage }}</p>
      <p v-if="videosError" class="text-sm text-red-600">{{ videosError }}</p>

      <!-- Panel list: 口型 + 首尾帧 -->
      <div v-if="sbLoading && flatPanels.length === 0" class="py-4 text-[var(--glass-text-tertiary)]">
        {{ t('workspaceDetail.loading') }}
      </div>
      <div v-else-if="flatPanels.length > 0" class="space-y-4">
        <p class="text-sm font-medium text-[var(--glass-text-primary)]">
          {{ t('workspaceDetail.videosStage.listCount', { count: flatPanels.length }) }} · 按镜编辑提示词、首尾帧与口型
        </p>
        <div
          v-for="(item, idx) in flatPanels"
          :key="item.panelKey"
          class="border border-[var(--glass-stroke-default)] rounded-lg p-4 space-y-3 bg-[var(--glass-bg-subtle)]"
        >
          <div class="flex items-center gap-2 text-sm font-medium text-[var(--glass-text-primary)]">
            {{ t('workspaceDetail.videosStage.panelLabel', { index: idx + 1 }) }}
            <span v-if="item.panel.storyboardId" class="text-[var(--glass-text-tertiary)]">({{ item.panel.storyboardId.slice(0, 8) }}-{{ item.panel.panelIndex }})</span>
          </div>

          <div class="flex gap-4 flex-wrap">
            <div class="w-40 shrink-0 rounded overflow-hidden bg-[var(--glass-bg-muted)] aspect-video">
              <img
                v-if="item.panel.imageUrl"
                :src="item.panel.imageUrl"
                :alt="'Panel ' + (idx + 1)"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex items-center justify-center text-[var(--glass-text-tertiary)] text-xs">无图</div>
            </div>
            <div class="flex-1 min-w-0 space-y-2">
              <div>
                <label class="block text-xs text-[var(--glass-text-tertiary)] mb-1">{{ t('workspaceDetail.videosStage.videoPrompt') }}</label>
                <textarea
                  v-model="item.localVideoPrompt"
                  class="glass-input w-full text-sm min-h-[60px]"
                  :placeholder="t('workspaceDetail.videosStage.videoPrompt')"
                />
                <button
                  type="button"
                  class="glass-btn-base glass-btn-soft mt-1 text-xs px-2 py-1"
                  :disabled="item.savingPrompt || !item.panel.id"
                  @click="savePanelPrompt(item, 'videoPrompt')"
                >
                  {{ item.savingPrompt ? t('workspaceDetail.videosStage.saving') : t('workspaceDetail.videosStage.savePrompt') }}
                </button>
                <span v-if="item.savedHint" class="ml-2 text-xs text-[var(--glass-tone-info-fg)]">{{ item.savedHint }}</span>
              </div>
              <div>
                <label class="block text-xs text-[var(--glass-text-tertiary)] mb-1">{{ t('workspaceDetail.videosStage.firstLastFramePrompt') }}</label>
                <textarea
                  v-model="item.localFirstLastFramePrompt"
                  class="glass-input w-full text-sm min-h-[50px]"
                  :placeholder="t('workspaceDetail.videosStage.firstLastFramePrompt')"
                />
                <button
                  type="button"
                  class="glass-btn-base glass-btn-soft mt-1 text-xs px-2 py-1"
                  :disabled="item.savingPrompt || !item.panel.id"
                  @click="savePanelPrompt(item, 'firstLastFramePrompt')"
                >
                  {{ item.savingPrompt ? t('workspaceDetail.videosStage.saving') : t('workspaceDetail.videosStage.savePrompt') }}
                </button>
              </div>
              <div class="flex flex-wrap gap-2 items-center">
                <button
                  type="button"
                  class="glass-btn-base glass-btn-soft text-xs px-2 py-1"
                  :disabled="!item.panel.id || togglingLink.has(item.panelKey)"
                  @click="toggleLink(item)"
                >
                  {{ item.panel.linkedToNextPanel ? t('workspaceDetail.videosStage.unlink') : t('workspaceDetail.videosStage.linkToNext') }}
                </button>
                <input
                  v-if="videoModel"
                  v-model="item.localVideoModel"
                  type="text"
                  class="glass-input text-xs w-48 py-1"
                  :placeholder="t('workspaceDetail.videosStage.panelVideoModelPlaceholder')"
                />
                <button
                  v-if="item.panel.linkedToNextPanel && item.nextPanel"
                  type="button"
                  class="glass-btn-base glass-btn-primary text-xs px-2 py-1"
                  :disabled="!effectiveVideoModel(item) || generatingFirstLast.has(item.panelKey)"
                  @click="generateFirstLastFrame(item)"
                >
                  {{ generatingFirstLast.has(item.panelKey) ? t('workspaceDetail.videosStage.generatingFirstLast') : t('workspaceDetail.videosStage.generateFirstLast') }}
                </button>
              </div>
            </div>
          </div>

          <!-- Video / Lip sync -->
          <div class="flex gap-4 flex-wrap items-start">
            <div class="w-40 shrink-0 rounded overflow-hidden bg-black aspect-video">
              <video
                v-if="displayVideoUrl(item)"
                :key="displayVideoUrl(item)"
                :src="displayVideoUrl(item) ?? ''"
                controls
                class="w-full h-full object-contain"
              />
              <div v-else class="w-full h-full flex items-center justify-center text-[var(--glass-text-tertiary)] text-xs">无视频</div>
            </div>
            <div class="flex-1 min-w-0 space-y-2">
              <div class="flex gap-2 items-center">
                <button
                  type="button"
                  class="glass-btn-base text-xs px-2 py-1"
                  :class="item.showLipSyncVideo ? 'glass-btn-primary' : 'glass-btn-soft'"
                  :disabled="!item.panel.lipSyncVideoUrl"
                  @click="item.showLipSyncVideo = true"
                >
                  {{ t('workspaceDetail.videosStage.showLipSync') }}
                </button>
                <button
                  type="button"
                  class="glass-btn-base text-xs px-2 py-1"
                  :class="!item.showLipSyncVideo ? 'glass-btn-primary' : 'glass-btn-soft'"
                  @click="item.showLipSyncVideo = false"
                >
                  {{ t('workspaceDetail.videosStage.showOriginal') }}
                </button>
              </div>
              <div v-if="matchedVoiceLines(item).length > 1" class="flex flex-wrap items-center gap-2">
                <label class="text-xs text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.videosStage.pickVoiceLine') }}</label>
                <select
                  :value="item.selectedVoiceLineId ?? matchedVoiceLines(item)[0]?.id"
                  class="glass-input text-xs py-1 pr-6"
                  @change="(e) => { item.selectedVoiceLineId = (e.target as HTMLSelectElement).value }"
                >
                  <option v-for="vl in matchedVoiceLines(item)" :key="vl.id" :value="vl.id">
                    {{ vl.speaker }}: {{ (vl.content || '').slice(0, 30) }}{{ (vl.content || '').length > 30 ? '…' : '' }}
                  </option>
                </select>
              </div>
              <button
                type="button"
                class="glass-btn-base glass-btn-soft text-xs px-2 py-1"
                :disabled="!item.panel.videoUrl || matchedVoiceLines(item).length === 0 || lipSyncing.has(item.panelKey)"
                @click="runLipSync(item)"
              >
                {{ lipSyncing.has(item.panelKey) ? t('workspaceDetail.videosStage.lipSyncing') : t('workspaceDetail.videosStage.lipSync') }}
              </button>
              <p v-if="item.panel.videoUrl && matchedVoiceLines(item).length === 0" class="text-xs text-[var(--glass-tone-warning-fg)]">
                {{ t('workspaceDetail.videosStage.noVoiceLine') }}
              </p>
              <p v-if="item.lipSyncError" class="text-xs text-red-600">{{ item.lipSyncError }}</p>
            </div>
          </div>
        </div>
      </div>

      <div v-if="videoList.length > 0" class="space-y-2 mt-6">
        <p class="text-sm font-medium text-[var(--glass-text-primary)]">{{ t('workspaceDetail.videosStage.listCount', { count: videoList.length }) }}</p>
        <ul class="space-y-1 text-sm">
          <li v-for="(v, i) in videoList" :key="i" class="flex items-center gap-2">
            <span class="text-[var(--glass-text-tertiary)]">{{ i + 1 }}.</span>
            <a
              :href="v.videoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="text-[var(--glass-tone-info-fg)] hover:underline"
            >
              {{ v.fileName ?? v.desc ?? t('workspaceDetail.videosStage.videoLabel') }}
            </a>
          </li>
        </ul>
      </div>
      <p v-else-if="urlsFetched && videoList.length === 0 && flatPanels.length === 0" class="text-[var(--glass-text-tertiary)]">
        {{ t('workspaceDetail.videosStage.noVideos') }}
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'
import type { Project } from '@/composables/useProjectDetail'
import type { StoryboardPanel } from '@/composables/useScriptStage'
import { useUserPreferences } from '@/composables/useUserPreferences'
import { useStoryboards } from '@/composables/useScriptStage'
import { useVideoVoiceLines } from '@/composables/useVideoVoiceLines'

const props = defineProps<{
  projectId: string
  selectedEpisodeId: string | null
  project: Project | null
}>()

defineEmits<{
  back: []
}>()

const { t } = useI18n()
const { fetchPreferences, cached: userPrefs } = useUserPreferences()

onMounted(() => { void fetchPreferences() })

const videoModel = computed(() => props.project?.novelPromotionData?.videoModel ?? userPrefs.value?.videoModel ?? null)
const lipSyncModel = computed(() => userPrefs.value?.lipSyncModel ?? null)

const { storyboards, loading: sbLoading, refetch: refetchStoryboards } = useStoryboards(
  () => props.projectId,
  () => props.selectedEpisodeId
)
const { panelVoiceLines } = useVideoVoiceLines(
  () => props.projectId,
  () => props.selectedEpisodeId
)

interface PanelItem {
  panelKey: string
  storyboardId: string
  panel: StoryboardPanel & { storyboardId: string; id?: string }
  nextPanel: (StoryboardPanel & { storyboardId: string }) | null
  localVideoPrompt: string
  localFirstLastFramePrompt: string
  savingPrompt: boolean
  savedHint: string
  showLipSyncVideo: boolean
  lipSyncError: string
  selectedVoiceLineId?: string
  /** 本镜视频模型（可选，留空用全局） */
  localVideoModel: string
}

const flatPanels = ref<PanelItem[]>([])
function buildFlatPanels() {
  const list: PanelItem[] = []
  for (const sb of storyboards.value) {
    const panels = sb.panels ?? []
    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i]
      const storyboardId = sb.id
      const panelKey = `${storyboardId}-${panel.panelIndex}`
      const existing = flatPanels.value.find((x) => x.panelKey === panelKey)
      list.push({
        panelKey,
        storyboardId,
        panel: { ...panel, storyboardId } as StoryboardPanel & { storyboardId: string; id?: string },
        nextPanel: null as (StoryboardPanel & { storyboardId: string }) | null,
        localVideoPrompt: existing?.localVideoPrompt ?? panel.videoPrompt ?? '',
        localFirstLastFramePrompt: existing?.localFirstLastFramePrompt ?? panel.firstLastFramePrompt ?? '',
        savingPrompt: existing?.savingPrompt ?? false,
        savedHint: existing?.savedHint ?? '',
        showLipSyncVideo: existing?.showLipSyncVideo ?? !!panel.lipSyncVideoUrl,
        lipSyncError: existing?.lipSyncError ?? '',
        selectedVoiceLineId: existing?.selectedVoiceLineId,
        localVideoModel: existing?.localVideoModel ?? '',
      })
    }
  }
  for (let idx = 0; idx < list.length; idx++) {
    const next = list[idx + 1]
    list[idx].nextPanel = next ? { ...next.panel, storyboardId: next.storyboardId } : null
  }
  flatPanels.value = list
}
watch([storyboards], buildFlatPanels, { immediate: true })

function matchedVoiceLines(item: PanelItem): { id: string; speaker: string; content: string }[] {
  return panelVoiceLines.value.get(item.panelKey) ?? []
}

function displayVideoUrl(item: PanelItem): string | null {
  if (item.showLipSyncVideo && item.panel.lipSyncVideoUrl) return item.panel.lipSyncVideoUrl
  return item.panel.videoUrl ?? null
}

const togglingLink = ref<Set<string>>(new Set())
const generatingFirstLast = ref<Set<string>>(new Set())
const lipSyncing = ref<Set<string>>(new Set())

async function toggleLink(item: PanelItem) {
  if (!item.panel.id) return
  togglingLink.value = new Set(togglingLink.value).add(item.panelKey)
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/panel-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        panelId: item.panel.id,
        linkToNextPanel: !item.panel.linkedToNextPanel,
      }),
    })
    if (res.ok) await refetchStoryboards()
  } finally {
    togglingLink.value = new Set([...togglingLink.value].filter((k) => k !== item.panelKey))
  }
}

async function generateFirstLastFrame(item: PanelItem) {
  const model = effectiveVideoModel(item)
  if (!item.nextPanel || !model) return
  generatingFirstLast.value = new Set(generatingFirstLast.value).add(item.panelKey)
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/generate-video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storyboardId: item.storyboardId,
        panelIndex: item.panel.panelIndex,
        videoModel: model,
        firstLastFrame: {
          lastFrameStoryboardId: item.nextPanel.storyboardId,
          lastFramePanelIndex: item.nextPanel.panelIndex,
          flModel: model,
          customPrompt: item.localFirstLastFramePrompt || undefined,
        },
      }),
    })
    if (res.ok) {
      runningPanelKeys.value.add(item.panelKey)
      startPolling()
      await refetchStoryboards()
    }
  } finally {
    generatingFirstLast.value = new Set([...generatingFirstLast.value].filter((k) => k !== item.panelKey))
  }
}

function getEffectiveVoiceLineId(item: PanelItem): string | undefined {
  const matched = matchedVoiceLines(item)
  if (item.selectedVoiceLineId && matched.some((m) => m.id === item.selectedVoiceLineId))
    return item.selectedVoiceLineId
  return matched[0]?.id
}

async function runLipSync(item: PanelItem) {
  const voiceLineId = getEffectiveVoiceLineId(item)
  if (!voiceLineId) return
  item.lipSyncError = ''
  lipSyncing.value = new Set(lipSyncing.value).add(item.panelKey)
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/lip-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storyboardId: item.storyboardId,
        panelIndex: item.panel.panelIndex,
        voiceLineId,
        lipSyncModel: lipSyncModel.value ?? undefined,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      item.lipSyncError = (data.detail as string) || (data.message as string) || t('workspaceDetail.videosStage.lipSyncError')
      return
    }
    runningPanelKeys.value.add(item.panelKey)
    startPolling()
    await refetchStoryboards()
  } finally {
    lipSyncing.value = new Set([...lipSyncing.value].filter((k) => k !== item.panelKey))
  }
}

const runningPanelKeys = ref<Set<string>>(new Set())
let pollingTimer: ReturnType<typeof setInterval> | null = null
function startPolling() {
  if (pollingTimer) return
  pollingTimer = setInterval(async () => {
    await refetchStoryboards()
    buildFlatPanels()
    for (const key of runningPanelKeys.value) {
      const item = flatPanels.value.find((x) => x.panelKey === key)
      if (item?.panel.lipSyncVideoUrl || item?.panel.videoUrl) {
        runningPanelKeys.value = new Set([...runningPanelKeys.value].filter((k) => k !== key))
      }
    }
    if (runningPanelKeys.value.size === 0 && pollingTimer) {
      clearInterval(pollingTimer)
      pollingTimer = null
    }
  }, 4000)
}

async function savePanelPrompt(item: PanelItem, field: 'videoPrompt' | 'firstLastFramePrompt') {
  const value = field === 'videoPrompt' ? item.localVideoPrompt : item.localFirstLastFramePrompt
  const panelId = item.panel.id
  if (panelId == null) return
  item.savingPrompt = true
  item.savedHint = ''
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/panel`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        panelId,
        ...(field === 'videoPrompt' ? { videoPrompt: value } : { firstLastFramePrompt: value }),
      }),
    })
    if (res.ok) {
      item.savedHint = t('workspaceDetail.videosStage.saved')
      await refetchStoryboards()
      setTimeout(() => { item.savedHint = '' }, 2000)
    }
  } finally {
    item.savingPrompt = false
  }
}

const generating = ref(false)
const submitMessage = ref('')
const loadingUrls = ref(false)
const urlsFetched = ref(false)
const videoList = ref<Array<{ fileName?: string; videoUrl?: string; desc?: string }>>([])
const videosError = ref('')

async function runGenerateAll() {
  if (!props.selectedEpisodeId || !videoModel.value) return
  generating.value = true
  submitMessage.value = ''
  videosError.value = ''
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/generate-video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        episodeId: props.selectedEpisodeId,
        all: true,
        videoModel: videoModel.value,
        storyboardId: '',
        panelIndex: 0,
      }),
    })
    const data = await res.json()
    if (!res.ok) {
      videosError.value = (data.detail as string) || (data.message as string) || '提交失败'
      return
    }
    const total = data.total ?? (data.tasks?.length ?? 0)
    submitMessage.value = t('workspaceDetail.videosStage.submitted', { count: total })
  } catch (e) {
    videosError.value = e instanceof Error ? e.message : '提交失败'
  } finally {
    generating.value = false
  }
}

async function fetchVideoUrls() {
  if (!props.selectedEpisodeId) return
  loadingUrls.value = true
  videosError.value = ''
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/video-urls`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ episodeId: props.selectedEpisodeId }),
    })
    const data = await res.json()
    if (!res.ok) {
      if (res.status === 400 && (data.detail as string)?.includes('No videos')) {
        videoList.value = []
        urlsFetched.value = true
      } else {
        videosError.value = (data.detail as string) || (data.message as string) || '获取失败'
      }
      return
    }
    videoList.value = (data.videos ?? []) as Array<{ fileName?: string; videoUrl?: string; desc?: string }>
    urlsFetched.value = true
  } catch (e) {
    videosError.value = e instanceof Error ? e.message : '获取失败'
  } finally {
    loadingUrls.value = false
  }
}
</script>
