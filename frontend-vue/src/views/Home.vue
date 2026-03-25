<template>
  <div class="home-page relative z-10">
    <section class="home-tutorials px-4 py-10 md:py-14">
      <div class="max-w-3xl mx-auto">
        <header class="mb-10 md:mb-12">
          <h2 class="text-2xl font-bold tracking-tight text-[var(--glass-text-primary)]">
            {{ t('landing.officialTutorialsTitle') }}
          </h2>
          <p class="mt-2 text-sm text-[var(--glass-text-tertiary)]">
            {{ t('landing.officialTutorialsSubtitle') }}
          </p>
        </header>

        <router-link
          :to="`/${locale}/tutorials`"
          class="tutorial-card tutorial-card-interactive block no-underline text-inherit"
          :aria-label="`${t('landing.openTutorial')}: ${t('landing.tutorialCardTitle')}`"
        >
          <span class="tutorial-tag">{{ t('landing.tutorialTagFeishu') }}</span>
          <h3 class="tutorial-card-title">{{ t('landing.tutorialCardTitle') }}</h3>
          <p class="tutorial-card-desc">{{ t('landing.tutorialCardDesc') }}</p>
          <span class="tutorial-btn">{{ t('landing.openTutorial') }}</span>
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { t } = useI18n()

const locale = computed(() => (route.params.locale as string) || 'zh')
</script>

<style scoped>
.home-page {
  min-height: min(70vh, 720px);
}

.tutorial-card {
  border-radius: 16px;
  border: 1px solid #e0f7fa;
  background-color: #fff;
  background-image: radial-gradient(
    ellipse 120% 90% at 0% 0%,
    rgba(224, 247, 250, 0.95) 0%,
    rgba(255, 255, 255, 0) 58%
  );
  box-shadow: 0 4px 24px rgba(0, 188, 212, 0.08);
  padding: 32px 36px 36px;
  transition:
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.tutorial-card-interactive:hover {
  box-shadow: 0 10px 36px rgba(0, 188, 212, 0.14);
  transform: translateY(-1px);
}

.tutorial-card-interactive:focus-visible {
  outline: 2px solid #00acc1;
  outline-offset: 3px;
}

.tutorial-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.02em;
  border: 1px solid rgba(0, 188, 212, 0.45);
  background: rgba(224, 247, 250, 0.75);
  color: #00838f;
}

.tutorial-card-title {
  margin: 20px 0 12px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--glass-text-primary, #111);
}

.tutorial-card-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: var(--glass-text-tertiary, #888);
  max-width: 42rem;
}

.tutorial-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 24px;
  padding: 10px 24px;
  border-radius: 9999px;
  font-size: 14px;
  font-weight: 600;
  color: #004d56;
  background: linear-gradient(135deg, #4dd0e1 0%, #00bcd4 45%, #0097a7 100%);
  box-shadow: 0 4px 14px rgba(0, 151, 167, 0.35);
  pointer-events: none;
}

.tutorial-btn-disabled {
  opacity: 0.55;
  box-shadow: none;
}

.tutorial-missing-hint {
  margin-top: 16px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--glass-text-tertiary, #888);
}

a .tutorial-btn {
  pointer-events: none;
}
</style>
