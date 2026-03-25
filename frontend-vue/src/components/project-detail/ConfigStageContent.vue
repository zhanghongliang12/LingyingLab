<template>
  <div class="glass-surface p-6 rounded-xl max-w-4xl space-y-6">
    <h2 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('workspaceDetail.stageConfig') }}</h2>

    <p class="text-sm text-[var(--glass-text-tertiary)]">
      {{ t('workspaceDetail.configHint') }}
      <router-link :to="localePath('/profile')" class="text-[var(--glass-tone-info-fg)] hover:underline">
        {{ t('workspaceDetail.configHintLink') }}
      </router-link>
      {{ t('workspaceDetail.configHintSuffix') }}
    </p>

    <template v-if="currentEpisode">
      <div>
        <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">
          {{ currentEpisode.name }} — {{ t('workspaceDetail.configNovelText') }}
        </label>
        <textarea
          v-model="novelText"
          class="glass-input-base px-4 py-3 w-full min-h-[200px] resize-y"
          :placeholder="t('workspaceDetail.configNovelPlaceholder')"
          :disabled="savingEpisode"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('workspaceDetail.configVideoRatio') }}</label>
          <select
            v-model="videoRatio"
            class="glass-input-base px-4 py-2 w-full"
            :disabled="savingConfig"
          >
            <option v-for="r of VIDEO_RATIOS" :key="r.value" :value="r.value">{{ r.label }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('workspaceDetail.configArtStyle') }}</label>
          <select
            v-model="artStyle"
            class="glass-input-base px-4 py-2 w-full"
            :disabled="savingConfig"
          >
            <option v-for="s of ART_STYLES" :key="s.value" :value="s.value">{{ s.label }}</option>
          </select>
        </div>
      </div>

      <p v-if="configError" class="text-sm text-red-600">{{ configError }}</p>

      <div class="flex flex-wrap gap-3">
        <button
          type="button"
          class="glass-btn-base glass-btn-soft px-4 py-2"
          :disabled="savingEpisode || savingConfig"
          @click="saveEpisodeAndConfig"
        >
          {{ savingEpisode || savingConfig ? t('workspaceDetail.configSaving') : t('workspaceDetail.configSave') }}
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2"
          :disabled="!novelText.trim() || generatingScript"
          @click="runStoryToScript"
        >
          {{ generatingScript ? t('workspaceDetail.configGenerating') : t('workspaceDetail.configRunStoryToScript') }}
        </button>
      </div>
    </template>

    <p v-else class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.episode') }} {{ t('workspaceDetail.loading') }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'
import { resolveTaskResponse } from '@/api/task'
import { ART_STYLES, VIDEO_RATIOS } from '@/constants/artStyles'
import type { Project, NovelPromotionData, EpisodeWithNovel } from '@/composables/useProjectDetail'

const props = defineProps<{
  projectId: string
  project: Project | null
  episodes: EpisodeWithNovel[]
  selectedEpisodeId: string | null
}>()

const emit = defineEmits<{
  scriptGenerated: []
}>()

const route = useRoute()
const { t } = useI18n()

const locale = (route.params.locale as string) || 'zh'
function localePath(path: string) {
  return `/${locale}${path.startsWith('/') ? path : path}`
}

const currentEpisode = computed(() =>
  props.selectedEpisodeId
    ? props.episodes.find((e) => e.id === props.selectedEpisodeId) ?? null
    : null
)

const novelText = ref('')
const videoRatio = ref('9:16')
const artStyle = ref('american-comic')
const savingEpisode = ref(false)
const savingConfig = ref(false)
const generatingScript = ref(false)
const configError = ref('')

function syncFromProject() {
  const np = props.project?.novelPromotionData
  if (np?.videoRatio) videoRatio.value = np.videoRatio
  if (np?.artStyle) artStyle.value = np.artStyle
}

function syncFromEpisode() {
  if (currentEpisode.value) {
    novelText.value = currentEpisode.value.novelText ?? ''
  } else {
    novelText.value = ''
  }
}

watch(
  () => [props.project, props.selectedEpisodeId, props.episodes] as const,
  () => {
    syncFromProject()
    syncFromEpisode()
  },
  { immediate: true }
)

async function saveEpisodeAndConfig() {
  configError.value = ''
  const np = props.project?.novelPromotionData
  const episode = currentEpisode.value
  if (!episode) return

  savingEpisode.value = true
  try {
    const res = await apiFetch(
      `/api/novel-promotion/${props.projectId}/episodes/${episode.id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ novelText: novelText.value }),
      }
    )
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      configError.value = (data.detail as string) || (data.message as string) || '保存失败'
      return
    }
  } finally {
    savingEpisode.value = false
  }

  savingConfig.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoRatio: videoRatio.value,
        artStyle: artStyle.value,
      } as Partial<NovelPromotionData>),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      configError.value = (data.detail as string) || (data.message as string) || '保存配置失败'
    }
  } finally {
    savingConfig.value = false
  }
}

async function runStoryToScript() {
  const episode = currentEpisode.value
  if (!episode || !novelText.value.trim()) return
  configError.value = ''
  generatingScript.value = true
  try {
    const res = await apiFetch(
      `/api/novel-promotion/${props.projectId}/story-to-script-stream`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          episodeId: episode.id,
          content: novelText.value.trim(),
        }),
      }
    )
    await resolveTaskResponse(res)
    emit('scriptGenerated')
  } catch (e) {
    configError.value = e instanceof Error ? e.message : '生成剧本失败'
  } finally {
    generatingScript.value = false
  }
}
</script>
