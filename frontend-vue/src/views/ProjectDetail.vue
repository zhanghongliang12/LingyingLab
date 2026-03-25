<template>
  <div class="max-w-7xl mx-auto px-4 py-6">
    <div v-if="loading && !project" class="glass-surface p-8 text-center">
      <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.loading') }}</p>
    </div>
    <div v-else-if="err || !project" class="glass-surface p-6 text-center">
      <p class="text-[var(--glass-tone-danger-fg)] mb-4">{{ err || t('workspaceDetail.projectNotFound') }}</p>
      <router-link :to="localePath('/workspace')" class="glass-btn-base glass-btn-primary px-6 py-2 inline-block">
        {{ t('workspaceDetail.backToWorkspace') }}
      </router-link>
    </div>
    <template v-else>
      <div class="mb-5 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-[var(--glass-text-primary)]">{{ project.name }}</h1>
          <p class="text-sm text-[var(--glass-text-tertiary)] mt-1">项目 ID: {{ projectId }}</p>
        </div>
        <router-link :to="localePath('/workspace')" class="glass-btn-base glass-btn-soft px-4 py-2 text-sm">
          {{ t('workspaceDetail.backToWorkspace') }}
        </router-link>
      </div>

      <div class="stage-chip-row mb-4">
        <button
          v-for="s in stages"
          :key="s"
          type="button"
          class="stage-chip"
          :class="currentStage === s ? stageChipClass(s) : 'stage-chip-inactive'"
          @click="setStage(s)"
        >
          {{ stageLabel(s) }}
        </button>
      </div>

      <div class="mb-4 flex items-center gap-2 flex-wrap">
        <span class="text-sm text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.episode') }}：</span>
        <template v-if="episodes.length === 0">
          <span class="text-sm text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.noEpisodes') }}</span>
        </template>
        <template v-else>
          <div v-for="ep in episodes" :key="ep.id" class="flex items-center gap-1">
            <button
              type="button"
              class="episode-chip"
              :class="selectedEpisodeId === ep.id ? 'episode-chip-active' : 'episode-chip-inactive'"
              @click="selectedEpisodeId = ep.id"
            >
              {{ ep.name }}
            </button>
            <div class="relative group">
              <button
                type="button"
                class="glass-btn-base glass-btn-soft p-1 text-xs text-[var(--glass-text-tertiary)]"
                :aria-label="t('workspaceDetail.renameEpisode')"
                @click.stop="toggleEpisodeMenu(ep.id)"
              >
                ⋮
              </button>
              <div
                v-if="episodeMenuId === ep.id"
                class="absolute left-0 top-full mt-1 z-10 glass-surface rounded-lg shadow-lg py-1 min-w-[8rem] border border-[var(--glass-stroke-base)]"
                @click.stop
              >
                <button
                  type="button"
                  class="w-full text-left px-3 py-1.5 text-sm text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]"
                  @click="handleRenameEpisode(ep)"
                >
                  {{ t('workspaceDetail.renameEpisode') }}
                </button>
                <button
                  type="button"
                  class="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-[var(--glass-bg-muted)]"
                  @click="handleDeleteEpisode(ep)"
                >
                  {{ t('workspaceDetail.deleteEpisode') }}
                </button>
              </div>
            </div>
          </div>
          <button type="button" class="episode-add-chip" :disabled="episodeActionLoading" @click="handleCreateEpisode">
            + {{ t('workspaceDetail.addEpisode') }}
          </button>
        </template>
      </div>
      <p v-if="episodeActionError" class="mb-4 text-sm text-red-600">{{ episodeActionError }}</p>

      <template v-if="episodes.length === 0">
        <SmartImportWizard
          v-if="currentStage === 'config'"
          :project-id="projectId"
          @manual-create="handleCreateEpisode"
          @import-complete="onImportComplete"
        />
        <StagePlaceholder
          v-else
          :stage="currentStage"
          :stage-label="stageLabel(currentStage)"
          :episode-name="null"
        />
      </template>
      <template v-else>
        <ConfigStageContent
          v-if="currentStage === 'config'"
          :project-id="projectId"
          :project="project"
          :episodes="episodes"
          :selected-episode-id="selectedEpisodeId"
          @script-generated="onScriptGenerated"
        />
        <ScriptStageContent
          v-else-if="currentStage === 'script' || currentStage === 'assets'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          @storyboard-generated="onStoryboardGenerated"
        />
        <StoryboardStageContent
          v-else-if="currentStage === 'storyboard' || currentStage === 'text-storyboard'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          @next="setStage('videos')"
        />
        <VideosStageContent
          v-else-if="currentStage === 'videos'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          :project="project"
          @back="setStage('storyboard')"
        />
        <VoiceStageContent
          v-else-if="currentStage === 'voice'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
        />
        <EditorStageContent
          v-else-if="currentStage === 'editor'"
          :episode-name="episodes.find((e) => e.id === selectedEpisodeId)?.name"
          @go-to-stage="setStage"
        />
        <StagePlaceholder
          v-else
          :stage="currentStage"
          :stage-label="stageLabel(currentStage)"
          :episode-name="episodes.find((e) => e.id === selectedEpisodeId)?.name ?? selectedEpisodeId"
        />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProjectData, useProjectEpisodes, VALID_STAGES, type Stage } from '@/composables/useProjectDetail'
import type { EpisodeWithNovel } from '@/composables/useProjectDetail'
import { apiFetch } from '@/api/client'
import ConfigStageContent from '@/components/project-detail/ConfigStageContent.vue'
import ScriptStageContent from '@/components/project-detail/ScriptStageContent.vue'
import StoryboardStageContent from '@/components/project-detail/StoryboardStageContent.vue'
import VideosStageContent from '@/components/project-detail/VideosStageContent.vue'
import VoiceStageContent from '@/components/project-detail/VoiceStageContent.vue'
import SmartImportWizard from '@/components/project-detail/SmartImportWizard.vue'
import StagePlaceholder from '@/components/project-detail/StagePlaceholder.vue'
import EditorStageContent from '@/components/project-detail/EditorStageContent.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const projectId = computed(() => route.params.projectId as string)
const { project, loading, error: err, refetch: refetchProject } = useProjectData(() => projectId.value)
const { episodes, refetch: refetchEpisodes } = useProjectEpisodes(() => projectId.value)

