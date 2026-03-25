<template>
  <div class="project-detail-page">
    <header class="page-header">
      <div>
        <h1 class="page-title">{{ t('workspace.title') }}</h1>
      </div>
      <router-link :to="localePath('/workspace')" class="back-btn">
        {{ t('workspaceDetail.backToWorkspace') }}
      </router-link>
    </header>

    <section class="page-switch-section">
      <div class="page-switch-row">
        <button
          type="button"
          class="page-switch-btn"
          :class="{ 'page-switch-btn-active': activeMainPage === 'characters' }"
          @click="activeMainPage = 'characters'"
        >
          角色提示词
        </button>
        <button
          type="button"
          class="page-switch-btn"
          :class="{ 'page-switch-btn-active': activeMainPage === 'scenePrompts' }"
          @click="activeMainPage = 'scenePrompts'"
        >
          场景提示词
        </button>
        <button
          type="button"
          class="page-switch-btn"
          :class="{ 'page-switch-btn-active': activeMainPage === 'workspace' }"
          @click="activeMainPage = 'workspace'"
        >
          剧集工作台
        </button>
      </div>
    </section>

    <!-- 角色提示词区域 -->
    <section v-if="activeMainPage === 'characters' && characters.length > 0" class="character-section">
      <div class="character-section-header">
        <h2 class="character-section-title">角色提示词</h2>
        <p class="character-section-desc">管理角色提示词和生成角色图片</p>
      </div>
      
      <!-- 角色卡片列表 -->
      <div class="character-cards-grid">
        <div
          v-for="(character, index) in characters"
          :key="index"
          class="character-card-item"
          :class="{ 'character-card-active': activeCharacterIndex === index }"
        >
          <div class="character-card-body">
            <div class="character-card-left">
              <div class="character-card-header">
                <div class="character-card-info">
                  <div class="character-card-title-row">
                    <div class="character-card-name">{{ character.name }}</div>
                    <div class="character-card-actions character-card-actions--compact">
                      <button
                        type="button"
                        class="card-action-btn card-action-edit"
                        @click="openCharacterEditor(index)"
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        class="card-action-btn card-action-regenerate"
                        @click="openCharacterEditor(index, true)"
                      >
                        重新生成
                      </button>
                    </div>
                  </div>
                  <div class="character-card-prompt-preview">
                    {{ character.prompt ? character.prompt.slice(0, 30) + '...' : '暂无提示词' }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 三视图展示（右侧） -->
            <div class="character-card-views">
              <div class="view-label-row">
                <div class="view-label">角色三视图</div>
                <input
                  class="sr-only"
                  type="file"
                  accept="image/*"
                  :id="`character-view-upload-${index}`"
                  @change="onCharacterViewUploadFromCard(index, $event)"
                />
                <button type="button" class="view-upload-btn" @click="triggerCharacterViewUploadFromCard(index)">
                  上传三视图
                </button>
              </div>
              <div 
                class="view-single-wrapper"
                :class="{ 'view-clickable': getCharacterViewImage(index) }"
                @click="openImagePreview(getCharacterViewImage(index))"
              >
                <img
                  v-if="getCharacterViewImage(index)"
                  :src="getCharacterViewImage(index)!"
                  alt="角色三视图"
                  class="view-single-image"
                  loading="lazy"
                  decoding="async"
                />
                <div v-else class="view-single-placeholder">
                  <span>暂无三视图</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 角色编辑弹窗 -->
      <div v-if="showEditor" class="character-editor-modal" @click.self="closeEditor">
        <div class="character-editor-content">
          <div class="editor-header">
            <h3 class="editor-title">
              {{ isRegenerate ? '重新生成角色' : '编辑角色' }} - {{ characters[activeCharacterIndex]?.name }}
            </h3>
            <button type="button" class="editor-close-btn" @click="closeEditor">✕</button>
          </div>
          
          <div class="editor-body">
            <!-- 提示词编辑 -->
            <div class="editor-section">
              <label class="editor-label">角色提示词</label>
              <textarea
                v-model="editorPromptContent"
                class="editor-textarea"
                placeholder="请输入角色提示词..."
              ></textarea>
            </div>
            
            <!-- 图片生成 -->
            <div class="editor-section">
              <div class="editor-section-header">
                <label class="editor-label">生成角色图片</label>
                <div class="editor-section-actions">
                  <select v-model="editorSelectedModel" class="editor-model-select">
                    <option value="">选择模型</option>
                    <option v-for="model in imageModels" :key="model.id" :value="model.id">
                      {{ model.name }}
                    </option>
                  </select>
                  <input
                    class="sr-only"
                    type="file"
                    accept="image/*"
                    id="character-upload-candidate"
                    @change="onCharacterCandidateUpload($event)"
                  />
                  <button type="button" class="editor-upload-btn" @click="triggerCharacterCandidateUpload">
                    上传图片
                  </button>
                  <button
                    type="button"
                    class="editor-generate-btn"
                    :disabled="editorGenerating || !editorSelectedModel"
                    @click="generateEditorImages"
                  >
                    {{ editorGenerating ? '生成中...' : '生成图片' }}
                  </button>
                </div>
              </div>
              
              <!-- 生成的图片 -->
              <div class="editor-images-grid">
                <div
                  v-for="(img, imgIndex) in editorImages"
                  :key="imgIndex"
                  class="editor-image-slot"
                  :class="{ 
                    'editor-image-slot-empty': !img,
                    'editor-image-slot-selected': img && editorSelectedImageIndex === imgIndex
                  }"
                  @click="img && openImagePreview(img)"
                >
                  <img 
                    v-if="img" 
                    :src="img" 
                    :alt="`图片${imgIndex + 1}`" 
                    class="editor-image"
                    loading="lazy"
                    decoding="async"
                  />
                  <div v-else class="editor-image-placeholder">
                    <span>+</span>
                  </div>
                  <div 
                    v-if="img" 
                    class="editor-image-select-overlay"
                    @click.stop="selectEditorImage(imgIndex)"
                  >
                    <span v-if="editorSelectedImageIndex === imgIndex" class="editor-image-check">✓</span>
                    <span v-else class="editor-image-select-hint">选择</span>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 三视图生成 -->
            <div v-if="editorSelectedImageIndex !== null" class="editor-section">
              <div class="editor-section-header">
                <label class="editor-label">生成三视图</label>
                <div class="editor-section-actions">
                  <select v-model="editorViewModel" class="editor-model-select">
                    <option value="">选择模型</option>
                    <option v-for="model in imageModels" :key="model.id" :value="model.id">
                      {{ model.name }}
                    </option>
                  </select>
                  <input
                    class="sr-only"
                    type="file"
                    accept="image/*"
                    id="character-upload-view3"
                    @change="onCharacterViewUpload($event)"
                  />
                  <button type="button" class="editor-upload-btn" @click="triggerCharacterViewUpload">
                    上传三视图
                  </button>
                  <button
                    type="button"
                    class="editor-generate-btn"
                    :disabled="editorViewGenerating || !editorViewModel"
                    @click="generateViewImage"
                  >
                    {{ editorViewGenerating ? '生成中...' : '生成三视图' }}
                  </button>
                </div>
              </div>
              
              <!-- 三视图展示 -->
              <div 
                class="editor-view-single-wrapper"
                :class="{ 'view-clickable': editorViewImage }"
                @click="openImagePreview(editorViewImage)"
              >
                <img
                  v-if="editorViewImage"
                  :src="editorViewImage"
                  alt="角色三视图"
                  class="editor-view-single-image"
                  loading="lazy"
                  decoding="async"
                />
                <div v-else class="editor-view-single-placeholder">
                  <span>点击生成三视图</span>
                </div>
              </div>
              
              <!-- 重新生成按钮 -->
              <div v-if="editorViewImage" class="editor-view-actions">
                <button
                  type="button"
                  class="editor-regenerate-btn"
                  :disabled="editorViewGenerating || !editorViewModel"
                  @click="generateViewImage"
                >
                  重新生成三视图
                </button>
              </div>
            </div>
          </div>
          
          <div class="editor-footer">
            <button type="button" class="editor-btn editor-btn-cancel" @click="closeEditor">
              取消
            </button>
            <button
              type="button"
              class="editor-btn editor-btn-save"
              :disabled="!editorPromptContent.trim()"
              @click="saveEditorChanges"
            >
              保存
            </button>
          </div>
        </div>
      </div>
      
      <!-- 图片预览弹窗 -->
      <div v-if="previewImage" class="image-preview-modal" @click="closeImagePreview">
        <div class="image-preview-content">
          <img :src="previewImage" alt="预览图片" class="image-preview-img" />
          <button type="button" class="image-preview-close" @click="closeImagePreview">✕</button>
        </div>
      </div>
    </section>

    <section v-if="activeMainPage === 'scenePrompts'" class="character-section">
      <div class="character-section-header">
        <h2 class="character-section-title">场景提示词</h2>
        <p class="character-section-desc">管理场景提示词，用于场景图与视频生成</p>
      </div>
      <div class="scene-prompts-list">
        <article v-for="scene in scenePrompts" :key="scene.id" class="scene-prompt-card">
          <div class="scene-prompt-head">
            <h3 class="scene-prompt-name">{{ scene.name }}</h3>
            <div class="scene-prompt-actions">
              <select v-model="scene.modelId" class="scene-model-select">
                <option value="">选择模型</option>
                <option v-for="model in imageModels" :key="model.id" :value="model.id">{{ model.name }}</option>
              </select>
              <input
                class="sr-only"
                type="file"
                accept="image/*"
                :id="`scene-upload-${scene.id}`"
                @change="onSceneUploadFileChange(scene.id, $event)"
              />
              <button type="button" class="scene-upload-btn" @click="triggerSceneUpload(scene.id)">
                上传图片
              </button>
              <button
                type="button"
                class="scene-generate-btn"
                :disabled="scene.generating || !scene.modelId"
                @click="generateSceneImage(scene.id)"
              >
                {{ scene.generating ? '生成中...' : '生成图片' }}
              </button>
              <button type="button" class="scene-prompt-save" @click="saveScenePrompt(scene.id)">保存</button>
            </div>
          </div>
          <div class="scene-prompt-body">
            <div class="scene-left">
              <textarea
                v-model="scene.prompt"
                class="scene-prompt-textarea"
                placeholder="请输入场景提示词..."
              />
            </div>
            <div class="scene-right">
              <div class="scene-image-wrap">
                <img
                  v-if="scene.selectedPreviewUrl"
                  :src="scene.selectedPreviewUrl"
                  :alt="`${scene.name} 场景图`"
                  class="scene-image-preview"
                  loading="lazy"
                  decoding="async"
                  @click="openImagePreview(scene.selectedPreviewUrl)"
                />
                <div v-else class="scene-image-empty">暂无场景图，点击“生成图片”创建</div>
              </div>

              <div v-if="scene.imageHistory.length" class="scene-history">
                <div class="scene-history-title">历史图片（点击可替换当前图）</div>
                <div class="scene-history-grid">
                  <button
                    v-for="item in scene.imageHistory"
                    :key="`${scene.id}-${item.attachmentId}`"
                    type="button"
                    class="scene-history-item"
                    :class="{ active: item.attachmentId === scene.selectedAttachmentId }"
                    @click="selectSceneHistoryImage(scene.id, item.attachmentId)"
                    :title="item.attachmentId === scene.selectedAttachmentId ? '当前选中' : '设为当前图'"
                  >
                    <img :src="item.previewUrl" alt="历史场景图" loading="lazy" decoding="async" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
        <p v-if="scenePrompts.length === 0" class="scene-empty">暂无场景提示词</p>
      </div>
    </section>

    <section v-if="activeMainPage === 'workspace'" class="chip-section">
      <div class="chip-row">
        <div
          v-for="(episode, index) in episodes"
          :key="index"
          class="episode-chip-wrapper"
          :class="activeEpisode === episode ? 'episode-chip-active' : ''"
        >
          <button
            v-if="editingEpisodeIndex !== index"
            type="button"
            class="episode-chip"
            @click="activeEpisode = episode"
          >
            {{ episode }}
          </button>
          <input
            v-else
            v-model="editingEpisodeName"
            type="text"
            class="episode-edit-input"
            @blur="saveEpisodeName(index)"
            @keyup.enter="saveEpisodeName(index)"
            @keyup.escape="cancelEditEpisode"
          />
          <button
            v-if="editingEpisodeIndex !== index"
            type="button"
            class="episode-edit-btn"
            title="编辑"
            @click.stop="startEditEpisode(index)"
          >
            ✎
          </button>
          <button
            type="button"
            class="episode-delete-btn"
            title="删除"
            @click.stop="deleteEpisode(index)"
          >
            ✕
          </button>
        </div>
        <button type="button" class="episode-add-btn" @click="addEpisode">+ 新增剧集</button>
      </div>
    </section>

    <section v-if="activeMainPage === 'workspace'" class="workspace-shell">
      <div class="board-section">
        <div class="board-toolbar">
          <span class="board-meta">{{ activeEpisode }}</span>
        </div>

        <div class="board-list">
          <div class="board-head">
            <div class="head-cell">分镜脚本</div>
            <div class="head-cell">角色图</div>
            <div class="head-cell">场景图</div>
            <div class="head-cell">视频</div>
            <div class="head-cell head-actions">操作</div>
          </div>
          <div class="board-body">
          <article
            v-for="item in mockRows"
            :key="item.id"
            class="board-row"
          >
              <div
                class="row-script"
                :class="isActiveCell(item.id, 'script') ? 'row-cell-active' : ''"
                @click="openEditor(item, 'script')"
              >
                <div class="row-content">
                  <h3 class="row-title">{{ item.title }}</h3>
                  <p class="row-text">{{ item.desc }}</p>
                  <p class="row-extra">{{ item.duration }} · {{ item.camera }}</p>
                </div>
              </div>
              <div
                class="row-asset row-asset-framed"
                :class="isActiveCell(item.id, 'roleImage') ? 'row-cell-active' : ''"
                @click="openEditor(item, 'roleImage')"
              >
                <div class="role-stack" :title="item.roleImages.join(' / ')">
                  <img
                    v-for="(img, idx) in item.roleImages.slice(0, 3)"
                    :key="`${item.id}-${img}-${idx}`"
                    class="role-avatar"
                    :style="{ zIndex: String(4 - idx) }"
                    :src="img"
                    alt="角色图"
                  />
                  <span v-if="item.roleImages.length > 3" class="role-more">+{{ item.roleImages.length - 3 }}</span>
                </div>
              </div>
              <div
                class="row-asset row-asset-framed"
                :class="isActiveCell(item.id, 'sceneImage') ? 'row-cell-active' : ''"
                @click="openEditor(item, 'sceneImage')"
              >
                <div class="role-stack" :title="item.sceneImages.join(' / ')">
                  <img
                    v-for="(img, idx) in item.sceneImages.slice(0, 3)"
                    :key="`${item.id}-scene-${img}-${idx}`"
                    class="scene-avatar"
                    :style="{ zIndex: String(4 - idx) }"
                    :src="img"
                    alt="场景图"
                  />
                  <span v-if="item.sceneImages.length > 3" class="role-more">+{{ item.sceneImages.length - 3 }}</span>
                </div>
              </div>
              <div
                class="row-asset row-asset-framed"
                :class="isActiveCell(item.id, 'video') ? 'row-cell-active' : ''"
                @click="openEditor(item, 'video')"
              >
                <div class="video-stack">
                  <video
                    v-if="item.videoUrl"
                    class="video-thumb"
                    :src="item.videoUrl"
                    muted
                    playsinline
                    preload="metadata"
                  />
                  <span v-else class="asset-thumb">无视频</span>
                </div>
              </div>
              <div class="row-actions">
                <button type="button" class="row-btn danger" aria-label="删除">删除</button>
              </div>
            </article>
          </div>
        </div>
      </div>

      <aside class="side-panel">
        <div class="side-card">
          <h3 class="side-title">预览区域</h3>
          <div v-if="!selectedRow" class="preview-box">请选择分镜脚本</div>
          <div v-else-if="activeEditorTab === 'script'" class="editor-panel">
            <p class="editor-caption">分镜脚本编辑</p>
            <label class="editor-label" for="script-title">标题</label>
            <input id="script-title" v-model="editDraftTitle" class="editor-input" type="text" />
            <label class="editor-label" for="script-desc">脚本内容</label>
            <textarea id="script-desc" v-model="editDraftDesc" class="editor-textarea" />
            <div class="editor-actions">
              <button type="button" class="editor-btn primary" @click="saveScriptEdit">保存分镜脚本</button>
            </div>
          </div>
          <div v-else class="editor-panel">
            <p class="editor-caption">素材预览</p>
            <div class="asset-preview-block" :class="activeEditorTab === 'roleImage' ? 'asset-preview-active' : ''">
              <p class="asset-preview-title">角色图</p>
              <div class="asset-preview-list">
                <img 
                  v-for="(img, idx) in selectedRow.roleImages" 
                  :key="`preview-role-${idx}-${img}`" 
                  :src="img" 
                  alt="角色图预览" 
                  class="asset-preview-image asset-preview-clickable"
                  loading="lazy"
                  decoding="async"
                  @click="openImagePreview(img)"
                />
              </div>
            </div>
            <div class="asset-preview-block" :class="activeEditorTab === 'sceneImage' ? 'asset-preview-active' : ''">
              <p class="asset-preview-title">场景图</p>
              <div class="asset-preview-list">
                <img 
                  v-for="(img, idx) in selectedRow.sceneImages" 
                  :key="`preview-scene-${idx}-${img}`" 
                  :src="img" 
                  alt="场景图预览" 
                  class="asset-preview-image asset-preview-clickable"
                  loading="lazy"
                  decoding="async"
                  @click="openImagePreview(img)"
                />
              </div>
            </div>
            <div class="asset-preview-block" :class="activeEditorTab === 'video' ? 'asset-preview-active' : ''">
              <p class="asset-preview-title">视频</p>
              <video v-if="selectedRow.videoUrl" class="asset-preview-video" :src="selectedRow.videoUrl" controls preload="metadata" />
              <div v-else class="preview-box">无视频</div>
            </div>
          </div>
        </div>
        <div class="side-card">
          <h3 class="side-title">历史记录</h3>
          <ul class="history-list">
            <li v-if="editHistory.length === 0" class="history-item">暂无编辑记录</li>
            <li v-for="item in editHistory" :key="item" class="history-item">{{ item }}</li>
          </ul>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { apiFetch } from '@/api/client'

