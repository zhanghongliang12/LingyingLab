<template>
  <div class="glass-surface rounded-xl overflow-hidden">
    <!-- 步骤 1：粘贴内容 -->
    <div v-if="stage === 'select'" class="p-6 max-w-3xl mx-auto">
      <h2 class="text-lg font-semibold text-[var(--glass-text-primary)] mb-2">{{ t('smartImport.title') }}</h2>
      <p class="text-sm text-[var(--glass-text-tertiary)] mb-4">{{ t('smartImport.pasteHint') }}</p>
      <textarea
        v-model="rawContent"
        class="glass-input-base w-full min-h-[200px] px-3 py-2 text-sm resize-y"
      />
      <p v-if="error" class="mt-2 text-sm text-red-600">{{ error }}</p>
      <!-- 无标记时提供 AI 分集入口 -->
      <div v-if="showNoMarkersOffer" class="mt-4 p-4 rounded-lg bg-[var(--glass-bg-muted)]/50 border border-[var(--glass-stroke-base)]">
        <p class="text-sm text-[var(--glass-text-secondary)] mb-3">{{ t('smartImport.noMarkersOffer') }}</p>
        <div class="flex flex-wrap gap-3">
          <button
            type="button"
            class="glass-btn-base glass-btn-primary px-4 py-2"
            :disabled="aiSplitting"
            @click="applyAISplit"
          >
            {{ aiSplitting ? t('smartImport.analyzing') : t('smartImport.useAISplit') }}
          </button>
          <button
            type="button"
            class="glass-btn-base glass-btn-soft px-4 py-2"
            @click="onCancelNoMarkersOffer"
          >
            {{ t('common.cancel') }}
          </button>
        </div>
      </div>
      <div class="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2"
          @click="handleAnalyze"
        >
          {{ t('smartImport.analyze') }}
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-soft px-4 py-2"
          @click="$emit('manualCreate')"
        >
          {{ t('smartImport.manualCreate') }}
        </button>
      </div>
    </div>

    <!-- 步骤 2：预览确认 -->
    <div v-else-if="stage === 'preview'" class="p-6">
      <h2 class="text-lg font-semibold text-[var(--glass-text-primary)] mb-4">{{ t('smartImport.preview') }}</h2>
      <ul class="space-y-2 mb-6 max-h-[40vh] overflow-y-auto">
        <li
          v-for="(ep, i) in episodes"
          :key="i"
          class="flex justify-between items-center py-2 px-3 rounded-lg bg-[var(--glass-bg-muted)]/50 border border-[var(--glass-stroke-base)]"
        >
          <span class="font-medium text-[var(--glass-text-primary)]">{{ ep.title }}</span>
          <span class="text-sm text-[var(--glass-text-tertiary)]">{{ ep.wordCount }} {{ t('smartImport.words') }}</span>
        </li>
      </ul>
      <p v-if="error" class="mb-2 text-sm text-red-600">{{ error }}</p>
      <div class="flex flex-wrap gap-3">
        <button
          type="button"
          class="glass-btn-base glass-btn-soft px-4 py-2"
          @click="resetToSelect"
        >
          {{ t('smartImport.reanalyze') }}
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2"
          :disabled="saving"
          @click="confirmImport"
        >
          {{ saving ? t('smartImport.importing') : t('smartImport.confirmImport') }}
        </button>
      </div>
    </div>

    <!-- 标记检测弹窗 -->
    <div
      v-if="showMarkerConfirm && markerResult"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      @click.self="showMarkerConfirm = false"
    >
      <div class="glass-surface p-6 rounded-xl max-w-lg w-full mx-4 shadow-xl" @click.stop>
        <h3 class="text-lg font-bold text-[var(--glass-text-primary)] mb-2">{{ t('smartImport.markerDetected.title') }}</h3>
        <p class="text-sm text-[var(--glass-text-secondary)] mb-4">
          {{ t('smartImport.markerDetected.description', { count: markerResult.matches.length, type: markerResult.markerType }) }}
        </p>
        <div class="grid grid-cols-1 gap-3 mb-4">
          <button
            type="button"
            class="glass-btn-base glass-btn-primary py-3 px-4"
            @click="applyMarkerSplit"
          >
            <span class="block text-sm font-medium">{{ t('smartImport.markerDetected.useMarker') }}</span>
            <span class="text-xs opacity-80 mt-1">{{ t('smartImport.markerDetected.useMarkerDesc') }}</span>
          </button>
          <button
            type="button"
            class="glass-btn-base glass-btn-soft py-3 px-4"
            :disabled="aiSplitting"
            @click="applyAISplit"
          >
            <span class="block text-sm font-medium">{{ t('smartImport.markerDetected.useAI') }}</span>
            <span class="text-xs mt-1">{{ aiSplitting ? t('smartImport.analyzing') : t('smartImport.markerDetected.useAIDesc') }}</span>
          </button>
        </div>
        <button
          type="button"
          class="w-full py-2 text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)]"
          @click="showMarkerConfirm = false"
        >
          {{ t('smartImport.markerDetected.cancel') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'
import { waitForTaskResult, isAsyncTaskResponse } from '@/api/task'
import { detectEpisodeMarkers, splitByMarkers } from '@/utils/episode-marker-detector'
import type { EpisodeMarkerResult } from '@/utils/episode-marker-detector'
import type { SplitEpisodeItem } from '@/utils/episode-marker-detector'

const props = defineProps<{
  projectId: string
}>()

const emit = defineEmits<{
  manualCreate: []
  importComplete: [episodes: SplitEpisodeItem[]]
}>()

const { t } = useI18n()

const stage = ref<'select' | 'preview'>('select')
const rawContent = ref('')
const episodes = ref<SplitEpisodeItem[]>([])
const error = ref('')
const saving = ref(false)
const aiSplitting = ref(false)
const markerResult = ref<EpisodeMarkerResult | null>(null)
const showMarkerConfirm = ref(false)
const showNoMarkersOffer = ref(false)

function resetToSelect() {
  stage.value = 'select'
  error.value = ''
  aiSplitting.value = false
}

/** 取消无标记提示框时关闭并重置分集中状态，避免再次点「分析」后仍显示「分集中...」 */
function onCancelNoMarkersOffer() {
  showNoMarkersOffer.value = false
  aiSplitting.value = false
}

function handleAnalyze() {
  error.value = ''
  showNoMarkersOffer.value = false
  const text = rawContent.value.trim()
  if (!text) {
    error.value = t('smartImport.errors.uploadFirst')
    return
  }
  if (text.length < 100) {
    error.value = t('smartImport.errors.contentTooShort')
    return
  }
  const detection = detectEpisodeMarkers(text)
  if (detection.hasMarkers) {
    markerResult.value = detection
    showMarkerConfirm.value = true
  } else {
    markerResult.value = null
    showMarkerConfirm.value = false
    showNoMarkersOffer.value = true
  }
}

const AI_SPLIT_TIMEOUT_MS = 90_000

async function applyAISplit() {
  const text = rawContent.value.trim()
  if (!text || text.length < 100) {
    error.value = t('smartImport.errors.contentTooShort')
    return
  }
  error.value = ''
  aiSplitting.value = true
  showMarkerConfirm.value = false
  // 不关闭 showNoMarkersOffer，让「未检测到分集标记…」框在分集过程中一直显示，按钮显示「分集中...」和「取消」
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/episodes/split`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: text }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      const msg = (data?.detail ?? data?.message) ?? t('smartImport.errors.analyzeFailed')
      error.value = typeof msg === 'string' ? msg : t('smartImport.errors.analyzeFailed')
      return
    }
    if (isAsyncTaskResponse(data)) {
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('splitTimeout')), AI_SPLIT_TIMEOUT_MS + 5_000)
      })
      const result = await Promise.race([
        waitForTaskResult(data.taskId, {
          timeoutMs: AI_SPLIT_TIMEOUT_MS,
          intervalMs: 1500,
        }),
        timeoutPromise,
      ]) as { success?: boolean; episodes?: Array<{ number: number; title: string; summary?: string; content: string; wordCount: number }> }
      if (!result?.episodes?.length) {
        error.value = t('smartImport.errors.analyzeFailed')
        return
      }
      episodes.value = result.episodes.map((ep) => ({
        number: ep.number,
        title: ep.title,
        summary: ep.summary ?? '',
        content: ep.content,
        wordCount: ep.wordCount ?? 0,
      }))
      stage.value = 'preview'
      markerResult.value = null
    } else {
      error.value = t('smartImport.errors.analyzeFailed')
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : ''
    error.value = msg === 'splitTimeout' || msg.includes('timeout') || msg.includes('Task timeout')
      ? t('smartImport.errors.splitTimeout')
      : (msg || t('smartImport.errors.analyzeFailed'))
  } finally {
    aiSplitting.value = false
  }
}

function applyMarkerSplit() {
  if (!markerResult.value || !rawContent.value) return
  const list = splitByMarkers(rawContent.value, markerResult.value)
  episodes.value = list
  showMarkerConfirm.value = false
  markerResult.value = null
  stage.value = 'preview'
  error.value = ''
}

async function confirmImport() {
  if (episodes.value.length === 0) return
  saving.value = true
  error.value = ''
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/episodes/batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        episodes: episodes.value.map((ep) => ({
          name: ep.title,
          description: ep.summary || undefined,
          novelText: ep.content,
        })),
        clearExisting: true,
        importStatus: 'completed',
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      error.value = (data?.detail as string) || (data?.message as string) || t('smartImport.errors.saveFailed')
      return
    }
    emit('importComplete', episodes.value)
  } catch (e) {
    error.value = e instanceof Error ? e.message : t('smartImport.errors.saveFailed')
  } finally {
    saving.value = false
  }
}
</script>