const stages = VALID_STAGES
const currentStage = ref<Stage>('config')
const selectedEpisodeId = ref<string | null>(null)
const episodeMenuId = ref<string | null>(null)
const episodeActionLoading = ref(false)
const episodeActionError = ref('')

function closeEpisodeMenu() {
  episodeMenuId.value = null
}

function toggleEpisodeMenu(epId: string) {
  episodeMenuId.value = episodeMenuId.value === epId ? null : epId
}

function onClickOutside() {
  closeEpisodeMenu()
}

onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))

async function handleCreateEpisode() {
  if (!projectId.value) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const name = `${t('workspaceDetail.episode')} ${episodes.value.length + 1}`.trim() || '未命名剧集'
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: String(name) }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      const detail = data?.detail
      const msg = Array.isArray(detail)
        ? detail.map((e: { msg?: string; loc?: unknown }) => e?.msg ?? JSON.stringify(e)).join('; ')
        : typeof detail === 'string'
          ? detail
          : (data?.message as string) || t('workspaceDetail.createFailed')
      throw new Error(msg)
    }
    const data = (await res.json()) as { episode?: { id: string } }
    const newId = data.episode?.id
    await refetchEpisodes()
    await refetchProject()
    if (newId) {
      selectedEpisodeId.value = newId
      router.replace({ path: route.path, query: { ...route.query, episode: newId } })
    }
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.createFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

async function handleRenameEpisode(ep: EpisodeWithNovel) {
  closeEpisodeMenu()
  const newName = window.prompt(t('workspaceDetail.renameEpisode'), ep.name)
  if (newName == null || newName.trim() === '' || newName.trim() === ep.name) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes/${ep.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || t('workspaceDetail.renameFailed'))
    }
    await refetchEpisodes()
    await refetchProject()
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.renameFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

