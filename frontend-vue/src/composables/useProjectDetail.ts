import { ref, watch, computed } from 'vue'
import { apiFetch } from '@/api/client'

export interface NovelPromotionData {
  id?: string
  projectId?: string
  videoRatio?: string | null
  artStyle?: string | null
  analysisModel?: string | null
  characterModel?: string | null
  locationModel?: string | null
  storyboardModel?: string | null
  editModel?: string | null
  videoModel?: string | null
  ttsRate?: string | null
  capabilityOverrides?: Record<string, unknown> | null
}

export interface Project {
  id: string
  name: string
  description?: string | null
  novelPromotionData?: NovelPromotionData
}

export interface EpisodeWithNovel {
  id: string
  episodeNumber: number
  name: string
  description?: string | null
  novelText?: string | null
}

export const VALID_STAGES = [
  'config',
  'script',
  'assets',
  'text-storyboard',
  'storyboard',
  'videos',
  'voice',
  'editor',
] as const

export type Stage = (typeof VALID_STAGES)[number]

export function useProjectData(projectId: (() => string | null) | string | null) {
  const project = ref<Project | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)

  const currentProjectId = computed(() => typeof projectId === 'function' ? projectId() : projectId)

  async function fetchProject() {
    const id = currentProjectId.value
    if (!id) {
      project.value = null
      loading.value = false
      return null
    }
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch(`/api/projects/${id}/data`)
      if (!res.ok) {
        error.value = 'Failed to load project'
        return null
      }
      const data = await res.json()
      const proj = data.project as Project
      if (data.novelPromotionData) {
        proj.novelPromotionData = data.novelPromotionData as NovelPromotionData
      }
      project.value = proj
      return project.value
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e)
      return null
    } finally {
      loading.value = false
    }
  }

  watch(
    currentProjectId,
    () => fetchProject(),
    { immediate: true }
  )

  return { project, loading, error, refetch: fetchProject }
}

export function useProjectEpisodes(projectId: (() => string | null) | string | null) {
  const episodes = ref<EpisodeWithNovel[]>([])
  const loading = ref(true)

  const currentProjectId = computed(() => typeof projectId === 'function' ? projectId() : projectId)

  async function fetchEpisodes() {
    const id = currentProjectId.value
    if (!id) {
      episodes.value = []
      loading.value = false
      return []
    }
    loading.value = true
    try {
      const res = await apiFetch(`/api/novel-promotion/${id}/episodes`)
      if (!res.ok) return []
      const data = await res.json()
      const list = (data.episodes ?? []) as EpisodeWithNovel[]
      episodes.value = list.sort((a, b) => a.episodeNumber - b.episodeNumber)
      return episodes.value
    } catch {
      return []
    } finally {
      loading.value = false
    }
  }

  watch(
    currentProjectId,
    () => fetchEpisodes(),
    { immediate: true }
  )

  return { episodes, loading, refetch: fetchEpisodes }
}
