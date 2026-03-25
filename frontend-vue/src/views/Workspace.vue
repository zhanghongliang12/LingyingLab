<template>
  <div class="workspace-page">
    <div v-if="loading" class="workspace-loading flex items-center justify-center min-h-[40vh] text-sm text-[var(--glass-text-tertiary)] px-4">
      <span class="workspace-loading-dot">{{ t('workspaceDetail.loading') }}</span>
    </div>

    <template v-else-if="projects.length === 0">
      <div class="max-w-md mx-auto px-4 py-12">
        <div class="ws-empty-card text-center">
          <p class="text-[var(--glass-text-secondary)] text-[15px] leading-relaxed">{{ t('workspace.noProjects') }}</p>
          <button type="button" class="ws-btn-teal mt-8 px-8 py-3 rounded-xl" @click="openCreateModal">
            {{ t('workspace.addProject') }}
          </button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="workspace-shell px-4 sm:px-5 py-5 pb-12 flex flex-col lg:flex-row gap-5 lg:gap-6 min-h-[calc(100vh-120px)] w-full">
        <!-- 左侧：项目列表 -->
        <aside class="workspace-side ws-surface flex flex-col shrink-0 lg:w-[min(100%,300px)] lg:max-w-[300px] lg:sticky lg:top-4 lg:max-h-[calc(100vh-96px)]">
          <label class="sr-only" for="ws-project-search">{{ t('workspace.searchPlaceholder') }}</label>
          <input
            id="ws-project-search"
            v-model="searchQuery"
            type="search"
            class="ws-search-input w-full px-3.5 py-2.5 text-sm mb-3 rounded-xl"
            :placeholder="t('workspace.searchPlaceholder')"
          />
          <div
            ref="projectListRef"
            class="workspace-side-list flex-1 min-h-0 overflow-y-auto space-y-1.5 mb-4 pr-0.5"
            @scroll.passive="onProjectListScroll"
          >
            <p
              v-if="filteredProjects.length === 0"
              class="text-xs text-[var(--glass-text-tertiary)] px-1 py-2"
            >
              {{ t('workspace.noSearchResults') }}
            </p>
            <button
              v-for="p in filteredProjects"
              :key="p.id"
              type="button"
              class="workspace-project-item w-full text-left rounded-xl border transition-all duration-150"
              :class="
                p.id === selectedProjectId
                  ? 'workspace-project-item--active'
                  : 'border-transparent bg-white/50 hover:bg-[var(--glass-bg-muted)] hover:border-[var(--glass-stroke-base)]'
              "
              @click="selectedProjectId = p.id"
            >
              <div class="p-3">
                <div class="min-w-0 flex-1">
                  <div class="font-semibold text-[14px] text-[var(--glass-tone-info-fg)] truncate leading-snug">{{ p.name }}</div>
                  <div class="text-[11px] text-[var(--glass-text-tertiary)] mt-1 leading-snug tracking-wide">
                    {{ t('workspace.projectUpdatedAt', { time: formatDateTime(p.updatedAt) }) }}
                  </div>
                </div>
              </div>
            </button>
            <p
              v-if="loadingMoreProjects"
              class="text-xs text-[var(--glass-text-tertiary)] px-1 py-2 text-center"
            >
              {{ t('workspaceDetail.loading') }}
            </p>
          </div>
          <button type="button" class="ws-btn-teal w-full flex items-center justify-center gap-2 py-3 rounded-xl shrink-0" @click="openCreateModal">
            <span class="text-lg leading-none">+</span>
            {{ t('workspace.addProject') }}
          </button>
        </aside>

        <!-- 右侧：项目信息与作品表 -->
        <div
          v-if="selectedProject && filteredProjects.length"
          class="workspace-main flex-1 min-w-0 flex flex-col gap-5"
        >
          <!-- 项目标题与操作 -->
          <section class="ws-surface ws-panel-header rounded-2xl p-5 md:p-6">
            <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div class="min-w-0">
                <p class="text-xs font-semibold tracking-wide text-[var(--glass-text-tertiary)]">项目名称</p>
                <h1 class="mt-1 text-[22px] sm:text-[26px] md:text-[28px] font-bold text-[var(--glass-text-primary)] tracking-tight leading-tight break-words">
                  {{ selectedProject.name }}
                </h1>
                <p class="mt-3 text-xs font-semibold tracking-wide text-[var(--glass-text-tertiary)]">项目描述</p>
                <p class="mt-1 text-sm text-[var(--glass-text-secondary)] leading-relaxed break-words">
                  {{ selectedProject.description?.trim() || '暂无项目描述' }}
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2 shrink-0">
                <button type="button" class="ws-pill ws-pill-outline" @click="openEditModal(selectedProject)">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  {{ t('workspace.editInfo') }}
                </button>
                <button type="button" class="ws-pill ws-pill-danger" @click="openDeleteConfirm(selectedProject)">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  {{ t('common.delete') }}
                </button>
              </div>
            </div>
          </section>

          <!-- 我的作品 -->
          <section class="ws-surface rounded-2xl p-5 md:p-6 flex-1 flex flex-col min-h-0">
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 pb-1 border-b border-[var(--glass-stroke-base)]">
              <h2 class="text-base md:text-lg font-bold text-[var(--glass-text-primary)] tracking-tight">{{ t('workspace.myWorks') }}</h2>
              <button
                type="button"
                class="ws-btn-teal self-start sm:self-auto px-4 py-2 rounded-xl flex items-center gap-1.5"
                :disabled="episodesLoading || workCreating"
                @click="openCreateWorkModal"
              >
                <span class="text-base leading-none">+</span>
                {{ t('workspace.newWork') }}
              </button>
            </div>

            <div class="ws-table-wrap rounded-xl border border-[var(--glass-stroke-base)] overflow-hidden flex-1 min-h-0 bg-white/40">
              <div v-if="episodesLoading" class="p-12 flex items-center justify-center text-sm text-[var(--glass-text-tertiary)]">
                {{ t('workspaceDetail.loading') }}
              </div>
              <div
                v-else
                ref="workListRef"
                class="overflow-auto h-full min-h-0"
                @scroll.passive="onWorkListScroll"
              >
              <table class="workspace-table w-full text-[13px] min-w-[560px]">
                <thead>
                  <tr class="workspace-table-head text-left">
                    <th class="px-4 py-3.5 font-semibold text-[12px] tracking-wide text-[var(--glass-text-secondary)]">{{ t('workspace.colWorkName') }}</th>
                    <th class="px-4 py-3.5 font-semibold w-24 text-[12px] tracking-wide text-[var(--glass-text-secondary)]">{{ t('workspace.colSize') }}</th>
                    <th class="px-4 py-3.5 font-semibold w-48 text-[12px] tracking-wide text-[var(--glass-text-secondary)]">{{ t('workspace.colUpdatedAt') }}</th>
                    <th class="px-4 py-3.5 font-semibold w-44 text-[12px] tracking-wide text-[var(--glass-text-secondary)]">{{ t('workspace.colActions') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="work in works" :key="work.id" class="workspace-table-row border-t border-[var(--glass-stroke-base)]">
                    <td class="px-4 py-3.5 text-[var(--glass-text-primary)] font-medium max-w-[200px] sm:max-w-none truncate sm:whitespace-normal">{{ work.name }}</td>
                    <td class="px-4 py-3.5 text-[var(--glass-text-secondary)] tabular-nums">{{ ratioCodeToLabel(work.aspectRatio) }}</td>
                    <td class="px-4 py-3.5 text-[var(--glass-text-secondary)] tabular-nums text-[12px]">{{ formatDateTime(work.updatedAt) }}</td>
                    <td class="px-4 py-3.5">
                      <div class="flex flex-wrap items-center gap-2">
                        <router-link
                          :to="localePath(`/workspace/${selectedProjectId}`)"
                          class="ws-table-action"
                        >
                          {{ t('workspace.editScript') }}
                        </router-link>
                        <button
                          type="button"
                          class="ws-table-action ws-table-action--danger"
                          @click="deleteWork(work)"
                        >
                          {{ t('workspace.deleteWork') }}
                        </button>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="works.length === 0">
                    <td colspan="4" class="px-4 py-14 text-center text-sm text-[var(--glass-text-tertiary)] leading-relaxed">
                      {{ t('workspace.emptyWorks') }}
                    </td>
                  </tr>
                  <tr v-if="works.length > 0 && loadingMoreWorks">
                    <td colspan="4" class="px-4 py-4 text-center text-xs text-[var(--glass-text-tertiary)]">
                      {{ t('workspaceDetail.loading') }}
                    </td>
                  </tr>
                </tbody>
              </table>
              </div>
            </div>
          </section>
        </div>
        <div
          v-else-if="projects.length && filteredProjects.length === 0"
          class="workspace-main flex-1 min-w-0 ws-surface rounded-2xl p-12 flex items-center justify-center text-sm text-[var(--glass-text-secondary)] text-center leading-relaxed"
        >
          {{ t('workspace.noSearchResults') }}
        </div>
      </div>
    </template>

    <p
      v-if="actionError"
      class="px-4 sm:px-5 mt-3 text-sm text-red-700 bg-red-50/90 border border-red-100 rounded-xl py-3"
      role="alert"
    >
      {{ actionError }}
    </p>

    <!-- 新建作品 -->
    <div
      v-if="showCreateWorkModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6"
      @click.self="closeCreateWorkModal"
    >
      <div class="ws-create-work-modal ws-surface w-full max-w-6xl rounded-2xl p-4 sm:p-6 md:p-7" @click.stop>
        <div class="flex items-start justify-between mb-4 sm:mb-5">
          <h2 class="text-xl sm:text-2xl font-bold text-[var(--glass-text-primary)]">{{ t('workspace.createWorkTitle') }}</h2>
          <button type="button" class="ws-modal-close-btn" @click="closeCreateWorkModal">✕</button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] gap-5 lg:gap-6">
          <section class="pr-0 lg:pr-5 lg:border-r border-[var(--glass-stroke-base)]">
            <label class="block text-sm font-semibold text-[var(--glass-text-primary)] mb-2">{{ t('workspace.createWorkName') }}</label>
            <input
              v-model="createWorkForm.name"
              type="text"
              required
              maxlength="120"
              class="ws-create-input w-full mb-4"
              :placeholder="t('workspace.createWorkNamePlaceholder')"
            />

            <label class="block text-sm font-semibold text-[var(--glass-text-primary)] mb-2">{{ t('workspace.createWorkAspectRatio') }}</label>
            <div class="ws-segment mb-4">
              <button
                type="button"
                class="ws-segment-item"
                :class="{ active: createWorkForm.aspectRatio === 'landscape' }"
                @click="createWorkForm.aspectRatio = 'landscape'"
              >
                {{ t('workspace.landscape') }}
              </button>
              <button
                type="button"
                class="ws-segment-item"
                :class="{ active: createWorkForm.aspectRatio === 'portrait' }"
                @click="createWorkForm.aspectRatio = 'portrait'"
              >
                {{ t('workspace.portrait') }}
              </button>
            </div>

            <label class="block text-sm font-semibold text-[var(--glass-text-primary)] mb-2">{{ t('workspace.createType') }}</label>
            <div class="text-xs text-[var(--glass-text-tertiary)] mb-2">{{ t('workspace.inference') }}</div>
            <div class="ws-segment mb-3">
              <button type="button" class="ws-segment-item" :class="{ active: createWorkForm.inference === '10' }" @click="createWorkForm.inference = '10'">10秒</button>
              <button type="button" class="ws-segment-item" :class="{ active: createWorkForm.inference === '15' }" @click="createWorkForm.inference = '15'">15秒</button>
              <button type="button" class="ws-segment-item" :class="{ active: createWorkForm.inference === '15-no-copy' }" @click="createWorkForm.inference = '15-no-copy'">15秒不改文</button>
              <button type="button" class="ws-segment-item" :class="{ active: createWorkForm.inference === '25' }" @click="createWorkForm.inference = '25'">25秒</button>
            </div>
            <div class="text-xs text-[var(--glass-text-tertiary)] mb-2">{{ t('workspace.workflow') }}</div>
            <div class="ws-segment mb-4">
              <button type="button" class="ws-segment-item" :class="{ active: createWorkForm.workflow === '10' }" @click="createWorkForm.workflow = '10'">10秒</button>
              <button type="button" class="ws-segment-item" :class="{ active: createWorkForm.workflow === '15' }" @click="createWorkForm.workflow = '15'">15秒</button>
              <button type="button" class="ws-segment-item" :class="{ active: createWorkForm.workflow === '25' }" @click="createWorkForm.workflow = '25'">25秒</button>
            </div>

            <label class="block text-sm font-semibold text-[var(--glass-text-primary)] mb-2">{{ t('workspace.storyCopy') }}</label>
            <textarea
              v-model="createWorkForm.storyCopy"
              rows="4"
              class="ws-create-input w-full resize-none"
              :placeholder="t('workspace.storyCopyPlaceholder')"
            />
          </section>

          <section>
            <div class="text-sm font-semibold text-[var(--glass-text-primary)] mb-3">{{ t('workspace.styleSelect') }}</div>
            <div v-if="styleLoading" class="text-sm text-[var(--glass-text-tertiary)] py-6 text-center">
              {{ t('workspaceDetail.loading') }}
            </div>
            <div v-else-if="characterPromptOptions.length === 0" class="text-sm text-[var(--glass-text-tertiary)] py-6 text-center">
              暂无可用角色提示词，请先在提示词页面添加角色提示词
            </div>
            <div v-else class="ws-style-scroll grid grid-cols-2 sm:grid-cols-3 gap-3">
              <button
                v-for="style in characterPromptOptions"
                :key="style.id"
                type="button"
                class="ws-style-card"
                :class="{ active: createWorkForm.styleKey === style.id }"
                @click="createWorkForm.styleKey = style.id"
              >
                <div class="ws-style-card-cover" :style="{ background: stylePromptCover(style.id) }"></div>
                <div class="ws-style-card-label">{{ style.name }}</div>
                <div class="ws-style-card-desc">{{ stylePromptPreview(style.content) }}</div>
              </button>
            </div>
          </section>
        </div>

        <div class="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button type="button" class="ws-footer-btn ws-footer-btn-cancel" @click="closeCreateWorkModal">
            {{ t('common.cancel') }}
          </button>
          <button
            type="button"
            class="ws-footer-btn ws-footer-btn-warning"
            :disabled="workCreating || !createWorkForm.name.trim()"
            @click="manualParseScript"
          >
            {{ t('workspace.manualParseScript') }}
          </button>
          <button
            type="button"
            class="ws-footer-btn ws-footer-btn-primary"
            :disabled="workCreating || !createWorkForm.name.trim()"
            @click="createWork"
          >
            {{ workCreating ? '…' : t('workspace.parseCopyCreate') }}
          </button>
        </div>
      </div>
    </div>

    <!-- 新建/编辑弹窗 -->
    <div
      v-if="showFormModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      @click.self="closeFormModal"
    >
      <div class="ws-edit-modal w-full max-w-[420px] mx-3 sm:mx-4" @click.stop>
        <div class="relative pt-2 mb-4">
          <h2 class="text-[34px] font-semibold text-center text-[var(--glass-text-primary)] leading-none">
            {{ editingProject ? t('workspace.editProject') : t('workspace.newProject') }}
          </h2>
          <button type="button" class="ws-modal-close-btn ws-edit-close-btn" @click="closeFormModal">✕</button>
        </div>
        <form @submit.prevent="submitForm">
          <div class="mb-4">
            <label class="block text-[28px] font-medium text-[var(--glass-text-primary)] mb-2">{{ t('workspace.projectName') }}</label>
            <input
              v-model="formData.name"
              type="text"
              required
              maxlength="100"
              class="ws-edit-input w-full"
              :placeholder="t('workspace.projectName')"
            />
          </div>
          <div class="mb-6">
            <label class="block text-[28px] font-medium text-[var(--glass-text-primary)] mb-2">{{ t('workspace.projectDescription') }}</label>
            <textarea
              v-model="formData.description"
              rows="4"
              maxlength="500"
              class="ws-edit-input w-full ws-edit-textarea resize-y"
              :placeholder="t('workspace.projectDescription')"
            />
          </div>
          <div class="ws-edit-actions flex items-center gap-3">
            <button type="button" class="ws-footer-btn ws-footer-btn-cancel flex-1" @click="closeFormModal">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="ws-footer-btn ws-footer-btn-primary flex-1" :disabled="formLoading">
              {{ formLoading ? '…' : (editingProject ? t('common.save') : t('common.create')) }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- 删除项目确认 -->
    <div
      v-if="showDeleteConfirm && projectToDelete"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      @click.self="cancelDelete"
    >
      <div class="glass-surface p-6 rounded-xl max-w-md w-full mx-4 shadow-xl" @click.stop>
        <h2 class="text-lg font-semibold text-[var(--glass-text-primary)] mb-2">{{ t('workspace.deleteProject') }}</h2>
        <p class="text-sm text-[var(--glass-text-secondary)] mb-4">{{ t('workspace.confirmDeleteProject') }}</p>
        <div class="flex justify-end gap-2">
          <button type="button" class="glass-btn-base glass-btn-soft px-4 py-2" @click="cancelDelete">
            {{ t('common.cancel') }}
          </button>
          <button
            type="button"
            class="glass-btn-base px-4 py-2 bg-red-600 text-white hover:bg-red-700"
            :disabled="deleteLoading"
            @click="confirmDelete"
          >
            {{ deleteLoading ? '…' : t('common.delete') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'

interface ProjectItem {
  id: string
  name: string
  description?: string | null
  updatedAt?: string | null
  createdAt?: string | null
}

interface WorkRow {
  id: string
  name: string
  aspectRatio?: number | null
  updatedAt?: string | null
}

interface CharacterPromptOption {
  id: number
  name: string
  content: string
}

const route = useRoute()
const { t } = useI18n()

const locale = (route.params.locale as string) || 'zh'
function localePath(path: string) {
  return `/${locale}${path.startsWith('/') ? path : path}`
}
const useMockWorks = import.meta.env.VITE_USE_MOCK_WORKS === 'true'

const mockWorksByProject = reactive<Record<string, WorkRow[]>>({})

function buildMockWorks(projectId: string): WorkRow[] {
  const now = new Date()
  return [
    {
      id: `${projectId}-mock-1`,
      name: 'AI漫剧',
      aspectRatio: 0,
      updatedAt: now.toISOString(),
    },
    {
      id: `${projectId}-mock-2`,
      name: '都市悬疑',
      aspectRatio: 0,
      updatedAt: new Date(now.getTime() - 36 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: `${projectId}-mock-3`,
      name: '玄幻冒险',
      aspectRatio: 1,
      updatedAt: new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString(),
    },
  ]
}

const loading = ref(true)
const projects = ref<ProjectItem[]>([])
const selectedProjectId = ref<string | null>(null)
const searchQuery = ref('')
const actionError = ref('')
const projectListRef = ref<HTMLElement | null>(null)
const projectPage = ref(1)
const projectPageSize = 20
const hasMoreProjects = ref(true)
const loadingMoreProjects = ref(false)

const works = ref<WorkRow[]>([])
const episodesLoading = ref(false)
const workCreating = ref(false)
const videoRatioLabel = ref('—')
const workListRef = ref<HTMLElement | null>(null)
const workPage = ref(1)
const workPageSize = 20
const hasMoreWorks = ref(true)
const loadingMoreWorks = ref(false)

const filteredProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return projects.value
  return projects.value.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      (p.description ?? '').toLowerCase().includes(q)
  )
})

const selectedProject = computed(() => projects.value.find((p) => p.id === selectedProjectId.value) ?? null)

const showFormModal = ref(false)
const editingProject = ref<ProjectItem | null>(null)
const formData = reactive({ name: '', description: '' })
const formLoading = ref(false)

const showDeleteConfirm = ref(false)
const projectToDelete = ref<ProjectItem | null>(null)
const deleteLoading = ref(false)
const showCreateWorkModal = ref(false)
const createWorkForm = reactive({
  name: '',
  aspectRatio: 'landscape',
  inference: '10',
  workflow: '10',
  storyCopy: '',
  styleKey: null as number | null,
})

const characterPromptOptions = ref<CharacterPromptOption[]>([])
const styleLoading = ref(false)

function stylePromptPreview(content: string): string {
  const s = content.replace(/\s+/g, ' ').trim()
  if (!s) return '暂无提示词内容'
  if (s.length <= 42) return s
  return `${s.slice(0, 42)}…`
}

function stylePromptCover(id: number): string {
  const h = (id * 47) % 360
  const h2 = (h + 36) % 360
  return `linear-gradient(145deg, hsl(${h}, 62%, 48%) 0%, hsl(${h2}, 68%, 58%) 100%)`
}

async function fetchCharacterPromptOptions() {
  styleLoading.value = true
  try {
    const params = new URLSearchParams()
    params.set('category', 'character')
    params.set('page', '1')
    params.set('pageSize', '100')
    const res = await apiFetch(`/api/user/prompts?${params.toString()}`)
    if (!res.ok) {
      characterPromptOptions.value = []
      createWorkForm.styleKey = null
      return
    }
    const data = await res.json().catch(() => null) as {
      list?: Array<{ id: number; name: string; content: string }>
      records?: Array<{ id: number; name: string; content: string }>
    } | null
    const list = Array.isArray(data?.list) ? data!.list : (Array.isArray(data?.records) ? data!.records : [])
    characterPromptOptions.value = list.map((item) => ({
      id: Number(item.id),
      name: item.name || `角色提示词 ${item.id}`,
      content: item.content || '',
    }))
    if (characterPromptOptions.value.length > 0) {
      const keepCurrent = characterPromptOptions.value.some((item) => item.id === createWorkForm.styleKey)
      if (!keepCurrent) {
        createWorkForm.styleKey = characterPromptOptions.value[0].id
      }
    } else {
      createWorkForm.styleKey = null
    }
  } catch {
    characterPromptOptions.value = []
    createWorkForm.styleKey = null
  } finally {
    styleLoading.value = false
  }
}

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(d)
}

async function fetchProjects(reset: boolean = true) {
  if (reset) {
    loading.value = true
    projectPage.value = 1
    hasMoreProjects.value = true
  } else {
    if (!hasMoreProjects.value || loadingMoreProjects.value || loading.value) return
    loadingMoreProjects.value = true
  }
  actionError.value = ''
  try {
    const params = new URLSearchParams()
    params.set('page', String(projectPage.value))
    params.set('pageSize', String(projectPageSize))
    const q = searchQuery.value.trim()
    if (q) params.set('search', q)
    const res = await apiFetch(`/api/projects?${params.toString()}`)
    if (res.ok) {
      const data = await res.json()
      const list = (data.projects ?? []) as ProjectItem[]
      projects.value = reset ? list : [...projects.value, ...list]
      const current = Number(data?.pagination?.page ?? projectPage.value)
      const totalPages = Number(data?.pagination?.totalPages ?? current)
      hasMoreProjects.value = current < totalPages
      projectPage.value = current + 1
      syncSelectionAfterProjectsChange()
    }
  } finally {
    if (reset) loading.value = false
    loadingMoreProjects.value = false
  }
}

function syncSelectionAfterProjectsChange() {
  const list = filteredProjects.value
  if (list.length === 0) {
    selectedProjectId.value = null
    return
  }
  const cur = selectedProjectId.value
  if (!cur || !list.some((p) => p.id === cur)) {
    selectedProjectId.value = list[0]!.id
  }
}

watch(filteredProjects, () => syncSelectionAfterProjectsChange())

let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null
watch(searchQuery, () => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    void fetchProjects(true)
  }, 250)
})

