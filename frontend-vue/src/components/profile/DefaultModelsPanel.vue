<template>
  <div class="space-y-4 max-w-md">
    <div>
      <label class="block text-sm font-medium text-[var(--glass-text-secondary)] mb-1">{{ t('profile.videoModel') }}</label>
      <input
        v-model="form.videoModel"
        type="text"
        class="glass-input-base w-full px-3 py-2 text-sm"
        :placeholder="t('profile.videoModelPlaceholder')"
      />
    </div>
    <div>
      <label class="block text-sm font-medium text-[var(--glass-text-secondary)] mb-1">{{ t('profile.videoRatio') }}</label>
      <select v-model="form.videoRatio" class="glass-select-base w-full px-3 py-2 text-sm">
        <option v-for="r in VIDEO_RATIOS" :key="r.value" :value="r.value">{{ r.label }}</option>
      </select>
    </div>
    <div>
      <label class="block text-sm font-medium text-[var(--glass-text-secondary)] mb-1">{{ t('profile.artStyle') }}</label>
      <select v-model="form.artStyle" class="glass-select-base w-full px-3 py-2 text-sm">
        <option v-for="s in ART_STYLES" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
    </div>
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="glass-btn-base glass-btn-primary px-4 py-2"
        :disabled="saveStatus === 'saving'"
        @click="savePreferences"
      >
        {{ saveStatus === 'saving' ? t('profile.saving') : saveStatus === 'saved' ? t('profile.saved') : t('profile.save') }}
      </button>
      <span v-if="prefsError" class="text-sm text-red-600">{{ prefsError }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'
import { useUserPreferences } from '@/composables/useUserPreferences'
import { ART_STYLES, VIDEO_RATIOS } from '@/constants/artStyles'

const { t } = useI18n()

const form = reactive({
  videoModel: '',
  videoRatio: '9:16',
  artStyle: 'american-comic',
})

const saveStatus = ref<'idle' | 'saving' | 'saved'>('idle')
const prefsError = ref('')

async function loadPreferences() {
  try {
    const res = await apiFetch('/api/user/preferences')
    if (!res.ok) return
    const data = await res.json()
    form.videoModel = (data.videoModel as string) ?? ''
    form.videoRatio = (data.videoRatio as string) ?? '9:16'
    form.artStyle = (data.artStyle as string) ?? 'american-comic'
  } catch {
    // ignore
  }
}

async function savePreferences() {
  prefsError.value = ''
  saveStatus.value = 'saving'
  try {
    const res = await apiFetch('/api/user/preferences', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        videoModel: form.videoModel.trim() || null,
        videoRatio: form.videoRatio,
        artStyle: form.artStyle,
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      prefsError.value = (data?.detail as string) || (data?.message as string) || t('profile.saveFailed')
      return
    }
    saveStatus.value = 'saved'
    useUserPreferences().invalidate()
    setTimeout(() => { saveStatus.value = 'idle' }, 2000)
  } catch (e) {
    prefsError.value = e instanceof Error ? e.message : t('profile.saveFailed')
  } finally {
    saveStatus.value = saveStatus.value === 'saving' ? 'idle' : saveStatus.value
  }
}

onMounted(() => {
  loadPreferences()
})
</script>
