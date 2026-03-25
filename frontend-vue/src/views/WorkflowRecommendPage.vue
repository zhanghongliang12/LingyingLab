<template>
  <div class="wr-page">
    <section class="wr-hero glass-surface">
      <div>
        <p class="wr-tag">{{ t('workflowRecommend.tag') }}</p>
        <h1 class="wr-title">{{ t('workflowRecommend.title') }}</h1>
        <p class="wr-desc">{{ t('workflowRecommend.description') }}</p>
      </div>
      <button class="wr-primary-btn" type="button">{{ t('workflowRecommend.startNow') }}</button>
    </section>

    <section class="wr-section">
      <h2>{{ t('workflowRecommend.sectionPickTitle') }}</h2>
      <p>{{ t('workflowRecommend.sectionPickDesc') }}</p>
      <div class="wr-grid">
        <article v-for="item in workflows" :key="item.key" class="wr-card glass-surface">
          <div class="wr-card-head">
            <h3>{{ item.title }}</h3>
            <span class="wr-badge">{{ item.badge }}</span>
          </div>
          <p>{{ item.desc }}</p>
          <ul class="wr-points">
            <li v-for="point in item.points" :key="point">{{ point }}</li>
          </ul>
          <button class="wr-link-btn" type="button">{{ t('workflowRecommend.useThisWorkflow') }}</button>
        </article>
      </div>
    </section>

    <section class="wr-section">
      <h2>{{ t('workflowRecommend.sectionFlowTitle') }}</h2>
      <div class="wr-steps">
        <article v-for="(step, idx) in steps" :key="step.title" class="wr-step glass-surface">
          <span class="wr-step-index">{{ idx + 1 }}</span>
          <div>
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const workflows = computed(() => [
  {
    key: 'short',
    title: t('workflowRecommend.cardShortTitle'),
    badge: t('workflowRecommend.cardShortBadge'),
    desc: t('workflowRecommend.cardShortDesc'),
    points: [
      t('workflowRecommend.cardShortPoint1'),
      t('workflowRecommend.cardShortPoint2'),
      t('workflowRecommend.cardShortPoint3'),
    ],
  },
  {
    key: 'brand',
    title: t('workflowRecommend.cardBrandTitle'),
    badge: t('workflowRecommend.cardBrandBadge'),
    desc: t('workflowRecommend.cardBrandDesc'),
    points: [
      t('workflowRecommend.cardBrandPoint1'),
      t('workflowRecommend.cardBrandPoint2'),
      t('workflowRecommend.cardBrandPoint3'),
    ],
  },
  {
    key: 'matrix',
    title: t('workflowRecommend.cardMatrixTitle'),
    badge: t('workflowRecommend.cardMatrixBadge'),
    desc: t('workflowRecommend.cardMatrixDesc'),
    points: [
      t('workflowRecommend.cardMatrixPoint1'),
      t('workflowRecommend.cardMatrixPoint2'),
      t('workflowRecommend.cardMatrixPoint3'),
    ],
  },
])

const steps = computed(() => [
  { title: t('workflowRecommend.step1Title'), desc: t('workflowRecommend.step1Desc') },
  { title: t('workflowRecommend.step2Title'), desc: t('workflowRecommend.step2Desc') },
  { title: t('workflowRecommend.step3Title'), desc: t('workflowRecommend.step3Desc') },
  { title: t('workflowRecommend.step4Title'), desc: t('workflowRecommend.step4Desc') },
])
</script>

<style scoped>
.wr-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  display: grid;
  gap: 16px;
}
.wr-hero {
  border-radius: 16px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  padding: 18px;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.wr-tag {
  display: inline-flex;
  font-size: 12px;
  color: #0ea5e9;
  background: rgba(14, 165, 233, 0.12);
  border-radius: 999px;
  padding: 4px 10px;
}
.wr-title {
  margin-top: 8px;
  font-size: 28px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.wr-desc {
  margin-top: 8px;
  color: var(--glass-text-secondary, #4b5563);
  font-size: 14px;
  line-height: 1.7;
  max-width: 760px;
}
.wr-primary-btn {
  border: none;
  border-radius: 10px;
  padding: 10px 14px;
  background: linear-gradient(135deg, #0ea5e9, #2563eb);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.wr-section h2 {
  font-size: 20px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.wr-section > p {
  margin-top: 4px;
  font-size: 14px;
  color: var(--glass-text-secondary, #4b5563);
}
.wr-grid {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.wr-card {
  border-radius: 14px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  padding: 14px;
}
.wr-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.wr-card-head h3 {
  font-size: 16px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.wr-badge {
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 999px;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.12);
}
.wr-card p {
  margin-top: 8px;
  font-size: 13px;
  color: var(--glass-text-secondary, #4b5563);
  line-height: 1.6;
}
.wr-points {
  margin: 10px 0;
  padding-left: 18px;
  color: var(--glass-text-secondary, #4b5563);
  font-size: 13px;
  line-height: 1.7;
}
.wr-link-btn {
  width: 100%;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  border-radius: 8px;
  padding: 8px 10px;
  background: #fff;
  color: var(--glass-text-primary, #111827);
  cursor: pointer;
}
.wr-steps {
  margin-top: 10px;
  display: grid;
  gap: 10px;
}
.wr-step {
  border-radius: 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  padding: 12px;
  display: flex;
  gap: 10px;
}
.wr-step-index {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
  color: #2563eb;
  background: rgba(37, 99, 235, 0.12);
  flex-shrink: 0;
}
.wr-step h3 {
  font-size: 14px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}
.wr-step p {
  margin-top: 3px;
  font-size: 13px;
  color: var(--glass-text-secondary, #4b5563);
}
@media (max-width: 980px) {
  .wr-grid {
    grid-template-columns: 1fr;
  }
  .wr-hero {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
