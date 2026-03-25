<template>
  <div class="glass-surface p-6 rounded-xl max-w-5xl space-y-6">
    <h2 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('workspaceDetail.scriptStage.title') }}</h2>

    <template v-if="!selectedEpisodeId">
      <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.episode') }} {{ t('workspaceDetail.loading') }}</p>
    </template>

    <template v-else>
      <div v-if="clipsLoading && clips.length === 0" class="py-8 text-center text-[var(--glass-text-tertiary)]">
        {{ t('workspaceDetail.loading') }}
      </div>

      <template v-else-if="clips.length === 0">
        <p class="text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.scriptStage.noClipsHint') }}</p>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2"
          :disabled="generatingClips"
          @click="runGenerateClips"
        >
          {{ generatingClips ? t('workspaceDetail.scriptStage.generatingClips') : t('workspaceDetail.scriptStage.generateClips') }}
        </button>
      </template>

      <template v-else>
        <div class="flex items-center justify-between gap-4 flex-wrap">
          <span class="text-sm text-[var(--glass-text-tertiary)]">
            {{ t('workspaceDetail.scriptStage.splitCount', { count: clips.length }) }}
          </span>
          <button
            type="button"
            class="glass-btn-base glass-btn-primary px-4 py-2"
            :disabled="generatingStoryboard"
            @click="runGenerateStoryboard"
          >
            {{ generatingStoryboard ? t('workspaceDetail.scriptStage.generatingStoryboard') : t('workspaceDetail.scriptStage.generateStoryboard') }}
          </button>
        </div>

        <div class="space-y-3 max-h-[60vh] overflow-y-auto">
          <div
            v-for="(clip, idx) in clips"
            :key="clip.id"
            class="p-4 rounded-xl border transition-all cursor-pointer"
            :class="selectedClipId === clip.id
              ? 'border-[var(--glass-stroke-focus)] bg-[var(--glass-tone-info-bg)]/30 ring-2 ring-[var(--glass-tone-info-fg)]/20'
              : 'border-[var(--glass-stroke-base)] bg-[var(--glass-bg-surface)] hover:border-[var(--glass-stroke-focus)]/50'"
            @click="selectedClipId = clip.id"
          >
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs font-medium px-2 py-0.5 rounded bg-[var(--glass-tone-info-bg)] text-[var(--glass-tone-info-fg)]">
                {{ t('workspaceDetail.scriptStage.segment') }} {{ idx + 1 }}
              </span>
              <span v-if="clip.location" class="text-xs text-[var(--glass-text-tertiary)]">{{ clip.location }}</span>
            </div>
            <p v-if="clip.summary" class="text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ clip.summary }}</p>
            <p class="text-sm text-[var(--glass-text-secondary)] line-clamp-2">{{ clip.content || clip.screenplay || '—' }}</p>
          </div>
        </div>
      </template>

      <p v-if="scriptError" class="text-sm text-red-600">{{ scriptError }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'
import { resolveTaskResponse } from '@/api/task'
import { useClips, useStoryboards } from '@/composables/useScriptStage'

const props = defineProps<{
  projectId: string
  selectedEpisodeId: string | null
}>()

const emit = defineEmits<{
  storyboardGenerated: []
}>()

const { t } = useI18n()

const projectIdRef = computed(() => props.projectId)
const episodeIdRef = computed(() => props.selectedEpisodeId)

const { clips, loading: clipsLoading, refetch: refetchClips } = useClips(projectIdRef, episodeIdRef)
const { refetch: refetchStoryboards } = useStoryboards(projectIdRef, episodeIdRef)

const selectedClipId = ref<string | null>(null)
const generatingClips = ref(false)
const generatingStoryboard = ref(false)
const scriptError = ref('')

async function runGenerateClips() {
  if (!props.selectedEpisodeId) return
  scriptError.value = ''
  generatingClips.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${props.projectId}/clips`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ episodeId: props.selectedEpisodeId }),
    })
    await resolveTaskResponse(res)
    await refetchClips()
  } catch (e) {
    scriptError.value = e instanceof Error ? e.message : '生成片段失败'
  } finally {
    generatingClips.value = false
  }
}

async function runGenerateStoryboard() {
  if (!props.selectedEpisodeId) return
  scriptError.value = ''
  generatingStoryboard.value = true
  try {
    const res = await apiFetch(
      `/api/novel-promotion/${props.projectId}/script-to-storyboard-stream`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ episodeId: props.selectedEpisodeId }),
      }
    )
    await resolveTaskResponse(res)
    await refetchStoryboards()
    emit('storyboardGenerated')
  } catch (e) {
    scriptError.value = e instanceof Error ? e.message : '生成分镜失败'
  } finally {
    generatingStoryboard.value = false
  }
}
</script>
