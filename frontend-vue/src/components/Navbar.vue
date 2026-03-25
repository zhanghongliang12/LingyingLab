<template>
  <nav class="glass-nav sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <div class="flex items-center gap-2">
          <router-link :to="homePath" class="group block">
            <img
              src="/logo-icon.svg"
              :alt="t('common.appName')"
              class="h-11 w-11 object-contain transition-transform group-hover:scale-105"
              width="44"
              height="44"
            />
          </router-link>
          <span class="glass-chip glass-chip-info px-2.5 py-1 text-[11px]">
            {{ t('common.betaVersion') }}
          </span>
        </div>
        <div class="flex items-center space-x-6 shrink-0">
          <template v-if="auth.isLoggedIn">
            <LanguageSwitcher />
            <!-- 已登录：显示用户名，点击展开下拉，可退出登录 -->
            <div class="relative" ref="userMenuRef">
              <button
                type="button"
                class="flex items-center gap-1.5 text-sm font-medium text-[var(--glass-text-primary)] hover:text-[var(--glass-tone-info-fg)] focus:outline-none"
                :aria-expanded="userMenuOpen"
                aria-haspopup="true"
                @click="userMenuOpen = !userMenuOpen"
              >
                <span>{{ auth.user?.name ?? t('nav.user') }}</span>
                <svg class="w-4 h-4 transition-transform" :class="{ 'rotate-180': userMenuOpen }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div
                v-show="userMenuOpen"
                class="absolute right-0 mt-1 py-1 w-40 rounded-lg glass-surface border border-[var(--glass-stroke-base)] shadow-lg z-50"
              >
                <router-link
                  :to="localePath('/profile')"
                  class="block w-full text-left px-4 py-2 text-sm text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)] hover:text-[var(--glass-text-primary)]"
                  @click="userMenuOpen = false"
                >
                  {{ t('nav.billing') }}
                </router-link>
                <button
                  type="button"
                  class="w-full text-left px-4 py-2 text-sm text-[var(--glass-text-secondary)] hover:bg-[var(--glass-bg-muted)] hover:text-[var(--glass-text-primary)]"
                  @click="handleLogout"
                >
                  {{ t('nav.logout') }}
                </button>
              </div>
            </div>
          </template>
          <template v-else>
            <router-link
              :to="localePath('/auth/signin')"
              class="text-sm text-[var(--glass-text-secondary)] hover:text-[var(--glass-text-primary)] font-medium"
            >
              {{ t('nav.signin') }}
            </router-link>
            <router-link
              :to="localePath('/auth/signup')"
              class="glass-btn-base glass-btn-primary px-4 py-2 text-sm font-medium"
            >
              {{ t('nav.signup') }}
            </router-link>
            <LanguageSwitcher />
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import LanguageSwitcher from './LanguageSwitcher.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const auth = useAuthStore()

const userMenuOpen = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)

const locale = computed(() => (route.params.locale as string) || 'zh')

function localePath(path: string) {
  return `/${locale.value}${path.startsWith('/') ? path : path ? `/${path}` : ''}`
}

const homePath = computed(() => localePath(''))

async function handleLogout() {
  userMenuOpen.value = false
  await auth.logout()
  router.push(localePath('/auth/signin'))
}

function onDocumentClick(e: MouseEvent) {
  if (userMenuRef.value && !userMenuRef.value.contains(e.target as Node)) {
    userMenuOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
})
onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
})
</script>
