<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" @click.self="handleBackdropClick">
    <div class="glass-surface p-6 rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold text-[var(--glass-text-primary)]">{{ t('assetModal.voice.title') }}</h3>
        <button type="button" class="text-[var(--glass-text-tertiary)] hover:text-[var(--glass-text-primary)]" @click="$emit('close')">×</button>
      </div>

      <div class="flex gap-2 mb-4">
        <button
          type="button"
          class="glass-btn-base px-3 py-1.5 text-sm"
          :class="mode === 'upload' ? 'glass-btn-primary' : 'glass-btn-soft'"
          @click="mode = 'upload'"
        >
          {{ t('assetModal.voice.modeUpload') }}
        </button>
        <button
          type="button"
          class="glass-btn-base px-3 py-1.5 text-sm"
          :class="mode === 'ai' ? 'glass-btn-primary' : 'glass-btn-soft'"
          @click="mode = 'ai'"
        >
          {{ t('assetModal.voice.modeAi') }}
        </button>
      </div>

      <form @submit.prevent="submit" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.voice.name') }} <span class="text-red-500">*</span></label>
          <input
            v-model="name"
            type="text"
            class="glass-input-base px-4 py-2 w-full"
            :placeholder="t('assetModal.voice.namePlaceholder')"
            required
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.voice.description') }}</label>
          <input
            v-model="description"
            type="text"
            class="glass-input-base px-4 py-2 w-full"
            :placeholder="t('assetModal.voice.descPlaceholder')"
          />
        </div>

        <template v-if="mode === 'upload'">
          <div>
            <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.voice.modeUpload') }}</label>
            <input
              ref="fileInputRef"
              type="file"
              accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac"
              class="block w-full text-sm text-[var(--glass-text-secondary)]"
              @change="onFileChange"
            />
            <p class="text-xs text-[var(--glass-text-tertiary)] mt-1">{{ t('assetModal.voice.uploadHint') }}</p>
          </div>
        </template>

        <template v-else>
          <div>
            <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.voice.voicePrompt') }}</label>
            <textarea
              v-model="voicePrompt"
              class="glass-input-base px-4 py-2 w-full min-h-[80px]"
              :placeholder="t('assetModal.voice.voicePromptPlaceholder')"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('assetModal.voice.previewText') }}</label>
            <input
              v-model="previewText"
              type="text"
              class="glass-input-base px-4 py-2 w-full"
              :placeholder="t('assetModal.voice.previewTextPlaceholder')"
              required
            />
          </div>
        </template>

        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        <div class="flex justify-end gap-2">
          <button type="button" class="glass-btn-base glass-btn-soft px-4 py-2" @click="$emit('close')">
            {{ t('assetHub.cancel') }}
          </button>
          <button type="submit" class="glass-btn-base glass-btn-primary px-4 py-2" :disabled="submitting">
            {{ submitting ? (mode === 'ai' ? t('assetModal.voice.designing') : t('assetModal.voice.creating')) : t('assetModal.modal.addVoice') }}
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
const mode = ref<'upload' | 'ai'>('upload')
const fileInputRef = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const voicePrompt = ref('')
const previewText = ref('用于试听')
const submitting = ref(false)
const error = ref('')

function handleBackdropClick() {
  if (!submitting.value) emit('close')
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  selectedFile.value = target.files?.[0] ?? null
}

async function submit() {
  error.value = ''
  if (!name.value.trim()) {
    error.value = t('assetModal.voice.namePlaceholder')
    return
  }
  submitting.value = true
  try {
    if (mode.value === 'upload') {
      if (!selectedFile.value) {
        error.value = t('assetModal.voice.uploadHint')
        submitting.value = false
        return
      }
      const form = new FormData()
      form.append('file', selectedFile.value)
      form.append('name', name.value.trim())
      if (description.value.trim()) form.append('description', description.value.trim())
      if (props.folderId) form.append('folderId', props.folderId)
      const res = await apiFetch('/api/asset-hub/voices/upload', {
        method: 'POST',
        body: form,
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        error.value = (data.detail as string) || (data.message as string) || '上传失败'
        return
      }
    } else {
      if (!voicePrompt.value.trim() || !previewText.value.trim()) {
        error.value = '请填写声音描述与试听文案'
        submitting.value = false
        return
      }
      const designRes = await apiFetch('/api/asset-hub/voice-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voicePrompt: voicePrompt.value.trim(),
          previewText: previewText.value.trim(),
          preferredName: name.value.trim() || 'custom_voice',
          language: 'zh',
        }),
      })
      const designResult = await resolveTaskResponse<{
        voiceId?: string
        audioBase64?: string
      }>(designRes)
      if (!designResult.voiceId || !designResult.audioBase64) {
        error.value = 'AI 设计未返回有效音色'
        submitting.value = false
        return
      }
      const uploadRes = await apiFetch('/api/asset-hub/upload-temp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64: designResult.audioBase64,
          type: 'audio/wav',
          extension: 'wav',
        }),
      })
      if (!uploadRes.ok) {
        error.value = '上传试听音频失败'
        submitting.value = false
        return
      }
      const uploadData = await uploadRes.json() as { key?: string }
      const key = uploadData.key
      if (!key) {
        error.value = '上传试听音频失败'
        submitting.value = false
        return
      }
      const createRes = await apiFetch('/api/asset-hub/voices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.value.trim(),
          description: description.value.trim() || null,
          folderId: props.folderId,
          voiceId: designResult.voiceId,
          voiceType: 'qwen-designed',
          customVoiceUrl: key,
          voicePrompt: voicePrompt.value.trim(),
          gender: null,
          language: 'zh',
        }),
      })
      if (!createRes.ok) {
        const data = await createRes.json().catch(() => ({}))
        error.value = (data.detail as string) || (data.message as string) || '创建失败'
        return
      }
    }
    emit('success')
    emit('close')
  } catch (e) {
    error.value = e instanceof Error ? e.message : '操作失败'
  } finally {
    submitting.value = false
  }
}
</script>
