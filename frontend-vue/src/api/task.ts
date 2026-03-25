import { apiFetch } from './client'

type TaskStatus = 'queued' | 'processing' | 'completed' | 'failed'

interface TaskSnapshot {
  id: string
  status: TaskStatus
  progress?: number | null
  result?: Record<string, unknown> | null
  errorMessage?: string | null
}

interface TaskSnapshotResponse {
  success: boolean
  task?: TaskSnapshot | null
}

export function isAsyncTaskResponse(data: unknown): data is { async: true; taskId: string } {
  if (!data || typeof data !== 'object') return false
  const payload = data as Record<string, unknown>
  return payload.async === true && typeof payload.taskId === 'string' && payload.taskId.length > 0
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export interface WaitTaskOptions {
  intervalMs?: number
  timeoutMs?: number
  onTaskUpdate?: (task: TaskSnapshot) => void
}

export async function waitForTaskResult(taskId: string, options: WaitTaskOptions = {}): Promise<Record<string, unknown>> {
  const intervalMs = options.intervalMs ?? 1500
  const timeoutMs = options.timeoutMs ?? 120000
  const onTaskUpdate = options.onTaskUpdate
  const startedAt = Date.now()

  while (true) {
    if (timeoutMs > 0 && Date.now() - startedAt > timeoutMs) {
      throw new Error(`Task timeout: ${taskId}`)
    }

    const response = await apiFetch(`/api/tasks/${taskId}`, { method: 'GET' })
    if (!response.ok) {
      const errPayload = await response.json().catch(() => null)
      const msg = errPayload && typeof errPayload === 'object' && errPayload.message != null
        ? String(errPayload.message)
        : `Task fetch failed: ${taskId}`
      throw new Error(msg)
    }

    const payload = (await response.json()) as TaskSnapshotResponse
    const task = payload.task
    if (!task) throw new Error(`Task not found: ${taskId}`)

    onTaskUpdate?.(task)

    if (task.status === 'completed') {
      return (task.result || { success: true }) as Record<string, unknown>
    }
    if (task.status === 'failed') {
      throw new Error(task.errorMessage || `Task failed: ${taskId}`)
    }

    await sleep(intervalMs)
  }
}

export async function resolveTaskResponse<T = Record<string, unknown>>(
  response: Response,
  options?: WaitTaskOptions
): Promise<T> {
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const msg = data && typeof data === 'object' && data.message != null ? String(data.message) : 'Request failed'
    throw new Error(msg)
  }
  if (isAsyncTaskResponse(data)) {
    return (await waitForTaskResult(data.taskId, options)) as T
  }
  return (data || {}) as T
}