const route = useRoute()
const { t } = useI18n()
const locale = (route.params.locale as string) || 'zh'
const projectId = computed(() => (route.params.projectId as string) || '')

interface MockRow {
  id: string
  order: number
  title: string
  desc: string
  duration: string
  camera: string
  character: string
  location: string
  status: string
  roleImages: string[]
  sceneImages: string[]
  videoUrl: string
}

interface MockRowsResponse {
  success: boolean
  code: number
  message: string
  meta: {
    requestId: string
    generatedAt: string
    page: number
    pageSize: number
    total: number
  }
  data: MockRow[]
}

const episodes = ref(['第1集', '第2集', '第3集'])
const activeMainPage = ref<'characters' | 'workspace' | 'scenePrompts'>('characters')

const scenePrompts = ref<
  Array<{
    id: number
    name: string
    prompt: string
    selectedAttachmentId: number | null
    selectedPreviewUrl: string | null
    imageHistory: Array<{ attachmentId: number; previewUrl: string }>
    modelId: string
    generating: boolean
  }>
>([
  {
    id: 1,
    name: '城市街道',
    prompt: '黄昏城市街道，霓虹灯初亮，轻微雨后地面反光，电影感构图。',
    selectedAttachmentId: null,
    selectedPreviewUrl: null,
    imageHistory: [],
    modelId: '',
    generating: false,
  },
  {
    id: 2,
    name: '咖啡厅',
    prompt: '温暖灯光的现代咖啡厅，靠窗座位，木质桌椅，浅景深。',
    selectedAttachmentId: null,
    selectedPreviewUrl: null,
    imageHistory: [],
    modelId: '',
    generating: false,
  },
  {
    id: 3,
    name: '古风庭院',
    prompt: '中式古风庭院，青石板路，竹影摇曳，清晨薄雾氛围。',
    selectedAttachmentId: null,
    selectedPreviewUrl: null,
    imageHistory: [],
    modelId: '',
    generating: false,
  },
])

