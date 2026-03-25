<template>
  <div class="ecom-page">
    <section class="hero glass-surface">
      <div class="hero-copy">
        <p class="hero-tag">{{ t('ecommerceDetailPage.tag') }}</p>
        <h1 class="hero-title">{{ t('ecommerceDetailPage.title') }}</h1>
        <p class="hero-desc">{{ t('ecommerceDetailPage.description') }}</p>
        <div class="hero-actions">
          <button class="hero-btn hero-btn--primary" type="button">{{ t('ecommerceDetailPage.primaryAction') }}</button>
          <button class="hero-btn" type="button">{{ t('ecommerceDetailPage.secondaryAction') }}</button>
        </div>
      </div>
      <div class="hero-panel">
        <div class="hero-panel-title">{{ t('ecommerceDetailPage.previewTitle') }}</div>
        <ul class="hero-stats">
          <li v-for="stat in heroStats" :key="stat.label">
            <strong>{{ stat.value }}</strong>
            <span>{{ stat.label }}</span>
          </li>
        </ul>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>{{ t('ecommerceDetailPage.featuresTitle') }}</h2>
        <p>{{ t('ecommerceDetailPage.featuresDesc') }}</p>
      </div>
      <div class="feature-grid">
        <article v-for="feature in features" :key="feature.title" class="feature-card glass-surface">
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.desc }}</p>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>{{ t('ecommerceDetailPage.flowTitle') }}</h2>
      </div>
      <div class="flow-list">
        <article v-for="(step, idx) in flowSteps" :key="step.title" class="flow-item glass-surface">
          <span class="flow-index">{{ idx + 1 }}</span>
          <div>
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
          </div>
        </article>
      </div>
    </section>

    <section class="scene-card glass-surface">
      <h2>{{ t('ecommerceDetailPage.scenesTitle') }}</h2>
      <div class="scene-list">
        <span v-for="item in scenes" :key="item" class="scene-chip">{{ item }}</span>
      </div>
    </section>

    <section class="cta glass-surface">
      <h2>{{ t('ecommerceDetailPage.ctaTitle') }}</h2>
      <p>{{ t('ecommerceDetailPage.ctaDesc') }}</p>
      <button class="hero-btn hero-btn--primary" type="button">{{ t('ecommerceDetailPage.primaryAction') }}</button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const heroStats = computed(() => [
  { value: '30+', label: t('ecommerceDetailPage.statTemplates') },
  { value: '3x', label: t('ecommerceDetailPage.statEfficiency') },
  { value: '10min', label: t('ecommerceDetailPage.statDelivery') },
])

const features = computed(() => [
  { title: t('ecommerceDetailPage.featureTemplateTitle'), desc: t('ecommerceDetailPage.featureTemplateDesc') },
  { title: t('ecommerceDetailPage.featureAiTitle'), desc: t('ecommerceDetailPage.featureAiDesc') },
  { title: t('ecommerceDetailPage.featureAssetsTitle'), desc: t('ecommerceDetailPage.featureAssetsDesc') },
  { title: t('ecommerceDetailPage.featureTeamTitle'), desc: t('ecommerceDetailPage.featureTeamDesc') },
])

const flowSteps = computed(() => [
  { title: t('ecommerceDetailPage.step1Title'), desc: t('ecommerceDetailPage.step1Desc') },
  { title: t('ecommerceDetailPage.step2Title'), desc: t('ecommerceDetailPage.step2Desc') },
  { title: t('ecommerceDetailPage.step3Title'), desc: t('ecommerceDetailPage.step3Desc') },
  { title: t('ecommerceDetailPage.step4Title'), desc: t('ecommerceDetailPage.step4Desc') },
])

const scenes = computed(() => [
  t('ecommerceDetailPage.scene1'),
  t('ecommerceDetailPage.scene2'),
  t('ecommerceDetailPage.scene3'),
  t('ecommerceDetailPage.scene4'),
  t('ecommerceDetailPage.scene5'),
])
</script>

<style scoped>
.ecom-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  display: grid;
  gap: 20px;
}
.hero {
  border-radius: 18px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  padding: 24px;
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 20px;
}
.hero-tag {
  display: inline-block;
  margin-bottom: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--glass-tone-info-fg, #3b82f6);
  background: var(--glass-bg-info, rgba(59, 130, 246, 0.12));
}
.hero-title {
  font-size: 30px;
  line-height: 1.25;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.hero-desc {
  margin-top: 10px;
  color: var(--glass-text-secondary, #4b5563);
  line-height: 1.7;
  font-size: 15px;
}
.hero-actions {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.hero-btn {
  border-radius: 10px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  padding: 10px 14px;
  font-size: 14px;
  font-weight: 600;
  background: #fff;
  color: var(--glass-text-primary, #111827);
  cursor: pointer;
}
.hero-btn--primary {
  background: linear-gradient(135deg, #0ea5e9, #2563eb);
  color: #fff;
  border: none;
}
.hero-panel {
  border-radius: 14px;
  border: 1px dashed var(--glass-stroke-base, rgba(0, 0, 0, 0.15));
  padding: 14px;
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.03));
}
.hero-panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--glass-text-primary, #111827);
  margin-bottom: 12px;
}
.hero-stats {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 10px;
}
.hero-stats li {
  padding: 10px 12px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.hero-stats strong {
  font-size: 20px;
  color: var(--glass-text-primary, #111827);
}
.hero-stats span {
  font-size: 12px;
  color: var(--glass-text-tertiary, #6b7280);
}
.section {
  display: grid;
  gap: 12px;
}
.section-head h2 {
  font-size: 21px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.section-head p {
  margin-top: 6px;
  font-size: 14px;
  color: var(--glass-text-secondary, #4b5563);
}
.feature-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.feature-card {
  border-radius: 14px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  padding: 16px;
}
.feature-card h3 {
  font-size: 16px;
  color: var(--glass-text-primary, #111827);
  font-weight: 700;
}
.feature-card p {
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.65;
  color: var(--glass-text-secondary, #4b5563);
}
.flow-list {
  display: grid;
  gap: 10px;
}
.flow-item {
  border-radius: 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  padding: 12px;
  display: flex;
  gap: 12px;
}
.flow-index {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  background: var(--glass-bg-info, rgba(59, 130, 246, 0.1));
  color: var(--glass-tone-info-fg, #3b82f6);
  flex-shrink: 0;
}
.flow-item h3 {
  font-size: 15px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.flow-item p {
  margin-top: 4px;
  font-size: 13px;
  color: var(--glass-text-secondary, #4b5563);
}
.scene-card,
.cta {
  border-radius: 14px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  padding: 16px;
}
.scene-card h2,
.cta h2 {
  font-size: 18px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.scene-list {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.scene-chip {
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--glass-text-secondary, #4b5563);
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.1));
  background: #fff;
}
.cta p {
  margin: 8px 0 14px;
  font-size: 14px;
  color: var(--glass-text-secondary, #4b5563);
}
@media (max-width: 960px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .feature-grid {
    grid-template-columns: 1fr;
  }
}
</style>

