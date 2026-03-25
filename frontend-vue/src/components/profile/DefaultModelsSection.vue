<template>
  <div class="default-models-block mb-5 rounded-xl border border-[var(--glass-stroke-base)] bg-[var(--glass-bg-muted)]/20 p-4 sm:p-5">
    <h3 v-if="showHeading" class="text-sm font-semibold text-[var(--glass-text-primary)] mb-3">{{ t('apiConfig.defaultModels') }}</h3>
    <p v-if="api.defaultModelsSaveStatus === 'error'" class="text-xs text-red-600 mb-2">{{ api.defaultModelsError }}</p>
    <p v-if="api.defaultModelsSaveStatus === 'saved'" class="text-xs text-green-600 mb-2">{{ t('defaultModelsPage.savedHint') }}</p>
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="item in defaultModelCards" :key="item.field" class="space-y-1">
        <label class="block text-xs text-[var(--glass-text-tertiary)]">{{ item.label }}</label>
        <select
          :value="api.defaultModels[item.field]"
          class="glass-select-base w-full px-3 py-2 text-sm"
          @change="(e) => api.updateDefaultModel(item.field, (e.target as HTMLSelectElement).value)"
        >
          <option value="">{{ t('apiConfig.noSelection') }}</option>
          <option
            v-for="opt in (api.enabledModelsByType[item.type] ?? [])"
            :key="opt.modelId"
            :value="opt.modelId"
          >
            {{ opt.name }} ({{ opt.provider }})
          </option>
        </select>
      </div>
    </div>
    <div class="mt-4 flex justify-end">
      <button
        type="button"
        class="glass-btn-base glass-btn-primary text-sm px-3 py-1.5 rounded-md disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
        :disabled="api.defaultModelsSaveStatus === 'saving'"
        @click="api.saveDefaultModels()"
      >
        {{ api.defaultModelsSaveStatus === 'saving' ? t('apiConfig.saving') : api.defaultModelsSaveStatus === 'saved' ? t('apiConfig.saved') : t('apiConfig.save') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

withDefaults(
  defineProps<{
    showHeading?: boolean
    api: {
      defaultModels: Record<string, string>
      defaultModelsSaveStatus: 'idle' | 'saving' | 'saved' | 'error'
      defaultModelsError: string
      enabledModelsByType: Record<string, Array<{ modelKey: string; modelId: string; name: string; provider: string }>>
      saveDefaultModels: () => Promise<void>
      updateDefaultModel: (field: string, modelKey: string) => void
    }
    defaultModelCards: Array<{ field: string; type: string; label: string }>
  }>(),
  { showHeading: true },
)
</script>
