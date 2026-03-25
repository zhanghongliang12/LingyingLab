<template>
  <component :is="embedded ? 'div' : 'section'" :class="embedded ? '' : 'api-config-surface'">
    <div class="provider-pool rounded-2xl border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-muted)]/20 p-4 sm:p-5">
      <header class="pool-header">
        <div>
          <h2 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('apiConfig.providerPool') }}</h2>
          <p class="text-xs text-[var(--glass-text-tertiary)] mt-1">在此使用来自全球丰富的模型配置，按供应商与模型类别管理</p>
        </div>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2 text-sm disabled:opacity-60"
          :disabled="api.catalogLoading"
          @click="openAddForm()"
        >
          {{ api.catalogLoading ? '加载目录…' : '新增模型服务商' }}
        </button>
      </header>

      <div v-if="api.loading" class="py-10 text-center text-[var(--glass-text-tertiary)]">{{ t('common.loading') }}</div>
      <div v-else-if="providers.length === 0" class="empty-state">
        <p class="text-sm mb-4 text-[var(--glass-text-tertiary)]">暂无供应商目录，请稍后重试</p>
        <button type="button" class="glass-btn-base glass-btn-primary px-4 py-2 text-sm" @click="api.fetchConfig()">刷新</button>
      </div>

      <div v-else class="provider-grid">
        <article
          v-for="provider in providers"
          :key="provider.id"
          class="provider-card rounded-xl border border-[var(--glass-stroke-base)] bg-white/65 p-4"
        >
          <div class="provider-head">
            <h3 class="provider-name">{{ displayProviderName(provider) }}</h3>
            <button
              type="button"
              class="text-xs text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-secondary)]"
              @click="openTutorial(provider)"
            >
              {{ t('apiConfig.tutorial') }}
            </button>
          </div>

          <div class="api-key-row">
            <label class="text-xs font-medium text-[var(--glass-text-secondary)]">API Key</label>
            <div class="api-key-actions">
              <input
                v-model="quickApiKey[provider.id]"
                type="text"
                class="glass-input-base key-input px-3 py-2 text-xs"
                :placeholder="providerApiKeyMasked(provider.id) || t('apiConfig.apiKeyPlaceholder')"
                autocomplete="off"
              />
              <button
                type="button"
                class="connect-btn"
                :disabled="!quickApiKey[provider.id]?.trim()"
                @click="quickConnect(provider.id)"
              >
                连接
              </button>
            </div>
            <p
              v-if="providerApiKeyMasked(provider.id)"
              class="text-[11px] text-[var(--glass-text-tertiary)] mt-1"
            >
              已保存：{{ providerApiKeyMasked(provider.id) }}
            </p>
          </div>

          <div class="type-tabs">
            <button
              v-for="tab in modelTypeTabs"
              :key="tab.value"
              type="button"
              class="type-tab"
              :class="{ active: currentTab(provider.id) === tab.value }"
              @click="setTab(provider.id, tab.value)"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="model-list">
            <div class="model-list-head">
              <span class="text-xs text-[var(--glass-text-secondary)]">{{ currentTabLabel(provider.id) }}</span>
              <button type="button" class="text-xs text-[var(--glass-text-primary)] hover:text-[var(--glass-tone-info-fg)]" @click="openAddForm(provider.id)">
                + 添加
              </button>
            </div>

            <div v-if="filteredModels(provider.id).length === 0" class="py-5 text-xs text-[var(--glass-text-tertiary)] text-center">
              当前分类暂无模型
            </div>
            <div v-else class="space-y-2">
              <div v-for="m in filteredModels(provider.id)" :key="m.id" class="model-row">
                <div class="min-w-0">
                  <p class="model-name">{{ displayModelName(m) }}</p>
                  <p class="model-key">{{ m.modelKey }}</p>
                </div>
                <div class="model-actions">
                  <button
                    type="button"
                    class="status-pill"
                    :class="{ on: !!getConfig(provider.id, m.id) }"
                    :disabled="!!getConfig(provider.id, m.id) || !!activatingByModelKey[`${provider.id}:${m.id}`]"
                    @click="onStatusClick(provider.id, m.id)"
                  >
                    {{
                      getConfig(provider.id, m.id)
                        ? '已启用'
                        : activatingByModelKey[`${provider.id}:${m.id}`]
                          ? '启用中...'
                          : '未启用'
                    }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>

    <div
      v-if="showForm"
      class="add-provider-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] px-4"
      @click.self="closeForm"
    >
      <div
        class="add-provider-modal w-full max-w-md rounded-2xl bg-white shadow-[0_20px_50px_rgba(15,23,42,0.12)] border border-[var(--glass-stroke-base)] overflow-hidden"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="'add-provider-title'"
      >
        <header class="add-provider-header px-6 pt-5 pb-4 border-b border-[var(--glass-stroke-base)]">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h3 id="add-provider-title" class="text-lg font-semibold text-[var(--glass-text-primary)]">
                {{ editingId ? t('apiConfig.editProviderTitle') : t('apiConfig.addProviderTitle') }}
              </h3>
              <p class="mt-1 text-xs text-[var(--glass-text-tertiary)]">{{ t('apiConfig.addProviderSubtitle') }}</p>
            </div>
            <button
              type="button"
              class="add-provider-close shrink-0 rounded-lg p-1.5 text-[var(--glass-text-tertiary)] hover:bg-[var(--glass-bg-muted)] hover:text-[var(--glass-text-primary)]"
              :aria-label="t('common.close')"
              @click="closeForm"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>

        <form class="add-provider-body px-6 py-5 space-y-5" autocomplete="off" @submit.prevent="saveForm">
          <div
            v-if="!editingId"
            class="flex gap-2.5 rounded-lg border border-amber-200/90 bg-amber-50/95 px-3.5 py-3 text-xs text-amber-950 leading-relaxed"
          >
            <span class="shrink-0 text-amber-600 mt-0.5" aria-hidden="true">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clip-rule="evenodd"
                />
              </svg>
            </span>
            <p>{{ t('apiConfig.addProviderWarning') }}</p>
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-medium text-[var(--glass-text-secondary)]">{{ t('apiConfig.apiType') }}</label>
            <select
              v-model="formApiTypeSlug"
              class="glass-input-base w-full px-3 py-2.5 text-sm rounded-lg border border-[var(--glass-stroke-base)]"
              :disabled="!!editingId"
              autocomplete="off"
              @change="onApiTypeSlugChange"
            >
              <option value="">{{ t('apiConfig.selectProviderType') }}</option>
              <option v-for="opt in apiTypeOptions" :key="opt.slug" :value="opt.slug">{{ opt.label }}</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-medium text-[var(--glass-text-secondary)]">{{ t('apiConfig.nameLabel') }}</label>
            <input
              v-model="formConnectionName"
              type="text"
              class="glass-input-base w-full px-3 py-2.5 text-sm rounded-lg border border-[var(--glass-stroke-base)]"
              :disabled="!!editingId"
              autocomplete="off"
              spellcheck="false"
              :list="'add-provider-model-datalist'"
              :placeholder="t('apiConfig.namePlaceholder')"
              @blur="tryResolveModelFromName"
            />
            <datalist id="add-provider-model-datalist">
              <template v-for="m in supportedModelsForProvider" :key="'n-' + m.id">
                <option :value="displayModelName(m)" />
              </template>
              <template v-for="m in supportedModelsForProvider" :key="'k-' + m.id">
                <option :value="m.modelKey" />
              </template>
            </datalist>
            <p class="text-[11px] text-[var(--glass-text-tertiary)]">{{ t('apiConfig.selectModelName') }}</p>
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-medium text-[var(--glass-text-secondary)]">{{ t('apiConfig.baseUrl') }}</label>
            <input
              v-model="formData.baseUrl"
              type="text"
              class="glass-input-base w-full px-3 py-2.5 text-sm rounded-lg border border-[var(--glass-stroke-base)]"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              inputmode="url"
              :placeholder="t('apiConfig.baseUrlPlaceholder')"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-sm font-medium text-[var(--glass-text-secondary)]">{{ t('apiConfig.apiKey') }}</label>
            <input
              v-model="formData.apiKey"
              type="text"
              class="glass-input-base w-full px-3 py-2.5 text-sm rounded-lg border border-[var(--glass-stroke-base)]"
              autocomplete="off"
              :placeholder="t('apiConfig.apiKeyPlaceholder')"
            />
            <p v-if="editingId" class="text-[11px] text-[var(--glass-text-tertiary)]">{{ t('apiConfig.apiKeyKeepHint') }}</p>
          </div>

          <footer class="flex justify-end gap-3 pt-2 border-t border-[var(--glass-stroke-base)] -mx-6 px-6 pb-1">
            <button
              type="button"
              class="px-4 py-2 text-sm rounded-lg border border-[var(--glass-stroke-base)] bg-white text-[var(--glass-text-primary)] hover:bg-[var(--glass-bg-muted)]"
              @click="closeForm"
            >
              {{ t('common.cancel') }}
            </button>
            <button
              type="submit"
              class="px-4 py-2 text-sm rounded-lg bg-[var(--glass-tone-info-fg,#3b82f6)] text-white shadow-md shadow-blue-500/25 hover:opacity-95"
            >
              {{ editingId ? t('apiConfig.save') : t('apiConfig.addProviderSubmit') }}
            </button>
          </footer>
        </form>
      </div>
    </div>

    <div v-if="showErrorDialog" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showErrorDialog = false">
      <div class="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
        <h3 class="text-lg font-semibold mb-4 text-red-600">错误</h3>
        <p class="text-sm text-gray-700 dark:text-gray-300 mb-6">{{ errorMessage }}</p>
        <div class="flex justify-end">
          <button type="button" class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600" @click="showErrorDialog = false">确定</button>
        </div>
      </div>
    </div>

    <div
      v-if="showTutorialDialog"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="showTutorialDialog = false"
    >
      <div class="bg-white rounded-lg p-5 w-full max-w-sm mx-4 shadow-xl border border-[var(--glass-stroke-base)]">
        <h3 class="text-base font-semibold text-[var(--glass-text-primary)] mb-2">
          {{ t('apiConfig.tutorialFor', { provider: tutorialProviderName }) }}
        </h3>
        <p class="text-xs text-[var(--glass-text-tertiary)] mb-3">{{ t('apiConfig.tutorialTip') }}</p>
        <p class="text-sm break-all text-[var(--glass-text-secondary)] bg-[var(--glass-bg-muted)] rounded px-3 py-2">
          {{ tutorialUrl || t('apiConfig.tutorialUnavailable') }}
        </p>
        <div class="flex justify-end gap-2 mt-4">
          <button
            type="button"
            class="px-3 py-1.5 text-sm rounded border border-[var(--glass-stroke-base)]"
            @click="showTutorialDialog = false"
          >
            {{ t('common.cancel') }}
          </button>
          <a
            v-if="tutorialUrl"
            :href="tutorialUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="px-3 py-1.5 text-sm rounded bg-[var(--glass-tone-info-fg,#3b82f6)] text-white"
          >
            {{ t('apiConfig.openTutorial') }}
          </a>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useApiConfig } from '@/composables/useApiConfig'
import type { SupportedModelItem, SupportedProviderItem, UserModelConfigItem } from '@/constants/apiConfig'

defineProps<{ embedded?: boolean }>()

/** API 类型下拉顺序（按 slug）；其余供应商排在后面 */
const API_TYPE_SLUG_ORDER = [
  'google',
  'openai',
  'openrouter',
  'ark',
  'qwen',
  'minimax',
  'anthropic',
  'vidu',
  'fal',
  'ernie',
  'xinghuo',
]

const { t } = useI18n()
const route = useRoute()
const locale = (route.params.locale as string) || 'zh'
const isZh = computed(() => locale.startsWith('zh'))

const api = useApiConfig(locale)

type ModelTab = 'llm' | 'image' | 'video'
const modelTypeTabs: Array<{ value: ModelTab; label: string }> = [
  { value: 'llm', label: '文本' },
  { value: 'image', label: '图像' },
  { value: 'video', label: '视频' },
]

const providerTabById = ref<Record<number, ModelTab>>({})
const quickApiKey = ref<Record<number, string>>({})

const showForm = ref(false)
const showErrorDialog = ref(false)
const errorMessage = ref('')
const activatingByModelKey = ref<Record<string, boolean>>({})
const showTutorialDialog = ref(false)
const tutorialProviderName = ref('')
const tutorialUrl = ref('')
const editingId = ref<number | null>(null)
const formApiTypeSlug = ref('')
const formConnectionName = ref('')
const formData = ref<{
  providerId: number | ''
  modelId: number | ''
  baseUrl: string
  apiKey: string
}>({
  providerId: '',
  modelId: '',
  baseUrl: '',
  apiKey: '',
})

const providers = computed(() =>
  [...api.supportedProviders].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
)

const apiTypeOptions = computed(() => {
  const list = providers.value
  const orderedSlugs = API_TYPE_SLUG_ORDER.filter((s) => list.some((p) => p.slug === s))
  const ordered = orderedSlugs.map((slug) => ({ slug, label: apiTypeLabelForSlug(slug) }))
  const extra = list
    .filter((p) => !API_TYPE_SLUG_ORDER.includes(p.slug))
    .map((p) => ({ slug: p.slug, label: displayProviderName(p) }))
  return [...ordered, ...extra]
})

const configByProviderModel = computed(() => {
  const map = new Map<string, UserModelConfigItem>()
  for (const c of api.userModelConfigs) {
    map.set(`${Number(c.providerId)}:${Number(c.modelId)}`, c)
  }
  return map
})

const providerSavedApiKeyMap = computed(() => {
  const map: Record<number, string> = {}
  for (const c of api.userModelConfigs) {
    const pid = Number(c.providerId)
    if (!pid || map[pid]) continue
    const raw = (c.apiKey ?? '').trim()
    if (raw) map[pid] = raw
  }
  return map
})

const supportedModelsForProvider = computed(() => {
  if (!formData.value.providerId) return []
  return api.supportedModelsByProvider[formData.value.providerId] ?? []
})

function displayProviderName(provider: SupportedProviderItem): string {
  return isZh.value && provider.nameZh ? provider.nameZh : provider.name
}

function displayModelName(model: SupportedModelItem): string {
  return isZh.value && model.nameZh ? model.nameZh : model.name
}

function openTutorial(provider: SupportedProviderItem) {
  tutorialProviderName.value = displayProviderName(provider)
  tutorialUrl.value = (provider.tutorialUrl ?? '').trim()
  showTutorialDialog.value = true
}

function apiTypeLabelForSlug(slug: string): string {
  const keys: Record<string, string> = {
    google: 'apiConfig.apiTypeGeminiCompat',
    openai: 'apiConfig.apiTypeOpenAICompat',
    openrouter: 'apiConfig.apiTypeOpenRouter',
    ark: 'apiConfig.apiTypeVolcengineArk',
    qwen: 'apiConfig.apiTypeQwen',
    minimax: 'apiConfig.apiTypeMiniMax',
    anthropic: 'apiConfig.apiTypeAnthropic',
    vidu: 'apiConfig.apiTypeVidu',
    fal: 'apiConfig.apiTypeFal',
    ernie: 'apiConfig.apiTypeErnie',
    xinghuo: 'apiConfig.apiTypeXinghuo',
  }
  const i18nKey = keys[slug]
  if (i18nKey) return t(i18nKey)
  const p = providers.value.find((x) => x.slug === slug)
  return p ? displayProviderName(p) : slug
}

function defaultApiTypeSlug(): string {
  const opts = apiTypeOptions.value
  const gemini = opts.find((o) => o.slug === 'google')
  return gemini?.slug ?? opts[0]?.slug ?? ''
}

function syncProviderFromSlug() {
  const slug = formApiTypeSlug.value
  const p = providers.value.find((x) => x.slug === slug)
  formData.value.providerId = p?.id ?? ''
}

function onApiTypeSlugChange() {
  if (editingId.value) return
  syncProviderFromSlug()
  formData.value.modelId = ''
  formConnectionName.value = ''
}

function tryResolveModelFromName() {
  const q = formConnectionName.value.trim()
  if (!q) return
  const models = supportedModelsForProvider.value
  const hit =
    models.find((m) => displayModelName(m) === q) ||
    models.find((m) => m.modelKey === q) ||
    models.find((m) => String(m.id) === q)
  if (hit) formData.value.modelId = hit.id
}

function currentTab(providerId: number): ModelTab {
  return providerTabById.value[providerId] ?? 'llm'
}

function currentTabLabel(providerId: number): string {
  return modelTypeTabs.find((t0) => t0.value === currentTab(providerId))?.label ?? '文本'
}

function setTab(providerId: number, tab: ModelTab) {
  providerTabById.value = { ...providerTabById.value, [providerId]: tab }
}

function filteredModels(providerId: number): SupportedModelItem[] {
  const models = api.supportedModelsByProvider[providerId] ?? []
  return models.filter((m) => m.type === currentTab(providerId))
}

function getConfig(providerId: number, modelId: number): UserModelConfigItem | null {
  return configByProviderModel.value.get(`${Number(providerId)}:${Number(modelId)}`) ?? null
}

function providerApiKeyMasked(providerId: number): string {
  const raw = providerSavedApiKeyMap.value[Number(providerId)] ?? ''
  if (!raw) return ''
  const tail = raw.slice(-4)
  return tail ? `****${tail}` : '****'
}

async function onStatusClick(providerId: number, modelId: number) {
  if (getConfig(providerId, modelId)) return
  const key = `${providerId}:${modelId}`
  if (activatingByModelKey.value[key]) return
  activatingByModelKey.value = { ...activatingByModelKey.value, [key]: true }
  try {
    const model = (api.supportedModelsByProvider[providerId] ?? []).find((m) => m.id === modelId)
    await api.saveUserModelConfig({
      providerId,
      modelId,
      baseUrl: model?.defaultBaseUrl ?? null,
      apiKey: null,
    })
    if (api.saveStatus === 'error' || api.error) {
      errorMessage.value = api.error || '启用失败，请重试'
      showErrorDialog.value = true
    }
  } catch (err: unknown) {
    errorMessage.value = err instanceof Error ? err.message : '启用失败，请重试'
    showErrorDialog.value = true
  } finally {
    activatingByModelKey.value = { ...activatingByModelKey.value, [key]: false }
  }
}

async function openAddForm(providerId?: number, modelId?: number) {
  editingId.value = null
  formApiTypeSlug.value = ''
  formConnectionName.value = ''
  formData.value = {
    providerId: '',
    modelId: '',
    baseUrl: '',
    apiKey: '',
  }
  const ok = await api.fetchCatalog()
  if (!ok) {
    errorMessage.value = api.error || '加载供应商目录失败'
    showErrorDialog.value = true
    return
  }
  if (providerId != null) {
    const p = providers.value.find((x) => x.id === providerId)
    formApiTypeSlug.value = p?.slug ?? defaultApiTypeSlug()
    formData.value.providerId = providerId
    if (modelId != null) {
      formData.value.modelId = modelId
      const models = api.supportedModelsByProvider[providerId] ?? []
      const m = models.find((x) => x.id === modelId)
      formConnectionName.value = m ? displayModelName(m) : ''
    } else {
      formData.value.modelId = ''
      formConnectionName.value = ''
    }
  } else {
    formApiTypeSlug.value = defaultApiTypeSlug()
    syncProviderFromSlug()
    formData.value.modelId = ''
    formConnectionName.value = ''
  }
  showForm.value = true
}

async function editConfig(config: UserModelConfigItem) {
  const [catalogOk, latest] = await Promise.all([
    api.fetchCatalog(),
    api.fetchUserModelConfig(config.id),
  ])
  if (!catalogOk || !latest) {
    errorMessage.value = api.error || '加载配置失败'
    showErrorDialog.value = true
    return
  }
  editingId.value = config.id
  const p = providers.value.find((x) => x.id === latest.providerId)
  formApiTypeSlug.value = p?.slug ?? ''
  const models = api.supportedModelsByProvider[latest.providerId] ?? []
  const m = models.find((x) => x.id === latest.modelId)
  formConnectionName.value = m ? displayModelName(m) : ''
  formData.value = {
    providerId: latest.providerId,
    modelId: latest.modelId,
    baseUrl: latest.baseUrl ?? '',
    apiKey: latest.apiKey ?? '',
  }
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingId.value = null
  formApiTypeSlug.value = ''
  formConnectionName.value = ''
  formData.value = { providerId: '', modelId: '', baseUrl: '', apiKey: '' }
}

async function saveForm() {
  if (!editingId.value) {
    tryResolveModelFromName()
  }
  if (!formData.value.providerId || !formApiTypeSlug.value) {
    errorMessage.value = t('apiConfig.selectProviderType')
    showErrorDialog.value = true
    return
  }
  if (!formData.value.modelId) {
    errorMessage.value = formConnectionName.value.trim() ? t('apiConfig.resolveModelFailed') : t('apiConfig.selectProviderAndModel')
    showErrorDialog.value = true
    return
  }
  if (!editingId.value && !formData.value.apiKey?.trim()) {
    errorMessage.value = t('apiConfig.apiKeyRequiredNew')
    showErrorDialog.value = true
    return
  }
  try {
    await api.saveUserModelConfig({
      id: editingId.value,
      providerId: formData.value.providerId,
      modelId: formData.value.modelId,
      baseUrl: formData.value.baseUrl?.trim() || null,
      apiKey: formData.value.apiKey?.trim() || null,
    })
    await api.fetchConfig()
    closeForm()
  } catch (err: unknown) {
    errorMessage.value = err instanceof Error ? err.message : '保存失败，请重试'
    showErrorDialog.value = true
  }
}

async function quickConnect(providerId: number) {
  const apiKey = quickApiKey.value[providerId]?.trim()
  if (!apiKey) {
    errorMessage.value = '请先输入 API Key'
    showErrorDialog.value = true
    return
  }
  const model = filteredModels(providerId)[0]
  if (!model) {
    errorMessage.value = '当前分类暂无可连接模型'
    showErrorDialog.value = true
    return
  }
  await api.saveUserModelConfig({
    providerId,
    modelId: model.id,
    apiKey,
    baseUrl: model.defaultBaseUrl ?? null,
  })
  if (api.saveStatus === 'error' || api.error) {
    errorMessage.value = api.error || '连接失败，请重试'
    showErrorDialog.value = true
    return
  }
  quickApiKey.value = { ...quickApiKey.value, [providerId]: '' }
}

async function deleteConfig(config: UserModelConfigItem) {
  if (!confirm(`确定删除「${config.providerName} - ${config.modelName}」的配置吗？`)) return
  await api.deleteUserModelConfig(config.id)
}

onMounted(() => {
  api.fetchConfig()
})
</script>

<style scoped>
.api-config-surface {
  border-radius: 14px;
  padding: 10px;
}

.pool-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.empty-state {
  text-align: center;
  padding: 24px 8px;
}

.provider-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 14px;
}

@media (min-width: 1024px) {
  .provider-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.provider-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.provider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.provider-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--glass-text-primary);
}

