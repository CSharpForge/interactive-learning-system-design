import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ar from './locales/ar.json'
import en from './locales/en.json'

// English is the source locale. To add a language: create locales/<code>.json and
// lessons/text/<lesson>.<code>.json files with the same keys, register it in
// LANGUAGES below and add its code to RTL_LANGS if it is written right to left.
export const RTL_LANGS = ['ar', 'he', 'fa', 'ur']
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'العربية' },
]

/** Lesson text lives next to the lessons: lessons/text/<lesson-id>.<lang>.json. */
function lessonText(mods: Record<string, { default: unknown }>, lang: string): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [path, mod] of Object.entries(mods)) {
    const id = path.split('/').pop()!.replace(`.${lang}.json`, '')
    out[id] = mod.default
  }
  return out
}
const enLessons = lessonText(import.meta.glob('../lessons/text/*.en.json', { eager: true }), 'en')
const arLessons = lessonText(import.meta.glob('../lessons/text/*.ar.json', { eager: true }), 'ar')

const KEY = 'ila:lang'
function initialLanguage(): string {
  // Prerendered pages are English; the browser re-renders in the learner's language.
  if (typeof window === 'undefined') return 'en'
  try {
    const saved = window.localStorage.getItem(KEY)
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved
  } catch {
    /* ignore */
  }
  return navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en'
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: { ...en, lessons: enLessons } },
    ar: { translation: { ...ar, lessons: arLessons } },
  },
  lng: initialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

export function applyDocumentLanguage(lang: string): void {
  if (typeof document === 'undefined') return
  document.documentElement.lang = lang
  document.documentElement.dir = RTL_LANGS.includes(lang.split('-')[0]) ? 'rtl' : 'ltr'
}

export function setLanguage(lang: string): void {
  void i18n.changeLanguage(lang)
  try {
    window.localStorage.setItem(KEY, lang)
  } catch {
    /* ignore */
  }
}

i18n.on('languageChanged', applyDocumentLanguage)
applyDocumentLanguage(i18n.language)

export default i18n
