import { ref, watch, type Ref } from 'vue'
import { apiFetch } from '@/api/client'

export interface Clip {
  id: string
  episodeId: string
  start?: number | null
  end?: number | null
  duration?: number | null
  summary: string | null
  content: string | null
  location?: string | null
  characters?: string | null
  screenplay?: string | null
  startText?: string | null
  endText?: string | null
  shotCount?: number | null
  createdAt?: string | null
  updatedAt?: string | null
}

export interface StoryboardPanel {
  id?: string
  panelIndex: number
  panelNumber?: number | null
  shotType?: string | null
  cameraMove?: string | null
  characters?: string | null
  location?: string | null
  description?: string | null
  imageUrl?: string | null
  imagePrompt?: string | null
  videoPrompt?: string | null
  firstLastFramePrompt?: string | null
  videoUrl?: string | null
  videoGenerationMode?: string | null
  videoMediaId?: string | null
  linkedToNextPanel?: boolean
  lipSyncTaskId?: string | null
  lipSyncVideoUrl?: string | null
  lipSyncVideoMediaId?: string | null
  storyboardId?: string
}

export interface Storyboard {
  id: string
  episodeId?: string | null
  clipId?: string | null
  panelCount?: number | null
  panels?: StoryboardPanel[]
}

type MaybeRef<T> = Ref<T> | T
function toValue<T>(r: MaybeRef<T>): T {
  return typeof r === 'object' && r !== null && 'value' in r ? (r as Ref<T>).value : (r as T)
}

export function useClips(projectId: MaybeRef<string | null>, episodeId: MaybeRef<string | null>) {
  const clips = ref<Clip[]>([])
  const loading = ref(true)

  async function fetchClips() {
    const pid = toValue(projectId)
    const eid = toValue(episodeId)
    if (!pid) {
      clips.value = []
      loading.value = false
      return []
    }
    loading.value = true
    try {
      const res = await apiFetch(`/api/novel-promotion/${pid}/clips`)
      if (!res.ok) return []
      const data = await res.json()
      const all = (data.clips ?? []) as Clip[]
      if (eid) {
        clips.value = all.filter((c) => c.episodeId === eid)
      } else {
        clips.value = all
      }
      return clips.value
    } catch {
      return []
    } finally {
      loading.value = false
    }
  }

  watch(
    () => [toValue(projectId), toValue(episodeId)] as const,
    () => fetchClips(),
    { immediate: true }
  )

  return { clips, loading, refetch: fetchClips }
}

export function useStoryboards(projectId: MaybeRef<string | null>, episodeId: MaybeRef<string | null>) {
  const storyboards = ref<Storyboard[]>([])
  const loading = ref(true)

  async function fetchStoryboards() {
    const pid = toValue(projectId)
    const eid = toValue(episodeId)
    if (!pid || !eid) {
      storyboards.value = []
      loading.value = false
      return []
    }
    loading.value = true
    try {
      const res = await apiFetch(`/api/novel-promotion/${pid}/storyboards?episodeId=${eid}`)
      if (!res.ok) return []
      const data = await res.json()
      storyboards.value = (data.storyboards ?? []) as Storyboard[]
      return storyboards.value
    } catch {
      return []
    } finally {
      loading.value = false
    }
  }

  watch(
    () => [toValue(projectId), toValue(episodeId)] as const,
    () => fetchStoryboards(),
    { immediate: true }
  )

  return { storyboards, loading, refetch: fetchStoryboards }
}
