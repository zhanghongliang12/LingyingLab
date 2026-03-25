/**
 * 模型配置：一级供应商 + 二级大模型 + 用户配置（supported_provider、supported_model、user_model_config）
 */
import { ref, computed, reactive } from 'vue'
import { apiFetch } from '@/api/client'
import type {
  DefaultModels,
  SupportedProviderItem,
  SupportedModelItem,
  UserModelConfigItem,
} from '@/constants/apiConfig'
import { DEFAULT_MODEL_FIELDS, DEFAULT_MODEL_FIELD_TO_TYPE } from '@/constants/apiConfig'

const DEFAULT_DEFAULTS: DefaultModels = {
  analysisModel: '',
  characterModel: '',
  locationModel: '',
  storyboardModel: '',
  editModel: '',
  videoModel: '',
  lipSyncModel: '',
}

export function useApiConfig(locale?: string) {
  const loading = ref(true)
  const saveStatus = ref<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const error = ref('')

  const supportedProviders = ref<SupportedProviderItem[]>([])
  const supportedModelsByProvider = ref<Record<string, SupportedModelItem[]>>({})
  /** 点击「新增供应商」拉取 catalog 时的加载态 */
  const catalogLoading = ref(false)
  const userModelConfigs = ref<UserModelConfigItem[]>([])
  const rawDefaultModels = ref<DefaultModels>({ ...DEFAULT_DEFAULTS })
  const capabilityDefaults = ref<Record<string, Record<string, unknown>>>({})
  const rawModels = ref<Array<{ modelKey: string; name: string; type: string; provider: string }>>([])

  const defaultModels = computed(() => rawDefaultModels.value)

  /** 按类型筛出用户已配置且已填 API Key 的项，供默认模型下拉用（value 用 modelId） */
  const enabledModelsByType = computed(() => {
    const byType: Record<string, Array<{ modelKey: string; modelId: string; name: string; provider: string }>> = {
      llm: [],
      image: [],
      video: [],
      lipsync: [],
      audio: [],
    }
    const list = userModelConfigs.value.filter((c) => c.hasApiKey && c.modelType in byType)
    for (const c of list) {
      byType[c.modelType].push({
        modelKey: c.modelId,
        modelId: c.modelId,
        name: c.modelName,
        provider: c.providerName,
      })
    }
    return byType
  })

  /** 按类型返回目录里的全部模型（不要求已填 API Key） */
  const availableModelsByType = computed(() => {
    const byType: Record<string, Array<{ modelId: string; name: string; provider: string }>> = {
      llm: [],
      image: [],
      video: [],
      lipsync: [],
      audio: [],
    }
    const providerNameById = new Map<number, string>()
    for (const p of supportedProviders.value) {
      providerNameById.set(p.id, p.nameZh || p.name || String(p.id))
    }
    for (const [providerIdStr, models] of Object.entries(supportedModelsByProvider.value)) {
      const providerId = Number(providerIdStr)
      const provider = providerNameById.get(providerId) || providerIdStr
      for (const m of models || []) {
        const type = String(m.type || '')
        if (!(type in byType)) continue
        byType[type].push({
          modelId: String(m.id),
          name: m.nameZh || m.name || String(m.id),
          provider,
        })
      }
    }
    return byType
  })

  async function fetchConfig() {
    loading.value = true
    error.value = ''
    const timeoutMs = 15000
    const timeoutId = setTimeout(() => {
      if (loading.value) {
        loading.value = false
        error.value = 'Request timeout. Please check network and retry.'
      }
    }, timeoutMs)
    try {
      const configRes = await apiFetch('/api/user/api-config')
      if (!configRes.ok) {
        const data = await configRes.json().catch(() => null)
        error.value = (data?.detail ?? data?.message) ?? 'Failed to load config'
        return
      }
      clearTimeout(timeoutId)
      loading.value = false
      let data: {
        supportedProviders?: SupportedProviderItem[]
        supportedModelsByProvider?: Record<string, SupportedModelItem[]>
        userModelConfigs?: UserModelConfigItem[]
        defaultModels?: DefaultModels | null
        capabilityDefaults?: Record<string, Record<string, unknown>>
        models?: Array<{ modelKey: string; name: string; type: string; provider: string }>
      }
      try {
        data = (await configRes.json()) as typeof data
      } catch (parseErr) {
        error.value = parseErr instanceof Error ? parseErr.message : 'Invalid response'
        return
      }
      if (!data || typeof data !== 'object') {
        error.value = 'Invalid response format'
        return
      }
      supportedProviders.value = Array.isArray(data.supportedProviders) ? data.supportedProviders : []
      supportedModelsByProvider.value =
        data.supportedModelsByProvider && typeof data.supportedModelsByProvider === 'object'
          ? data.supportedModelsByProvider
          : {}
      userModelConfigs.value = Array.isArray(data.userModelConfigs) ? data.userModelConfigs : []
      const dm = data.defaultModels
      rawDefaultModels.value = {
        ...DEFAULT_DEFAULTS,
        ...(dm && typeof dm === 'object' && !Array.isArray(dm) ? dm : {}),
      }
      capabilityDefaults.value =
        data.capabilityDefaults && typeof data.capabilityDefaults === 'object'
          ? data.capabilityDefaults
          : {}
      rawModels.value = Array.isArray(data.models) ? data.models : []
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Request failed'
    } finally {
      clearTimeout(timeoutId)
      loading.value = false
    }
  }

  /**
   * 仅请求目录接口（一级供应商 + 按供应商分组的二级模型）。
   * 在点击「新增供应商」时调用，与首屏 fetchConfig 分离。
   */
  async function fetchCatalog(): Promise<boolean> {
    catalogLoading.value = true
    error.value = ''
    try {
      const res = await apiFetch('/api/user/api-config/catalog')
      if (!res.ok) {
        const errBody = await res.json().catch(() => null)
        error.value = (errBody?.detail ?? errBody?.message) ?? '加载供应商目录失败'
        return false
      }
      const catalogData = (await res.json()) as {
        supportedProviders?: SupportedProviderItem[]
        supportedModelsByProvider?: Record<string, SupportedModelItem[]>
      }
      if (!catalogData || typeof catalogData !== 'object') {
        error.value = 'Invalid catalog response'
        return false
      }
      supportedProviders.value = Array.isArray(catalogData.supportedProviders) ? catalogData.supportedProviders : []
      supportedModelsByProvider.value =
        catalogData.supportedModelsByProvider && typeof catalogData.supportedModelsByProvider === 'object'
          ? catalogData.supportedModelsByProvider
          : {}
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加载供应商目录失败'
      return false
    } finally {
      catalogLoading.value = false
    }
  }

  /** 新增/编辑一条：选一级供应商+二级大模型，填 baseUrl、apiKey */
  async function saveUserModelConfig(payload: {
    id?: number | null
    providerId: number
    modelId: number
    baseUrl?: string | null
    apiKey?: string | null
  }): Promise<void> {
    saveStatus.value = 'saving'
    error.value = ''
    try {
      const res = await apiFetch('/api/user/api-config/user-model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: payload.id ?? null,
          provider_id: payload.providerId,
          model_id: payload.modelId,
          base_url: payload.baseUrl ?? null,
          api_key: payload.apiKey ?? null,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        error.value = (data?.detail ?? data?.message) ?? '保存失败'
        saveStatus.value = 'error'
        return
      }
      saveStatus.value = 'saved'
      await fetchConfig()
      setTimeout(() => { saveStatus.value = 'idle' }, 2000)
    } catch (e) {
      error.value = e instanceof Error ? e.message : '保存失败'
      saveStatus.value = 'error'
    }
  }

  /** 编辑前实时读库获取一条配置 */
  async function fetchUserModelConfig(id: number): Promise<UserModelConfigItem | null> {
    error.value = ''
    try {
      const res = await apiFetch(
        `/api/user/api-config/user-model?id=${encodeURIComponent(id)}`
      )
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        error.value = (data?.detail ?? data?.message) ?? '加载配置失败'
        return null
      }
      const data = (await res.json()) as UserModelConfigItem
      return data
    } catch (e) {
      error.value = e instanceof Error ? e.message : '加载配置失败'
      return null
    }
  }

  /** 删除一条用户配置 */
  async function deleteUserModelConfig(id: number): Promise<void> {
    error.value = ''
    try {
      const res = await apiFetch(
        `/api/user/api-config/user-model?id=${encodeURIComponent(id)}`,
        { method: 'DELETE' }
      )
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        error.value = (data?.detail ?? data?.message) ?? '删除失败'
        return
      }
      await fetchConfig()
    } catch (e) {
      error.value = e instanceof Error ? e.message : '删除失败'
    }
  }

  function updateDefaultModel(field: keyof DefaultModels, modelKey: string) {
    rawDefaultModels.value = { ...rawDefaultModels.value, [field]: modelKey }
  }

  const defaultModelsSaveStatus = ref<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const defaultModelsError = ref('')
  async function saveDefaultModels(capabilityDefaultsPayload?: Record<string, Record<string, unknown>>): Promise<void> {
    defaultModelsSaveStatus.value = 'saving'
    defaultModelsError.value = ''
    try {
      const res = await apiFetch('/api/user/default-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          defaultModels: rawDefaultModels.value,
          capabilityDefaults: capabilityDefaultsPayload,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        defaultModelsError.value = (data?.detail ?? data?.message) ?? '保存失败'
        defaultModelsSaveStatus.value = 'error'
        return
      }
      defaultModelsSaveStatus.value = 'saved'
      setTimeout(() => { defaultModelsSaveStatus.value = 'idle' }, 2000)
    } catch (e) {
      defaultModelsError.value = e instanceof Error ? e.message : '保存失败'
      defaultModelsSaveStatus.value = 'error'
    }
  }

  // 用 reactive 包裹，模板里 api.xxx 才能解包 ref/computed（否则嵌套 Ref 恒为 truthy，按钮会一直显示「加载目录」）
  return reactive({
    loading,
    catalogLoading,
    saveStatus,
    error,
    supportedProviders,
    supportedModelsByProvider,
    userModelConfigs,
    defaultModels,
    capabilityDefaults,
    enabledModelsByType,
    availableModelsByType,
    fetchConfig,
    fetchCatalog,
    fetchUserModelConfig,
    saveUserModelConfig,
    deleteUserModelConfig,
    saveDefaultModels,
    defaultModelsSaveStatus,
    defaultModelsError,
    updateDefaultModel,
  })
}