async function handleDeleteEpisode(ep: EpisodeWithNovel) {
  closeEpisodeMenu()
  if (!confirm(t('workspaceDetail.confirmDeleteEpisode'))) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes/${ep.id}`, { method: 'DELETE' })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || t('workspaceDetail.deleteFailed'))
    }
    await refetchEpisodes()
    await refetchProject()
    if (selectedEpisodeId.value === ep.id) {
      const rest = episodes.value.filter((e) => e.id !== ep.id)
      selectedEpisodeId.value = rest.length > 0 ? rest[0].id : null
      const query = { ...route.query }
      if (selectedEpisodeId.value) query.episode = selectedEpisodeId.value
      else delete query.episode
      router.replace({ path: route.path, query })
    }
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.deleteFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

watch(
  () => route.query.stage as string | undefined,
  (q) => {
    if (q && VALID_STAGES.includes(q as Stage)) currentStage.value = q as Stage
  },
  { immediate: true }
)

watch(
  () => route.query.episode as string | undefined,
  (q) => {
    if (q) selectedEpisodeId.value = q
  },
  { immediate: true }
)

const locale = (route.params.locale as string) || 'zh'
function localePath(path: string) {
  return `/${locale}${path.startsWith('/') ? path : path}`
}

function setStage(s: Stage) {
  currentStage.value = s
  const query = { ...route.query, stage: s }
  if (selectedEpisodeId.value) query.episode = selectedEpisodeId.value
  router.replace({ path: route.path, query })
}

function stageLabel(s: string): string {
  const map: Record<string, string> = {
    config: t('workspaceDetail.stageConfig'),
    script: t('workspaceDetail.stageScript'),
    assets: t('workspaceDetail.stageAssets'),
    'text-storyboard': t('workspaceDetail.stageTextStoryboard'),
    storyboard: t('workspaceDetail.stageStoryboard'),
    videos: t('workspaceDetail.stageVideos'),
    voice: t('workspaceDetail.stageVoice'),
    editor: t('workspaceDetail.stageEditor'),
  }
  return map[s] ?? s
}

function stageChipClass(stage: Stage): string {
  const map: Record<Stage, string> = {
    config: 'stage-chip-cyan',
    script: 'stage-chip-slate',
    assets: 'stage-chip-yellow',
    'text-storyboard': 'stage-chip-purple',
    storyboard: 'stage-chip-green',
    videos: 'stage-chip-pink',
    voice: 'stage-chip-blue',
    editor: 'stage-chip-emerald',
  }
  return map[stage]
}

watch(projectId, () => {
  refetchProject()
  refetchEpisodes()
}, { immediate: true })

watch(episodes, (list) => {
  if (list.length > 0 && !selectedEpisodeId.value) {
    selectedEpisodeId.value = list[0].id
    router.replace({ path: route.path, query: { ...route.query, episode: list[0].id } })
  }
}, { deep: true })

watch(selectedEpisodeId, (id) => {
  if (id && route.query.episode !== id) {
    router.replace({ path: route.path, query: { ...route.query, episode: id } })
  }
})

function onScriptGenerated() {
  refetchEpisodes()
  setStage('script')
}

function onStoryboardGenerated() {
  setStage('storyboard')
}

function onImportComplete() {
  refetchEpisodes()
  refetchProject()
}
</script>

<style scoped>
.stage-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.stage-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.38rem 0.82rem;
  font-size: 0.78rem;
  line-height: 1;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}

.stage-chip:hover {
  transform: translateY(-1px);
}

.stage-chip-inactive {
  background: #eef2f7;
  color: #64748b;
}

.stage-chip-cyan { background: #22d3ee; color: #134e5e; }
.stage-chip-slate { background: #e2e8f0; color: #334155; }
.stage-chip-yellow { background: #f59e0b; color: #7c2d12; }
.stage-chip-purple { background: #c084fc; color: #581c87; }
.stage-chip-green { background: #22c55e; color: #14532d; }
.stage-chip-pink { background: #f472b6; color: #831843; }
.stage-chip-blue { background: #60a5fa; color: #1e3a8a; }
.stage-chip-emerald { background: #34d399; color: #065f46; }

.episode-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.34rem 0.82rem;
  font-size: 0.78rem;
  line-height: 1;
}

.episode-chip-inactive {
  background: #eef2f7;
  color: #64748b;
}

.episode-chip-active {
  background: #22d3ee;
  color: #134e5e;
}

.episode-add-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.34rem 0.82rem;
  font-size: 0.78rem;
  background: #34d399;
  color: #065f46;
}

.episode-add-chip:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
<template>
  <div class="max-w-7xl mx-auto px-4 py-6">
    <div class="glass-surface p-8 rounded-xl text-center text-[var(--glass-text-tertiary)]">
      页面已重置，等待重新设计。
    </div>
  </div>
</template>

<script setup lang="ts">
</script>
<template>
  <div class="max-w-7xl mx-auto px-4 py-6">
    <div class="glass-surface p-8 rounded-xl text-center text-[var(--glass-text-tertiary)]">
      页面已重置，等待重新设计。
    </div>
  </div>
</template>

<script setup lang="ts">
</script>
<template>
  <div class="max-w-7xl mx-auto px-4 py-6">
    <div v-if="loading && !project" class="glass-surface p-8 text-center">
      <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.loading') }}</p>
    </div>
    <div v-else-if="err || !project" class="glass-surface p-6 text-center">
      <p class="text-[var(--glass-tone-danger-fg)] mb-4">{{ err || t('workspaceDetail.projectNotFound') }}</p>
      <router-link :to="localePath('/workspace')" class="glass-btn-base glass-btn-primary px-6 py-2 inline-block">
        {{ t('workspaceDetail.backToWorkspace') }}
      </router-link>
    </div>
    <template v-else>
      <div class="mb-5 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-[var(--glass-text-primary)]">{{ project.name }}</h1>
          <p class="text-sm text-[var(--glass-text-tertiary)] mt-1">项目 ID: {{ projectId }}</p>
        </div>
        <router-link :to="localePath('/workspace')" class="glass-btn-base glass-btn-soft px-4 py-2 text-sm">
          {{ t('workspaceDetail.backToWorkspace') }}
        </router-link>
      </div>

      <div class="stage-chip-row mb-4">
        <button
          v-for="s in stages"
          :key="s"
          type="button"
          class="stage-chip"
          :class="currentStage === s ? stageChipClass(s) : 'stage-chip-inactive'"
          @click="setStage(s)"
        >
          {{ stageLabel(s) }}
        </button>
      </div>

      <div class="mb-4 flex items-center gap-2 flex-wrap">
        <span class="text-sm text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.episode') }}：</span>
        <template v-if="episodes.length === 0">
          <span class="text-sm text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.noEpisodes') }}</span>
        </template>
        <template v-else>
          <div v-for="ep in episodes" :key="ep.id" class="flex items-center gap-1">
            <button
              type="button"
              class="episode-chip"
              :class="selectedEpisodeId === ep.id ? 'episode-chip-active' : 'episode-chip-inactive'"
              @click="selectedEpisodeId = ep.id"
            >
              {{ ep.name }}
            </button>
            <div class="relative group">
              <button
                type="button"
                class="glass-btn-base glass-btn-soft p-1 text-xs text-[var(--glass-text-tertiary)]"
                :aria-label="t('workspaceDetail.renameEpisode')"
                @click.stop="toggleEpisodeMenu(ep.id)"
              >
                ⋮
              </button>
              <div
                v-if="episodeMenuId === ep.id"
                class="absolute left-0 top-full mt-1 z-10 glass-surface rounded-lg shadow-lg py-1 min-w-[8rem] border border-[var(--glass-stroke-base)]"
                @click.stop
              >
                <button
                  type="button"
                  class="w-full text-left px-3 py-1.5 text-sm text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]"
                  @click="handleRenameEpisode(ep)"
                >
                  {{ t('workspaceDetail.renameEpisode') }}
                </button>
                <button
                  type="button"
                  class="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-[var(--glass-bg-muted)]"
                  @click="handleDeleteEpisode(ep)"
                >
                  {{ t('workspaceDetail.deleteEpisode') }}
                </button>
              </div>
            </div>
          </div>
          <button type="button" class="episode-add-chip" :disabled="episodeActionLoading" @click="handleCreateEpisode">
            + {{ t('workspaceDetail.addEpisode') }}
          </button>
        </template>
      </div>
      <p v-if="episodeActionError" class="mb-4 text-sm text-red-600">{{ episodeActionError }}</p>

      <template v-if="episodes.length === 0">
        <SmartImportWizard
          v-if="currentStage === 'config'"
          :project-id="projectId"
          @manual-create="handleCreateEpisode"
          @import-complete="onImportComplete"
        />
        <StagePlaceholder
          v-else
          :stage="currentStage"
          :stage-label="stageLabel(currentStage)"
          :episode-name="null"
        />
      </template>
      <template v-else>
        <ConfigStageContent
          v-if="currentStage === 'config'"
          :project-id="projectId"
          :project="project"
          :episodes="episodes"
          :selected-episode-id="selectedEpisodeId"
          @script-generated="onScriptGenerated"
        />
        <ScriptStageContent
          v-else-if="currentStage === 'script' || currentStage === 'assets'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          @storyboard-generated="onStoryboardGenerated"
        />
        <StoryboardStageContent
          v-else-if="currentStage === 'storyboard' || currentStage === 'text-storyboard'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          @next="setStage('videos')"
        />
        <VideosStageContent
          v-else-if="currentStage === 'videos'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          :project="project"
          @back="setStage('storyboard')"
        />
        <VoiceStageContent
          v-else-if="currentStage === 'voice'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
        />
        <EditorStageContent
          v-else-if="currentStage === 'editor'"
          :episode-name="episodes.find((e) => e.id === selectedEpisodeId)?.name"
          @go-to-stage="setStage"
        />
        <StagePlaceholder
          v-else
          :stage="currentStage"
          :stage-label="stageLabel(currentStage)"
          :episode-name="episodes.find((e) => e.id === selectedEpisodeId)?.name ?? selectedEpisodeId"
        />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProjectData, useProjectEpisodes, VALID_STAGES, type Stage } from '@/composables/useProjectDetail'
import type { EpisodeWithNovel } from '@/composables/useProjectDetail'
import { apiFetch } from '@/api/client'
import ConfigStageContent from '@/components/project-detail/ConfigStageContent.vue'
import ScriptStageContent from '@/components/project-detail/ScriptStageContent.vue'
import StoryboardStageContent from '@/components/project-detail/StoryboardStageContent.vue'
import VideosStageContent from '@/components/project-detail/VideosStageContent.vue'
import VoiceStageContent from '@/components/project-detail/VoiceStageContent.vue'
import SmartImportWizard from '@/components/project-detail/SmartImportWizard.vue'
import StagePlaceholder from '@/components/project-detail/StagePlaceholder.vue'
import EditorStageContent from '@/components/project-detail/EditorStageContent.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const projectId = computed(() => route.params.projectId as string)
const { project, loading, error: err, refetch: refetchProject } = useProjectData(() => projectId.value)
const { episodes, refetch: refetchEpisodes } = useProjectEpisodes(() => projectId.value)

const stages = VALID_STAGES
const currentStage = ref<Stage>('config')
const selectedEpisodeId = ref<string | null>(null)
const episodeMenuId = ref<string | null>(null)
const episodeActionLoading = ref(false)
const episodeActionError = ref('')

function closeEpisodeMenu() {
  episodeMenuId.value = null
}

function toggleEpisodeMenu(epId: string) {
  episodeMenuId.value = episodeMenuId.value === epId ? null : epId
}

function onClickOutside() {
  closeEpisodeMenu()
}

onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))

async function handleCreateEpisode() {
  if (!projectId.value) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const name = `${t('workspaceDetail.episode')} ${episodes.value.length + 1}`.trim() || '未命名剧集'
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: String(name) }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      const detail = data?.detail
      const msg = Array.isArray(detail)
        ? detail.map((e: { msg?: string; loc?: unknown }) => e?.msg ?? JSON.stringify(e)).join('; ')
        : typeof detail === 'string'
          ? detail
          : (data?.message as string) || t('workspaceDetail.createFailed')
      throw new Error(msg)
    }
    const data = (await res.json()) as { episode?: { id: string } }
    const newId = data.episode?.id
    await refetchEpisodes()
    await refetchProject()
    if (newId) {
      selectedEpisodeId.value = newId
      router.replace({ path: route.path, query: { ...route.query, episode: newId } })
    }
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.createFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

async function handleRenameEpisode(ep: EpisodeWithNovel) {
  closeEpisodeMenu()
  const newName = window.prompt(t('workspaceDetail.renameEpisode'), ep.name)
  if (newName == null || newName.trim() === '' || newName.trim() === ep.name) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes/${ep.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || t('workspaceDetail.renameFailed'))
    }
    await refetchEpisodes()
    await refetchProject()
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.renameFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

async function handleDeleteEpisode(ep: EpisodeWithNovel) {
  closeEpisodeMenu()
  if (!confirm(t('workspaceDetail.confirmDeleteEpisode'))) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes/${ep.id}`, { method: 'DELETE' })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || t('workspaceDetail.deleteFailed'))
    }
    await refetchEpisodes()
    await refetchProject()
    if (selectedEpisodeId.value === ep.id) {
      const rest = episodes.value.filter((e) => e.id !== ep.id)
      selectedEpisodeId.value = rest.length > 0 ? rest[0].id : null
      const query = { ...route.query }
      if (selectedEpisodeId.value) query.episode = selectedEpisodeId.value
      else delete query.episode
      router.replace({ path: route.path, query })
    }
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.deleteFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