function onProjectListScroll() {
  const el = projectListRef.value
  if (!el || loadingMoreProjects.value || !hasMoreProjects.value) return
  const remaining = el.scrollHeight - el.scrollTop - el.clientHeight
  if (remaining <= 80) {
    void fetchProjects(false)
  }
}

async function fetchProjectMeta(projectId: string) {
  videoRatioLabel.value = '—'
  if (useMockWorks) {
    videoRatioLabel.value = '16:9'
    return
  }
  try {
    const res = await apiFetch(`/api/projects/${projectId}/data`)
    if (!res.ok) return
    const data = await res.json()
    const ratio = data.novelPromotionData?.videoRatio as string | undefined
    if (ratio && typeof ratio === 'string') {
      videoRatioLabel.value = ratio.replace(/\s+/g, '').replace('：', ':')
    }
  } catch {
    /* ignore */
  }
}

function ratioCodeToLabel(code: number | null | undefined): string {
  if (code === 1) return '9:16'
  return '16:9'
}

async function fetchWorks(projectId: string, reset: boolean = true) {
  if (reset) {
    episodesLoading.value = true
    works.value = []
    workPage.value = 1
    hasMoreWorks.value = true
  } else {
    if (episodesLoading.value || loadingMoreWorks.value || !hasMoreWorks.value) return
    loadingMoreWorks.value = true
  }
  if (useMockWorks) {
    const exists = mockWorksByProject[projectId]
    if (!exists) {
      mockWorksByProject[projectId] = buildMockWorks(projectId)
    }
    works.value = [...mockWorksByProject[projectId]]
    hasMoreWorks.value = false
    episodesLoading.value = false
    loadingMoreWorks.value = false
    return
  }
  try {
    const params = new URLSearchParams()
    params.set('page', String(workPage.value))
    params.set('pageSize', String(workPageSize))
    const res = await apiFetch(`/api/projects/${projectId}/works?${params.toString()}`)
    if (!res.ok) return
    const data = await res.json()
    const list = (data.works ?? []) as WorkRow[]
    works.value = reset ? list : [...works.value, ...list]
    const current = Number(data?.pagination?.page ?? workPage.value)
    const totalPages = Number(data?.pagination?.totalPages ?? current)
    hasMoreWorks.value = current < totalPages
    workPage.value = current + 1
  } catch {
    works.value = []
  } finally {
    episodesLoading.value = false
    loadingMoreWorks.value = false
  }
}

