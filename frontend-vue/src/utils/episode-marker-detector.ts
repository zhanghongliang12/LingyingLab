/**
 * 分集标记检测与按标记分割（与 Next 版一致）
 */
import { countWords } from './word-count'

export interface EpisodeMarkerMatch {
  index: number
  text: string
  episodeNumber: number
}

export interface PreviewSplit {
  number: number
  title: string
  wordCount: number
  startIndex: number
  endIndex: number
  preview: string
}

export interface EpisodeMarkerResult {
  hasMarkers: boolean
  markerType: string
  markerTypeKey: string
  confidence: 'high' | 'medium' | 'low'
  matches: EpisodeMarkerMatch[]
  previewSplits: PreviewSplit[]
}

const CHINESE_NUMBERS: Record<string, number> = {
  '零': 0, '〇': 0, '一': 1, '壹': 1, '二': 2, '贰': 2, '两': 2,
  '三': 3, '叁': 3, '四': 4, '肆': 4, '五': 5, '伍': 5, '六': 6, '陆': 6,
  '七': 7, '柒': 7, '八': 8, '捌': 8, '九': 9, '玖': 9,
  '十': 10, '拾': 10, '百': 100, '佰': 100, '千': 1000, '仟': 1000,
}

function chineseToNumber(chinese: string): number {
  if (/^\d+$/.test(chinese)) return parseInt(chinese, 10)
  let result = 0
  let temp = 0
  let lastUnit = 1
  for (const char of chinese) {
    const num = CHINESE_NUMBERS[char]
    if (num === undefined) continue
    if (num >= 10) {
      if (temp === 0) temp = 1
      temp *= num
      if (num >= lastUnit) {
        result += temp
        temp = 0
      }
      lastUnit = num
    } else {
      temp = num
    }
  }
  return result + temp
}

interface DetectionPattern {
  regex: RegExp
  typeKey: string
  typeName: string
  extractNumber: (match: RegExpMatchArray) => number
  extractTitle: (match: RegExpMatchArray) => string
}

const DETECTION_PATTERNS: DetectionPattern[] = [
  { regex: /^第([一二三四五六七八九十百千\d]+)集[：:\s]*(.*)?/gm, typeKey: 'episode', typeName: '第X集', extractNumber: (m) => chineseToNumber(m[1]), extractTitle: (m) => m[2]?.trim() || '' },
  { regex: /^第([一二三四五六七八九十百千\d]+)章[：:\s]*(.*)?/gm, typeKey: 'chapter', typeName: '第X章', extractNumber: (m) => chineseToNumber(m[1]), extractTitle: (m) => m[2]?.trim() || '' },
  { regex: /^第([一二三四五六七八九十百千\d]+)幕[：:\s]*(.*)?/gm, typeKey: 'act', typeName: '第X幕', extractNumber: (m) => chineseToNumber(m[1]), extractTitle: (m) => m[2]?.trim() || '' },
  { regex: /^(\d+)-\d+[【\[](.*?)[】\]]/gm, typeKey: 'scene', typeName: 'X-Y【场景】', extractNumber: (m) => parseInt(m[1], 10), extractTitle: (m) => m[2]?.trim() || '' },
  { regex: /^(\d+)[\.、：:]\s*(.+)/gm, typeKey: 'numbered', typeName: '数字编号', extractNumber: (m) => parseInt(m[1], 10), extractTitle: (m) => m[2]?.trim().slice(0, 20) || '' },
  { regex: /^(\d+)\\\.\s*(.+)/gm, typeKey: 'numberedEscaped', typeName: '数字编号(转义)', extractNumber: (m) => parseInt(m[1], 10), extractTitle: (m) => m[2]?.trim().slice(0, 20) || '' },
  { regex: /(?:^|\n\n)(\d+)([\u4e00-\u9fa5])/gm, typeKey: 'numberedDirect', typeName: '数字+中文', extractNumber: (m) => parseInt(m[1], 10), extractTitle: (m) => m[2]?.trim().slice(0, 20) || '' },
  { regex: /^Episode\s*(\d+)[：:\s]*(.*)?/gim, typeKey: 'episodeEn', typeName: 'Episode X', extractNumber: (m) => parseInt(m[1], 10), extractTitle: (m) => m[2]?.trim() || '' },
  { regex: /^Chapter\s*(\d+)[：:\s]*(.*)?/gim, typeKey: 'chapterEn', typeName: 'Chapter X', extractNumber: (m) => parseInt(m[1], 10), extractTitle: (m) => m[2]?.trim() || '' },
  { regex: /\*\*(\d+)\*\*/g, typeKey: 'boldNumber', typeName: '**数字**', extractNumber: (m) => parseInt(m[1], 10), extractTitle: () => '' },
  { regex: /^(\d+)\s*$/gm, typeKey: 'pureNumber', typeName: '纯数字', extractNumber: (m) => parseInt(m[1], 10), extractTitle: () => '' },
]

