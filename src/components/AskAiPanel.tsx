import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AI_PROVIDERS,
  type AiProvider,
  aiProviderPrefillsPrompt,
  aiProviderUrl,
} from '../lib/aiPrompt'

type Props = {
  prompt: string
  /** false cuando el contenedor ya pone su propio título (p. ej. la tarjeta de la home). */
  showHeading?: boolean
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Botones para abrir una IA externa con el resumen de errores (pensado para el adulto). */
export function AskAiPanel({ prompt, showHeading = true }: Props) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'idle' | 'copied' | 'pasteHint' | 'copyFailed'>('idle')

  const open = (provider: AiProvider) => {
    // Abrir la pestaña de forma síncrona para que el navegador no la bloquee como popup.
    window.open(aiProviderUrl(provider, prompt), '_blank', 'noopener,noreferrer')
    // Copiar siempre: sirve para Gemini y de respaldo si el proveedor ignora ?q=.
    void copyText(prompt).then((ok) => {
      if (!aiProviderPrefillsPrompt(provider)) setStatus(ok ? 'pasteHint' : 'copyFailed')
      else setStatus(ok ? 'copied' : 'idle')
    })
  }

  const copyOnly = () => {
    void copyText(prompt).then((ok) => setStatus(ok ? 'copied' : 'copyFailed'))
  }

  return (
    <section
      className={`ask-ai${showHeading ? '' : ' ask-ai--bare'}`}
      aria-label={showHeading ? undefined : t('ai.title')}
      aria-labelledby={showHeading ? 'ask-ai-title' : undefined}
    >
      {showHeading ? (
        <>
          <h3 id="ask-ai-title" className="ask-ai__title">
            {t('ai.title')}
          </h3>
          <p className="muted ask-ai__hint">{t('ai.hint')}</p>
        </>
      ) : null}
      <div className="ask-ai__buttons">
        {AI_PROVIDERS.map((p) => (
          <button key={p} type="button" className="btn ask-ai__btn" onClick={() => open(p)}>
            {t(`ai.provider.${p}`)}
          </button>
        ))}
        <button type="button" className="btn btn--ghost ask-ai__btn" onClick={copyOnly}>
          {t('ai.copy')}
        </button>
      </div>
      {status !== 'idle' ? (
        <p className="ask-ai__status" role="status">
          {t(`ai.status.${status}`)}
        </p>
      ) : null}
      <details className="ask-ai__preview">
        <summary>{t('ai.preview')}</summary>
        <pre className="ask-ai__prompt">{prompt}</pre>
      </details>
    </section>
  )
}
