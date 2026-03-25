<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">{{ t('prompts.title') }}</h1>
      <p class="page-description">{{ t('prompts.description') }}</p>
    </div>

    <div class="filter-bar">
      <label class="filter-label">分类</label>
      <select v-model="currentFilter" class="category-filter glass-input-base" @change="applyAdvancedFilters">
        <option value="all">{{ t('prompts.filterAll') }}</option>
        <option value="character">{{ t('prompts.categories.character') }}</option>
        <option value="video">{{ t('prompts.categories.video') }}</option>
      </select>
    </div>

    <div class="toolbar">
      <button class="glass-btn-base glass-btn-primary" @click="openAddModal">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 mr-2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        {{ t('prompts.addPrompt') }}
      </button>
    </div>

    <div class="prompts-table-wrap glass-surface" v-if="filteredPrompts.length > 0">
      <table class="prompts-table">
        <thead>
          <tr>
            <th class="col-name">{{ t('prompts.colName') }}</th>
            <th class="col-cat">{{ t('prompts.category') }}</th>
            <th class="col-type">{{ t('prompts.promptType') }}</th>
            <th class="col-preview">{{ t('prompts.contentPreview') }}</th>
            <th class="col-date">{{ t('prompts.updatedAt') }}</th>
            <th class="col-actions">{{ t('prompts.actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="prompt in filteredPrompts" :key="prompt.id">
            <td class="col-name">
              <span class="td-name">{{ prompt.name }}</span>
            </td>
            <td>
              <span class="cell-tag cell-tag-cat">{{ getCategoryLabel(prompt.category) }}</span>
            </td>
            <td>
              <span class="prompt-type-badge" :class="prompt.promptTypeCode">
                {{ prompt.promptTypeNameZh || getTypeLabel(prompt.promptTypeCode) }}
              </span>
            </td>
            <td class="col-preview">
              <span class="td-preview">{{ previewText(prompt.content) }}</span>
            </td>
            <td class="col-date muted">{{ prompt.updatedAt }}</td>
            <td class="col-actions">
              <div class="row-actions">
                <button type="button" class="action-btn" @click="editPrompt(prompt)" :title="t('prompts.editPrompt')">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                </button>
                <button type="button" class="action-btn" @click="copyPrompt(prompt)" :title="t('common.copy')">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                  </svg>
                </button>
                <button type="button" class="action-btn action-btn-danger" @click="deletePrompt(prompt)" :title="t('common.delete')">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="filteredPrompts.length > 0" class="pagination-wrap">
      <button class="glass-btn-base glass-btn-secondary" :disabled="currentPage <= 1" @click="goToPage(currentPage - 1)">
        上一页
      </button>
      <span class="pagination-info">第 <strong>{{ currentPage }}</strong> / {{ totalPages || 1 }} 页，共 <strong>{{ total }}</strong> 条</span>
      <button class="glass-btn-base glass-btn-secondary" :disabled="currentPage >= totalPages" @click="goToPage(currentPage + 1)">
        下一页
      </button>
    </div>

    <div class="empty-state" v-else>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-16 h-16 text-gray-300 mb-4">
        <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
      </svg>
      <p class="text-gray-500">{{ t('prompts.emptyState') }}</p>
      <button class="glass-btn-base glass-btn-primary mt-4" @click="openAddModal">
        {{ t('prompts.addPrompt') }}
      </button>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content glass-surface">
        <div class="modal-header">
          <h2 class="modal-title">{{ editingPrompt ? t('prompts.editPrompt') : t('prompts.addPrompt') }}</h2>
          <button class="modal-close" @click="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">{{ t('prompts.promptName') }}</label>
            <input v-model="formData.name" type="text" class="form-input" :placeholder="t('prompts.promptNamePlaceholder')" />
          </div>
          <div class="form-row">
            <div class="form-group half">
              <label class="form-label">{{ t('prompts.category') }}</label>
              <select v-model="formData.category" class="form-input">
                <option value="character">{{ t('prompts.categories.character') }}</option>
                <option value="video">{{ t('prompts.categories.video') }}</option>
              </select>
            </div>
            <div class="form-group half">
              <label class="form-label">{{ t('prompts.promptType') }}</label>
              <select v-model.number="formData.promptTypeId" class="form-input">
                <option v-for="opt in promptTypeOptions" :key="opt.id" :value="opt.id">
                  {{ getPromptTypeOptionLabel(opt) }}
                </option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">{{ t('prompts.promptContent') }}</label>
            <textarea v-model="formData.content" class="form-textarea" rows="8" :placeholder="t('prompts.promptContentPlaceholder')"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="glass-btn-base glass-btn-secondary" @click="closeModal">{{ t('common.cancel') }}</button>
          <button class="glass-btn-base glass-btn-primary" @click="savePrompt">{{ t('common.save') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'

const { t } = useI18n()

interface Prompt {
  id: number
  name: string
  category: 'character' | 'video'
  promptTypeId: number
  promptTypeNameZh?: string
  promptTypeCode: string
  content: string
  status?: number
  updatedAt: string
}

interface PromptTypeOption {
  id: number
  code: string
  nameZh?: string
  promptTypeNameZh?: string
}

const prompts = ref<Prompt[]>([])
const promptTypeOptions = ref<PromptTypeOption[]>([])
const showModal = ref(false)
const editingPrompt = ref<Prompt | null>(null)
const currentFilter = ref('all')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const totalPages = ref(0)

const formData = reactive({
  name: '',
  category: 'character' as 'character' | 'video',
  promptTypeId: 0,
  content: '',
})

const filteredPrompts = computed(() => prompts.value)

function getTypeLabel(type: string): string {
  const typeMap: Record<string, string> = {
    style: t('prompts.types.style'),
    action: t('prompts.types.action'),
    scene: t('prompts.types.scene'),
    other: t('prompts.types.other'),
  }
  return typeMap[type] || type
}

function getPromptTypeOptionLabel(opt: PromptTypeOption): string {
  return opt.promptTypeNameZh || opt.nameZh || getTypeLabel(opt.code)
}

function getCategoryLabel(category: string): string {
  return category === 'character' ? t('prompts.categories.character') : t('prompts.categories.video')
}

function previewText(text: string, max = 56): string {
  const s = text.replace(/\s+/g, ' ').trim()
  if (s.length <= max) return s
  return `${s.slice(0, max)}…`
}

function openAddModal() {
  editingPrompt.value = null
  formData.name = ''
  formData.category = 'character'
  formData.promptTypeId = promptTypeOptions.value[0]?.id ?? 0
  formData.content = ''
  showModal.value = true
}

function editPrompt(prompt: Prompt) {
  editingPrompt.value = prompt
  formData.name = prompt.name
  formData.category = prompt.category
  formData.promptTypeId = prompt.promptTypeId
  formData.content = prompt.content
  showModal.value = true
}

function copyPrompt(prompt: Prompt) {
  navigator.clipboard.writeText(prompt.content)
}

async function deletePrompt(prompt: Prompt) {
  if (!confirm(t('prompts.confirmDelete'))) return
  const res = await apiFetch(`/api/user/prompts/${encodeURIComponent(prompt.id)}`, { method: 'DELETE' })
  if (!res.ok) return
  await fetchPrompts()
}

function closeModal() {
  showModal.value = false
  editingPrompt.value = null
}

async function fetchPromptTypes() {
  const res = await apiFetch('/api/user/prompt-types')
  if (!res.ok) return
  const data = await res.json().catch(() => null) as {
    list?: Array<{ id: number; code: string; nameZh?: string; promptTypeNameZh?: string }>
  } | null
  promptTypeOptions.value = Array.isArray(data?.list) ? data!.list : []
  if (!formData.promptTypeId && promptTypeOptions.value.length > 0) {
    formData.promptTypeId = promptTypeOptions.value[0].id
  }
}

async function fetchPrompts() {
  const sp = new URLSearchParams()
  if (currentFilter.value !== 'all') sp.set('category', currentFilter.value)
  sp.set('page', String(currentPage.value))
  sp.set('pageSize', String(pageSize.value))
  const res = await apiFetch(`/api/user/prompts?${sp.toString()}`)
  if (!res.ok) return
  const data = await res.json().catch(() => null) as {
    list?: Array<{
      id: number
      name: string
      category: 'character' | 'video'
      promptTypeId: number
      promptTypeNameZh?: string
      promptTypeCode: string
      content: string
      status?: number
      updatedAt: string
    }>
    records?: Array<{
      id: number
      name: string
      category: 'character' | 'video'
      promptTypeId: number
      promptTypeNameZh?: string
      promptTypeCode: string
      content: string
      status?: number
      updatedAt: string
    }>
    pagination?: { page: number; pageSize: number; total: number; totalPages: number }
    current?: number
    size?: number
    total?: number
    pages?: number
  } | null
  prompts.value = Array.isArray(data?.list) ? data!.list : (Array.isArray(data?.records) ? data!.records : [])
  if (data?.pagination) {
    currentPage.value = Number(data.pagination.page || currentPage.value)
    pageSize.value = Number(data.pagination.pageSize || pageSize.value)
    total.value = Number(data.pagination.total || 0)
    totalPages.value = Number(data.pagination.totalPages || 0)
  } else {
    currentPage.value = Number(data?.current || currentPage.value)
    pageSize.value = Number(data?.size || pageSize.value)
    total.value = Number(data?.total || prompts.value.length)
    totalPages.value = Number(data?.pages || Math.ceil(total.value / pageSize.value) || 0)
  }
}

function applyAdvancedFilters() {
  currentPage.value = 1
  void fetchPrompts()
}

function goToPage(page: number) {
  const p = Math.max(1, Math.min(page, totalPages.value || 1))
  if (p === currentPage.value) return
  currentPage.value = p
  void fetchPrompts()
}

async function savePrompt() {
  if (!formData.name.trim() || !formData.content.trim() || !formData.promptTypeId) return
  const payload = {
    name: formData.name,
    category: formData.category,
    prompt_type_id: formData.promptTypeId,
    content: formData.content,
  }
  if (editingPrompt.value) {
    await apiFetch(`/api/user/prompts/${encodeURIComponent(editingPrompt.value.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } else {
    await apiFetch('/api/user/prompts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  }
  closeModal()
  await fetchPrompts()
}

watch(currentFilter, async () => {
  currentPage.value = 1
  await fetchPrompts()
})

onMounted(async () => {
  await fetchPromptTypes()
  await fetchPrompts()
})
</script>

<style scoped>
.page-container {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.page-header-left {
  flex: 1;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--glass-text-primary, #333);
  margin-bottom: 8px;
}

.page-description {
  color: var(--glass-text-secondary, #666);
  font-size: 14px;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding: 12px 16px;
  background: var(--glass-surface-bg, #fff);
  border-radius: 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
}

.filter-label {
  font-size: 13px;
  color: var(--glass-text-secondary, #666);
  white-space: nowrap;
}

.category-filter {
  min-width: 200px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 14px;
}

.toolbar {
  margin-bottom: 20px;
}

.prompts-table-wrap {
  border-radius: 16px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.prompts-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.prompts-table thead {
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0.08) 100%);
  border-bottom: 3px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.15));
}

.prompts-table th {
  text-align: left;
  padding: 16px 20px;
  font-weight: 700;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--glass-text-secondary, #666);
  border-bottom: none;
  border-right: 2px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  white-space: nowrap;
}

.prompts-table th:last-child {
  border-right: none;
}

.prompts-table th.col-name {
  width: 200px;
}

.prompts-table th.col-cat {
  width: 120px;
}

.prompts-table th.col-type {
  width: 140px;
}

.prompts-table th.col-date {
  width: 180px;
}

.prompts-table th.col-actions {
  width: 140px;
  text-align: right;
}

.prompts-table td {
  padding: 16px 20px;
  border-right: 2px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  border-bottom: 2px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.1));
  vertical-align: middle;
  color: var(--glass-text-primary, #333);
  transition: all 0.2s;
}

.prompts-table td:last-child {
  border-right: none;
}

.prompts-table td.col-name {
  font-weight: 600;
  background: rgba(59, 130, 246, 0.03);
  border-right: 2px solid rgba(59, 130, 246, 0.15);
}

.prompts-table td.col-preview {
  max-width: 400px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: rgba(59, 130, 246, 0.02);
}

.prompts-table td.col-date {
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 13px;
  background: rgba(59, 130, 246, 0.025);
}

.prompts-table tbody tr {
  transition: all 0.2s ease;
}

.prompts-table tbody tr:nth-child(even) {
  background: rgba(0, 0, 0, 0.04);
}

.prompts-table tbody tr:nth-child(odd) {
  background: rgba(243, 244, 246, 0.5);
}

.prompts-table tbody tr:hover {
  background: linear-gradient(90deg, rgba(59, 130, 246, 0.04) 0%, rgba(59, 130, 246, 0.08) 100%);
  transform: translateX(4px);
  box-shadow: 0 2px 12px rgba(59, 130, 246, 0.1);
}

.prompts-table tbody tr:hover td {
  border-bottom-color: rgba(59, 130, 246, 0.12);
  border-right-color: rgba(59, 130, 246, 0.1);
}

.prompts-table tbody tr:last-child td {
  border-bottom: none;
}

.td-name {
  font-size: 15px;
  color: var(--glass-text-primary, #1a1a1a);
}

.td-name:hover {
  color: var(--glass-tone-info-fg, #3b82f6);
  cursor: pointer;
}

.td-preview {
  color: var(--glass-text-secondary, #666);
  line-height: 1.6;
}

.cell-tag {
  display: inline-block;
  font-size: 12px;
  padding: 6px 14px;
  border-radius: 999px;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition: all 0.2s;
}

.cell-tag:hover {
  transform: scale(1.05);
}

.cell-tag-cat {
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.04) 0%, rgba(0, 0, 0, 0.08) 100%);
  color: var(--glass-text-secondary, #555);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.muted {
  color: var(--glass-text-tertiary, #999);
  font-size: 13px;
  white-space: nowrap;
}

.row-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

.prompt-type-badge {
  font-size: 11px;
  padding: 5px 12px;
  border-radius: 6px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  transition: all 0.2s;
}

.prompt-type-badge:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.prompt-type-badge.style {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #92400e;
  border: 1px solid rgba(146, 64, 14, 0.1);
}

.prompt-type-badge.action{
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #991b1b;
  border: 1px solid rgba(153, 27, 27, 0.1);
}

.prompt-type-badge.scene{
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  color: #065f46;
  border: 1px solid rgba(6, 95, 70, 0.1);
}

.prompt-type-badge.other{
  background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
  color: #3730a3;
  border: 1px solid rgba(55, 48, 163, 0.1);
}

.action-btn {
  padding: 10px;
  border-radius: 8px;
  border: none;
  background: rgba(0, 0, 0, 0.02);
  color: var(--glass-text-secondary, #666);
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: rgba(59, 130, 246, 0.1);
  color: var(--glass-tone-info-fg, #3b82f6);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
}

.action-btn-danger:hover {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.15) 100%);
  color: #ef4444;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15);
}

.action-btn svg {
  transition: all 0.2s;
}

.action-btn:hover svg {
  transform: scale(1.1);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
  background: var(--glass-surface-bg, #fff);
  border-radius: 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-content {
  width: 100%;
  max-width: 560px;
  border-radius: 16px;
  overflow: hidden;
  background: var(--glass-surface-bg, #fff);
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--glass-text-primary, #333);
}

.modal-close {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  font-size: 24px;
  color: var(--glass-text-secondary, #666);
  cursor: pointer;
  border-radius: 6px;
}

.modal-close:hover {
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.04));
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group.half {
  flex: 1;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--glass-text-primary, #333);
  margin-bottom: 6px;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  border-radius: 8px;
  font-size: 14px;
  background: var(--glass-bg, #fff);
  color: var(--glass-text-primary, #333);
  transition: border-color 0.15s;
}

.form-input:focus {
  outline: none;
  border-color: var(--glass-tone-info-fg, #3b82f6);
}

.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  border-radius: 8px;
  font-size: 14px;
  background: var(--glass-bg, #fff);
  color: var(--glass-text-primary, #333);
  transition: border-color 0.15s;
  resize: vertical;
  min-height: 140px;
}

.form-textarea:focus {
  outline: none;
  border-color: var(--glass-tone-info-fg, #3b82f6);
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  padding: 28px 0;
  margin-top: 24px;
  background: var(--glass-surface-bg, #fff);
  border-radius: 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
}

.pagination-wrap button {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.2s;
  min-width: 80px;
}

.pagination-wrap button:not(:disabled):hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.15);
}

.pagination-wrap button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pagination-info {
  font-size: 14px;
  color: var(--glass-text-primary, #333);
  font-weight: 500;
  padding: 0 8px;
}

.pagination-info strong {
  color: var(--glass-tone-info-fg, #3b82f6);
  font-weight: 600;
}

.glass-btn-base {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  border-radius: 10px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  background: var(--glass-surface-bg, #fff);
  color: var(--glass-text-primary, #333);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.glass-btn-base:hover:not(:disabled) {
  background: linear-gradient(135deg, #fff 0%, rgba(59, 130, 246, 0.03) 100%);
  border-color: rgba(59, 130, 246, 0.2);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.12);
}

.glass-btn-base:active:not(:disabled) {
  transform: translateY(0);
}

.glass-btn-base:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.04));
}

.glass-btn-primary {
  background: linear-gradient(135deg, var(--glass-tone-info-fg, #3b82f6) 0%, #2563eb 100%);
  color: #fff;
  border: none;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

.glass-btn-primary:hover:not(:disabled) {
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.4);
  transform: translateY(-2px);
}

.glass-btn-secondary {
  background: var(--glass-surface-bg, #fff);
  color: var(--glass-text-primary, #333);
}

.glass-btn-secondary:hover:not(:disabled) {
  border-color: var(--glass-tone-info-fg, #3b82f6);
  color: var(--glass-tone-info-fg, #3b82f6);
}

.glass-btn-base svg {
  transition: transform 0.2s ease;
}

.glass-btn-base:hover:not(:disabled) svg {
  transform: scale(1.05);
}
</style>
