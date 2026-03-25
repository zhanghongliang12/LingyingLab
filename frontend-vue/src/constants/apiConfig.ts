/**
 * 模型配置相关常量，与 Next 端对齐（provider id、modelKey 格式）
 */

export interface PresetProvider {
  id: string
  name: string
  nameZh?: string
  baseUrl?: string
}

export const PRESET_PROVIDERS: PresetProvider[] = [
  { id: 'ark', name: 'Volcengine Ark', nameZh: '火山引擎 Ark' },
  { id: 'google', name: 'Google AI Studio', nameZh: 'Google AI Studio' },
  { id: 'openrouter', name: 'OpenRouter', nameZh: 'OpenRouter' },
  { id: 'minimax', name: 'MiniMax Hailuo', nameZh: '海螺 MiniMax' },
  { id: 'vidu', name: 'Vidu', nameZh: '生数科技 Vidu' },
  { id: 'fal', name: 'FAL', nameZh: 'FAL' },
  { id: 'qwen', name: 'Qwen', nameZh: '阿里百炼' },
]

export interface ApiConfigProvider {
  id: string
  name: string
  baseUrl?: string | null
  apiKey: string
  hasApiKey?: boolean
  apiMode?: string
}

export interface ApiConfigModel {
  modelKey: string
  modelId: string
  name: string
  type: 'llm' | 'image' | 'video' | 'audio' | 'lipsync'
  provider: string
  enabled?: boolean
  priceLabel?: string
}

/** 平台支持的供应商（一级） */
export interface SupportedProviderItem {
  id: number
  slug: string
  name: string
  nameZh?: string
  baseUrl?: string | null
  tutorialUrl?: string | null
  sortOrder?: number
}

/** 平台支持的模型（二级） */
export interface SupportedModelItem {
  id: number
  providerId: number
  modelKey: string
  name: string
  nameZh?: string
  type: string
  defaultBaseUrl?: string | null
  sortOrder?: number
}

/** 用户已保存的 (供应商+大模型) 配置 */
export interface UserModelConfigItem {
  id: number
  userId: string
  providerId: number
  modelId: number
  providerName: string
  modelName: string
  modelType: string
  baseUrl?: string | null
  apiKey?: string | null
  hasApiKey: boolean
}

export interface DefaultModels {
  analysisModel?: string
  characterModel?: string
  locationModel?: string
  storyboardModel?: string
  editModel?: string
  videoModel?: string
  lipSyncModel?: string
}

/** provider id 可能带后缀如 gemini-compatible:uuid，取冒号前为主键 */
export function getProviderKey(providerId: string | undefined | null): string {
  if (!providerId) return ''
  const i = providerId.indexOf(':')
  return i === -1 ? providerId : providerId.slice(0, i)
}

/** 格式 provider::modelId */
export function encodeModelKey(provider: string, modelId: string): string {
  return `${provider}::${modelId}`
}

export function parseModelKey(key: string | undefined | null): { provider: string; modelId: string } | null {
  if (!key || typeof key !== 'string' || !key.includes('::')) return null
  const [provider, ...rest] = key.split('::')
  const modelId = rest.join('::')
  return provider && modelId ? { provider, modelId } : null
}

export const DEFAULT_MODEL_FIELDS: Array<keyof DefaultModels> = [
  'analysisModel',
  'characterModel',
  'locationModel',
  'storyboardModel',
  'editModel',
  'videoModel',
  'lipSyncModel',
]

export const DEFAULT_MODEL_FIELD_TO_TYPE: Record<keyof DefaultModels, ApiConfigModel['type']> = {
  analysisModel: 'llm',
  characterModel: 'image',
  locationModel: 'image',
  storyboardModel: 'image',
  editModel: 'image',
  videoModel: 'video',
  lipSyncModel: 'lipsync',
}
