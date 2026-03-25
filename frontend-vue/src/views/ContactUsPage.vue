<template>
  <div class="max-w-6xl mx-auto px-4 py-8">
    <section class="glass-surface rounded-2xl p-6 md:p-8">
      <h1 class="text-2xl font-bold text-[var(--glass-text-primary)] mb-3">
        {{ t('contactUsPage.title') }}
      </h1>
      <p class="text-sm text-[var(--glass-text-secondary)] leading-relaxed mb-6">
        {{ t('contactUsPage.description') }}
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div class="rounded-xl border border-[var(--glass-stroke-base)] bg-white/60 p-4">
          <img
            src="/wechat-contact-placeholder.svg"
            :alt="t('contactUsPage.wechat')"
            class="w-[220px] h-[220px] rounded-xl border border-[var(--glass-stroke-base)] bg-white object-cover mx-auto"
          />
          <h2 class="text-lg font-semibold text-[var(--glass-text-primary)] mb-2 mt-4 text-center">
            {{ t('contactUsPage.wechat') }}
          </h2>
          <p class="text-sm text-[var(--glass-text-secondary)] leading-relaxed text-center">
            {{ t('contactUsPage.wechatHint') }}
          </p>
        </div>

        <div class="rounded-xl border border-[var(--glass-stroke-base)] bg-white/60 p-4">
          <img
            src="/wechat-group-placeholder.svg"
            :alt="t('contactUsPage.wechatGroup')"
            class="w-[220px] h-[220px] rounded-xl border border-[var(--glass-stroke-base)] bg-white object-cover mx-auto"
          />
          <h2 class="text-lg font-semibold text-[var(--glass-text-primary)] mb-2 mt-4 text-center">
            {{ t('contactUsPage.wechatGroup') }}
          </h2>
          <p class="text-sm text-[var(--glass-text-secondary)] leading-relaxed text-center">
            {{ t('contactUsPage.wechatGroupHint') }}
          </p>
        </div>
      </div>

      <div class="mt-5 rounded-xl border border-[var(--glass-stroke-base)] bg-white/60 p-4">
        <h3 class="text-sm font-semibold text-[var(--glass-text-primary)] mb-1">
          {{ t('contactUsPage.afterSalesTitle') }}
        </h3>
        <p class="text-sm text-[var(--glass-text-secondary)] leading-relaxed">
          {{ t('contactUsPage.afterSalesDesc') }}
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