const mockRows = ref<MockRow[]>([])
const rowsLoading = ref(false)
const selectedRowId = ref<string>('')
const activeEditorTab = ref<'script' | 'roleImage' | 'sceneImage' | 'video'>('script')
const editDraftTitle = ref<string>('')
const editDraftDesc = ref<string>('')
const editHistory = ref<string[]>([])

const activeEpisode = ref<string>(episodes.value[0])

const characters = ref<Array<{ name: string; prompt: string }>>([
  {
    name: '林逸风',
    prompt: '主角，性格开朗活泼，喜欢冒险。外表阳光帅气，总是带着温暖的笑容。对待朋友真诚热情，遇到困难从不退缩。是一个充满正能量的少年，梦想成为探险家。',
  },
  {
    name: '苏婉清',
    prompt: '女主角，性格温柔善良，乐于助人。长发飘逸，笑容甜美。总是默默关心身边的人，是团队中的治愈系角色。擅长照顾他人，在关键时刻给予伙伴们精神支持。',
  },
  {
    name: '陈墨轩',
    prompt: '配角，性格沉稳内敛，善于思考。戴着一副黑框眼镜，给人一种书卷气。说话不多但句句在理，是团队中的智囊。遇到问题时总能冷静分析，找出解决方案。',
  },
  {
    name: '暗影',
    prompt: '反派，性格阴险狡诈，野心勃勃。眼神锐利，嘴角常带着一丝冷笑。为了达到目的不择手段，是故事的主要对立面。拥有强大的实力，但内心孤独，渴望被认可。',
  },
  {
    name: '白若雪',
    prompt: '神秘少女，性格冷淡但内心善良。拥有特殊能力，身世成谜。不轻易与人亲近，但一旦认定朋友便会全力保护。战斗力强大，是团队的重要战力。',
  },
  {
    name: '张铁柱',
    prompt: '配角，性格憨厚老实，力大无穷。虽然头脑简单但心地善良，对朋友忠诚。是团队的肉盾担当，经常用蛮力解决问题。喜欢美食，尤其是甜食。',
  },
  {
    name: '柳如烟',
    prompt: '配角，性格活泼开朗，喜欢恶作剧。擅长易容术和情报收集，是团队的情报专家。虽然表面轻浮，但关键时刻非常可靠。与主角是青梅竹马。',
  },
  {
    name: '欧阳剑',
    prompt: '配角，性格刚正不阿，武艺高强。是武林世家的继承人，为人正直。初与主角有误会，后成为挚友。剑法出众，是团队的战斗主力之一。',
  },
])
const activeCharacterIndex = ref<number>(0)
const characterViewImages = ref<Record<number, string>>({})

