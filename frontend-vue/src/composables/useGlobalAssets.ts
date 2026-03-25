import { ref, watch, type Ref } from 'vue'
import { apiFetch } from '@/api/client'

type MaybeRef<T> = Ref<T> | T
function toValue<T>(r: MaybeRef<T>): T {
  return typeof r === 'object' && r !== null && 'value' in r ? (r as Ref<T>).value : (r as T)
}

export interface GlobalFolder {
  id: string
  name: string
}

export interface GlobalCharacterAppearance {
  id: string
  appearanceIndex: number
  imageUrl: string | null
  imageUrls: string[]
  selectedIndex: number | null
}

export interface GlobalCharacter {
  id: string
  name: string
  folderId: string | null
  customVoiceUrl: string | null
  appearances: GlobalCharacterAppearance[]
}

export interface GlobalLocationImage {
  id: string
  imageIndex: number
  description: string | null
  imageUrl: string | null
  isSelected: boolean
}

export interface GlobalLocation {
  id: string
  name: string
  summary: string | null
  folderId: string | null
  images: GlobalLocationImage[]
}

export interface GlobalVoice {
  id: string
  name: string
  description: string | null
  voiceId: string | null
  voiceType: string
  customVoiceUrl: string | null
  folderId: string | null
}

const foldersCache = ref<GlobalFolder[] | null>(null)
const charactersCache = ref<Record<string, GlobalCharacter[]>>({})
const locationsCache = ref<Record<string, GlobalLocation[]>>({})
const voicesCache = ref<Record<string, GlobalVoice[]>>({})

function cacheKey(folderId: string | null): string {
  return folderId ?? '__all__'
}

export function useGlobalFolders() {
  const folders = ref<GlobalFolder[]>([])
  const loading = ref(true)
  const error = ref<Error | null>(null)

  async function fetchFolders() {
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch('/api/asset-hub/folders')
      if (!res.ok) throw new Error('Failed to fetch folders')
      const data = await res.json()
      const list = (data.folders ?? data) as GlobalFolder[]
      folders.value = list
      foldersCache.value = list
      return list
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      return []
    } finally {
      loading.value = false
    }
  }

  if (foldersCache.value) {
    folders.value = foldersCache.value
    loading.value = false
  } else {
    fetchFolders()
  }

  return { folders, loading, error, refetch: fetchFolders }
}

export function useGlobalCharacters(folderId: MaybeRef<string | null> = null) {
  const characters = ref<GlobalCharacter[]>([])
  const loading = ref(true)
  const error = ref<Error | null>(null)

  async function fetchCharacters(fid: string | null) {
    const key = cacheKey(fid)
    loading.value = true
    error.value = null
    try {
      const params = new URLSearchParams()
      if (fid) params.set('folderId', fid)
      const res = await apiFetch(`/api/asset-hub/characters?${params}`)
      if (!res.ok) throw new Error('Failed to fetch characters')
      const data = await res.json()
      const list = (data.characters ?? []) as GlobalCharacter[]
      characters.value = list
      charactersCache.value[key] = list
      return list
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      return []
    } finally {
      loading.value = false
    }
  }

  watch(
    () => toValue(folderId),
    (fid) => {
      const key = cacheKey(fid)
      if (charactersCache.value[key]) {
        characters.value = charactersCache.value[key]
        loading.value = false
      } else {
        fetchCharacters(fid)
      }
    },
    { immediate: true }
  )

  return { characters, loading, error, refetch: () => fetchCharacters(toValue(folderId)) }
}

export function useGlobalLocations(folderId: MaybeRef<string | null> = null) {
  const locations = ref<GlobalLocation[]>([])
  const loading = ref(true)
  const error = ref<Error | null>(null)

  async function fetchLocations(fid: string | null) {
    const key = cacheKey(fid)
    loading.value = true
    error.value = null
    try {
      const params = new URLSearchParams()
      if (fid) params.set('folderId', fid)
      const res = await apiFetch(`/api/asset-hub/locations?${params}`)
      if (!res.ok) throw new Error('Failed to fetch locations')
      const data = await res.json()
      const list = (data.locations ?? []) as GlobalLocation[]
      locations.value = list
      locationsCache.value[key] = list
      return list
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      return []
    } finally {
      loading.value = false
    }
  }

  watch(
    () => toValue(folderId),
    (fid) => {
      const key = cacheKey(fid)
      if (locationsCache.value[key]) {
        locations.value = locationsCache.value[key]
        loading.value = false
      } else {
        fetchLocations(fid)
      }
    },
    { immediate: true }
  )

  return { locations, loading, error, refetch: () => fetchLocations(toValue(folderId)) }
}

export function useGlobalVoices(folderId: MaybeRef<string | null> = null) {
  const voices = ref<GlobalVoice[]>([])
  const loading = ref(true)
  const error = ref<Error | null>(null)

  async function fetchVoices(fid: string | null) {
    const key = cacheKey(fid)
    loading.value = true
    error.value = null
    try {
      const params = new URLSearchParams()
      if (fid) params.set('folderId', fid)
      const res = await apiFetch(`/api/asset-hub/voices?${params}`)
      if (!res.ok) throw new Error('Failed to fetch voices')
      const data = await res.json()
      const list = (data.voices ?? []) as GlobalVoice[]
      voices.value = list
      voicesCache.value[key] = list
      return list
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e))
      return []
    } finally {
      loading.value = false
    }
  }

  watch(
    () => toValue(folderId),
    (fid) => {
      const key = cacheKey(fid)
      if (voicesCache.value[key]) {
        voices.value = voicesCache.value[key]
        loading.value = false
      } else {
        fetchVoices(fid)
      }
    },
    { immediate: true }
  )

  return { voices, loading, error, refetch: () => fetchVoices(toValue(folderId)) }
}

export function invalidateGlobalAssets() {
  foldersCache.value = null
  charactersCache.value = {}
  locationsCache.value = {}
  voicesCache.value = {}
}
