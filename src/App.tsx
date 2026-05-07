import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import logo from '/logo.png'
import { starterQuestions } from './data/knowledge'
import { detectLang, translations } from './i18n'
import type { Lang } from './i18n'
import {
  addFaq,
  askRetriever,
  deleteFaq,
  getFaqs,
  getRetrieverHealth,
} from './lib/chatApi'

type ChatMessage = {
  id: number
  role: 'user' | 'assistant'
  text: string
}

type CustomFaq = {
  id: number
  question: string
  answer: string
}

type RetrieverState = 'loading' | 'ready' | 'error'
type AppMode = 'full' | 'admin' | 'widget'

const getInitialMode = (): AppMode => {
  const modeParam = new URLSearchParams(window.location.search).get('mode')
  if (modeParam === 'admin' || modeParam === 'widget') {
    return modeParam
  }

  return 'full'
}

const getInitialLang = (): Lang => {
  const langParam = new URLSearchParams(window.location.search).get('lang')
  if (langParam === 'de' || langParam === 'en') {
    return langParam
  }

  return detectLang()
}

function App() {
  const [mode] = useState<AppMode>(getInitialMode)
  const showHero = mode === 'full'
  const showAdmin = mode !== 'widget'
  const [lang, setLang] = useState<Lang>(getInitialLang)
  const t = translations[lang]

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: 1, role: 'assistant', text: translations[getInitialLang()].greeting },
  ])
  const [question, setQuestion] = useState('')
  const [customFaqs, setCustomFaqs] = useState<CustomFaq[]>([])
  const [faqQuestion, setFaqQuestion] = useState('')
  const [faqAnswer, setFaqAnswer] = useState('')
  const [retrieverState, setRetrieverState] = useState<RetrieverState>('loading')
  const [retrieverMessage, setRetrieverMessage] = useState<string>(
    () => translations[getInitialLang()].retrieverLoading,
  )
  const [llmMessage, setLlmMessage] = useState('')
  const [faqError, setFaqError] = useState('')
  const [isAnswering, setIsAnswering] = useState(false)

  useEffect(() => {
    let isActive = true
    let pollTimer: number | null = null

    const loadHealth = async () => {
      try {
        const health = await getRetrieverHealth()

        if (!isActive) {
          return
        }

        setRetrieverState(health.retriever.state)
        setRetrieverMessage(health.retriever.message)
        setLlmMessage(health.llm.message)

        if (showAdmin) {
          const faqs = await getFaqs()

          if (!isActive) {
            return
          }

          setCustomFaqs(faqs)
        }

        if (health.retriever.state === 'loading') {
          pollTimer = window.setTimeout(loadHealth, 1500)
        }
      } catch {
        if (!isActive) {
          return
        }

        setRetrieverState('error')
        setRetrieverMessage(t.retrieverError)
      }
    }

    loadHealth()

    return () => {
      isActive = false

      if (pollTimer) {
        window.clearTimeout(pollTimer)
      }
    }
  }, [showAdmin, t.retrieverError])

  const toggleLang = () => {
    const next: Lang = lang === 'en' ? 'de' : 'en'
    setLang(next)
    setMessages([{ id: Date.now(), role: 'assistant', text: translations[next].greeting }])
    setRetrieverMessage(translations[next].retrieverLoading)
  }

  const handleAsk = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedQuestion = question.trim()

    if (!trimmedQuestion || isAnswering) {
      return
    }

    const userMessageId = Date.now()
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: userMessageId, role: 'user', text: trimmedQuestion },
    ])
    setQuestion('')

    setIsAnswering(true)

    try {
      const response = await askRetriever(trimmedQuestion, lang)
      const answer = response.answer || t.fallback

      setMessages((currentMessages) => [
        ...currentMessages,
        { id: userMessageId + 1, role: 'assistant', text: answer },
      ])
    } catch {
      setMessages((currentMessages) => [
        ...currentMessages,
        { id: userMessageId + 1, role: 'assistant', text: t.fallback },
      ])
      setRetrieverState('error')
      setRetrieverMessage(t.retrieverFailed)
    } finally {
      setIsAnswering(false)
    }
  }

  const handleAddFaq = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFaqError('')

    const trimmedQuestion = faqQuestion.trim()
    const trimmedAnswer = faqAnswer.trim()

    if (!trimmedQuestion || !trimmedAnswer) {
      return
    }

    try {
      const createdFaq = await addFaq(trimmedQuestion, trimmedAnswer)

      setCustomFaqs((currentFaqs) => [createdFaq, ...currentFaqs])
      setFaqQuestion('')
      setFaqAnswer('')
    } catch {
      setFaqError(t.faqSaveError)
    }
  }

  const handleDeleteFaq = async (faqId: number) => {
    setFaqError('')

    try {
      await deleteFaq(faqId)
      setCustomFaqs((currentFaqs) => currentFaqs.filter((faq) => faq.id !== faqId))
    } catch {
      setFaqError(t.faqDeleteError)
    }
  }

  return (
    <main className={`app-shell ${mode === 'widget' ? 'widget-shell' : ''}`}>
      {showHero ? (
        <section className="hero-panel">
        <div className="logo-container">
          <img src={logo} alt="Hotel Schwoerer" className="hero-logo" />
        </div>
        <div className="hero-top-row">
          <p className="eyebrow">{t.eyebrow}</p>
          <button type="button" className="lang-toggle" onClick={toggleLang}>
            {t.langToggle}
          </button>
        </div>
        <h1>{t.heroTitle}</h1>
        <p className="hero-copy">{t.heroCopy}</p>
        <div className="chip-row" aria-label={t.suggestedLabel}>
          {starterQuestions[lang].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="chip"
              onClick={() => setQuestion(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
        <div className="hotel-card">
          <p>{t.knowsTitle}</p>
          <ul>
            {t.knowsItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        </section>
      ) : null}

      <section className={`workspace-grid ${mode === 'widget' ? 'widget-grid' : ''}`}>
        <div className="panel chat-panel">
          <div className="panel-header">
            <div className="panel-header-main">
              <div>
                <p className="panel-label">{t.chatLabel}</p>
                <h2>{t.chatTitle}</h2>
              </div>
              {!showHero ? (
                <button type="button" className="lang-toggle" onClick={toggleLang}>
                  {t.langToggle}
                </button>
              ) : null}
            </div>
            <p className={`status-pill ${retrieverState}`}>{retrieverMessage}</p>
            {llmMessage ? <p className="llm-note">{llmMessage}</p> : null}
          </div>

          <div className="message-list" aria-live="polite">
            {messages.map((message) => (
              <article key={message.id} className={`message ${message.role}`}>
                <span className="message-role">
                  {message.role === 'assistant' ? t.roleBot : t.roleGuest}
                </span>
                <p>{message.text}</p>
              </article>
            ))}
          </div>

          <form className="ask-form" onSubmit={handleAsk}>
            <label className="field-label" htmlFor="guest-question">
              {t.questionLabel}
            </label>
            <div className="composer-row">
              <input
                id="guest-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={t.questionPlaceholder}
              />
              <button
                type="submit"
                className="primary-button"
                disabled={isAnswering}
              >
                {isAnswering ? t.askingButton : t.askButton}
              </button>
            </div>
          </form>
        </div>

        {showAdmin ? <aside className="panel admin-panel">
          <div className="panel-header">
            <div>
              <p className="panel-label">{t.adminLabel}</p>
              <h2>{t.adminTitle}</h2>
            </div>
          </div>

          <form className="admin-form" onSubmit={handleAddFaq}>
            <label className="field-label" htmlFor="faq-question">
              {t.faqQuestionLabel}
            </label>
            <input
              id="faq-question"
              value={faqQuestion}
              onChange={(event) => setFaqQuestion(event.target.value)}
              placeholder={t.faqQuestionPlaceholder}
            />

            <label className="field-label" htmlFor="faq-answer">
              {t.faqAnswerLabel}
            </label>
            <textarea
              id="faq-answer"
              value={faqAnswer}
              onChange={(event) => setFaqAnswer(event.target.value)}
              rows={5}
              placeholder={t.faqAnswerPlaceholder}
            />

            <button type="submit" className="primary-button full-width">
              {t.saveButton}
            </button>
          </form>

          <div className="faq-list">
            {faqError ? <p className="empty-state">{faqError}</p> : null}
            {customFaqs.length === 0 ? (
              <p className="empty-state">{t.noFaqs}</p>
            ) : (
              customFaqs.map((faq) => (
                <article key={faq.id} className="faq-item">
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleDeleteFaq(faq.id)}
                  >
                    {t.deleteButton}
                  </button>
                </article>
              ))
            )}
          </div>
        </aside> : null}
      </section>
    </main>
  )
}

export default App