const showEditor = ref(false)
const isRegenerate = ref(false)
const editorPromptContent = ref('')
const editorSelectedModel = ref('')
const editorGenerating = ref(false)
const editorImages = ref<(string | null)[]>([null, null, null, null])
const editorSelectedImageIndex = ref<number | null>(null)
const editorViewModel = ref('')
const editorViewGenerating = ref(false)
const editorViewImage = ref<string | null>(null)
const previewImage = ref<string | null>(null)

const imageModels = ref<Array<{ id: string; name: string }>>([
  { id: 'dall-e-3', name: 'DALL-E 3' },
  { id: 'midjourney', name: 'Midjourney' },
  { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL' },
  { id: 'flux-pro', name: 'Flux Pro' },
])

function getCharacterViewImage(charIndex: number): string | null {
  return characterViewImages.value[charIndex] || null
}

function openImagePreview(img: string | null): void {
  if (img) {
    previewImage.value = img
  }
}

function closeImagePreview(): void {
  previewImage.value = null
}

function openCharacterEditor(index: number, regenerate: boolean = false): void {
  activeCharacterIndex.value = index
  isRegenerate.value = regenerate
  editorPromptContent.value = characters.value[index].prompt
  editorSelectedModel.value = ''
  editorImages.value = [null, null, null, null]
  editorSelectedImageIndex.value = null
  editorViewModel.value = ''
  editorViewGenerating.value = false
  editorViewImage.value = characterViewImages.value[index] || null
  showEditor.value = true
}

function closeEditor(): void {
  showEditor.value = false
  isRegenerate.value = false
}

function selectEditorImage(index: number): void {
  editorSelectedImageIndex.value = editorSelectedImageIndex.value === index ? null : index
}

async function generateEditorImages(): Promise<void> {
  if (!editorSelectedModel.value) return
  
  editorGenerating.value = true
  editorSelectedImageIndex.value = null
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const charName = characters.value[activeCharacterIndex.value].name
    const seeds = [Date.now(), Date.now() + 1, Date.now() + 2, Date.now() + 3]
    
    editorImages.value = seeds.map((seed, i) => 
      `https://api.dicebear.com/7.x/adventurer/svg?seed=${charName}${i}${seed}`
    )
    
    editHistory.value.unshift(`生成图片：${charName}`)
    editHistory.value = editHistory.value.slice(0, 10)
  } finally {
    editorGenerating.value = false
  }
}

async function generateViewImage(): Promise<void> {
  if (!editorViewModel.value || editorSelectedImageIndex.value === null) return
  
  editorViewGenerating.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const charName = characters.value[activeCharacterIndex.value].name
    const seed = Date.now()
    
    editorViewImage.value = `https://api.dicebear.com/7.x/adventurer/svg?seed=${charName}View${seed}`
    
    editHistory.value.unshift(`生成三视图：${charName}`)
    editHistory.value = editHistory.value.slice(0, 10)
  } finally {
    editorViewGenerating.value = false
  }
}

function saveEditorChanges(): void {
  if (!editorPromptContent.value.trim()) return
  
  const charIndex = activeCharacterIndex.value
  characters.value[charIndex].prompt = editorPromptContent.value.trim()
  
  if (editorSelectedImageIndex.value !== null && editorImages.value[editorSelectedImageIndex.value]) {
    characters.value[charIndex].avatar = editorImages.value[editorSelectedImageIndex.value]!
  }
  
  if (editorViewImage.value) {
    characterViewImages.value[charIndex] = editorViewImage.value
  }
  
  editHistory.value.unshift(`保存角色：${characters.value[charIndex].name}`)
  editHistory.value = editHistory.value.slice(0, 10)
  closeEditor()
}

const editingEpisodeIndex = ref<number | null>(null)
const editingEpisodeName = ref('')

function startEditEpisode(index: number): void {
  editingEpisodeIndex.value = index
  editingEpisodeName.value = episodes.value[index]
}

function saveEpisodeName(index: number): void {
  const newName = editingEpisodeName.value.trim()
  if (newName && newName !== episodes.value[index]) {
    const oldName = episodes.value[index]
    episodes.value[index] = newName
    if (activeEpisode.value === oldName) {
      activeEpisode.value = newName
    }
    editHistory.value.unshift(`剧集重命名：${oldName} → ${newName}`)
    editHistory.value = editHistory.value.slice(0, 10)
  }
  editingEpisodeIndex.value = null
  editingEpisodeName.value = ''
}

function cancelEditEpisode(): void {
  editingEpisodeIndex.value = null
  editingEpisodeName.value = ''
}

