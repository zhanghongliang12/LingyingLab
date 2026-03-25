/**
 * 与 Next 版对齐，用于资产中心与项目配置
 */
export interface ArtStyleOption {
  value: string
  label: string
  preview: string
}

export const ART_STYLES: ArtStyleOption[] = [
  { value: 'american-comic', label: '漫画风', preview: '漫' },
  { value: 'chinese-comic', label: '精致国漫', preview: '国' },
  { value: 'japanese-anime', label: '日系动漫风', preview: '日' },
  { value: 'realistic', label: '真人风格', preview: '实' },
]

export const VIDEO_RATIOS = [
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '1:1', label: '1:1' },
  { value: '3:2', label: '3:2' },
  { value: '2:3', label: '2:3' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
]