watch(
  () => route.query.stage as string | undefined,
  (q) => {
    if (q && VALID_STAGES.includes(q as Stage)) currentStage.value = q as Stage
  },
  { immediate: true }
)

watch(
  () => route.query.episode as string | undefined,
  (q) => {
    if (q) selectedEpisodeId.value = q
  },
  { immediate: true }
)

const locale = (route.params.locale as string) || 'zh'
function localePath(path: string) {
  return `/${locale}${path.startsWith('/') ? path : path}`
}

function setStage(s: Stage) {
  currentStage.value = s
  const query = { ...route.query, stage: s }
  if (selectedEpisodeId.value) query.episode = selectedEpisodeId.value
  router.replace({ path: route.path, query })
}

function stageLabel(s: string): string {
  const map: Record<string, string> = {
    config: t('workspaceDetail.stageConfig'),
    script: t('workspaceDetail.stageScript'),
    assets: t('workspaceDetail.stageAssets'),
    'text-storyboard': t('workspaceDetail.stageTextStoryboard'),
    storyboard: t('workspaceDetail.stageStoryboard'),
    videos: t('workspaceDetail.stageVideos'),
    voice: t('workspaceDetail.stageVoice'),
    editor: t('workspaceDetail.stageEditor'),
  }
  return map[s] ?? s
}

function stageChipClass(stage: Stage): string {
  const map: Record<Stage, string> = {
    config: 'stage-chip-cyan',
    script: 'stage-chip-slate',
    assets: 'stage-chip-yellow',
    'text-storyboard': 'stage-chip-purple',
    storyboard: 'stage-chip-green',
    videos: 'stage-chip-pink',
    voice: 'stage-chip-blue',
    editor: 'stage-chip-emerald',
  }
  return map[stage]
}

watch(projectId, () => {
  refetchProject()
  refetchEpisodes()
}, { immediate: true })

watch(episodes, (list) => {
  if (list.length > 0 && !selectedEpisodeId.value) {
    selectedEpisodeId.value = list[0].id
    router.replace({ path: route.path, query: { ...route.query, episode: list[0].id } })
  }
}, { deep: true })

watch(selectedEpisodeId, (id) => {
  if (id && route.query.episode !== id) {
    router.replace({ path: route.path, query: { ...route.query, episode: id } })
  }
})

function onScriptGenerated() {
  refetchEpisodes()
  setStage('script')
}

function onStoryboardGenerated() {
  setStage('storyboard')
}

function onImportComplete() {
  refetchEpisodes()
  refetchProject()
}
</script>

<style scoped>
.stage-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.stage-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.38rem 0.82rem;
  font-size: 0.78rem;
  line-height: 1;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}

.stage-chip:hover {
  transform: translateY(-1px);
}

.stage-chip-inactive {
  background: #eef2f7;
  color: #64748b;
}

