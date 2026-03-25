import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import i18n from './i18n'
import { setAuthErrorHandler } from './api/client'
import { useAuthStore } from './stores/auth'
import './assets/styles/tokens.css'
import './assets/styles/glass.css'
import './assets/styles/main.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)
app.use(i18n)

setAuthErrorHandler(() => {
  const authStore = useAuthStore()
  const currentPath = router.currentRoute.value.path
  const route = router.currentRoute.value
  
  // 只在需要认证的页面跳转到登录页，其他页面（如首页）不跳转
  if (route.meta.requiresAuth) {
    authStore.logout()
    const localeMatch = currentPath.match(/^\/([a-z]{2})\//)
    const locale = localeMatch ? localeMatch[1] : 'zh'
    const loginPath = `/${locale}/auth/signin`
    
    // 避免重复导航
    if (currentPath !== loginPath) {
      router.push(loginPath).catch((err) => {
        // 忽略导航重复错误
        if (!err.message.includes('redirected')) {
          console.error('Auth redirect error:', err)
        }
      })
    }
  } else {
    authStore.setUser(null)
  }
})

function updateDocumentTitle() {
  document.title = String(i18n.global.t('common.appName'))
}

router.afterEach(() => {
  updateDocumentTitle()
})

updateDocumentTitle()

app.mount('#app')
