import type { TFunction } from 'i18next'
import type { AppProgress, SpellingLang } from '../types'
import {
  MISTAKE_REVIEW_WORD_CAP,
  getFrequentMistakes,
  getWordProgress,
  topCommonWrongSpellings,
} from './progress'

/** Variantes erróneas por palabra que se envían a la IA. */
const AI_PROMPT_VARIANTS_PER_WORD = 3

export type AiProvider = 'chatgpt' | 'claude' | 'perplexity' | 'gemini'

export const AI_PROVIDERS: AiProvider[] = ['chatgpt', 'claude', 'perplexity', 'gemini']

/**
 * URL para abrir el proveedor con el prompt ya escrito.
 * Gemini no admite prompt por URL: se abre vacío y el prompt va al portapapeles.
 */
export function aiProviderUrl(provider: AiProvider, prompt: string): string {
  const q = encodeURIComponent(prompt)
  switch (provider) {
    case 'chatgpt':
      return `https://chatgpt.com/?q=${q}`
    case 'claude':
      return `https://claude.ai/new?q=${q}`
    case 'perplexity':
      return `https://www.perplexity.ai/search?q=${q}`
    case 'gemini':
      return 'https://gemini.google.com/app'
  }
}

export function aiProviderPrefillsPrompt(provider: AiProvider): boolean {
  return provider !== 'gemini'
}

/**
 * Prompt para un adulto, en el idioma de la interfaz (t), con los errores del idioma de práctica.
 * Sin nombre del niño: solo palabras, variantes y recuentos.
 */
export function buildAiReviewPrompt(
  t: TFunction,
  progress: AppProgress,
  lang: SpellingLang,
  words: string[],
): string | null {
  const mistakes = getFrequentMistakes(progress, lang, words, MISTAKE_REVIEW_WORD_CAP)
  if (mistakes.length === 0) return null

  const mistakeLines = mistakes.map((m) => {
    const variants = topCommonWrongSpellings(
      getWordProgress(progress, lang, m.word),
      lang,
      AI_PROMPT_VARIANTS_PER_WORD,
    )
    const head = t('ai.prompt.mistakeLine', {
      word: m.word,
      count: m.wrongCount,
    })
    if (variants.length === 0) return head
    const detail = variants.map((v) => `${v.spelling} ×${v.count}`).join(', ')
    return `${head}: ${detail}`
  })

  const mastered = words.filter((w) => getWordProgress(progress, lang, w).mastered)

  return t('ai.prompt.template', {
    language: t(`ai.prompt.lang.${lang}`),
    mistakes: mistakeLines.join('\n'),
    mastered: mastered.length > 0 ? mastered.join(', ') : t('ai.prompt.masteredNone'),
  })
}
