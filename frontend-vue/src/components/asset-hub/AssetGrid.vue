<template>
  <div class="flex-1 min-w-0">
    <div class="glass-surface p-6 rounded-xl">
      <div class="flex items-center gap-2 mb-4">
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2 text-sm"
          @click="$emit('addCharacter')"
        >
          {{ t('assetHub.addCharacter') }}
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2 text-sm"
          @click="$emit('addLocation')"
        >
          {{ t('assetHub.addLocation') }}
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-primary px-4 py-2 text-sm"
          @click="$emit('addVoice')"
        >
          {{ t('assetHub.addVoice') }}
        </button>
      </div>
      <div v-if="loading" class="text-[var(--glass-text-tertiary)] py-8 text-center">加载中...</div>
      <div v-else-if="tab === 'characters' && characters.length === 0" class="py-8 text-center text-[var(--glass-text-tertiary)]">
        <p>{{ t('assetHub.emptyState') }}</p>
        <p class="text-sm mt-1">{{ t('assetHub.emptyStateHint') }}</p>
      </div>
      <div v-else-if="tab === 'locations' && locations.length === 0" class="py-8 text-center text-[var(--glass-text-tertiary)]">
        <p>{{ t('assetHub.emptyState') }}</p>
        <p class="text-sm mt-1">{{ t('assetHub.emptyStateHint') }}</p>
      </div>
      <div v-else-if="tab === 'voices' && voices.length === 0" class="py-8 text-center text-[var(--glass-text-tertiary)]">
        <p>{{ t('assetHub.emptyState') }}</p>
        <p class="text-sm mt-1">{{ t('assetHub.emptyStateHint') }}</p>
      </div>
      <div v-else class="space-y-4">
        <div v-if="tab === 'characters'" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="c in characters"
            :key="c.id"
            class="p-4 rounded-lg border border-[var(--glass-stroke-soft)] bg-[var(--glass-bg-muted)]"
          >
            <p class="font-medium text-[var(--glass-text-primary)] truncate">{{ c.name }}</p>
            <p class="text-xs text-[var(--glass-text-tertiary)] mt-1">{{ (c.appearances?.length ?? 0) }} 形象</p>
          </div>
        </div>
        <div v-if="tab === 'locations'" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="loc in locations"
            :key="loc.id"
            class="p-4 rounded-lg border border-[var(--glass-stroke-soft)] bg-[var(--glass-bg-muted)]"
          >
            <p class="font-medium text-[var(--glass-text-primary)] truncate">{{ loc.name }}</p>
            <p class="text-xs text-[var(--glass-text-tertiary)] mt-1">{{ (loc.images?.length ?? 0) }} 张图</p>
          </div>
        </div>
        <div v-if="tab === 'voices'" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="v in voices"
            :key="v.id"
            class="p-4 rounded-lg border border-[var(--glass-stroke-soft)] bg-[var(--glass-bg-muted)]"
          >
            <p class="font-medium text-[var(--glass-text-primary)] truncate">{{ v.name }}</p>
            <p class="text-xs text-[var(--glass-text-tertiary)] mt-1">{{ v.voiceType ?? '—' }}</p>
          </div>
        </div>
      </div>
      <div class="flex gap-2 mt-4 border-t border-[var(--glass-stroke-soft)] pt-4">
        <button
          type="button"
          class="glass-btn-base glass-btn-soft px-3 py-1.5 text-sm"
          :class="tab === 'characters' ? 'ring-2 ring-[var(--glass-tone-info-fg)]' : ''"
          @click="tab = 'characters'"
        >
          {{ t('assetHub.characters') }} ({{ characters.length }})
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-soft px-3 py-1.5 text-sm"
          :class="tab === 'locations' ? 'ring-2 ring-[var(--glass-tone-info-fg)]' : ''"
          @click="tab = 'locations'"
        >
          {{ t('assetHub.locations') }} ({{ locations.length }})
        </button>
        <button
          type="button"
          class="glass-btn-base glass-btn-soft px-3 py-1.5 text-sm"
          :class="tab === 'voices' ? 'ring-2 ring-[var(--glass-tone-info-fg)]' : ''"
          @click="tab = 'voices'"
        >
          {{ t('assetHub.voices') }} ({{ voices.length }})
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { GlobalCharacter, GlobalLocation, GlobalVoice } from '@/composables/useGlobalAssets'

defineProps<{
  characters: GlobalCharacter[]
  locations: GlobalLocation[]
  voices: GlobalVoice[]
  loading: boolean
}>()

defineEmits<{
  addCharacter: []
  addLocation: []
  addVoice: []
}>()

const { t } = useI18n()
const tab = ref<'characters' | 'locations' | 'voices'>('characters')
</script>