function onWorkListScroll() {
  const el = workListRef.value
  const pid = selectedProjectId.value
  if (!el || !pid || loadingMoreWorks.value || !hasMoreWorks.value) return
  const remaining = el.scrollHeight - el.scrollTop - el.clientHeight
  if (remaining <= 80) {
    void fetchWorks(pid, false)
  }
}

watch(
  selectedProjectId,
  (id) => {
    if (!id) return
    fetchWorks(id)
    fetchProjectMeta(id)
  },
  { immediate: true }
)

function openCreateModal() {
  editingProject.value = null
  formData.name = ''
  formData.description = ''
  actionError.value = ''
  showFormModal.value = true
}

function openEditModal(p: ProjectItem) {
  editingProject.value = p
  formData.name = p.name
  formData.description = p.description ?? ''
  actionError.value = ''
  showFormModal.value = true
}

function closeFormModal() {
  showFormModal.value = false
  editingProject.value = null
}

async function submitForm() {
  const name = formData.name.trim()
  if (!name) return
  formLoading.value = true
  actionError.value = ''
  try {
    if (editingProject.value) {
      const res = await apiFetch(`/api/projects/${editingProject.value.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description: formData.description.trim() || null,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        actionError.value = (data?.detail as string) || (data?.message as string) || t('workspace.updateFailed')
        return
      }
      const data = await res.json()
      const updated = data.project as ProjectItem
      const idx = projects.value.findIndex((x) => x.id === editingProject.value!.id)
      if (idx !== -1) projects.value[idx] = updated
      closeFormModal()
    } else {
      const res = await apiFetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description: formData.description.trim() || null,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        actionError.value = (data?.detail as string) || (data?.message as string) || t('workspace.createFailed')
        return
      }
      const data = await res.json()
      const created = data.project as ProjectItem
      projects.value = [created, ...projects.value]
      selectedProjectId.value = created.id
      closeFormModal()
    }
  } catch (e) {
    actionError.value = e instanceof Error ? e.message : (editingProject.value ? t('workspace.updateFailed') : t('workspace.createFailed'))
  } finally {
    formLoading.value = false
  }
}

function openDeleteConfirm(p: ProjectItem) {
  projectToDelete.value = p
  showDeleteConfirm.value = true
  actionError.value = ''
}

function cancelDelete() {
  showDeleteConfirm.value = false
  projectToDelete.value = null
}

async function confirmDelete() {
  if (!projectToDelete.value) return
  deleteLoading.value = true
  actionError.value = ''
  try {
    const res = await apiFetch(`/api/projects/${projectToDelete.value.id}`, { method: 'DELETE' })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      actionError.value = (data?.detail as string) || (data?.message as string) || t('workspace.deleteFailed')
      return
    }
    const deletedId = projectToDelete.value.id
    projects.value = projects.value.filter((x) => x.id !== deletedId)
    cancelDelete()
    if (selectedProjectId.value === deletedId) {
      selectedProjectId.value = projects.value[0]?.id ?? null
    }
  } catch (e) {
    actionError.value = e instanceof Error ? e.message : t('workspace.deleteFailed')
  } finally {
    deleteLoading.value = false
  }
}

async function saveWorkByMode(mode: 'manual' | 'ai') {
  const pid = selectedProjectId.value
  if (!pid) return
  const workName = createWorkForm.name.trim()
  if (!workName) return
  const aspectRatio = createWorkForm.aspectRatio === 'portrait' ? 1 : 0
  const storyCopy = createWorkForm.storyCopy.trim() || null
  const isAi = mode === 'ai'
  workCreating.value = true
  actionError.value = ''
  if (useMockWorks) {
    const cur = mockWorksByProject[pid] ?? []
    const created: WorkRow = {
      id: `${pid}-mock-${Date.now()}`,
      name: workName,
      aspectRatio,
      updatedAt: new Date().toISOString(),
    }
    mockWorksByProject[pid] = [created, ...cur]
    closeCreateWorkModal()
    await fetchWorks(pid, true)
    workCreating.value = false
    return
  }
  try {
    const res = await apiFetch(`/api/projects/${pid}/works`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: workName,
        description: storyCopy,
        storyCopy,
        aspectRatio,
        styleKey: createWorkForm.styleKey,
        inferenceSeconds: Number(createWorkForm.inference) || 10,
        workflowSeconds: Number(createWorkForm.workflow) || 10,
        createMode: isAi ? 1 : 0,
        status: isAi ? 1 : 0,
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      actionError.value = (data?.detail as string) || (data?.message as string) || t('workspace.episodeCreateFailed')
      return
    }
    closeCreateWorkModal()
    await fetchWorks(pid, true)
  } catch (e) {
    actionError.value = e instanceof Error ? e.message : t('workspace.episodeCreateFailed')
  } finally {
    workCreating.value = false
  }
}

async function createWork() {
  await saveWorkByMode('ai')
}

async function deleteWork(work: WorkRow) {
  const pid = selectedProjectId.value
  if (!pid) return
  if (!confirm(t('workspace.confirmDeleteEpisode'))) return
  actionError.value = ''
  if (useMockWorks) {
    const cur = mockWorksByProject[pid] ?? []
    mockWorksByProject[pid] = cur.filter((x) => x.id !== work.id)
    await fetchWorks(pid, true)
    return
  }
  try {
    const res = await apiFetch(`/api/projects/${pid}/works/${work.id}`, { method: 'DELETE' })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      actionError.value = (data?.detail as string) || (data?.message as string) || t('workspace.episodeDeleteFailed')
      return
    }
    await fetchWorks(pid)
  } catch (e) {
    actionError.value = e instanceof Error ? e.message : t('workspace.episodeDeleteFailed')
  }
}

function openCreateWorkModal() {
  createWorkForm.name = ''
  createWorkForm.aspectRatio = 'landscape'
  createWorkForm.inference = '10'
  createWorkForm.workflow = '10'
  createWorkForm.storyCopy = ''
  createWorkForm.styleKey = null
  void fetchCharacterPromptOptions()
  showCreateWorkModal.value = true
}

function closeCreateWorkModal() {
  showCreateWorkModal.value = false
}

async function manualParseScript() {
  await saveWorkByMode('manual')
}

onMounted(() => fetchProjects())
</script>

<style scoped>
.workspace-page {
  background: transparent;
}

.workspace-shell {
  align-items: stretch;
}

/* 统一卡片表面 */
.ws-surface {
  background: var(--glass-surface-bg, rgba(255, 255, 255, 0.92));
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.04),
    0 8px 32px rgba(15, 23, 42, 0.06);
  backdrop-filter: blur(12px);
}

.ws-panel-header {
  background: linear-gradient(
    165deg,
    rgba(255, 255, 255, 0.98) 0%,
    rgba(248, 250, 252, 0.95) 100%
  );
}

.ws-empty-card {
  padding: 2.5rem 1.75rem;
  border-radius: 1rem;
  background: var(--glass-surface-bg, rgba(255, 255, 255, 0.92));
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.05);
}

.workspace-side {
  padding: 1rem 1rem 1rem;
  border-radius: 1rem;
  border-right: 2px dashed rgba(0, 0, 0, 0.12);
}

.ws-search-input {
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.1));
  background: rgba(255, 255, 255, 0.85);
  color: var(--glass-text-primary);
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.ws-search-input::placeholder {
  color: var(--glass-text-tertiary);
}

.ws-search-input:hover {
  border-color: rgba(6, 182, 212, 0.25);
}

.ws-search-input:focus {
  outline: none;
  border-color: rgba(6, 182, 212, 0.45);
  box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.12);
}

.workspace-project-item {
  outline: none;
}

.workspace-project-item--active {
  border-color: rgba(6, 182, 212, 0.45) !important;
  background: linear-gradient(
    135deg,
    rgba(224, 247, 250, 0.65) 0%,
    rgba(240, 249, 255, 0.9) 100%
  ) !important;
  box-shadow: inset 3px 0 0 0 #06b6d4;
}

.workspace-project-item:focus-visible {
  box-shadow: 0 0 0 2px rgba(6, 182, 212, 0.35);
}

.workspace-table-wrap {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.workspace-table-head {
  background: linear-gradient(180deg, rgba(224, 247, 250, 0.55) 0%, rgba(236, 254, 255, 0.35) 100%);
  color: var(--glass-text-primary);
}

.workspace-table tbody tr.workspace-table-row {
  background: rgba(255, 255, 255, 0.55);
  transition: background 0.12s ease;
}

.workspace-table tbody tr.workspace-table-row:hover {
  background: rgba(240, 249, 255, 0.75);
}

.ws-table-action {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.65rem;
  border-radius: 0.5rem;
  font-size: 12px;
  font-weight: 600;
  color: var(--glass-tone-info-fg, #0284c7);
  background: rgba(6, 182, 212, 0.08);
  border: 1px solid transparent;
  text-decoration: none;
  transition:
    background 0.12s,
    border-color 0.12s;
}

.ws-table-action:hover {
  background: rgba(6, 182, 212, 0.14);
  border-color: rgba(6, 182, 212, 0.2);
}

.ws-table-action--danger {
  color: #b91c1c;
  background: rgba(239, 68, 68, 0.06);
}

.ws-table-action--danger:hover {
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.15);
}

button.ws-table-action {
  cursor: pointer;
  font: inherit;
}

.workspace-loading-dot {
  position: relative;
  padding-left: 1.25rem;
}

.workspace-loading-dot::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  margin-top: -3px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--glass-tone-info-fg, #06b6d4);
  animation: ws-pulse 1s ease-in-out infinite;
}

@keyframes ws-pulse {
  0%,
  100% {
    opacity: 0.35;
    transform: scale(0.9);
  }
  50% {
    opacity: 1;
    transform: scale(1);
  }
}

.ws-btn-teal {
  font-weight: 600;
  font-size: 14px;
  color: #004d56;
  background: linear-gradient(135deg, #4dd0e1 0%, #00bcd4 45%, #0097a7 100%);
  box-shadow: 0 4px 14px rgba(0, 151, 167, 0.28);
  border: none;
  cursor: pointer;
  transition:
    opacity 0.15s,
    transform 0.15s,
    box-shadow 0.15s;
}

.ws-btn-teal:hover:not(:disabled) {
  opacity: 0.96;
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(0, 151, 167, 0.32);
}

.ws-btn-teal:active:not(:disabled) {
  transform: translateY(0);
}

.ws-btn-teal:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  transform: none;
}

.ws-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid transparent;
  white-space: nowrap;
  transition:
    background 0.12s,
    border-color 0.12s;
}

.ws-pill-muted {
  background: var(--glass-bg-muted, #f1f5f9);
  color: var(--glass-text-secondary, #64748b);
  border-color: var(--glass-stroke-base, #e2e8f0);
}

.ws-pill-outline {
  background: rgba(255, 255, 255, 0.9);
  color: var(--glass-text-primary);
  border-color: var(--glass-stroke-base, #e2e8f0);
}

.ws-pill-outline:hover {
  background: var(--glass-bg-muted);
  border-color: rgba(6, 182, 212, 0.22);
}

.ws-pill-danger {
  background: linear-gradient(180deg, #fce7f3 0%, #fbcfe8 100%);
  color: #9d174d;
  border-color: #f9a8d4;
}

.ws-pill-danger:hover {
  filter: brightness(0.97);
  border-color: #f472b6;
}

.ws-create-work-modal {
  max-height: min(92vh, 880px);
  overflow-y: auto;
}

.ws-modal-close-btn {
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.1));
  color: var(--glass-text-tertiary, #9ca3af);
  background: rgba(255, 255, 255, 0.85);
  font-size: 14px;
  line-height: 1;
}

.ws-modal-close-btn:hover {
  background: var(--glass-bg-muted, #f1f5f9);
  color: var(--glass-text-secondary, #64748b);
}

.ws-edit-modal {
  border-radius: 20px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  background: var(--glass-bg-page, #f3f6fb);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.2);
  padding: 1.25rem 1rem 1rem;
}

.ws-edit-close-btn {
  position: absolute;
  right: 0;
  top: -2px;
}

.ws-edit-input {
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.8);
  color: var(--glass-text-primary, #111827);
  padding: 0.82rem 1rem;
  font-size: 14px;
}

.ws-edit-input:focus {
  outline: none;
  border-color: rgba(6, 182, 212, 0.45);
  box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.12);
}

.ws-edit-textarea {
  min-height: 110px;
}

.ws-edit-actions {
  margin-top: 2rem;
}

.ws-create-input {
  border-radius: 0.75rem;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  background: rgba(248, 250, 252, 0.85);
  color: var(--glass-text-primary, #111827);
  padding: 0.72rem 0.95rem;
  font-size: 14px;
}

.ws-create-input:focus {
  outline: none;
  border-color: rgba(6, 182, 212, 0.42);
  box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.12);
}

.ws-segment {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
  padding: 0.3rem;
  border-radius: 0.85rem;
  background: rgba(241, 245, 249, 0.95);
}

.ws-segment-item {
  border: 1px solid transparent;
  border-radius: 0.62rem;
  background: transparent;
  color: var(--glass-text-secondary, #64748b);
  font-size: 14px;
  font-weight: 600;
  padding: 0.48rem 0.4rem;
}

.ws-segment-item.active {
  background: #ffffff;
  border-color: rgba(6, 182, 212, 0.28);
  color: #0891b2;
}

.ws-style-card {
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.1));
  border-radius: 0.78rem;
  overflow: hidden;
  text-align: left;
  background: #ffffff;
  position: relative;
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
}

.ws-style-scroll {
  max-height: 360px;
  overflow-y: auto;
  padding-right: 0.2rem;
}

.ws-style-card:hover {
  border-color: rgba(6, 182, 212, 0.28);
  transform: translateY(-1px);
}

.ws-style-card.active {
  border-color: #06b6d4;
  box-shadow:
    0 0 0 3px rgba(6, 182, 212, 0.25),
    0 8px 18px rgba(6, 182, 212, 0.24);
}

.ws-style-card-cover {
  height: 66px;
  width: 100%;
}

.ws-style-card-label {
  padding: 0.56rem 0.6rem 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--glass-text-primary, #111827);
  white-space: normal;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ws-style-card-desc {
  margin-top: 0.25rem;
  padding: 0 0.6rem 0.62rem;
  font-size: 12px;
  line-height: 1.4;
  color: var(--glass-text-secondary, #64748b);
}

.ws-style-card.active .ws-style-card-label {
  color: #0e7490;
}

.ws-style-card.active::after {
  content: '✓';
  position: absolute;
  top: 7px;
  right: 7px;
  width: 20px;
  height: 20px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
  background: #06b6d4;
  box-shadow: 0 2px 8px rgba(6, 182, 212, 0.45);
}

.ws-footer-btn {
  min-width: 160px;
  border-radius: 9999px;
  border: 1px solid transparent;
  padding: 0.74rem 1.15rem;
  font-size: 16px;
  font-weight: 700;
}

.ws-footer-btn-cancel {
  color: var(--glass-text-secondary, #64748b);
  background: rgba(248, 250, 252, 0.9);
  border-color: var(--glass-stroke-base, rgba(0, 0, 0, 0.1));
}

.ws-footer-btn-warning {
  color: #78350f;
  background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
}

.ws-footer-btn-primary {
  color: #084c61;
  background: linear-gradient(135deg, #22d3ee 0%, #06b6d4 45%, #67e8f9 100%);
}

.ws-footer-btn:disabled {
  opacity: 0.56;
  cursor: not-allowed;
}
</style>
