import { createI18n } from 'vue-i18n'
import zh from './locales/zh.json'
import en from './locales/en.json'

const i18n = createI18n({
  legacy: false,
  locale: 'zh',
  fallbackLocale: 'en',
  messages: { zh, en },
})

export function setLocale(locale: string) {
  i18n.global.locale.value = locale as 'zh' | 'en'
}

export default i18n
