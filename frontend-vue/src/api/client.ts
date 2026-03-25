/**
 * 前端请求 Python 后端的统一入口。
 * Session 方案：不传 token，依赖 cookie（credentials: 'include'）。
 * 后端返回 401（含 code: 401）时表示未登录/失效，前端统一跳转登录页。
 */
const baseURL = import.meta.env.VITE_BACKEND_URL
  ? import.meta.env.VITE_BACKEND_URL.replace(/\/$/, '')
  : ''

let onAuthError: (() => void) | null = null

export function setAuthErrorHandler(fn: () => void) {
  onAuthError = fn
}

function resolveUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  return baseURL ? `${baseURL}${p}` : p
}

export interface ApiFetchOptions extends RequestInit {
  skipAuthRedirect?: boolean
}

export async function apiFetch(path: string, init?: ApiFetchOptions): Promise<Response> {
  const url = resolveUrl(path)
  const headers = new Headers(init?.headers)
  const skipAuthRedirect = init?.skipAuthRedirect ?? false

  const timeout = 30000
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, {
      ...init,
      credentials: 'include',
      headers,
      signal: controller.signal,
    })
    clearTimeout(timeoutId)

    if (response.status === 401 && !skipAuthRedirect) {
      onAuthError?.()
    }

    return response
  } catch (error) {
    clearTimeout(timeoutId)
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(`Request timeout after ${timeout}ms`)
    }
    throw error
  }
}

export function getApiBase(): string {
  return baseURL || ''
}
