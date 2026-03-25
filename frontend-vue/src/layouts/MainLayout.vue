<template>
  <div class="app-layout">
    <Sidebar v-if="showSidebar" />
    <div class="app-main" :class="{ 'app-main-with-sidebar': showSidebar }">
      <Navbar v-if="!showSidebar" />
      <header v-if="showSidebar" class="top-bar">
        <div class="top-bar-content">
          <div></div>
          <div class="top-bar-user">
            <LanguageSwitcher />
            <template v-if="auth.isLoggedIn">
              <div class="user-menu-wrap" ref="userMenuRef">
                <button
                  type="button"
                  class="user-menu-btn"
                  :aria-expanded="userMenuOpen"
                  aria-haspopup="true"
                  @click="userMenuOpen = !userMenuOpen"
                >
                  <div class="user-avatar">
                    {{ userInitial }}
                  </div>
                  <span class="user-name">{{ userName }}</span>
                  <svg class="user-chevron" :class="{ 'rotate-180': userMenuOpen }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div
                  v-show="userMenuOpen"
                  class="user-dropdown glass-surface border border-[var(--glass-stroke-base)] shadow-lg"
                >
                  <router-link
                    :to="localePath('/profile')"
                    class="dropdown-item"
                    @click="userMenuOpen = false"
                  >
                    {{ t('nav.billing') }}
                  </router-link>
                  <button type="button" class="dropdown-item w-full text-left" @click="handleLogout">
                    {{ t('nav.logout') }}
                  </button>
                </div>
              </div>
            </template>
            <template v-else>
              <router-link :to="localePath('/auth/signin')" class="auth-link">
                {{ t('nav.signin') }}
              </router-link>
              <router-link :to="localePath('/auth/signup')" class="auth-link auth-link-primary">
                {{ t('nav.signup') }}
              </router-link>
            </template>
          </div>
        </div>
      </header>
      <main class="main-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import Navbar from '@/components/Navbar.vue'
import Sidebar from '@/components/Sidebar.vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'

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

const userName = computed(() => auth.user?.name ?? 'User')

const userInitial = computed(() => (auth.user?.name ?? 'U')[0].toUpperCase())

const showSidebar = computed(() => {
  // 在 Home、Signin、Signup 页面隐藏侧边栏
  const hideOnPages = ['Home', 'Signin', 'Signup']
  if (hideOnPages.includes(route.name as string)) return false
  // 其他页面显示侧边栏
  return true
})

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

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: var(--glass-bg-page, #f5f7fa);
}

.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.app-main-with-sidebar {
  margin-left: 220px;
}

.top-bar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--glass-surface-bg, rgba(255, 255, 255, 0.9));
  border-bottom: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  backdrop-filter: blur(12px);
}

.top-bar-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
}

.top-bar-user {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-menu-wrap {
  position: relative;
}

.user-menu-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: background 0.15s;
}

.user-menu-btn:hover {
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.04));
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--glass-text-primary, #333);
}

.user-chevron {
  width: 16px;
  height: 16px;
  color: var(--glass-text-tertiary, #999);
  transition: transform 0.15s;
}

.user-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 4px);
  width: max-content;
  min-width: 140px;
  border-radius: 8px;
  padding: 4px 0;
  z-index: 100;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.dropdown-item {
  display: block;
  padding: 8px 16px;
  font-size: 13px;
  color: var(--glass-text-secondary, #666);
  text-decoration: none;
  border: none;
  background: none;
  width: 100%;
  cursor: pointer;
}

.dropdown-item:hover {
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.04));
  color: var(--glass-text-primary, #333);
}

.auth-link {
  font-size: 13px;
  padding: 8px 12px;
  border-radius: 6px;
  color: var(--glass-text-secondary, #666);
  text-decoration: none;
}

.auth-link:hover {
  color: var(--glass-text-primary, #333);
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.04));
}

.auth-link-primary {
  background: var(--glass-tone-info-fg, #3b82f6);
  color: #fff !important;
}

.auth-link-primary:hover {
  opacity: 0.92;
  color: #fff !important;
}

.main-content {
  flex: 1;
  overflow-y: auto;
}
</style>
