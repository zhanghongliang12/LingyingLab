<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <router-link :to="homePath" class="sidebar-logo">
        <img
          src="/logo-icon.svg"
          :alt="t('common.appName')"
          class="h-9 w-9 object-contain shrink-0"
          width="36"
          height="36"
        />
      </router-link>
    </div>

    <nav class="sidebar-nav">
      <template v-for="item in menuItems" :key="item.key">
        <div v-if="item.section" class="sidebar-nav-group-title">
          {{ item.label }}
        </div>
        <router-link
          v-else
          :to="localePath(item.path)"
          class="sidebar-nav-item"
          :class="{ active: isActive(item.path), 'sidebar-nav-sub': item.nested }"
        >
          <span class="sidebar-nav-icon" v-html="item.icon"></span>
          <span class="sidebar-nav-label">{{ item.label }}</span>
        </router-link>
      </template>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { t } = useI18n()

const locale = computed(() => (route.params.locale as string) || 'zh')

function localePath(path: string) {
  return `/${locale.value}${path.startsWith('/') ? path : path ? `/${path}` : ''}`
}

const homePath = computed(() => localePath(''))

const menuItems = computed(() => [
  {
    key: 'tutorials',
    path: '/tutorials',
    label: t('sidebar.tutorials'),
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" /></svg>'
  },
  {
    key: 'workspace',
    path: '/workspace',
    label: t('sidebar.workspace'),
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" /></svg>'
  },
  {
    key: 'model-hub-title',
    section: true,
    label: t('sidebar.modelHub'),
  },
  {
    key: 'api-config',
    path: '/api-config',
    label: t('sidebar.apiConfig'),
    nested: true,
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>'
  },
  {
    key: 'default-models',
    path: '/default-models',
    label: t('sidebar.defaultModels'),
    nested: true,
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75A2.25 2.25 0 0115.75 13.5H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25zM13.5 6A2.25 2.25 0 0115.75 3.75H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25A2.25 2.25 0 0110.5 15.75V18A2.25 2.25 0 018.25 20.25H6A2.25 2.25 0 013.75 18v-2.25z" /></svg>'
  },
  {
    key: 'characters',
    path: '/characters',
    label: t('sidebar.characters'),
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>'
  },
  {
    key: 'prompts',
    path: '/prompts',
    label: t('sidebar.prompts'),
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>'
  },
  {
    key: 'ecommerce-detail',
    path: '/ecommerce-detail',
    label: t('sidebar.ecommerceDetail'),
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386a1.125 1.125 0 0 1 1.11.95l.383 2.298m0 0 1.89 11.34A1.125 1.125 0 0 0 8.13 18.75h8.738a1.125 1.125 0 0 0 1.11-.95l1.123-6.738a1.125 1.125 0 0 0-1.11-1.3H6.129m0 0L5.25 6.75M9.75 21a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm7.5 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" /></svg>'
  },
  {
    key: 'workflow-recommend',
    path: '/workflow-recommend',
    label: t('sidebar.workflowRecommend'),
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 4.5h12A1.5 1.5 0 0 1 19.5 6v3A1.5 1.5 0 0 1 18 10.5H6A1.5 1.5 0 0 1 4.5 9V6A1.5 1.5 0 0 1 6 4.5Zm0 9h5.25A1.5 1.5 0 0 1 12.75 15v3a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18v-3A1.5 1.5 0 0 1 6 13.5Zm8.25 0H18A1.5 1.5 0 0 1 19.5 15v3a1.5 1.5 0 0 1-1.5 1.5h-3.75a1.5 1.5 0 0 1-1.5-1.5v-3a1.5 1.5 0 0 1 1.5-1.5Z" /></svg>'
  },
  {
    key: 'membership',
    path: '/membership',
    label: t('sidebar.membership'),
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>'
  },
  {
    key: 'contact-us',
    path: '/contact-us',
    label: t('sidebar.contactUs'),
    icon: '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12c0-4.556 3.694-8.25 8.25-8.25h3A8.25 8.25 0 0 1 21.75 12v2.25a2.25 2.25 0 0 1-2.25 2.25h-1.386a1.125 1.125 0 0 0-1.11.95l-.204 1.224a1.125 1.125 0 0 1-1.11.95H10.5A8.25 8.25 0 0 1 2.25 12Z" /></svg>'
  },
])

function isActive(path: string) {
  const currentPath = route.path
  const base = `/${locale.value}`
  if (path === '') {
    return currentPath === base || currentPath === `${base}/`
  }
  const full = `${base}${path}`
  return currentPath === full || currentPath.startsWith(`${full}/`)
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  width: 220px;
  min-width: 220px;
  height: 100vh;
  background: var(--glass-surface-bg, rgba(255, 255, 255, 0.8));
  border-right: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  display: flex;
  flex-direction: column;
  backdrop-filter: blur(12px);
  overflow: visible;
  z-index: 50;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 16px;
  border-bottom: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  flex-shrink: 0;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  min-width: 0;
}

.sidebar-nav {
  flex: 1;
  min-height: 0;
  padding: 12px 8px;
  overflow-y: auto;
}

.sidebar-nav-group-title {
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--glass-text-tertiary, #9aa0aa);
  padding: 10px 14px 6px;
}

.sidebar-nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  color: var(--glass-text-secondary, #666);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.15s ease;
  margin-bottom: 4px;
}

.sidebar-nav-item:hover {
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.04));
  color: var(--glass-text-primary, #333);
}

.sidebar-nav-item.active {
  background: var(--glass-bg-info, rgba(59, 130, 246, 0.1));
  color: var(--glass-tone-info-fg, #3b82f6);
}

.sidebar-nav-item.sidebar-nav-sub {
  padding-left: 22px;
  padding-top: 10px;
  padding-bottom: 10px;
  font-size: 13px;
  margin-bottom: 2px;
  border-left: 2px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.06));
  margin-left: 12px;
}

.sidebar-nav-item.sidebar-nav-sub .sidebar-nav-icon {
  width: 18px;
  height: 18px;
}

.sidebar-nav-item.sidebar-nav-sub .sidebar-nav-icon :deep(svg) {
  width: 18px;
  height: 18px;
}

.sidebar-nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}

.sidebar-nav-icon :deep(svg) {
  width: 20px;
  height: 20px;
}

.sidebar-nav-label {
  flex: 1;
}
</style>