function deleteEpisode(index: number): void {
  const episodeName = episodes.value[index]
  if (!confirm(`确定删除「${episodeName}」吗？`)) return
  
  episodes.value.splice(index, 1)
  if (activeEpisode.value === episodeName) {
    activeEpisode.value = episodes.value[0] || ''
  }
  editHistory.value.unshift(`已删除剧集：${episodeName}`)
  editHistory.value = editHistory.value.slice(0, 10)
}

function addEpisode(): void {
  const nextNum = episodes.value.length + 1
  const newName = `第${nextNum}集`
  episodes.value.push(newName)
  activeEpisode.value = newName
  editHistory.value.unshift(`新增剧集：${newName}`)
  editHistory.value = editHistory.value.slice(0, 10)
}

function parseEpisodeNumber(episodeLabel: string): number {
  const matched = episodeLabel.match(/\d+/)
  if (!matched) {
    return 1
  }
  const episode = Number(matched[0])
  return Number.isFinite(episode) && episode > 0 ? episode : 1
}

async function loadRowsFromMockApi() {
  rowsLoading.value = true
  try {
    const params = new URLSearchParams()
    if (projectId.value) {
      params.set('projectId', projectId.value)
    }
    params.set('episode', String(parseEpisodeNumber(activeEpisode.value)))
    const response = await apiFetch(`/api/mock/workspace-table?${params.toString()}`)
    if (!response.ok) {
      mockRows.value = []
      return
    }
    const res = (await response.json()) as MockRowsResponse
    if (!res.success || res.code !== 200) {
      mockRows.value = []
      return
    }
    mockRows.value = res.data
    if (mockRows.value.length > 0) {
      const firstRow = mockRows.value[0]
      if (!selectedRowId.value || !mockRows.value.some((row) => row.id === selectedRowId.value)) {
        selectedRowId.value = firstRow.id
      }
      syncDraftFromRow(selectedRowId.value)
    }
  } finally {
    rowsLoading.value = false
  }
}

const selectedRow = computed<MockRow | null>(() => {
  if (!selectedRowId.value) {
    return null
  }
  return mockRows.value.find((row) => row.id === selectedRowId.value) ?? null
})

function syncDraftFromRow(rowId: string): void {
  const row = mockRows.value.find((item) => item.id === rowId)
  if (!row) {
    editDraftTitle.value = ''
    editDraftDesc.value = ''
    return
  }
  editDraftTitle.value = row.title
  editDraftDesc.value = row.desc
}

function openEditor(row: MockRow, tab: 'script' | 'roleImage' | 'sceneImage' | 'video'): void {
  selectedRowId.value = row.id
  activeEditorTab.value = tab
  syncDraftFromRow(row.id)
}

function isActiveCell(rowId: string, tab: 'script' | 'roleImage' | 'sceneImage' | 'video'): boolean {
  return selectedRowId.value === rowId && activeEditorTab.value === tab
}

function saveScriptEdit(): void {
  const target = mockRows.value.find((row) => row.id === selectedRowId.value)
  if (!target) {
    return
  }
  target.title = editDraftTitle.value.trim()
  target.desc = editDraftDesc.value.trim()
  editHistory.value.unshift(`已保存分镜脚本：${target.title}`)
  editHistory.value = editHistory.value.slice(0, 10)
}


function saveScenePrompt(sceneId: string): void {
  const target = scenePrompts.value.find((x) => x.id === sceneId)
  if (!target) return
  editHistory.value.unshift(`已保存场景提示词：${target.name}`)
  editHistory.value = editHistory.value.slice(0, 10)
}

async function generateSceneImage(sceneId: number): Promise<void> {
  const target = scenePrompts.value.find((x) => x.id === sceneId)
  if (!target || !target.modelId) return
  target.generating = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 1400))
    const seed = `${target.name}-${target.modelId}-${Date.now()}`
    const previewUrl = `https://api.dicebear.com/7.x/shapes/svg?seed=${encodeURIComponent(seed)}`
    const fakeAttachmentId = Number(Date.now())
    target.imageHistory = [{ attachmentId: fakeAttachmentId, previewUrl }, ...target.imageHistory].slice(0, 12)
    target.selectedAttachmentId = fakeAttachmentId
    target.selectedPreviewUrl = previewUrl
    editHistory.value.unshift(`生成场景图：${target.name}`)
    editHistory.value = editHistory.value.slice(0, 10)
  } finally {
    target.generating = false
  }
}

function selectSceneHistoryImage(sceneId: number, attachmentId: number): void {
  const target = scenePrompts.value.find((x) => x.id === sceneId)
  if (!target) return
  const item = target.imageHistory.find((x) => x.attachmentId === attachmentId)
  if (!item) return
  target.selectedAttachmentId = item.attachmentId
  target.selectedPreviewUrl = item.previewUrl
  editHistory.value.unshift(`切换场景图：${target.name}`)
  editHistory.value = editHistory.value.slice(0, 10)
}

function triggerSceneUpload(sceneId: number): void {
  const input = document.getElementById(`scene-upload-${sceneId}`) as HTMLInputElement | null
  input?.click()
}

async function onSceneUploadFileChange(sceneId: number, ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  const target = scenePrompts.value.find((x) => x.id === sceneId)
  if (!target) return

  try {
    const res = await apiFetch('/api/attachments/presign-upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        relationId: sceneId,
        attachmentType: 'scene_image',
      }),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      throw new Error((data?.detail as string) || (data?.message as string) || '申请上传失败')
    }
    const sign = (await res.json()) as { attachmentId: number; url: string; headers?: Record<string, string> }

    const putRes = await fetch(sign.url, {
      method: 'PUT',
      headers: sign.headers || { 'Content-Type': file.type || 'application/octet-stream' },
      body: file,
    })
    if (!putRes.ok) {
      throw new Error(`上传到 COS 失败（${putRes.status}）`)
    }

    const dl = await apiFetch(`/api/attachments/${encodeURIComponent(String(sign.attachmentId))}/presign-download`)
    if (!dl.ok) {
      throw new Error('获取预览链接失败')
    }
    const dlData = (await dl.json()) as { url: string }

    target.imageHistory = [{ attachmentId: sign.attachmentId, previewUrl: dlData.url }, ...target.imageHistory].slice(0, 12)
    target.selectedAttachmentId = sign.attachmentId
    target.selectedPreviewUrl = dlData.url
    editHistory.value.unshift(`上传场景图：${target.name}`)
    editHistory.value = editHistory.value.slice(0, 10)
  } catch (e) {
    alert(e instanceof Error ? e.message : '上传失败')
  }
}

