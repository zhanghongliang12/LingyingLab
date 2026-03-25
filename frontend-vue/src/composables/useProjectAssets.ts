/**
 * Project assets (characters + locations) for storyboard panel editing.
 * GET /api/novel-promotion/{projectId}/assets
 */
import { ref, watch, type Ref } from 'vue'
import { apiFetch } from '@/api/client'

export interface ProjectCharacter {
  id: string
  name: string
  aliases?: string | null
  introduction?: string | null
  profileConfirmed?: boolean
  appearances?: Array<{ id: string; changeReason?: string | null }>
}

export interface ProjectLocation {
  id: string
  name: string
  summary?: string | null
}

export interface ProjectAssetsData {
  characters: ProjectCharacter[]
  locations: ProjectLocation[]
}

type MaybeRef<T> = Ref<T> | T
function toValue<T>(r: MaybeRef<T>): T {
  return typeof r === 'object' && r !== null && 'value' in r ? (r as Ref<T>).value : (r as T)
}

export function useProjectAssets(projectId: MaybeRef<string | null>) {
  const characters = ref<ProjectCharacter[]>([])
  const locations = ref<ProjectLocation[]>([])
  const loading = ref(false)

  async function fetchAssets(): Promise<ProjectAssetsData> {
    const pid = toValue(projectId)
    if (!pid) {
      characters.value = []
      locations.value = []
      return { characters: [], locations: [] }
    }
    loading.value = true
    try {
      const res = await apiFetch(`/api/novel-promotion/${pid}/assets`)
      if (!res.ok) return { characters: [], locations: [] }
      const data = await res.json()
      const raw = data.assets ?? data
      characters.value = (raw.characters ?? []) as ProjectCharacter[]
      locations.value = (raw.locations ?? []) as ProjectLocation[]
      return { characters: characters.value, locations: locations.value }
    } catch {
      return { characters: [], locations: [] }
    } finally {
      loading.value = false
    }
  }

  watch(
    () => toValue(projectId),
    () => fetchAssets(),
    { immediate: true }
  )

  return { characters, locations, loading, refetch: fetchAssets }
}
