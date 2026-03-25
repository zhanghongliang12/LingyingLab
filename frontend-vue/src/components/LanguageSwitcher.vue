<template>
  <button
    type="button"
    class="text-sm text-[var(--glass-text-secondary)] hover:text-[var(--glass-text-primary)] font-medium px-2 py-1 rounded"
    @click="toggleLocale"
  >
    {{ currentLabel }}
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const router = useRouter()
const { locale, t } = useI18n()

const currentLabel = computed(() => (locale.value === 'zh' ? 'EN' : '中文'))

function toggleLocale() {
  const next = locale.value === 'zh' ? 'en' : 'zh'
  const path = route.path.replace(/^\/(zh|en)/, `/${next}`)
  router.push(path)
}
</script>
