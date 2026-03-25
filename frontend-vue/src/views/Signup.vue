<template>
  <div class="min-h-[80vh] flex items-center justify-center px-4">
    <div class="w-full max-w-md glass-surface p-8 rounded-2xl">
      <h1 class="text-2xl font-bold text-[var(--glass-text-primary)] mb-2">{{ t('auth.createAccount') }}</h1>
      <p class="text-sm text-[var(--glass-text-tertiary)] mb-6">{{ t('auth.joinPlatform') }}</p>
      <form @submit.prevent="onSubmit" class="space-y-4" autocomplete="off">
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('auth.phoneNumber') }}</label>
          <input
            v-model="name"
            type="text"
            name="signup_username_manual"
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
            name="signup_password_manual"
            autocomplete="new-password"
            :placeholder="t('auth.passwordPlaceholder')"
            class="glass-input-base px-4 py-2"
            required
            minlength="6"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-primary)] mb-1">{{ t('auth.confirmPassword') }}</label>
          <input
            v-model="confirmPassword"
            type="password"
            name="signup_password_confirm_manual"
            autocomplete="new-password"
            :placeholder="t('auth.confirmPasswordPlaceholder')"
            class="glass-input-base px-4 py-2"
            required
          />
        </div>
        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
        <p v-if="success" class="text-sm text-green-600">{{ t('auth.signupSuccess') }}</p>
        <button
          type="submit"
          class="w-full glass-btn-base glass-btn-primary py-3"
          :disabled="loading"
        >
          {{ loading ? '...' : t('auth.signupButton') }}
        </button>
      </form>
      <p class="mt-4 text-sm text-[var(--glass-text-tertiary)]">
        {{ t('auth.hasAccount') }}
        <router-link :to="localePath('/auth/signin')" class="text-[var(--glass-tone-info-fg)] hover:underline font-medium">
          {{ t('auth.signinNow') }}
        </router-link>
      </p>
      <router-link :to="localePath('')" class="block mt-2 text-sm text-[var(--glass-text-tertiary)] hover:underline">
        {{ t('auth.backToHome') }}
      </router-link>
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
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')
const success = ref(false)

const locale = (route.params.locale as string) || 'zh'
function localePath(path: string) {
  return `/${locale}${path.startsWith('/') ? path : path}`
}

async function onSubmit() {
  error.value = ''
  success.value = false
  if (password.value !== confirmPassword.value) {
    error.value = t('auth.passwordMismatch')
    return
  }
  if (password.value.length < 6) {
    error.value = t('auth.passwordTooShort')
    return
  }
  loading.value = true
  try {
    const result = await auth.register(name.value, password.value)
    if (result.ok) {
      success.value = true
      setTimeout(() => router.push(localePath('/auth/signin')), 1500)
    } else {
      error.value = result.error || t('auth.signupFailed')
    }
  } catch (e) {
    console.error('Registration error:', e)
    error.value = e instanceof Error ? e.message : t('auth.signupFailed')
  } finally {
    loading.value = false
  }
}
</script>