.api-key-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.api-key-actions {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.key-input {
  flex: 1;
}

.connect-btn {
  border-radius: 999px;
  border: 1px solid #c7d2fe;
  background: #eef2ff;
  color: #334155;
  padding: 6px 12px;
  font-size: 12px;
}

.connect-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.type-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  border-radius: 10px;
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.03));
  padding: 4px;
}

.type-tab {
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 12px;
  padding: 7px 0;
  color: var(--glass-text-secondary);
}

.type-tab.active {
  background: #fff;
  color: var(--glass-text-primary);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
}

.model-list {
  border-radius: 10px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  background: #fff;
  padding: 10px;
}

.model-list-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 8px;
}

.model-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 0;
  border-top: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.06));
}

.model-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--glass-text-primary);
}

.model-key {
  font-size: 11px;
  color: var(--glass-text-tertiary);
}

.model-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.status-pill {
  border-radius: 999px;
  background: #f1f5f9;
  color: #94a3b8;
  font-size: 11px;
  padding: 3px 8px;
  border: none;
}

.status-pill.on {
  background: #d1fae5;
  color: #047857;
}

.status-pill:not(:disabled) {
  cursor: pointer;
}

.mini-btn {
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.1));
  border-radius: 7px;
  padding: 2px 8px;
  font-size: 11px;
  background: #fff;
}

.mini-btn.add {
  color: #2563eb;
}

.mini-btn.danger {
  color: #dc2626;
}
</style>
