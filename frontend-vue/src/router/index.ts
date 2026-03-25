import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'
import { useAuthStore } from '@/stores/auth'

const locales = ['zh', 'en'] as const
const defaultLocale = 'zh'

function buildRoutes() {
  const routes: ReturnType<typeof createRouter>['options']['routes'] = [
    {
      path: '/:locale',
      component: MainLayout,
      meta: { locale: undefined },
      props: true,
      children: [
        { path: '', name: 'Home', component: () => import('@/views/Home.vue') },
        { path: 'auth/signin', name: 'Signin', component: () => import('@/views/Signin.vue') },
        { path: 'auth/signup', name: 'Signup', component: () => import('@/views/Signup.vue') },
        { path: 'tutorials', name: 'Tutorials', component: () => import('@/views/TutorialPage.vue') },
        {
          path: 'workspace',
          name: 'Workspace',
          component: () => import('@/views/Workspace.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'workspace/:projectId',
          name: 'ProjectDetail',
          component: () => import('@/views/ProjectDetailNew.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'profile',
          name: 'Profile',
          component: () => import('@/views/Profile.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'api-config',
          name: 'ApiConfig',
          component: () => import('@/views/ApiConfigPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'default-models',
          name: 'DefaultModels',
          component: () => import('@/views/DefaultModelsPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'characters',
          name: 'Characters',
          component: () => import('@/views/CharactersPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'prompts',
          name: 'Prompts',
          component: () => import('@/views/PromptsPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'membership',
          name: 'Membership',
          component: () => import('@/views/MembershipPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'ecommerce-detail',
          name: 'EcommerceDetail',
          component: () => import('@/views/EcommerceDetailPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'workflow-recommend',
          name: 'WorkflowRecommend',
          component: () => import('@/views/WorkflowRecommendPage.vue'),
          meta: { requiresAuth: true },
        },
        {
          path: 'contact-us',
          name: 'ContactUs',
          component: () => import('@/views/ContactUsPage.vue'),
          meta: { requiresAuth: true },
        },
      ],
    },
  ]
  routes.push({ path: '/', redirect: `/${defaultLocale}` })
  routes.push({ path: '/:pathMatch(.*)*', redirect: `/${defaultLocale}` })
  return routes
}

const router = createRouter({
  history: createWebHistory(),
  routes: buildRoutes(),
})

let userFetched = false

router.beforeEach(async (to, _from, next) => {
  const locale = (to.params.locale as string) || defaultLocale
  const { setLocale } = await import('@/i18n')
  setLocale(locale)
  const auth = useAuthStore()
  
  // 只在首次访问时获取用户信息，避免每次路由跳转都请求
  if (!userFetched) {
    await auth.fetchUser()
    userFetched = true
  }
  
  if (to.name === 'Home' && !auth.isLoggedIn) {
    next({ name: 'Signin', params: { locale } })
    return
  }
  
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    next({ name: 'Signin', params: { locale } })
    return
  }
  next()
})

export default router
export { defaultLocale, locales }
