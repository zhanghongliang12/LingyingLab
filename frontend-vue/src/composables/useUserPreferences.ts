import { ref, shallowRef } from 'vue'
import { apiFetch } from '@/api/client'

export interface UserPreferences {
  videoModel: string | null
  videoRatio: string
  artStyle: string
}

const cached = shallowRef<UserPreferences | null>(null)
const loading = ref(false)

export function useUserPreferences() {
  async function fetchPreferences(): Promise<UserPreferences> {
    if (cached.value) return cached.value
    loading.value = true
    try {
      const res = await apiFetch('/api/user/preferences')
      if (!res.ok) return { videoModel: null, videoRatio: '9:16', artStyle: 'american-comic' }
      const data = await res.json()
      const prefs: UserPreferences = {
        videoModel: (data.videoModel as string) ?? null,
        videoRatio: (data.videoRatio as string) ?? '9:16',
        artStyle: (data.artStyle as string) ?? 'american-comic',
      }
      cached.value = prefs
      return prefs
    } catch {
      return { videoModel: null, videoRatio: '9:16', artStyle: 'american-comic' }
    } finally {
      loading.value = false
    }
  }

  function invalidate() {
    cached.value = null
  }

  return { fetchPreferences, cached, loading, invalidate }
}
