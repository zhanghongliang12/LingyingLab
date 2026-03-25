<template>
  <div class="signin-page min-h-[calc(100vh-90px)] px-4 py-8 md:py-12">
    <div class="signin-shell max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6 lg:gap-8 items-stretch">
      <section class="signin-hero glass-surface rounded-3xl p-6 md:p-8 lg:p-10">
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-50 text-cyan-700 text-xs font-semibold border border-cyan-100">
          {{ t('common.betaVersion') }}
          <span class="text-[10px] tracking-wide uppercase">{{ t('common.appName') }}</span>
        </div>
        <h1 class="mt-5 text-3xl md:text-4xl font-bold leading-tight text-[var(--glass-text-primary)]">
          {{ t('auth.welcomeBack') }}
        </h1>
        <p class="mt-3 text-[15px] leading-relaxed text-[var(--glass-text-secondary)]">
          登录后继续你的 AI 影视创作，快速完成脚本、角色、分镜与成片流程。
        </p>

        <div class="signin-feature-grid mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="signin-feature-card">
            <div class="signin-feature-title">AI 自动拆解剧本</div>
            <div class="signin-feature-desc">从文案到分集与场景，一步直达。</div>
          </div>
          <div class="signin-feature-card">
            <div class="signin-feature-title">多风格素材生成</div>
            <div class="signin-feature-desc">角色、场景、镜头风格统一管理。</div>
          </div>
          <div class="signin-feature-card">
            <div class="signin-feature-title">项目化协作流程</div>
            <div class="signin-feature-desc">按项目组织作品，留痕可追踪。</div>
          </div>
          <div class="signin-feature-card">
            <div class="signin-feature-title">高效输出成片</div>
            <div class="signin-feature-desc">脚本、配音、视频串联成链路。</div>
          </div>
        </div>

        <div class="mt-7 rounded-2xl overflow-hidden border border-cyan-100/80">
          <img src="/logo-icon.svg" alt="" class="h-44 w-full object-contain bg-gradient-to-r from-cyan-50 via-sky-50 to-indigo-50 p-6" />
        </div>
      </section>

      <section class="signin-card glass-surface rounded-3xl p-6 md:p-8 lg:p-10">
        <h2 class="text-2xl font-bold text-[var(--glass-text-primary)] mb-2">{{ t('auth.loginTo') }}</h2>
        <p class="text-sm text-[var(--glass-text-tertiary)] mb-6">输入账号信息，继续你的创作工作台。</p>

        <form @submit.prevent="onSubmit" class="space-y-4" autocomplete="off">
          <div>
            <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('auth.phoneNumber') }}</label>
            <input
              v-model="name"
              type="text"
              name="signin_username_manual"
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              :placeholder="t('auth.phoneNumberPlaceholder')"
              class="glass-input-base px-4 py-2"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('auth.password') }}</label>
            <input
              v-model="password"
              type="password"
              name="signin_password_manual"
              autocomplete="new-password"
              :placeholder="t('auth.passwordPlaceholder')"
              class="glass-input-base px-4 py-2"
              required
            />
          </div>
          <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
          <button
            type="submit"
            class="w-full glass-btn-base glass-btn-primary py-3 font-semibold"
            :disabled="loading"
          >
            {{ loading ? '...' : t('auth.loginButton') }}
          </button>
        </form>

        <p class="mt-5 text-sm text-[var(--glass-text-tertiary)]">
          {{ t('auth.noAccount') }}
          <router-link :to="localePath('/auth/signup')" class="text-[var(--glass-tone-info-fg)] hover:underline font-medium">
            {{ t('auth.signupNow') }}
          </router-link>
        </p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const auth = useAuthStore()

const name = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

const locale = (route.params.locale as string) || 'zh'
function localePath(path: string) {
  return `/${locale}${path.startsWith('/') ? path : path ? `/${path}` : ''}`
}

async function onSubmit() {
  error.value = ''
  loading.value = true
  const result = await auth.login(name.value, password.value)
  loading.value = false
  if (result.ok) {
    router.push(localePath('/workspace'))
  } else {
    error.value = result.error || ''
  }
}
</script>

<style scoped>
.signin-page {
  position: relative;
}

.signin-page::before,
.signin-page::after {
  content: '';
  position: absolute;
  z-index: 0;
  width: 280px;
  height: 280px;
  border-radius: 9999px;
  filter: blur(70px);
  opacity: 0.4;
  pointer-events: none;
}

.signin-page::before {
  left: -80px;
  top: 40px;
  background: #67e8f9;
}

.signin-page::after {
  right: -80px;
  bottom: 40px;
  background: #93c5fd;
}

.signin-shell {
  position: relative;
  z-index: 1;
}

.signin-feature-card {
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  background: rgba(255, 255, 255, 0.7);
  border-radius: 14px;
  padding: 12px 14px;
}

.signin-feature-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--glass-text-primary, #111827);
}

.signin-feature-desc {
  margin-top: 4px;
  font-size: 12px;
  color: var(--glass-text-tertiary, #6b7280);
  line-height: 1.45;
}
</style>
