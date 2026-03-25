<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" @click.self="$emit('close')">
    <div class="glass-surface p-6 rounded-2xl w-full max-w-md shadow-xl">
      <h3 class="text-lg font-semibold text-[var(--glass-text-primary)] mb-4">
        {{ folder ? t('assetHub.editFolder') : t('assetHub.newFolder') }}
      </h3>
      <input
        v-model="name"
        type="text"
        class="glass-input-base px-4 py-2 mb-4"
        :placeholder="t('assetHub.folderNamePlaceholder')"
        @keydown.enter="save"
      />
      <div class="flex justify-end gap-2">
        <button type="button" class="glass-btn-base glass-btn-soft px-4 py-2" @click="$emit('close')">
          {{ t('assetHub.cancel') }}
        </button>
        <button type="button" class="glass-btn-base glass-btn-primary px-4 py-2" :disabled="!name.trim()" @click="save">
          {{ folder ? t('assetHub.save') : t('assetHub.create') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { GlobalFolder } from '@/composables/useGlobalAssets'

const props = defineProps<{
  folder: GlobalFolder | null
}>()

const emit = defineEmits<{
  close: []
  save: [name: string]
}>()

const { t } = useI18n()
const name = ref('')

watch(
  () => props.folder,
  (f) => {
    name.value = f ? f.name : ''
  },
  { immediate: true }
)

function save() {
  const n = name.value.trim()
  if (n) emit('save', n)
}
</script>
