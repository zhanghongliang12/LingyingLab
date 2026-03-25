<template>
  <div class="glass-surface p-6 rounded-xl max-w-5xl space-y-6">
    <h2 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('workspaceDetail.voiceStage.title') }}</h2>

    <template v-if="!selectedEpisodeId">
      <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.episode') }} {{ t('workspaceDetail.loading') }}</p>
    </template>

    <template v-else>
      <div class="flex flex-wrap gap-3">
        <button
          type="button"
          class="glass-btn-base glass-btn-soft px-4 py-2"
          :disabled="analyzing"
          @click="runAnalyze"
        >
          {{ analyzing ? t('workspaceDetail.voiceStage.analyzing') : t('workspaceDetail.voiceStage.analyze') }}
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2"
          :disabled="voiceLines.length === 0 || generating"
          @click="runGenerateAll"
        >
          {{ generating ? t('workspaceDetail.voiceStage.generating') : t('workspaceDetail.voiceStage.generateAll') }}
        </button>
      </div>

      <p v-if="voiceError" class="text-sm text-red-600">{{ voiceError }}</p>
      <p v-if="voiceMessage" class="text-sm text-[var(--glass-tone-info-fg)]">{{ voiceMessage }}</p>

      <div v-if="voiceLines.length === 0 && !loading" class="text-[var(--glass-text-tertiary)]">
        {{ t('workspaceDetail.voiceStage.noLines') }}
      </div>
      <div v-else class="space-y-2">
        <p class="text-sm font-medium text-[var(--glass-text-primary)]">{{ t('workspaceDetail.voiceStage.linesCount', { count: voiceLines.length }) }}</p>
        <ul class="space-y-2 max-h-[50vh] overflow-y-auto">
          <li
            v-for="(line, i) in voiceLines"
            :key="line.id ?? i"
            class="flex gap-3 p-3 rounded-lg bg-[var(--glass-bg-muted)]/50 border border-[var(--glass-stroke-base)]"
          >
            <span class="text-xs font-medium text-[var(--glass-tone-info-fg)] shrink-0">{{ line.speaker }}</span>
            <span class="text-sm text-[var(--glass-text-secondary)]">{{ line.content }}</span>
            <span v-if="line.audioUrl" class="text-xs text-[var(--glass-text-tertiary)] shrink-0">✓</span>
          </li>
        </ul>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'
import { resolveTaskResponse } from '@/api/task'

const props = defineProps<{
  projectId: string
  selectedEpisodeId: string | null
}>()

const { t } = useI18n()

interface VoiceLine {
  id: string
  speaker?: string
  content?: string
  audioUrl?: string | null
}

const voiceLines = ref<VoiceLine[]>([])
const loading = ref(true)
const analyzing = ref(false)
const generating = ref(false)
const voiceError = ref('')
const voiceMessage = ref('')

async function fetchVoiceLines() {
  if (!props.projectId || !props.selectedEpisodeId) {
    voiceLines.value = []
    loading.value = false
    return
  }
  loading.value = true
  voiceError.value = ''
  try {
    const res = await apiFetch(
      `/api/novel-promotion/${props.projectId}/voice-lines?episodeId=${props.selectedEpisodeId}`
    )
    if (!res.ok) {
      voiceLines.value = []
      return
    }
    const data = await res.json()
    voiceLines.value = (data.voiceLines ?? []) as VoiceLine[]
  } catch {
    voiceLines.value = []
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.projectId, props.selectedEpisodeId] as const,
  () => fetchVoiceLines(),
  { immediate: true }
)

async function runAnalyze() {
  if (!props.selectedEpisodeId) return
  analyzing.value = true
  voiceError.value = ''
  voiceMessage.value = ''
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/voice-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ episodeId: props.selectedEpisodeId }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      voiceError.value = (data?.detail as string) || (data?.message as string) || '分析失败'
      return
    }
    await resolveTaskResponse(res)
    voiceMessage.value = t('workspaceDetail.voiceStage.analyzeDone')
    await fetchVoiceLines()
  } catch (e) {
    voiceError.value = e instanceof Error ? e.message : '分析失败'
  } finally {
    analyzing.value = false
  }
}

async function runGenerateAll() {
  if (!props.selectedEpisodeId) return
  generating.value = true
  voiceError.value = ''
  voiceMessage.value = ''
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/voice-generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        episodeId: props.selectedEpisodeId,
        all: true,
        lineId: voiceLines.value[0]?.id ?? undefined,
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      voiceError.value = (data?.detail as string) || (data?.message as string) || '提交失败'
      return
    }
    const data = (await res.json()) as { taskId?: string; taskIds?: string[]; total?: number }
    voiceMessage.value = t('workspaceDetail.voiceStage.submitted', {
      count: (data.total ?? (data.taskIds?.length ?? 0)) || (data.taskId ? 1 : 0),
    })
    await fetchVoiceLines()
  } catch (e) {
    voiceError.value = e instanceof Error ? e.message : '提交失败'
  } finally {
    generating.value = false
  }
}
</script>
