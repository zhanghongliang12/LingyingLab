<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" @click.self="handleBackdropClick">
    <div class="glass-surface p-6 rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('assetModal.character.title') }}</h3>
        <button type="button" class="text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-primary)]" @click="$emit('close')">×</button>
      </div>
      <form @submit.prevent="submit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.character.name') }} <span class="text-red-500">*</span></label>
          <input
            v-model="name"
            type="text"
            class="glass-input-base px-4 py-2 w-full"
            :placeholder="t('assetModal.character.namePlaceholder')"
            required
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.artStyle.title') }}</label>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="style of ART_STYLES"
              :key="style.value"
              type="button"
              class="glass-btn-base px-3 py-2 rounded-lg text-sm border transition-all text-left"
              :class="artStyle === style.value ? 'ring-2 ring-[var(--glass-tone-info-fg)] border-[var(--glass-stroke-focus)]' : 'glass-btn-soft border-[var(--glass-stroke-base)]'"
              @click="artStyle = style.value"
            >
              <span class="font-medium">{{ style.preview }}</span>
              <span class="ml-1">{{ style.label }}</span>
            </button>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.aiDesign.title') }}</label>
          <p class="text-xs text-[var(--glass-text-tertiary)] mb-1">{{ t('assetModal.aiDesign.tip') }}</p>
          <div class="flex gap-2">
            <input
              v-model="aiInstruction"
              type="text"
              class="glass-input-base px-3 py-2 flex-1 text-sm"
              :placeholder="t('assetModal.aiDesign.placeholder')"
              :disabled="isAiDesigning"
            />
            <button
              type="button"
              class="glass-btn-base glass-btn-soft px-4 py-2 whitespace-nowrap"
              :disabled="!aiInstruction.trim() || isAiDesigning"
              @click="handleAiDesign"
            >
              {{ isAiDesigning ? t('assetModal.aiDesign.generating') : t('assetModal.aiDesign.generate') }}
            </button>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.character.description') }} <span class="text-red-500">*</span></label>
          <textarea
            v-model="description"
            class="glass-input-base px-4 py-2 min-h-[100px] resize-y w-full"
            :placeholder="t('assetModal.character.descPlaceholder')"
            required
          />
        </div>
        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        <div class="flex justify-end gap-2">
          <button type="button" class="glass-btn-base glass-btn-soft px-4 py-2" @click="$emit('close')">
            {{ t('assetHub.cancel') }}
          </button>
          <button type="submit" class="glass-btn-base glass-btn-primary px-4 py-2" :disabled="submitting">
            {{ submitting ? t('assetModal.modal.adding') : t('assetModal.modal.addCharacter') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'
import { resolveTaskResponse } from '@/api/task'
import { ART_STYLES } from '@/constants/artStyles'

const props = defineProps<{
  folderId: string | null
}>()

const emit = defineEmits<{
  close: []
  success: []
}>()

const { t } = useI18n()
const name = ref('')
const description = ref('')
const artStyle = ref('american-comic')
const aiInstruction = ref('')
const submitting = ref(false)
const isAiDesigning = ref(false)
const error = ref('')

function handleBackdropClick() {
  if (!submitting.value && !isAiDesigning.value) emit('close')
}

async function handleAiDesign() {
  const instruction = aiInstruction.value.trim()
  if (!instruction) return
  error.value = ''
  isAiDesigning.value = true
  try {
    const res = await apiFetch('/api/asset-hub/ai-design-character', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userInstruction: instruction }),
    })
    const result = await resolveTaskResponse<{ prompt?: string }>(res)
    if (result.prompt) {
      description.value = result.prompt
      aiInstruction.value = ''
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'AI 设计失败'
  } finally {
    isAiDesigning.value = false
  }
}

async function submit() {
  error.value = ''
  submitting.value = true
  try {
    const body: Record<string, unknown> = {
      name: name.value.trim(),
      description: description.value.trim(),
      artStyle: artStyle.value,
    }
    if (props.folderId) body.folderId = props.folderId
    const res = await apiFetch('/api/asset-hub/characters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      error.value = (data.detail as string) || (data.message as string) || '创建失败'
      return
    }
    emit('success')
    emit('close')
  } catch (e) {
    error.value = e instanceof Error ? e.message : '创建失败'
  } finally {
    submitting.value = false
  }
}
</script>
