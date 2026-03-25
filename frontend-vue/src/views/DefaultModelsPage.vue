<template>
  <div class="default-models-page max-w-5xl mx-auto px-4 py-8">
    <header class="mb-6">
      <h1 class="text-2xl font-bold text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.title') }}</h1>
    </header>

    <div v-if="api.loading" class="text-[var(--glass-text-tertiary)]">{{ t('common.loading') }}</div>

    <div v-else class="main-card rounded-2xl border border-[var(--glass-stroke-base)] bg-white/85 shadow-sm overflow-hidden">
      <div class="h-2 bg-gradient-to-r from-sky-100 via-blue-50/80 to-transparent" aria-hidden="true" />

      <div class="p-6 sm:p-8 space-y-10">
        <!-- 默认模型配置说明 -->
        <section class="flex gap-4">
          <div class="shrink-0 w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-500" aria-hidden="true">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.75"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 000 3.348c1.087.63 1.087 2.19 0 2.819a1.724 1.724 0 00-1.065 2.571c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 000-3.348 1.087-1.087 2.19 0 0-2.819-1.724 1.724 0 00-2.571-1.065c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.sectionDefaultTitle') }}</h2>
            <p class="mt-1.5 text-sm text-[var(--glass-text-secondary)] leading-relaxed">
              {{ t('defaultModelsPage.sectionDefaultDesc') }}
            </p>
          </div>
        </section>

        <!-- 文本分析与视频能力 -->
        <section>
          <div class="flex items-center gap-2 mb-4">
            <span class="text-sky-500" aria-hidden="true">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
              </svg>
            </span>
            <h2 class="text-base font-semibold text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.sectionTextVideoTitle') }}</h2>
          </div>
          <div class="grid md:grid-cols-2 gap-4">
            <article class="sub-card rounded-xl border border-[var(--glass-stroke-base)] bg-white p-4 sm:p-5 shadow-sm">
              <div class="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="text-sky-600 shrink-0" aria-hidden="true">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </span>
                  <h3 class="text-sm font-semibold text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.textAnalysisTitle') }}</h3>
                </div>
                <label class="flex items-center gap-2 text-xs text-[var(--glass-text-secondary)] shrink-0">
                  <span>{{ t('defaultModelsPage.analysisConcurrency') }}</span>
                  <input
                    v-model.number="analysisConcurrency"
                    type="number"
                    min="1"
                    max="32"
                    class="w-14 rounded-md border border-[var(--glass-stroke-base)] bg-white px-2 py-1 text-xs text-center"
                    @change="onConcurrencyChange"
                  />
                </label>
              </div>
              <p class="text-xs text-[var(--glass-text-tertiary)] mb-4 leading-relaxed">{{ t('defaultModelsPage.textAnalysisDesc') }}</p>
              <select
                :value="api.defaultModels.analysisModel ?? ''"
                class="glass-select-base w-full px-3 py-2.5 text-sm rounded-lg"
                @change="onDefaultModelSelect('analysisModel', ($event.target as HTMLSelectElement).value)"
              >
                <option value="">{{ t('defaultModelsPage.requiredConfig') }}</option>
                <option v-for="opt in llmOptions" :key="opt.modelId" :value="opt.modelId">{{ opt.name }} ({{ opt.provider }})</option>
              </select>
            </article>

            <article class="sub-card rounded-xl border border-[var(--glass-stroke-base)] bg-white p-4 sm:p-5 shadow-sm">
              <div class="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="text-sky-600 shrink-0" aria-hidden="true">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                    </svg>
                  </span>
                  <h3 class="text-sm font-semibold text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.videoGenTitle') }}</h3>
                </div>
                <label class="flex items-center gap-2 text-xs text-[var(--glass-text-secondary)] shrink-0">
                  <span>{{ t('defaultModelsPage.videoConcurrency') }}</span>
                  <input
                    v-model.number="videoConcurrency"
                    type="number"
                    min="1"
                    max="32"
                    class="w-14 rounded-md border border-[var(--glass-stroke-base)] bg-white px-2 py-1 text-xs text-center"
                    @change="onConcurrencyChange"
                  />
                </label>
              </div>
              <p class="text-xs text-[var(--glass-text-tertiary)] mb-4 leading-relaxed">{{ t('defaultModelsPage.videoGenDesc') }}</p>
              <select
                :value="api.defaultModels.videoModel ?? ''"
                class="glass-select-base w-full px-3 py-2.5 text-sm rounded-lg"
                @change="onDefaultModelSelect('videoModel', ($event.target as HTMLSelectElement).value)"
              >
                <option value="">{{ t('defaultModelsPage.requiredConfig') }}</option>
                <option v-for="opt in videoOptions" :key="opt.modelId" :value="opt.modelId">{{ opt.name }} ({{ opt.provider }})</option>
              </select>
            </article>
          </div>
        </section>

        <!-- 全局图像模型配置 -->
        <section>
          <div class="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div class="flex items-center gap-2">
              <span class="text-violet-500" aria-hidden="true">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </span>
              <h2 class="text-base font-semibold text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.sectionImageTitle') }}</h2>
            </div>
            <label class="flex items-center gap-2 text-xs text-[var(--glass-text-secondary)]">
              <span>{{ t('defaultModelsPage.imageConcurrency') }}</span>
              <input
                v-model.number="imageConcurrency"
                type="number"
                min="1"
                max="32"
                class="w-14 rounded-md border border-[var(--glass-stroke-base)] bg-white px-2 py-1 text-xs text-center"
                @change="onConcurrencyChange"
              />
            </label>
          </div>

          <div class="rounded-xl border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-muted)]/35 p-4 sm:p-5 space-y-4">
            <div class="flex gap-2 rounded-lg border border-amber-200/80 bg-amber-50/90 px-3 py-2.5 text-sm text-amber-950">
              <span class="shrink-0 text-amber-600 mt-0.5" aria-hidden="true">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clip-rule="evenodd"
                  />
                </svg>
              </span>
              <p class="leading-relaxed">{{ t('defaultModelsPage.imageWarning') }}</p>
            </div>

            <div class="grid sm:grid-cols-2 gap-3 pt-1">
              <div class="rounded-lg border border-[var(--glass-stroke-base)] bg-white p-4 shadow-sm">
                <div class="flex items-center gap-2 mb-3">
                  <span class="text-violet-500 shrink-0" aria-hidden="true">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </span>
                  <h4 class="text-sm font-medium text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.cardCharacter') }}</h4>
                </div>
                <select
                  class="glass-select-base w-full px-3 py-2 text-sm rounded-lg"
                  :value="api.defaultModels.characterModel ?? ''"
                  @change="onDefaultModelSelect('characterModel', ($event.target as HTMLSelectElement).value)"
                >
                  <option value="">{{ t('apiConfig.noSelection') }}</option>
                  <option v-for="opt in imageOptions" :key="opt.modelId" :value="opt.modelId">{{ opt.name }} ({{ opt.provider }})</option>
                </select>
              </div>
              <div class="rounded-lg border border-[var(--glass-stroke-base)] bg-white p-4 shadow-sm">
                <div class="flex items-center gap-2 mb-3">
                  <span class="text-violet-500 shrink-0" aria-hidden="true">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <h4 class="text-sm font-medium text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.cardScene') }}</h4>
                </div>
                <select
                  class="glass-select-base w-full px-3 py-2 text-sm rounded-lg"
                  :value="api.defaultModels.locationModel ?? ''"
                  @change="onDefaultModelSelect('locationModel', ($event.target as HTMLSelectElement).value)"
                >
                  <option value="">{{ t('apiConfig.noSelection') }}</option>
                  <option v-for="opt in imageOptions" :key="opt.modelId" :value="opt.modelId">{{ opt.name }} ({{ opt.provider }})</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <!-- 扩展功能 -->
        <section>
          <div class="flex items-center gap-2 mb-4">
            <span class="text-emerald-600" aria-hidden="true">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </span>
            <h2 class="text-base font-semibold text-[var(--glass-text-primary)]">{{ t('defaultModelsPage.sectionExtendTitle') }}</h2>
          </div>
          <div class="grid sm:grid-cols-3 gap-4">
            <article class="rounded-xl border border-[var(--glass-stroke-base)] bg-white p-4 shadow-sm">
              <h4 class="text-sm font-medium text-[var(--glass-text-primary)] mb-3">{{ t('apiConfig.defaults.lipSyncModel') }}</h4>
              <select
                :value="api.defaultModels.lipSyncModel ?? ''"
                class="glass-select-base w-full px-3 py-2 text-sm rounded-lg"
                @change="onDefaultModelSelect('lipSyncModel', ($event.target as HTMLSelectElement).value)"
              >
                <option value="">{{ t('defaultModelsPage.disabledFeature') }}</option>
                <option v-for="opt in lipSyncOptions" :key="opt.modelId" :value="opt.modelId">{{ opt.name }} ({{ opt.provider }})</option>
              </select>
            </article>
            <article class="rounded-xl border border-[var(--glass-stroke-base)] bg-white p-4 shadow-sm">
              <h4 class="text-sm font-medium text-[var(--glass-text-primary)] mb-3">{{ t('defaultModelsPage.speechSynth') }}</h4>
              <select class="glass-select-base w-full px-3 py-2 text-sm rounded-lg opacity-80" disabled>
                <option value="">{{ t('defaultModelsPage.disabledFeature') }}</option>
              </select>
            </article>
            <article class="rounded-xl border border-[var(--glass-stroke-base)] bg-white p-4 shadow-sm">
              <h4 class="text-sm font-medium text-[var(--glass-text-primary)] mb-3">{{ t('defaultModelsPage.timbreDesign') }}</h4>
              <select class="glass-select-base w-full px-3 py-2 text-sm rounded-lg opacity-80" disabled>
                <option value="">{{ t('defaultModelsPage.disabledFeature') }}</option>
              </select>
            </article>
          </div>
        </section>

        <p v-if="pageSaveError" class="text-sm text-red-600">{{ pageSaveError }}</p>
        <p v-if="api.defaultModelsSaveStatus === 'error'" class="text-sm text-red-600">{{ api.defaultModelsError }}</p>
        <p v-if="api.defaultModelsSaveStatus === 'saved'" class="text-sm text-emerald-600">{{ t('defaultModelsPage.savedHint') }}</p>

        <div class="flex justify-end pt-2 border-t border-[var(--glass-stroke-base)]">
          <button
            type="button"
            class="glass-btn-base glass-btn-primary text-sm px-5 py-2 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
            :disabled="api.defaultModelsSaveStatus === 'saving'"
            @click="onSave"
          >
            {{
              api.defaultModelsSaveStatus === 'saving'
                ? t('apiConfig.saving')
                : api.defaultModelsSaveStatus === 'saved'
                  ? t('apiConfig.saved')
                  : t('apiConfig.save')
            }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useApiConfig } from '@/composables/useApiConfig'