async function uploadImageToCos(params: { relationId: number; attachmentType: string; file: File }): Promise<{ attachmentId: number; previewUrl: string }> {
  const { relationId, attachmentType, file } = params
  const res = await apiFetch('/api/attachments/presign-upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      relationId,
      attachmentType,
    }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error((data?.detail as string) || (data?.message as string) || '申请上传失败')
  }
  const sign = (await res.json()) as { attachmentId: number; url: string; headers?: Record<string, string> }

  const putRes = await fetch(sign.url, {
    method: 'PUT',
    headers: sign.headers || { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  })
  if (!putRes.ok) {
    throw new Error(`上传到 COS 失败（${putRes.status}）`)
  }

  const dl = await apiFetch(`/api/attachments/${encodeURIComponent(String(sign.attachmentId))}/presign-download`)
  if (!dl.ok) {
    throw new Error('获取预览链接失败')
  }
  const dlData = (await dl.json()) as { url: string }
  return { attachmentId: sign.attachmentId, previewUrl: dlData.url }
}

function triggerCharacterCandidateUpload(): void {
  const input = document.getElementById('character-upload-candidate') as HTMLInputElement | null
  input?.click()
}

async function onCharacterCandidateUpload(ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  try {
    // mock：用角色索引+1作为 relationId
    const relationId = activeCharacterIndex.value + 1
    const { previewUrl } = await uploadImageToCos({ relationId, attachmentType: 'character_candidate', file })
    const idx = editorImages.value.findIndex((x) => !x)
    const slot = idx === -1 ? 0 : idx
    editorImages.value[slot] = previewUrl
    editHistory.value.unshift(`上传候选图：${characters.value[activeCharacterIndex.value].name}`)
    editHistory.value = editHistory.value.slice(0, 10)
  } catch (e) {
    alert(e instanceof Error ? e.message : '上传失败')
  }
}

function triggerCharacterViewUpload(): void {
  const input = document.getElementById('character-upload-view3') as HTMLInputElement | null
  input?.click()
}

async function onCharacterViewUpload(ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  try {
    const relationId = activeCharacterIndex.value + 1
    const { previewUrl } = await uploadImageToCos({ relationId, attachmentType: 'character_view3', file })
    editorViewImage.value = previewUrl
    characterViewImages.value[activeCharacterIndex.value] = previewUrl
    editHistory.value.unshift(`上传三视图：${characters.value[activeCharacterIndex.value].name}`)
    editHistory.value = editHistory.value.slice(0, 10)
  } catch (e) {
    alert(e instanceof Error ? e.message : '上传失败')
  }
}

function triggerCharacterViewUploadFromCard(index: number): void {
  const input = document.getElementById(`character-view-upload-${index}`) as HTMLInputElement | null
  input?.click()
}

async function onCharacterViewUploadFromCard(index: number, ev: Event): Promise<void> {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return

  try {
    const relationId = index + 1
    const { previewUrl } = await uploadImageToCos({ relationId, attachmentType: 'character_view3', file })
    characterViewImages.value[index] = previewUrl
    editHistory.value.unshift(`上传三视图：${characters.value[index]?.name || ''}`)
    editHistory.value = editHistory.value.slice(0, 10)
  } catch (e) {
    alert(e instanceof Error ? e.message : '上传失败')
  }
}

onMounted(() => {
  void loadRowsFromMockApi()
})

watch([projectId, activeEpisode], () => {
  void loadRowsFromMockApi()
})

function localePath(path: string): string {
  return `/${locale}${path.startsWith('/') ? path : path}`
}
</script>

<style scoped>
.project-detail-page {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px 16px 28px;
  background: #f8fafc;
  min-height: calc(100vh - 56px);
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
}

.page-subtitle {
  margin-top: 4px;
  font-size: 12px;
  color: #64748b;
}

.back-btn {
  border: 1px solid #dbe5f0;
  background: #fff;
  color: #334155;
  border-radius: 9999px;
  font-size: 13px;
  padding: 8px 14px;
}

.page-switch-section {
  margin-bottom: 12px;
}

.page-switch-row {
  display: flex;
  gap: 8px;
}

.page-switch-btn {
  border: 1px solid #dbe5f0;
  background: #fff;
  color: #334155;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 600;
  padding: 8px 16px;
}

.page-switch-btn-active {
  background: #22d3ee;
  border-color: #22d3ee;
  color: #083344;
}

.scene-prompts-list {
  display: grid;
  gap: 12px;
  padding: 16px 20px 20px;
}

.scene-prompt-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
  padding: 12px;
}

.scene-prompt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.scene-prompt-name {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
}

.scene-prompt-save {
  border: 1px solid #bfdbfe;
  background: #dbeafe;
  color: #1e3a8a;
  border-radius: 9999px;
  font-size: 12px;
  padding: 4px 10px;
}

.scene-prompt-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.scene-model-select {
  border: 1px solid #dbe5f0;
  border-radius: 9999px;
  background: #fff;
  color: #334155;
  font-size: 12px;
  padding: 4px 10px;
}

.scene-generate-btn {
  border: 1px solid #22c55e;
  background: #22c55e;
  color: #fff;
  border-radius: 9999px;
  font-size: 12px;
  padding: 4px 10px;
}

.scene-generate-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.scene-upload-btn {
  border: 1px solid #0ea5e9;
  background: #0ea5e9;
  color: #fff;
  border-radius: 9999px;
  font-size: 12px;
  padding: 4px 10px;
}