.stage-chip-cyan { background: #22d3ee; color: #134e5e; }
.stage-chip-slate { background: #e2e8f0; color: #334155; }
.stage-chip-yellow { background: #f59e0b; color: #7c2d12; }
.stage-chip-purple { background: #c084fc; color: #581c87; }
.stage-chip-green { background: #22c55e; color: #14532d; }
.stage-chip-pink { background: #f472b6; color: #831843; }
.stage-chip-blue { background: #60a5fa; color: #1e3a8a; }
.stage-chip-emerald { background: #34d399; color: #065f46; }

.episode-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.34rem 0.82rem;
  font-size: 0.78rem;
  line-height: 1;
}

.episode-chip-inactive {
  background: #eef2f7;
  color: #64748b;
}

.episode-chip-active {
  background: #22d3ee;
  color: #134e5e;
}

.episode-add-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.34rem 0.82rem;
  font-size: 0.78rem;
  background: #34d399;
  color: #065f46;
}

.episode-add-chip:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
<template>
  <div class="max-w-7xl mx-auto px-4 py-6">
    <div v-if="loading && !project" class="glass-surface p-8 text-center">
      <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.loading') }}</p>
    </div>
    <div v-else-if="err || !project" class="glass-surface p-6 text-center">
      <p class="text-[var(--glass-tone-danger-fg)] mb-4">{{ err || t('workspaceDetail.projectNotFound') }}</p>
      <router-link :to="localePath('/workspace')" class="glass-btn-base glass-btn-primary px-6 py-2 inline-block">
        {{ t('workspaceDetail.backToWorkspace') }}
      </router-link>
    </div>
    <template v-else>
      <div class="mb-5 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-[var(--glass-text-primary)]">{{ project.name }}</h1>
          <p class="text-sm text-[var(--glass-text-tertiary)] mt-1">项目 ID: {{ projectId }}</p>
        </div>
        <router-link :to="localePath('/workspace')" class="glass-btn-base glass-btn-soft px-4 py-2 text-sm">
          {{ t('workspaceDetail.backToWorkspace') }}
        </router-link>
      </div>

      <div class="stage-chip-row mb-4">
        <button
          v-for="s in stages"
          :key="s"
          type="button"
          class="stage-chip"
          :class="currentStage === s ? stageChipClass(s) : 'stage-chip-inactive'"
          @click="setStage(s)"
        >
          {{ stageLabel(s) }}
        </button>
      </div>

      <div class="mb-4 flex items-center gap-2 flex-wrap">
        <span class="text-sm text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.episode') }}：</span>
        <template v-if="episodes.length === 0">
          <span class="text-sm text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.noEpisodes') }}</span>
        </template>
        <template v-else>
          <div v-for="ep in episodes" :key="ep.id" class="flex items-center gap-1">
            <button
              type="button"
              class="episode-chip"
              :class="selectedEpisodeId === ep.id ? 'episode-chip-active' : 'episode-chip-inactive'"
              @click="selectedEpisodeId = ep.id"
            >
              {{ ep.name }}
            </button>
            <div class="relative group">
              <button
                type="button"
                class="glass-btn-base glass-btn-soft p-1 text-xs text-[var(--glass-text-tertiary)]"
                :aria-label="t('workspaceDetail.renameEpisode')"
                @click.stop="toggleEpisodeMenu(ep.id)"
              >
                ⋮
              </button>
              <div
                v-if="episodeMenuId === ep.id"
                class="absolute left-0 top-full mt-1 z-10 glass-surface rounded-lg shadow-lg py-1 min-w-[8rem] border border-[var(--glass-stroke-base)]"
                @click.stop
              >
                <button
                  type="button"
                  class="w-full text-left px-3 py-1.5 text-sm text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]"
                  @click="handleRenameEpisode(ep)"
                >
                  {{ t('workspaceDetail.renameEpisode') }}
                </button>
                <button
                  type="button"
                  class="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-[var(--glass-bg-muted)]"
                  @click="handleDeleteEpisode(ep)"
                >
                  {{ t('workspaceDetail.deleteEpisode') }}
                </button>
              </div>
            </div>
          </div>
          <button type="button" class="episode-add-chip" :disabled="episodeActionLoading" @click="handleCreateEpisode">
            + {{ t('workspaceDetail.addEpisode') }}
          </button>
        </template>
      </div>
      <p v-if="episodeActionError" class="mb-4 text-sm text-red-600">{{ episodeActionError }}</p>

      <template v-if="episodes.length === 0">
        <SmartImportWizard
          v-if="currentStage === 'config'"
          :project-id="projectId"
          @manual-create="handleCreateEpisode"
          @import-complete="onImportComplete"
        />
        <StagePlaceholder
          v-else
          :stage="currentStage"
          :stage-label="stageLabel(currentStage)"
          :episode-name="null"
        />
      </template>
      <template v-else>
        <ConfigStageContent
          v-if="currentStage === 'config'"
          :project-id="projectId"
          :project="project"
          :episodes="episodes"
          :selected-episode-id="selectedEpisodeId"
          @script-generated="onScriptGenerated"
        />
        <ScriptStageContent
          v-else-if="currentStage === 'script' || currentStage === 'assets'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          @storyboard-generated="onStoryboardGenerated"
        />
        <StoryboardStageContent
          v-else-if="currentStage === 'storyboard' || currentStage === 'text-storyboard'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          @next="setStage('videos')"
        />
        <VideosStageContent
          v-else-if="currentStage === 'videos'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          :project="project"
          @back="setStage('storyboard')"
        />
        <VoiceStageContent
          v-else-if="currentStage === 'voice'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
        />
        <EditorStageContent
          v-else-if="currentStage === 'editor'"
          :episode-name="episodes.find((e) => e.id === selectedEpisodeId)?.name"
          @go-to-stage="setStage"
        />
        <StagePlaceholder
          v-else
          :stage="currentStage"
          :stage-label="stageLabel(currentStage)"
          :episode-name="episodes.find((e) => e.id === selectedEpisodeId)?.name ?? selectedEpisodeId"
        />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProjectData, useProjectEpisodes, VALID_STAGES, type Stage } from '@/composables/useProjectDetail'
import type { EpisodeWithNovel } from '@/composables/useProjectDetail'
import { apiFetch } from '@/api/client'
import ConfigStageContent from '@/components/project-detail/ConfigStageContent.vue'
import ScriptStageContent from '@/components/project-detail/ScriptStageContent.vue'
import StoryboardStageContent from '@/components/project-detail/StoryboardStageContent.vue'
import VideosStageContent from '@/components/project-detail/VideosStageContent.vue'
import VoiceStageContent from '@/components/project-detail/VoiceStageContent.vue'
import SmartImportWizard from '@/components/project-detail/SmartImportWizard.vue'
import StagePlaceholder from '@/components/project-detail/StagePlaceholder.vue'
import EditorStageContent from '@/components/project-detail/EditorStageContent.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const projectId = computed(() => route.params.projectId as string)
const { project, loading, error: err, refetch: refetchProject } = useProjectData(() => projectId.value)
const { episodes, refetch: refetchEpisodes } = useProjectEpisodes(() => projectId.value)

const stages = VALID_STAGES
const currentStage = ref<Stage>('config')
const selectedEpisodeId = ref<string | null>(null)
const episodeMenuId = ref<string | null>(null)
const episodeActionLoading = ref(false)
const episodeActionError = ref('')

function closeEpisodeMenu() {
  episodeMenuId.value = null
}

function toggleEpisodeMenu(epId: string) {
  episodeMenuId.value = episodeMenuId.value === epId ? null : epId
}

function onClickOutside() {
  closeEpisodeMenu()
}

onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))

async function handleCreateEpisode() {
  if (!projectId.value) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const name = `${t('workspaceDetail.episode')} ${episodes.value.length + 1}`.trim() || '未命名剧集'
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: String(name) }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      const detail = data?.detail
      const msg = Array.isArray(detail)
        ? detail.map((e: { msg?: string; loc?: unknown }) => e?.msg ?? JSON.stringify(e)).join('; ')
        : typeof detail === 'string'
          ? detail
          : (data?.message as string) || t('workspaceDetail.createFailed')
      throw new Error(msg)
    }
    const data = (await res.json()) as { episode?: { id: string } }
    const newId = data.episode?.id
    await refetchEpisodes()
    await refetchProject()
    if (newId) {
      selectedEpisodeId.value = newId
      router.replace({ path: route.path, query: { ...route.query, episode: newId } })
    }
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.createFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

async function handleRenameEpisode(ep: EpisodeWithNovel) {
  closeEpisodeMenu()
  const newName = window.prompt(t('workspaceDetail.renameEpisode'), ep.name)
  if (newName == null || newName.trim() === '' || newName.trim() === ep.name) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes/${ep.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || t('workspaceDetail.renameFailed'))
    }
    await refetchEpisodes()
    await refetchProject()
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.renameFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

async function handleDeleteEpisode(ep: EpisodeWithNovel) {
  closeEpisodeMenu()
  if (!confirm(t('workspaceDetail.confirmDeleteEpisode'))) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes/${ep.id}`, { method: 'DELETE' })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || t('workspaceDetail.deleteFailed'))
    }
    await refetchEpisodes()
    await refetchProject()
    if (selectedEpisodeId.value === ep.id) {
      const rest = episodes.value.filter((e) => e.id !== ep.id)
      selectedEpisodeId.value = rest.length > 0 ? rest[0].id : null
      const query = { ...route.query }
      if (selectedEpisodeId.value) query.episode = selectedEpisodeId.value
      else delete query.episode
      router.replace({ path: route.path, query })
    }
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.deleteFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

watch(
  () => route.query.stage as string | undefined,
  (q) => {
    if (q && VALID_STAGES.includes(q as Stage)) currentStage.value = q as Stage
  },
  { immediate: true }
)

watch(
  () => route.query.episode as string | undefined,
  (q) => {
    if (q) selectedEpisodeId.value = q
  },
  { immediate: true }
)

const locale = (route.params.locale as string) || 'zh'
function localePath(path: string) {
  return `/${locale}${path.startsWith('/') ? path : path}`
}

function setStage(s: Stage) {
  currentStage.value = s
  const query = { ...route.query, stage: s }
  if (selectedEpisodeId.value) query.episode = selectedEpisodeId.value
  router.replace({ path: route.path, query })
}

function stageLabel(s: string): string {
  const map: Record<string, string> = {
    config: t('workspaceDetail.stageConfig'),
    script: t('workspaceDetail.stageScript'),
    assets: t('workspaceDetail.stageAssets'),
    'text-storyboard': t('workspaceDetail.stageTextStoryboard'),
    storyboard: t('workspaceDetail.stageStoryboard'),
    videos: t('workspaceDetail.stageVideos'),
    voice: t('workspaceDetail.stageVoice'),
    editor: t('workspaceDetail.stageEditor'),
  }
  return map[s] ?? s
}

function stageChipClass(stage: Stage): string {
  const map: Record<Stage, string> = {
    config: 'stage-chip-cyan',
    script: 'stage-chip-slate',
    assets: 'stage-chip-yellow',
    'text-storyboard': 'stage-chip-purple',
    storyboard: 'stage-chip-green',
    videos: 'stage-chip-pink',
    voice: 'stage-chip-blue',
    editor: 'stage-chip-emerald',
  }
  return map[stage]
}

watch(projectId, () => {
  refetchProject()
  refetchEpisodes()
}, { immediate: true })

watch(episodes, (list) => {
  if (list.length > 0 && !selectedEpisodeId.value) {
    selectedEpisodeId.value = list[0].id
    router.replace({ path: route.path, query: { ...route.query, episode: list[0].id } })
  }
}, { deep: true })

watch(selectedEpisodeId, (id) => {
  if (id && route.query.episode !== id) {
    router.replace({ path: route.path, query: { ...route.query, episode: id } })
  }
})

function onScriptGenerated() {
  refetchEpisodes()
  setStage('script')
}

function onStoryboardGenerated() {
  setStage('storyboard')
}

function onImportComplete() {
  refetchEpisodes()
  refetchProject()
}
</script>

<style scoped>
.stage-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.stage-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.38rem 0.82rem;
  font-size: 0.78rem;
  line-height: 1;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}

.stage-chip:hover {
  transform: translateY(-1px);
}

.stage-chip-inactive {
  background: #eef2f7;
  color: #64748b;
}

.stage-chip-cyan { background: #22d3ee; color: #134e5e; }
.stage-chip-slate { background: #e2e8f0; color: #334155; }
.stage-chip-yellow { background: #f59e0b; color: #7c2d12; }
.stage-chip-purple { background: #c084fc; color: #581c87; }
.stage-chip-green { background: #22c55e; color: #14532d; }
.stage-chip-pink { background: #f472b6; color: #831843; }
.stage-chip-blue { background: #60a5fa; color: #1e3a8a; }
.stage-chip-emerald { background: #34d399; color: #065f46; }

.episode-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.34rem 0.82rem;
  font-size: 0.78rem;
  line-height: 1;
}

.episode-chip-inactive {
  background: #eef2f7;
  color: #64748b;
}

.episode-chip-active {
  background: #22d3ee;
  color: #134e5e;
}

.episode-add-chip {
  border: 0;
  border-radius: 9999px;
  padding: 0.34rem 0.82rem;
  font-size: 0.78rem;
  background: #34d399;
  color: #065f46;
}

.episode-add-chip:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
<template>
  <div class="max-w-7xl mx-auto px-4 py-6">
    <div v-if="loading && !project" class="glass-surface p-8 text-center">
      <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.loading') }}</p>
    </div>
    <div v-else-if="err || !project" class="glass-surface p-6 text-center">
      <p class="text-[var(--glass-tone-danger-fg)] mb-4">{{ err || t('workspaceDetail.projectNotFound') }}</p>
      <router-link :to="localePath('/workspace')" class="glass-btn-base glass-btn-primary px-6 py-2 inline-block">
        {{ t('workspaceDetail.backToWorkspace') }}
      </router-link>
    </div>
    <template v-else>
      <div class="mb-6 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-[var(--glass-text-primary)]">{{ project.name }}</h1>
          <p class="text-sm text-[var(--glass-text-tertiary)] mt-1">项目 ID: {{ projectId }}</p>
        </div>
        <router-link :to="localePath('/workspace')" class="glass-btn-base glass-btn-soft px-4 py-2 text-sm">
          {{ t('workspaceDetail.backToWorkspace') }}
        </router-link>
      </div>

      <!-- 剧集选择与管理 + 全局资产 -->
      <div class="mb-4 flex items-center gap-2 flex-wrap">
        <span class="text-sm text-[var(--glass-text-secondary)]">{{ t('workspaceDetail.episode') }}：</span>
        <template v-if="episodes.length === 0">
          <span class="text-sm text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.noEpisodes') }}</span>
        </template>
        <template v-else>
          <div
            v-for="ep in episodes"
            :key="ep.id"
            class="flex items-center gap-0.5"
          >
            <button
              type="button"
              class="episode-tab-btn"
              :class="selectedEpisodeId === ep.id ? 'episode-tab-btn-active' : 'episode-tab-btn-inactive'"
              @click="selectedEpisodeId = ep.id"
            >
              {{ ep.name }}
            </button>
            <div class="relative group">
              <button
                type="button"
                class="glass-btn-base glass-btn-soft p-1 text-xs text-[var(--glass-text-tertiary)]"
                :aria-label="t('workspaceDetail.renameEpisode')"
                @click.stop="toggleEpisodeMenu(ep.id)"
              >
                ⋮
              </button>
              <div
                v-if="episodeMenuId === ep.id"
                class="absolute left-0 top-full mt-1 z-10 glass-surface rounded-lg shadow-lg py-1 min-w-[8rem] border border-[var(--glass-stroke-base)]"
                @click.stop
              >
                <button
                  type="button"
                  class="w-full text-left px-3 py-1.5 text-sm text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)]"
                  @click="handleRenameEpisode(ep)"
                >
                  {{ t('workspaceDetail.renameEpisode') }}
                </button>
                <button
                  type="button"
                  class="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-[var(--glass-bg-muted)]"
                  @click="handleDeleteEpisode(ep)"
                >
                  {{ t('workspaceDetail.deleteEpisode') }}
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            class="episode-add-btn"
            :disabled="episodeActionLoading"
            @click="handleCreateEpisode"
          >
            + {{ t('workspaceDetail.addEpisode') }}
          </button>
        </template>
      </div>
      <p v-if="episodeActionError" class="mb-4 text-sm text-red-600">{{ episodeActionError }}</p>

      <!-- 无剧集时：仅配置阶段显示导入，其他阶段也允许切换并显示占位 -->
      <template v-if="episodes.length === 0">
        <SmartImportWizard
          v-if="currentStage === 'config'"
          :project-id="projectId"
          @manual-create="handleCreateEpisode"
          @import-complete="onImportComplete"
        />
        <StagePlaceholder
          v-else
          :stage="currentStage"
          :stage-label="stageLabel(currentStage)"
          :episode-name="null"
        />
      </template>
      <template v-else>
        <!-- 配置阶段 -->
        <ConfigStageContent
          v-if="currentStage === 'config'"
          :project-id="projectId"
          :project="project"
          :episodes="episodes"
          :selected-episode-id="selectedEpisodeId"
          @script-generated="onScriptGenerated"
        />
        <!-- 剧本 / 资产阶段（与 Next 一致：同一视图） -->
        <ScriptStageContent
          v-else-if="currentStage === 'script' || currentStage === 'assets'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          @storyboard-generated="onStoryboardGenerated"
        />
        <!-- 分镜阶段 -->
        <StoryboardStageContent
          v-else-if="currentStage === 'storyboard' || currentStage === 'text-storyboard'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          @next="setStage('videos')"
        />
        <!-- 成片阶段 -->
        <VideosStageContent
          v-else-if="currentStage === 'videos'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
          :project="project"
          @back="setStage('storyboard')"
        />
        <!-- 配音阶段 -->
        <VoiceStageContent
          v-else-if="currentStage === 'voice'"
          :project-id="projectId"
          :selected-episode-id="selectedEpisodeId"
        />
        <!-- 编辑阶段：剪辑开发中，可前往成片 -->
        <EditorStageContent
          v-else-if="currentStage === 'editor'"
          :episode-name="episodes.find((e) => e.id === selectedEpisodeId)?.name"
          @go-to-stage="setStage"
        />
        <!-- 兜底占位 -->
        <StagePlaceholder
          v-else
          :stage="currentStage"
          :stage-label="stageLabel(currentStage)"
          :episode-name="episodes.find((e) => e.id === selectedEpisodeId)?.name ?? selectedEpisodeId"
        />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  useProjectData,
  useProjectEpisodes,
  VALID_STAGES,
  type Stage,
} from '@/composables/useProjectDetail'
import type { EpisodeWithNovel } from '@/composables/useProjectDetail'
import { apiFetch } from '@/api/client'
import ConfigStageContent from '@/components/project-detail/ConfigStageContent.vue'
import ScriptStageContent from '@/components/project-detail/ScriptStageContent.vue'
import StoryboardStageContent from '@/components/project-detail/StoryboardStageContent.vue'
import VideosStageContent from '@/components/project-detail/VideosStageContent.vue'
import VoiceStageContent from '@/components/project-detail/VoiceStageContent.vue'
import SmartImportWizard from '@/components/project-detail/SmartImportWizard.vue'
import StagePlaceholder from '@/components/project-detail/StagePlaceholder.vue'
import EditorStageContent from '@/components/project-detail/EditorStageContent.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const projectId = computed(() => route.params.projectId as string)
const { project, loading, error: err, refetch: refetchProject } = useProjectData(() => projectId.value)
const { episodes, refetch: refetchEpisodes } = useProjectEpisodes(() => projectId.value)

const currentStage = ref<Stage>('config')
const selectedEpisodeId = ref<string | null>(null)

const episodeMenuId = ref<string | null>(null)
const episodeActionLoading = ref(false)
const episodeActionError = ref('')

function closeEpisodeMenu() {
  episodeMenuId.value = null
}

function toggleEpisodeMenu(epId: string) {
  episodeMenuId.value = episodeMenuId.value === epId ? null : epId
}

function onClickOutside() {
  closeEpisodeMenu()
}

onMounted(() => {
  document.addEventListener('click', onClickOutside)
})
onUnmounted(() => {
  document.removeEventListener('click', onClickOutside)
})

async function handleCreateEpisode() {
  if (!projectId.value) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const name = `${t('workspaceDetail.episode')} ${episodes.value.length + 1}`.trim() || '未命名剧集'
    const res = await apiFetch(`/api/novel-promotion/${projectId.value}/episodes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: String(name) }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      const detail = data?.detail
      const msg = Array.isArray(detail)
        ? detail.map((e: { msg?: string; loc?: unknown }) => e?.msg ?? JSON.stringify(e)).join('; ')
        : typeof detail === 'string'
          ? detail
          : (data?.message as string) || t('workspaceDetail.createFailed')
      throw new Error(msg)
    }
    const data = (await res.json()) as { episode?: { id: string } }
    const newId = data.episode?.id
    await refetchEpisodes()
    await refetchProject()
    if (newId) {
      selectedEpisodeId.value = newId
      router.replace({ path: route.path, query: { ...route.query, episode: newId } })
    }
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.createFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

async function handleRenameEpisode(ep: EpisodeWithNovel) {
  closeEpisodeMenu()
  const newName = window.prompt(t('workspaceDetail.renameEpisode'), ep.name)
  if (newName == null || newName.trim() === '' || newName.trim() === ep.name) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const res = await apiFetch(
      `/api/novel-promotion/${projectId.value}/episodes/${ep.id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim() }),
      }
    )
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || t('workspaceDetail.renameFailed'))
    }
    await refetchEpisodes()
    await refetchProject()
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.renameFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

async function handleDeleteEpisode(ep: EpisodeWithNovel) {
  closeEpisodeMenu()
  if (!confirm(t('workspaceDetail.confirmDeleteEpisode'))) return
  episodeActionError.value = ''
  episodeActionLoading.value = true
  try {
    const res = await apiFetch(
      `/api/novel-promotion/${projectId.value}/episodes/${ep.id}`,
      { method: 'DELETE' }
    )
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || t('workspaceDetail.deleteFailed'))
    }
    await refetchEpisodes()
    await refetchProject()
    if (selectedEpisodeId.value === ep.id) {
      const rest = episodes.value.filter((e) => e.id !== ep.id)
      selectedEpisodeId.value = rest.length > 0 ? rest[0].id : null
      const query = { ...route.query }
      if (selectedEpisodeId.value) query.episode = selectedEpisodeId.value
      else delete query.episode
      router.replace({ path: route.path, query })
    }
  } catch (e) {
    episodeActionError.value = e instanceof Error ? e.message : t('workspaceDetail.deleteFailed')
  } finally {
    episodeActionLoading.value = false
  }
}

watch(
  () => route.query.stage as string | undefined,
  (q) => {
    if (q && VALID_STAGES.includes(q as Stage)) currentStage.value = q as Stage
  },
  { immediate: true }
)

watch(
  () => route.query.episode as string | undefined,
  (q) => {
    if (q) selectedEpisodeId.value = q
  },
  { immediate: true }
)

const locale = (route.params.locale as string) || 'zh'
function localePath(path: string) {
  return `/${locale}${path.startsWith('/') ? path : path}`
}

function setStage(s: Stage) {
  currentStage.value = s
  const query = { ...route.query, stage: s }
  if (selectedEpisodeId.value) query.episode = selectedEpisodeId.value
  router.replace({ path: route.path, query })
}

function stageLabel(s: string): string {
  const map: Record<string, string> = {
    config: t('workspaceDetail.stageConfig'),
    script: t('workspaceDetail.stageScript'),
    assets: t('workspaceDetail.stageAssets'),
    'text-storyboard': t('workspaceDetail.stageTextStoryboard'),
    storyboard: t('workspaceDetail.stageStoryboard'),
    videos: t('workspaceDetail.stageVideos'),
    voice: t('workspaceDetail.stageVoice'),
    editor: t('workspaceDetail.stageEditor'),
  }
  return map[s] ?? s
}

watch(
  projectId,
  () => {
    refetchProject()
    refetchEpisodes()
  },
  { immediate: true }
)

watch(
  episodes,
  (list) => {
    if (list.length > 0 && !selectedEpisodeId.value) {
      selectedEpisodeId.value = list[0].id
      router.replace({ path: route.path, query: { ...route.query, episode: list[0].id } })
    }
  },
  { deep: true }
)

watch(selectedEpisodeId, (id) => {
  if (id && route.query.episode !== id) {
    router.replace({ path: route.path, query: { ...route.query, episode: id } })
  }
})

function onScriptGenerated() {
  refetchEpisodes()
  setStage('script')
}

function onStoryboardGenerated() {
  setStage('storyboard')
}

function onImportComplete() {
  refetchEpisodes()
  refetchProject()
}
</script>

<style scoped>
.episode-tab-btn {
  border: 0;
  border-radius: 9999px;
  padding: 0.35rem 0.85rem;
  font-size: 0.8125rem;
  line-height: 1;
  transition: transform 120ms ease, box-shadow 120ms ease;
}

.episode-tab-btn:hover {
  transform: translateY(-1px);
}

.episode-tab-btn-inactive {
  background: #f8fafc;
  color: #64748b;
  border: 1px solid #dbe5f0;
}

.episode-tab-btn-active {
  background: #e6f7ff;
  color: #0f766e;
  border: 1px solid #99d8ff;
  box-shadow: 0 4px 10px rgba(2, 132, 199, 0.14);
}

.episode-add-btn {
  border: 1px solid #bbf7d0;
  border-radius: 9999px;
  padding: 0.35rem 0.9rem;
  font-size: 0.8125rem;
  background: #ecfdf5;
  color: #166534;
  transition: transform 120ms ease, box-shadow 120ms ease, opacity 120ms ease;
}

.episode-add-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(16, 185, 129, 0.16);
}

.episode-add-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>
