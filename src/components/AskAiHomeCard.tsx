import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { buildAiReviewPrompt } from '../lib/aiPrompt'
import type { AppProgress, SpellingLang } from '../types'
import { AskAiPanel } from './AskAiPanel'

type Props = {
  progress: AppProgress
  lang: SpellingLang
  words: string[]
}

/** Tarjeta de la home que despliega «Pregunta a una IA» sin salir de la página. */
export function AskAiHomeCard({ progress, lang, words }: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const prompt = buildAiReviewPrompt(t, progress, lang, words)
  if (!prompt) return null

  return (
    <div className={`ask-ai-home${open ? ' ask-ai-home--open' : ''}`}>
      <button
        type="button"
        className="activity-choice activity-choice--ai"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="activity-choice__icon" aria-hidden>
          🤖
        </span>
        <span className="activity-choice__body">
          <span className="activity-choice__title">{t('ai.home.title')}</span>
          <span className="activity-choice__sub">{t('ai.home.sub')}</span>
        </span>
        <span className="activity-choice__go ask-ai-home__chevron" aria-hidden>
          {open ? '▴' : '▾'}
        </span>
      </button>
      {open ? (
        <div id={panelId} className="ask-ai-home__panel">
          <AskAiPanel prompt={prompt} showHeading={false} />
        </div>
      ) : null}
    </div>
  )
}