.scene-prompt-body {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.scene-prompt-textarea {
  width: 100%;
  min-height: 220px;
  border: 1px solid #dbe5f0;
  border-radius: 8px;
  background: #fff;
  padding: 10px;
  font-size: 13px;
  color: #0f172a;
  resize: vertical;
}

.scene-image-wrap {
  margin-top: 0;
}

.scene-image-preview {
  width: 100%;
  height: 220px;
  object-fit: cover;
  border: 1px solid #dbe5f0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
}

.scene-image-empty {
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  color: #64748b;
  font-size: 12px;
  text-align: center;
  padding: 18px 10px;
  height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scene-history {
  margin-top: 10px;
}

.scene-history-title {
  font-size: 12px;
  color: #475569;
  margin-bottom: 8px;
  font-weight: 600;
}

.scene-history-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

.scene-history-item {
  border: 1px solid #dbe5f0;
  border-radius: 8px;
  overflow: hidden;
  background: #fff;
  padding: 0;
  cursor: pointer;
  height: 54px;
}

.scene-history-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.scene-history-item.active {
  border-color: #22d3ee;
  box-shadow: 0 0 0 2px rgba(34, 211, 238, 0.25);
}

.scene-empty {
  font-size: 13px;
  color: #64748b;
  text-align: center;
  padding: 16px 0;
}

.character-section {
  margin-bottom: 16px;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.character-section-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
}

.character-section-title {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.character-section-desc {
  font-size: 13px;
  color: #64748b;
  margin: 4px 0 0;
}

.character-cards-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  padding: 20px;
}

.character-card-item {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  background: #f8fafc;
  transition: all 0.2s ease;
}

.character-card-item:hover {
  border-color: #3b82f6;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.character-card-active {
  border-color: #3b82f6;
  background: #eff6ff;
}

.character-card-body {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.character-card-left {
  flex: 1;
  min-width: 0;
}

.character-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.character-card-avatar-wrapper {
  flex-shrink: 0;
}

.character-card-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e2e8f0;
}

.character-card-avatar-placeholder {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.character-card-info {
  flex: 1;
  min-width: 0;
}

.character-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.character-card-name {
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 4px;
}

.character-card-prompt-preview {
  font-size: 12px;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.character-card-views {
  width: 260px;
  flex-shrink: 0;
}

.view-label {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 8px;
}

.view-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.view-label-row .view-label {
  margin-bottom: 0;
}

.view-upload-btn {
  border: 1px solid #0ea5e9;
  background: #0ea5e9;
  color: #fff;
  border-radius: 9999px;
  font-size: 12px;
  padding: 4px 10px;
  line-height: 1;
  flex-shrink: 0;
}

.view-upload-btn:hover {
  background: #0284c7;
  border-color: #0284c7;
}

.view-single-wrapper {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  background: #fff;
}

.view-clickable {
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-clickable:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.2);
}

.view-single-image {
  width: 100%;
  height: 140px;
  object-fit: cover;
}

.view-single-placeholder {
  width: 100%;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  color: #94a3b8;
  font-size: 13px;
}

.view-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
}

.character-card-actions {
  display: flex;
  gap: 8px;
}

.character-card-actions--compact {
  gap: 6px;
  flex-shrink: 0;
}

.card-action-btn {
  flex: 1;
  padding: 8px 12px;
  font-size: 13px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.character-card-actions--compact .card-action-btn {
  flex: 0 0 auto;
  padding: 6px 10px;
  font-size: 12px;
  line-height: 1;
}

.card-action-edit {
  background: #fff;
  border: 1px solid #e2e8f0;
  color: #334155;
}

.card-action-edit:hover {
  border-color: #3b82f6;
  color: #3b82f6;
}

.card-action-regenerate {
  background: #8b5cf6;
  border: 1px solid #8b5cf6;
  color: #fff;
}

.card-action-regenerate:hover {
  background: #7c3aed;
  border-color: #7c3aed;
}

.character-editor-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.character-editor-content {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
}

.editor-title {
  font-size: 16px;
  font-weight: 600;
  color: #0f172a;
  margin: 0;
}

.editor-close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  font-size: 18px;
  color: #64748b;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.editor-close-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.editor-body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

.editor-section {
  margin-bottom: 20px;
}

.editor-section:last-child {
  margin-bottom: 0;
}

.editor-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 8px;
}

.editor-textarea {
  width: 100%;
  min-height: 120px;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  font-family: inherit;
}

.editor-textarea:focus {
  outline: none;
  border-color: #3b82f6;
}

.editor-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.editor-section-header .editor-label {
  margin-bottom: 0;
}

.editor-section-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.editor-model-select {
  padding: 6px 12px;
  font-size: 13px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  min-width: 120px;
}

.editor-generate-btn {
  padding: 6px 14px;
  font-size: 13px;
  background: #8b5cf6;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.editor-generate-btn:hover:not(:disabled) {
  background: #7c3aed;
}

.editor-generate-btn:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.editor-upload-btn {
  padding: 6px 14px;
  font-size: 13px;
  background: #0ea5e9;
  color: #fff;
  border: 1px solid #0ea5e9;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.editor-upload-btn:hover {
  background: #0284c7;
  border-color: #0284c7;
}

.editor-images-grid {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.editor-image-slot {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px dashed #e2e8f0;
  background: #f8fafc;
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;
}

.editor-image-slot:hover:not(.editor-image-slot-empty) {
  border-color: #3b82f6;
}

.editor-image-slot-selected {
  border-color: #22c55e;
  border-style: solid;
}

.editor-image-slot-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: default;
}

.editor-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.editor-image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 24px;
}

.editor-image-check {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #22c55e;
  color: #fff;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.editor-image-select-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 24px;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.editor-image-slot:hover .editor-image-select-overlay {
  opacity: 1;
}

.editor-image-select-hint {
  color: #fff;
  font-size: 11px;
}

.editor-view-single-wrapper {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  background: #fff;
  margin-top: 12px;
}

.editor-view-single-image {
  width: 100%;
  height: 150px;
  object-fit: cover;
}

.editor-view-single-placeholder {
  width: 100%;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  color: #94a3b8;
  font-size: 14px;
}

.editor-view-actions {
  margin-top: 12px;
  display: flex;
  justify-content: center;
}

.editor-regenerate-btn {
  padding: 8px 20px;
  font-size: 13px;
  background: #f59e0b;
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.editor-regenerate-btn:hover:not(:disabled) {
  background: #d97706;
}

.editor-regenerate-btn:disabled {
  background: #94a3b8;
  cursor: not-allowed;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 20px;
  border-top: 1px solid #e2e8f0;
}

.editor-btn {
  padding: 8px 20px;
  font-size: 14px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.editor-btn-cancel {
  background: #fff;
  border: 1px solid #e2e8f0;
  color: #334155;
}

.editor-btn-cancel:hover {
  border-color: #94a3b8;
}

.editor-btn-save {
  background: #3b82f6;
  border: 1px solid #3b82f6;
  color: #fff;
}

.editor-btn-save:hover:not(:disabled) {
  background: #2563eb;
  border-color: #2563eb;
}

.editor-btn-save:disabled {
  background: #94a3b8;
  border-color: #94a3b8;
  cursor: not-allowed;
}

.image-preview-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  cursor: zoom-out;
}

.image-preview-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
}

.image-preview-img {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 8px;
}

.image-preview-close {
  position: absolute;
  top: -40px;
  right: 0;
  width: 32px;
  height: 32px;
  border: none;
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  font-size: 18px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease;
}

.image-preview-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.back-btn {
  padding: 8px 14px;
}

.chip-section {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px;
  margin-bottom: 10px;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.stage-chip,
.episode-chip,
.episode-add-btn {
  border: 1px solid #dbe5f0;
  border-radius: 9999px;
  background: #f8fafc;
  color: #334155;
  height: 30px;
  min-width: 92px;
  font-size: 12px;
  padding: 0 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
}

.stage-chip-active {
  background: #22d3ee;
  border-color: #22d3ee;
  color: #083344;
}

.stage-chip:nth-child(2).stage-chip-active {
  background: #e2e8f0;
  border-color: #cbd5e1;
  color: #334155;
}

.stage-chip:nth-child(3).stage-chip-active {
  background: #f59e0b;
  border-color: #f59e0b;
  color: #7c2d12;
}

.stage-chip:nth-child(4).stage-chip-active {
  background: #22c55e;
  border-color: #22c55e;
  color: #14532d;
}

.episode-chip-wrapper {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border: 1px solid #dbe5f0;
  border-radius: 9999px;
  background: #f8fafc;
  padding: 0 4px 0 0;
  height: 30px;
}

.episode-chip-wrapper .episode-chip {
  border: none;
  background: transparent;
  min-width: auto;
  padding: 0 8px;
  height: 28px;
}

.episode-chip-wrapper.episode-chip-active {
  background: #dbeafe;
  border-color: #bfdbfe;
}

.episode-chip-wrapper.episode-chip-active .episode-chip {
  color: #1e3a8a;
}

.episode-edit-input {
  border: none;
  background: transparent;
  font-size: 12px;
  color: #334155;
  width: 80px;
  padding: 0 8px;
  height: 28px;
  outline: none;
}

.episode-edit-btn,
.episode-delete-btn {
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 10px;
  cursor: pointer;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.15s ease;
}

.episode-chip-wrapper:hover .episode-edit-btn,
.episode-chip-wrapper:hover .episode-delete-btn {
  opacity: 1;
}

.episode-edit-btn:hover {
  background: #e2e8f0;
  color: #3b82f6;
}

.episode-delete-btn:hover {
  background: #fee2e2;
  color: #ef4444;
}

.episode-add-btn {
  background: #dcfce7;
  border-color: #bbf7d0;
  color: #166534;
}

.board-section {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px;
}

.workspace-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 10px;
}

.board-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.board-badge {
  border-radius: 9999px;
  background: #e0f2fe;
  color: #075985;
  font-size: 12px;
  padding: 4px 10px;
}

.board-meta {
  font-size: 12px;
  color: #64748b;
}

.board-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.board-body {
  max-height: 560px;
  overflow-y: scroll;
  padding-right: 2px;
  scrollbar-gutter: stable;
}

.board-head {
  display: grid;
  grid-template-columns: minmax(0, 2.2fr) 88px 108px 88px 64px;
  gap: 8px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
  padding: 8px;
  font-size: 12px;
  color: #334155;
  font-weight: 700;
}

.head-cell {
  border: 1px dashed #dbe5f0;
  border-radius: 6px;
  background: #ffffff;
  padding: 6px 8px;
  text-align: center;
}

.head-actions {
  font-size: 11px;
  padding: 6px 2px;
}

.board-row {
  display: grid;
  grid-template-columns: minmax(0, 2.2fr) 88px 108px 88px 64px;
  gap: 8px;
  align-items: center;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  padding: 7px 8px;
  min-height: 112px;
}

.row-script {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
  padding: 6px 8px;
  height: 100%;
  min-height: 96px;
  cursor: pointer;
}

.row-title {
  font-size: 13px;
  color: #0f172a;
  font-weight: 600;
}

.row-text {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
  line-height: 1.45;
  white-space: normal;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.row-extra {
  font-size: 10px;
  color: #94a3b8;
  margin-top: 2px;
}

.row-cell-active {
  border-color: #60a5fa;
  box-shadow: 0 0 0 1px #93c5fd inset;
}

.row-asset {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  height: 100%;
  min-height: 96px;
  box-sizing: border-box;
  cursor: pointer;
}

.row-asset-framed {
  border: 1px solid #dbe5f0;
  border-radius: 7px;
  background: #ffffff;
  padding: 4px;
}

.row-assets {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 5px;
}

.asset-thumb {
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  border-radius: 7px;
  font-size: 10px;
  padding: 8px 4px;
  text-align: center;
  line-height: 1.2;
  width: 100%;
  height: 100%;
  min-height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.video-stack {
  width: 100%;
  height: 100%;
  min-height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.video-thumb {
  width: 54px;
  height: 54px;
  border-radius: 7px;
  border: 1px solid #dbe5f0;
  background: #0f172a;
  object-fit: cover;
}

.role-stack {
  width: 100%;
  min-height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.role-avatar {
  width: 22px;
  height: 22px;
  border-radius: 9999px;
  border: 1px solid #dbe5f0;
  background: #dbeafe;
  display: inline-block;
  margin-left: -4px;
  object-fit: cover;
}

.role-avatar:first-child {
  margin-left: 0;
}

.scene-avatar {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid #dbe5f0;
  background: #ecfeff;
  display: inline-block;
  margin-left: -4px;
  object-fit: cover;
}

.scene-avatar:first-child {
  margin-left: 0;
}

.role-more {
  margin-left: 6px;
  border: 1px solid #cbd5e1;
  border-radius: 9999px;
  background: #f8fafc;
  color: #475569;
  font-size: 10px;
  padding: 1px 6px;
}

.row-actions {
  display: flex;
  justify-content: flex-start;
  gap: 0;
  flex-wrap: wrap;
  padding-left: 10px;
  min-height: 62px;
  align-items: center;
}

.row-btn {
  border: 1px solid #dbe5f0;
  border-radius: 9999px;
  background: #fff;
  color: #334155;
  font-size: 9px;
  padding: 1px 6px;
  min-height: 18px;
  line-height: 1;
}

.row-btn.danger {
  border-color: transparent;
  background: transparent;
  color: #b91c1c;
}

.side-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.side-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  padding: 9px;
}

.side-title {
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 8px;
}

.preview-box {
  border: 1px dashed #cbd5e1;
  border-radius: 10px;
  background: #f8fafc;
  height: 136px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #64748b;
}

.editor-panel {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.editor-caption {
  font-size: 11px;
  color: #475569;
}

.editor-label {
  font-size: 11px;
  color: #334155;
}

.editor-input,
.editor-textarea {
  border: 1px solid #dbe5f0;
  border-radius: 8px;
  background: #fff;
  padding: 8px;
  font-size: 12px;
  color: #0f172a;
}

.editor-textarea {
  min-height: 120px;
  resize: vertical;
}

.editor-actions {
  display: flex;
  justify-content: flex-end;
}

.editor-btn {
  border-radius: 9999px;
  border: 1px solid #bfdbfe;
  background: #dbeafe;
  color: #1e3a8a;
  font-size: 12px;
  padding: 6px 12px;
}

.asset-preview-block {
  border: 1px solid #dbe5f0;
  border-radius: 8px;
  padding: 8px;
  background: #f8fafc;
}

.asset-preview-active {
  border-color: #60a5fa;
  box-shadow: 0 0 0 1px #93c5fd inset;
}

.asset-preview-title {
  font-size: 11px;
  color: #334155;
  margin-bottom: 6px;
}

.asset-preview-list {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.asset-preview-image {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  border: 1px solid #dbe5f0;
  object-fit: cover;
  background: #fff;
}

.asset-preview-clickable {
  cursor: pointer;
  transition: all 0.2s ease;
}

.asset-preview-clickable:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
  transform: scale(1.05);
}

.asset-preview-video {
  width: 100%;
  max-height: 180px;
  border-radius: 8px;
  border: 1px solid #dbe5f0;
  background: #0f172a;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.history-item {
  font-size: 11px;
  color: #475569;
  padding: 5px 7px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
}

@media (max-width: 1024px) {
  .workspace-shell {
    grid-template-columns: 1fr;
  }

  .character-card-body {
    flex-direction: column;
  }

  .character-card-views {
    width: 100%;
  }

  .character-card-title-row {
    flex-direction: column;
    align-items: flex-start;
  }

  .scene-prompt-body {
    grid-template-columns: 1fr;
  }

  .scene-history-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }

  .board-head {
    display: none;
  }

  .board-row {
    grid-template-columns: minmax(0, 1fr);
  }

  .row-actions {
    justify-content: center;
  }
}
</style>
