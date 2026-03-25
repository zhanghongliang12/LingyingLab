import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '@/api/client'

export interface User {
  id: string
  name: string
  email?: string | null
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)

  const isLoggedIn = computed(() => !!user.value)

  function setUser(u: User | null) {
    user.value = u
  }

  /** 拉取当前用户（依赖 cookie）；401 时由 api 层统一触发跳登录 */
  async function fetchUser(): Promise<User | null> {
    try {
      const res = await apiFetch('/api/auth/me', { skipAuthRedirect: true })
      if (res.status === 401 || res.status === 422) {
        setUser(null)
        return null
      }
      if (!res.ok) return null
      const data = await res.json()
      const u = data?.user ?? data
      setUser(u)
      return u
    } catch {
      setUser(null)
      return null
    }
  }

  function normalizeDetail(detail: unknown): string {
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0]
      const msg = first && typeof first === 'object' && 'msg' in first ? String((first as { msg: unknown }).msg) : null
      if (msg) return msg
    }
    return ''
  }

  async function login(name: string, password: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: name, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const message = normalizeDetail(data.detail) || '登录失败'
        return { ok: false, error: message }
      }
      const u = data?.user ?? data
      if (u) setUser(u)
      return { ok: true }
    } catch (e) {
      const message = e instanceof Error ? e.message : '网络错误，请重试'
      return { ok: false, error: message }
    }
  }

  async function register(name: string, password: string, email?: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password, email }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const errorMessage = data.detail || data.message || data.error?.message || '注册失败'
        return { ok: false, error: typeof errorMessage === 'string' ? errorMessage : '注册失败' }
      }
      return { ok: true }
    } catch (e) {
      console.error('Register error:', e)
      const errorMessage = e instanceof Error ? e.message : '注册失败'
      return { ok: false, error: errorMessage }
    }
  }

  async function logout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // 忽略网络错误，本地仍清空
    }
    setUser(null)
  }

  return {
    user,
    isLoggedIn,
    setUser,
    fetchUser,
    login,
    register,
    logout,
  }
})