export function detectEpisodeMarkers(content: string): EpisodeMarkerResult {
  const result: EpisodeMarkerResult = {
    hasMarkers: false,
    markerType: '',
    markerTypeKey: '',
    confidence: 'low',
    matches: [],
    previewSplits: [],
  }
  if (!content || content.length < 100) return result

  for (const pattern of DETECTION_PATTERNS) {
    const regex = new RegExp(pattern.regex.source, pattern.regex.flags)
    const matches: EpisodeMarkerMatch[] = []
    let match: RegExpExecArray | null
    while ((match = regex.exec(content)) !== null) {
      if (pattern.typeKey === 'scene') {
        const existing = matches.find((m) => m.episodeNumber === pattern.extractNumber(match!))
        if (existing) continue
      }
      matches.push({
        index: match.index,
        text: match[0],
        episodeNumber: pattern.extractNumber(match),
      })
    }
    if (matches.length >= 2 && matches.length > result.matches.length) {
      result.matches = matches
      result.markerType = pattern.typeName
      result.markerTypeKey = pattern.typeKey
      result.hasMarkers = true
    }
  }

  if (!result.hasMarkers) return result
  result.matches.sort((a, b) => a.index - b.index)

  const matchCount = result.matches.length
  const avgDistance =
    matchCount > 1
      ? (result.matches[matchCount - 1].index - result.matches[0].index) / (matchCount - 1)
      : 0
  if (matchCount >= 3 && avgDistance >= 500 && avgDistance <= 8000) result.confidence = 'high'
  else if (matchCount >= 2) result.confidence = 'medium'

  const previewSplits: PreviewSplit[] = []
  const firstMatch = result.matches[0]
  if (firstMatch && firstMatch.episodeNumber > 1 && firstMatch.index > 100) {
    const episodeContent = content.slice(0, firstMatch.index)
    const preview = episodeContent.slice(0, 50).trim().slice(0, 20)
    previewSplits.push({
      number: 1,
      title: '第 1 集',
      wordCount: countWords(episodeContent),
      startIndex: 0,
      endIndex: firstMatch.index,
      preview: preview + (preview.length >= 20 ? '...' : ''),
    })
  }

  result.matches.forEach((match, idx) => {
    const startIndex = idx === 0 && previewSplits.length === 0 ? 0 : match.index
    const endIndex = idx < result.matches.length - 1 ? result.matches[idx + 1].index : content.length
    const episodeContent = content.slice(startIndex, endIndex)
    const markerPositionInContent = match.index - startIndex
    const markerPrefix = match.text.match(/^(?:第[一二三四五六七八九十百千\d]+[集章幕]|Episode\s*\d+|Chapter\s*\d+|\*\*\d+\*\*|\d+)[\.、：:\s]*/i)?.[0] || ''
    const prefixLength = markerPrefix.length || match.text.length
    const previewStart = markerPositionInContent + prefixLength
    const preview = episodeContent.slice(previewStart, previewStart + 50).trim().slice(0, 20)
    previewSplits.push({
      number: match.episodeNumber,
      title: `第 ${match.episodeNumber} 集`,
      wordCount: countWords(episodeContent),
      startIndex,
      endIndex,
      preview: preview + (preview.length >= 20 ? '...' : ''),
    })
  })
  result.previewSplits = previewSplits
  return result
}

export interface SplitEpisodeItem {
  number: number
  title: string
  summary: string
  content: string
  wordCount: number
}

export function splitByMarkers(content: string, markerResult: EpisodeMarkerResult): SplitEpisodeItem[] {
  if (!markerResult.hasMarkers || markerResult.previewSplits.length === 0) return []
  return markerResult.previewSplits.map((split) => {
    const episodeContent = content.slice(split.startIndex, split.endIndex).trim()
    return {
      number: split.number,
      title: split.title || `第 ${split.number} 集`,
      summary: '',
      content: episodeContent,
      wordCount: countWords(episodeContent),
    }
  })
}
