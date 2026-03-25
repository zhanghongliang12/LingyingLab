import { ref, watch, computed, type Ref } from 'vue'
import { apiFetch } from '@/api/client'

export interface VoiceLineItem {
  id: string
  lineIndex: number
  speaker: string
  content: string
  audioUrl: string | null
  audioDuration?: number | null
  matchedStoryboardId: string | null
  matchedPanelIndex: number | null
  matchedPanelId?: string | null
}

export interface MatchedVoiceLine {
  id: string
  lineIndex: number
  speaker: string
  content: string
  audioUrl?: string
  audioDuration?: number
}

type MaybeRef<T> = Ref<T> | T
function toValue<T>(r: MaybeRef<T>): T {
  return typeof r === 'object' && r !== null && 'value' in r ? (r as Ref<T>).value : (r as T)
}

export function useVideoVoiceLines(
  projectId: MaybeRef<string | null>,
  episodeId: MaybeRef<string | null>
) {
  const voiceLines = ref<VoiceLineItem[]>([])
  const loading = ref(true)

  async function fetchVoiceLines() {
    const pid = toValue(projectId)
    const eid = toValue(episodeId)
    if (!pid || !eid) {
      voiceLines.value = []
      loading.value = false
      return []
    }
    loading.value = true
    try {
      const res = await apiFetch(
        `/api/novel-promotion/${pid}/voice-lines?episodeId=${eid}`
      )
      if (!res.ok) {
        voiceLines.value = []
        return []
      }
      const data = await res.json()
      voiceLines.value = (data.voiceLines ?? []) as VoiceLineItem[]
      return voiceLines.value
    } catch {
      voiceLines.value = []
      return []
    } finally {
      loading.value = false
    }
  }

  watch(
    () => [toValue(projectId), toValue(episodeId)] as const,
    () => fetchVoiceLines(),
    { immediate: true }
  )

  const panelVoiceLines = computed(() => {
    const list = voiceLines.value
    const map = new Map<string, MatchedVoiceLine[]>()
    for (const line of list) {
      if (line.matchedStoryboardId != null && line.matchedPanelIndex != null) {
        const key = `${line.matchedStoryboardId}-${line.matchedPanelIndex}`
        const existing = map.get(key) ?? []
        existing.push({
          id: line.id,
          lineIndex: line.lineIndex,
          speaker: line.speaker,
          content: line.content,
          audioUrl: line.audioUrl ?? undefined,
          audioDuration: line.audioDuration ?? undefined,
        })
        map.set(key, existing)
      }
    }
    return map
  })

  return {
    voiceLines,
    loading,
    panelVoiceLines,
    refetch: fetchVoiceLines,
  }
}
