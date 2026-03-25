<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" @click.self="handleClose">
    <div class="bg-[var(--glass-bg-surface)] rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" @paste="handlePaste">
      <div class="p-4 border-b border-[var(--glass-stroke-base)]">
        <h3 class="text-lg font-bold text-[var(--glass-text-primary)]">{{ t('workspaceDetail.storyboardStage.imageEdit.title') }}</h3>
        <p class="text-sm text-[var(--glass-text-tertiary)] mt-1">{{ t('workspaceDetail.storyboardStage.imageEdit.subtitle') }}</p>
      </div>

      <div class="p-4 space-y-4 overflow-y-auto flex-1">
        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-secondary)] mb-2">{{ t('workspaceDetail.storyboardStage.imageEdit.aiInstruction') }}</label>
          <textarea
            v-model="editPrompt"
            class="glass-input-base w-full h-24 px-3 py-2 resize-none"
            :placeholder="t('workspaceDetail.storyboardStage.imageEdit.promptPlaceholder')"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-secondary)] mb-2">
            {{ t('workspaceDetail.storyboardStage.imageEdit.selectedAssetsLabel') }}
            <span class="text-[var(--glass-text-tertiary)] font-normal">({{ t('workspaceDetail.storyboardStage.imageEdit.selectedAssetsCount', { count: selectedAssets.length }) }})</span>
          </label>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="(a, i) in selectedAssets"
              :key="i"
              class="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--glass-bg-muted)] text-xs"
            >
              {{ a.name }} ({{ a.type }})
              <button type="button" class="hover:text-red-600" @click="removeAsset(i)">×</button>
            </span>
            <button type="button" class="px-2 py-1 border border-dashed rounded text-xs text-[var(--glass-text-tertiary)]" @click="showAssetPicker = true">+ 添加</button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-[var(--glass-text-secondary)] mb-2">
            {{ t('workspaceDetail.storyboardStage.imageEdit.referenceImagesLabel') }}
            <span class="text-[var(--glass-text-tertiary)] font-normal">{{ t('workspaceDetail.storyboardStage.imageEdit.referenceImagesHint') }}</span>
          </label>
          <input ref="fileInputRef" type="file" accept="image/*" multiple class="hidden" @change="handleFileSelect" />
          <div class="flex flex-wrap gap-2">
            <div v-for="(img, idx) in editImages" :key="idx" class="relative w-16 h-16">
              <img :src="img" alt="" class="w-full h-full object-cover rounded-lg" />
              <button type="button" class="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-600 text-white rounded-full text-xs flex items-center justify-center" @click="editImages.splice(idx, 1)">×</button>
            </div>
            <button type="button" class="w-16 h-16 border-2 border-dashed rounded-lg flex items-center justify-center text-[var(--glass-text-tertiary)]" @click="fileInputRef?.click()">+</button>
          </div>
        </div>
      </div>

      <div class="p-4 border-t border-[var(--glass-stroke-base)] flex justify-end gap-2">
        <button type="button" class="glass-btn-base glass-btn-soft px-4 py-2" @click="handleClose">{{ t('workspaceDetail.storyboardStage.imageEdit.cancel') }}</button>
        <button type="button" class="glass-btn-base glass-btn-primary px-4 py-2" :disabled="!editPrompt.trim()" @click="handleSubmit">{{ t('workspaceDetail.storyboardStage.imageEdit.start') }}</button>
      </div>
    </div>

    <!-- Simple asset picker: characters + locations -->
    <div v-if="showAssetPicker" class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50" @click.self="showAssetPicker = false">
      <div class="bg-[var(--glass-bg-surface)] rounded-xl shadow-xl max-w-md w-full max-h-[60vh] overflow-hidden flex flex-col">
        <div class="p-3 border-b flex justify-between items-center">
          <span class="font-medium">选择角色或场景</span>
          <button type="button" class="text-sm" @click="showAssetPicker = false">关闭</button>
        </div>
        <div class="p-3 overflow-y-auto space-y-2">
          <p class="text-xs text-[var(--glass-text-tertiary)]">角色</p>
          <div class="flex flex-wrap gap-1">
            <button
              v-for="c in characters"
              :key="c.id"
              type="button"
              class="px-2 py-1 text-xs rounded bg-[var(--glass-bg-muted)]"
              @click="addAsset({ id: c.id, name: c.name, type: 'character', imageUrl: null }); showAssetPicker = false"
            >
              {{ c.name }}
            </button>
          </div>
          <p class="text-xs text-[var(--glass-text-tertiary)] mt-2">场景</p>
          <div class="flex flex-wrap gap-1">
            <button
              v-for="loc in locations"
              :key="loc.id"
              type="button"
              class="px-2 py-1 text-xs rounded bg-[var(--glass-bg-muted)]"
              @click="addAsset({ id: loc.id, name: loc.name, type: 'location', imageUrl: null }); showAssetPicker = false"
            >
              {{ loc.name }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProjectAssets } from '@/composables/useProjectAssets'

export interface SelectedAsset {
  id: string
  name: string
  type: 'character' | 'location'
  imageUrl?: string | null
}

const props = defineProps<{
  projectId: string
  defaultAssets?: SelectedAsset[]
}>()

const emit = defineEmits<{
  submit: [prompt: string, images: string[], assets: SelectedAsset[]]
  close: []
}>()

const { t } = useI18n()
const projectIdRef = computed(() => props.projectId)
const { characters, locations, refetch: fetchAssets } = useProjectAssets(projectIdRef)

const editPrompt = ref('')
const editImages = ref<string[]>([])
const selectedAssets = ref<SelectedAsset[]>([])
const showAssetPicker = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

onMounted(() => {
  if (props.defaultAssets?.length) selectedAssets.value = [...props.defaultAssets]
  fetchAssets()
})

function addAsset(asset: SelectedAsset): void {
  if (selectedAssets.value.some((a) => a.id === asset.id && a.type === asset.type)) return
  selectedAssets.value = [...selectedAssets.value, asset]
}

function removeAsset(index: number): void {
  selectedAssets.value = selectedAssets.value.filter((_, i) => i !== index)
}

function handlePaste(e: ClipboardEvent): void {
  const items = e.clipboardData?.items
  if (!items) return
  for (let i = 0; i < items.length; i++) {
    if (items[i].type.startsWith('image/')) {
      const file = items[i].getAsFile()
      if (file) {
        const reader = new FileReader()
        reader.onload = (ev) => {
          const data = ev.target?.result as string
          if (data) editImages.value = [...editImages.value, data]
        }
        reader.readAsDataURL(file)
      }
    }
  }
}

function handleFileSelect(e: Event): void {
  const input = e.target as HTMLInputElement
  const files = input.files
  if (!files) return
  for (let i = 0; i < files.length; i++) {
    const reader = new FileReader()
    reader.onload = (ev) => {
      const data = ev.target?.result as string
      if (data) editImages.value = [...editImages.value, data]
    }
    reader.readAsDataURL(files[i])
  }
  input.value = ''
}

function handleSubmit(): void {
  if (!editPrompt.value.trim()) return
  emit('submit', editPrompt.value.trim(), [...editImages.value], [...selectedAssets.value])
  emit('close')
}

function handleClose(): void {
  emit('close')
}
</script>
