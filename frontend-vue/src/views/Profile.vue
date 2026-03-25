<template>
  <div class="max-w-4xl mx-auto px-4 py-8">
    <h1 class="text-2xl font-bold text-[var(--glass-text-primary)] mb-6">{{ t('profile.billingRecords') }}</h1>
    <BillingSection />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import BillingSection from '@/components/profile/BillingSection.vue'

const { t } = useI18n()
</script>
