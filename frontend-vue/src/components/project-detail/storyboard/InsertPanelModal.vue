<template>
  <div v-if="open" class="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40" @click.self="onClose">
    <div class="glass-surface rounded-2xl w-full max-w-lg overflow-hidden shadow-xl">
      <div class="px-5 py-3 border-b border-[var(--glass-stroke-base)] bg-[var(--glass-bg-surface-strong)]">
        <h2 class="text-base font-bold text-[var(--glass-text-primary)]">
          {{ t('workspaceDetail.storyboardStage.insertBetween', { before: prevPanelNumber, after: nextPanelNumber ?? '' }) }}
        </h2>
      </div>
      <div class="p-4 space-y-3">
        <p class="text-sm text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.storyboardStage.insertPlaceholder') }}</p>
        <textarea
          v-model="userInput"
          class="glass-input w-full text-sm min-h-[80px]"
          :placeholder="t('workspaceDetail.storyboardStage.insertPlaceholder')"
        />
      </div>
      <div class="px-5 py-3 flex justify-end gap-2 border-t border-[var(--glass-stroke-base)]">
        <button type="button" class="glass-btn-base glass-btn-soft px-4 py-2" @click="onClose">
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2"
          :disabled="inserting"
          @click="onSubmit"
        >
          {{ inserting ? t('workspaceDetail.loading') : t('workspaceDetail.storyboardStage.insertPanel') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const props = withDefaults(
  defineProps<{
    open: boolean
    prevPanelNumber: number
    nextPanelNumber?: number | null
    inserting?: boolean
  }>(),
  { inserting: false }
)

const emit = defineEmits<{
  close: []
  submit: [userInput: string]
}>()

const { t } = useI18n()
const userInput = ref('')

watch(
  () => props.open,
  (v) => {
    if (v) userInput.value = ''
  }
)

function onClose() {
  if (!props.inserting) emit('close')
}

function onSubmit() {
  emit('submit', userInput.value)
}
</script>
