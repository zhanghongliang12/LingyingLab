<template>
  <div class="glass-surface p-8 rounded-xl max-w-2xl">
    <h2 class="text-lg font-semibold text-[var(--glass-text-primary)] mb-2">{{ t('workspaceDetail.stageEditor') }}</h2>
    <p class="text-[var(--glass-text-secondary)] mb-4">{{ t('editorStage.description') }}</p>
    <p v-if="episodeName" class="text-sm text-[var(--glass-text-tertiary)] mb-6">
      {{ t('workspaceDetail.currentEpisode') }}：{{ episodeName }}
    </p>
    <div class="flex flex-wrap gap-3">
      <button
        type="button"
        class="glass-btn-base glass-btn-primary px-4 py-2"
        @click="emit('goToStage', 'videos')"
      >
        {{ t('editorStage.goToVideos') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

defineProps<{
  episodeName?: string | null
}>()

const emit = defineEmits<{
  goToStage: [stage: string]
}>()

const { t } = useI18n()
</script>
