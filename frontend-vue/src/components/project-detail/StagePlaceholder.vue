<template>
  <div class="glass-surface p-8 rounded-xl">
    <h2 class="text-lg font-semibold text-[var(--glass-text-primary)] mb-2">{{ stageLabel }}</h2>
    <p class="text-[var(--glass-text-tertiary)]">{{ t('workspaceDetail.stagePlaceholder', { stage }) }}</p>
    <p v-if="episodeName" class="mt-2 text-sm text-[var(--glass-text-secondary)]">
      {{ t('workspaceDetail.currentEpisode') }}：{{ episodeName }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

defineProps<{
  stage: string
  stageLabel: string
  episodeName?: string | null
}>()

const { t } = useI18n()
</script>
