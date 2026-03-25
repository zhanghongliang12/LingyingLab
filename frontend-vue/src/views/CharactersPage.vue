<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">{{ t('characters.title') }}</h1>
      <p class="page-description">{{ t('characters.description') }}</p>
    </div>

    <div class="filter-bar" v-if="projectOptions.length > 1">
      <label class="filter-label">{{ t('characters.filterByProject') }}</label>
      <select v-model="projectFilter" class="project-filter glass-input-base">
        <option value="all">{{ t('characters.allProjects') }}</option>
        <option v-for="p in projectOptions" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
    </div>

    <div class="toolbar">
      <button class="glass-btn-base glass-btn-primary" @click="openAddModal">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4 mr-2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        {{ t('characters.addCharacter') }}
      </button>
    </div>

    <div class="characters-grid" v-if="filteredCharacters.length > 0">
      <div v-for="character in filteredCharacters" :key="character.id" class="character-card glass-surface">
        <div class="character-avatar">
          <img v-if="character.avatar" :src="character.avatar" :alt="character.name" />
          <div v-else class="character-avatar-placeholder">
            {{ character.name[0] }}
          </div>
        </div>
        <div class="character-info">
          <p class="character-project">{{ character.projectName }}</p>
          <h3 class="character-name">{{ character.name }}</h3>
          <p class="character-meta" v-if="character.generatedAt">
            {{ t('characters.generatedAt', { date: character.generatedAt }) }}
          </p>
          <p class="character-prompt-preview">{{ character.prompt || t('characters.noPrompt') }}</p>
        </div>
        <div class="character-actions">
          <button class="action-btn" @click="editCharacter(character)">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
            </svg>
          </button>
          <button class="action-btn action-btn-danger" @click="deleteCharacter(character)">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div class="empty-state" v-else>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-16 h-16 text-gray-300 mb-4">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
      <p class="text-gray-500">{{ t('characters.emptyState') }}</p>
      <button class="glass-btn-base glass-btn-primary mt-4" @click="openAddModal">
        {{ t('characters.addCharacter') }}
      </button>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content glass-surface">
        <div class="modal-header">
          <h2 class="modal-title">{{ editingCharacter ? t('characters.editCharacter') : t('characters.addCharacter') }}</h2>
          <button class="modal-close" @click="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">{{ t('characters.project') }}</label>
            <select v-model="formData.projectId" class="form-input">
              <option v-for="p in projectOptions" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">{{ t('characters.characterName') }}</label>
            <input
              v-model="formData.name"
              type="text"
              class="form-input"
              :placeholder="t('characters.characterNamePlaceholder')"
            />
          </div>
          <div class="form-group">
            <label class="form-label">{{ t('characters.prompt') }}</label>
            <textarea
              v-model="formData.prompt"
              class="form-textarea"
              rows="6"
              :placeholder="t('characters.promptPlaceholder')"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="glass-btn-base glass-btn-secondary" @click="closeModal">
            {{ t('common.cancel') }}
          </button>
          <button class="glass-btn-base glass-btn-primary" @click="saveCharacter">
            {{ t('common.save') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

interface Character {
  id: number
  projectId: string
  projectName: string
  name: string
  avatar?: string
  prompt?: string
  generatedAt?: string
}

/** 演示用：各项目下历史生成角色（后续可接 API） */
const projectOptions = [
  { id: 'proj-cyber', name: '赛博朋克短片' },
  { id: 'proj-period', name: '古风权谋剧' },
  { id: 'proj-doc', name: '都市纪录片' },
]

const projectFilter = ref<'all' | string>('all')

const characters = ref<Character[]>([
  {
    id: 1,
    projectId: 'proj-cyber',
    projectName: '赛博朋克短片',
    name: '林岚',
    prompt: '东亚面孔，短发挑染蓝紫色，机能风外套与发光义眼，冷峻疏离。',
    generatedAt: '2026-03-18',
  },
  {
    id: 2,
    projectId: 'proj-cyber',
    projectName: '赛博朋克短片',
    name: 'K',
    prompt: '中年男性，络腮胡，烟嗓，穿磨损皮夹克，背后有帮派纹身。',
    generatedAt: '2026-03-17',
  },
  {
    id: 3,
    projectId: 'proj-period',
    projectName: '古风权谋剧',
    name: '沈清辞',
    prompt: '青年谋士，青衫玉带，眉目温润，笑意不达眼底。',
    generatedAt: '2026-03-15',
  },
  {
    id: 4,
    projectId: 'proj-period',
    projectName: '古风权谋剧',
    name: '萧太后',
    prompt: '中年女性，凤冠霞帔，气场凌厉，眼角细纹显威仪。',
    generatedAt: '2026-03-14',
  },
  {
    id: 5,
    projectId: 'proj-doc',
    projectName: '都市纪录片',
    name: '采访者·周可',
    prompt: '三十岁女性主持人，米色西装，自然妆感，亲和稳重。',
    generatedAt: '2026-03-10',
  },
])

const filteredCharacters = computed(() => {
  if (projectFilter.value === 'all') return characters.value
  return characters.value.filter((c) => c.projectId === projectFilter.value)
})

const showModal = ref(false)
const editingCharacter = ref<Character | null>(null)

const formData = reactive({
  projectId: projectOptions[0]!.id,
  name: '',
  prompt: '',
})

function openAddModal() {
  editingCharacter.value = null
  formData.projectId = projectOptions[0]!.id
  formData.name = ''
  formData.prompt = ''
  showModal.value = true
}

function editCharacter(character: Character) {
  editingCharacter.value = character
  formData.projectId = character.projectId
  formData.name = character.name
  formData.prompt = character.prompt || ''
  showModal.value = true
}

function deleteCharacter(character: Character) {
  if (confirm(t('characters.confirmDelete'))) {
    characters.value = characters.value.filter(c => c.id !== character.id)
  }
}

function closeModal() {
  showModal.value = false
  editingCharacter.value = null
  formData.projectId = projectOptions[0]!.id
  formData.name = ''
  formData.prompt = ''
}

function saveCharacter() {
  if (!formData.name.trim()) return

  const proj = projectOptions.find((p) => p.id === formData.projectId)
  const projectName = proj?.name ?? ''

  if (editingCharacter.value) {
    const index = characters.value.findIndex((c) => c.id === editingCharacter.value!.id)
    if (index !== -1) {
      characters.value[index] = {
        ...characters.value[index],
        projectId: formData.projectId,
        projectName,
        name: formData.name,
        prompt: formData.prompt,
        generatedAt: new Date().toISOString().split('T')[0],
      }
    }
  } else {
    characters.value.push({
      id: Date.now(),
      projectId: formData.projectId,
      projectName,
      name: formData.name,
      prompt: formData.prompt,
      generatedAt: new Date().toISOString().split('T')[0],
    })
  }

  closeModal()
}
</script>

<style scoped>
.page-container {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;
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

.project-filter {
  min-width: 200px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 14px;
}

.toolbar {
  margin-bottom: 20px;
}

.character-project {
  font-size: 12px;
  color: var(--glass-tone-info-fg, #3b82f6);
  margin: 0 0 4px;
  font-weight: 500;
}

.character-meta {
  font-size: 11px;
  color: var(--glass-text-tertiary, #999);
  margin: 0 0 6px;
}

.characters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.character-card {
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.character-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.character-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.character-avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
  font-weight: 600;
}

.character-info {
  flex: 1;
}

.character-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--glass-text-primary, #333);
  margin-bottom: 4px;
}

.character-prompt-preview {
  font-size: 13px;
  color: var(--glass-text-secondary, #666);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.character-actions {
  display: flex;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.08));
}

.action-btn {
  padding: 8px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--glass-text-secondary, #666);
  cursor: pointer;
  transition: all 0.15s;
}

.action-btn:hover {
  background: var(--glass-bg-muted, rgba(0, 0, 0, 0.04));
  color: var(--glass-text-primary, #333);
}

.action-btn-danger:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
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
  max-width: 500px;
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

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--glass-text-primary, #333);
  margin-bottom: 6px;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--glass-stroke-base, rgba(0, 0, 0, 0.12));
  border-radius: 8px;
  font-size: 14px;
  background: var(--glass-bg, #fff);
  color: var(--glass-text-primary, #333);
  transition: border-color 0.15s;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--glass-tone-info-fg, #3b82f6);
}

.form-textarea {
  resize: vertical;
  min-height: 120px;
}
</style>