import type { DefaultModels } from '@/constants/apiConfig'

const { t } = useI18n()
const route = useRoute()
const locale = (route.params.locale as string) || 'zh'
const api = useApiConfig(locale)

const analysisConcurrency = ref(5)
const videoConcurrency = ref(5)
const imageConcurrency = ref(5)

const pageSaveError = ref('')

const llmOptions = computed(() => {
  const enabled = api.enabledModelsByType.llm ?? []
  return enabled.length ? enabled : (api.availableModelsByType.llm ?? [])
})
const videoOptions = computed(() => {
  const enabled = api.enabledModelsByType.video ?? []
  return enabled.length ? enabled : (api.availableModelsByType.video ?? [])
})
const imageOptions = computed(() => {
  const enabled = api.enabledModelsByType.image ?? []
  return enabled.length ? enabled : (api.availableModelsByType.image ?? [])
})
const lipSyncOptions = computed(() => {
  const enabled = api.enabledModelsByType.lipsync ?? []
  return enabled.length ? enabled : (api.availableModelsByType.lipsync ?? [])
})

function normalizeConcurrency(value: unknown, fallback = 5): number {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  const intN = Math.trunc(n)
  return Math.min(32, Math.max(1, intN))
}

function buildCapabilityDefaults(): Record<string, Record<string, unknown>> {
  return {
    analysis: { concurrency: normalizeConcurrency(analysisConcurrency.value) },
    video: { concurrency: normalizeConcurrency(videoConcurrency.value) },
    image: { concurrency: normalizeConcurrency(imageConcurrency.value) },
  }
}

async function onDefaultModelSelect(field: keyof DefaultModels, value: string) {
  api.updateDefaultModel(field, value)
  await api.saveDefaultModels(buildCapabilityDefaults())
}

async function onConcurrencyChange() {
  pageSaveError.value = ''
  analysisConcurrency.value = normalizeConcurrency(analysisConcurrency.value)
  videoConcurrency.value = normalizeConcurrency(videoConcurrency.value)
  imageConcurrency.value = normalizeConcurrency(imageConcurrency.value)
  await api.saveDefaultModels(buildCapabilityDefaults())
}

async function onSave() {
  pageSaveError.value = ''
  await api.saveDefaultModels(buildCapabilityDefaults())
}

onMounted(async () => {
  await api.fetchConfig()
  const cap = api.capabilityDefaults ?? {}
  analysisConcurrency.value = normalizeConcurrency(cap.analysis?.concurrency, analysisConcurrency.value)
  videoConcurrency.value = normalizeConcurrency(cap.video?.concurrency, videoConcurrency.value)
  imageConcurrency.value = normalizeConcurrency(cap.image?.concurrency, imageConcurrency.value)
})
</script>
