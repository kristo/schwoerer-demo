import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import logo from '/logo.png'
import { starterQuestions } from './data/knowledge'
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

const baseGreeting =
  'Hello, I can answer common questions about Hotel Schwoerer in Lenzkirch. Ask about rooms, the restaurant, location, parking, Wi-Fi, or contact details.'

const fallbackAnswer =
  'I do not have a precise answer for that yet. Please contact Hotel Schwoerer directly at +49 7653 219 or hotel.schwoerer@t-online.de, or add a custom answer in the admin panel.'

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, role: 'assistant', text: baseGreeting },
  ])
  const [question, setQuestion] = useState('')
  const [customFaqs, setCustomFaqs] = useState<CustomFaq[]>([])
  const [faqQuestion, setFaqQuestion] = useState('')
  const [faqAnswer, setFaqAnswer] = useState('')
  const [retrieverState, setRetrieverState] = useState<RetrieverState>('loading')
  const [retrieverMessage, setRetrieverMessage] = useState(
    'Loading semantic search model for better answers...',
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
        const faqs = await getFaqs()

        if (!isActive) {
          return
        }

        setRetrieverState(health.retriever.state)
        setRetrieverMessage(health.retriever.message)
        setLlmMessage(health.llm.message)
        setCustomFaqs(faqs)

        if (health.retriever.state === 'loading') {
          pollTimer = window.setTimeout(loadHealth, 1500)
        }
      } catch {
        if (!isActive) {
          return
        }

        setRetrieverState('error')
        setRetrieverMessage(
          'Semantic API is unreachable. Start the backend server to enable retrieval.',
        )
      }
    }

    loadHealth()

    return () => {
      isActive = false

      if (pollTimer) {
        window.clearTimeout(pollTimer)
      }
    }
  }, [])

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
      const response = await askRetriever(trimmedQuestion)
      const answer = response.answer || fallbackAnswer

      setMessages((currentMessages) => [
        ...currentMessages,
        { id: userMessageId + 1, role: 'assistant', text: answer },
      ])
    } catch {
      setMessages((currentMessages) => [
        ...currentMessages,
        { id: userMessageId + 1, role: 'assistant', text: fallbackAnswer },
      ])
      setRetrieverState('error')
      setRetrieverMessage(
        'Semantic retrieval failed during the request. The fallback answer is being used instead.',
      )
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
      setFaqError('Could not save FAQ. Please try again.')
    }
  }

  const handleDeleteFaq = async (faqId: number) => {
    setFaqError('')

    try {
      await deleteFaq(faqId)
      setCustomFaqs((currentFaqs) => currentFaqs.filter((faq) => faq.id !== faqId))
    } catch {
      setFaqError('Could not delete FAQ. Please try again.')
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="logo-container">
          <img src={logo} alt="Hotel Schwoerer" className="hero-logo" />
        </div>
        <p className="eyebrow">Hotel Schwoerer assistant</p>
        <h1>Simple hotel Q and A chat for your guests.</h1>
        <p className="hero-copy">
          This demo answers questions from the public hotel website and lets an admin
          add custom answers for the most common requests.
        </p>
        <div className="chip-row" aria-label="Suggested questions">
          {starterQuestions.map((suggestion) => (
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
          <p>Knows details about:</p>
          <ul>
            <li>Location and nearby Black Forest attractions</li>
            <li>Room amenities and stay details</li>
            <li>Restaurant, regional cuisine, and fondue season</li>
            <li>Parking, Wi-Fi, e-bikes, accessibility, and contact info</li>
          </ul>
        </div>
      </section>

      <section className="workspace-grid">
        <div className="panel chat-panel">
          <div className="panel-header">
            <div>
              <p className="panel-label">Guest chat</p>
              <h2>Ask the bot</h2>
            </div>
            <p className={`status-pill ${retrieverState}`}>{retrieverMessage}</p>
            {llmMessage ? <p className="llm-note">{llmMessage}</p> : null}
          </div>

          <div className="message-list" aria-live="polite">
            {messages.map((message) => (
              <article key={message.id} className={`message ${message.role}`}>
                <span className="message-role">
                  {message.role === 'assistant' ? 'Bot' : 'Guest'}
                </span>
                <p>{message.text}</p>
              </article>
            ))}
          </div>

          <form className="ask-form" onSubmit={handleAsk}>
            <label className="field-label" htmlFor="guest-question">
              Question
            </label>
            <div className="composer-row">
              <input
                id="guest-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="For example: Is there parking and Wi-Fi?"
              />
              <button
                type="submit"
                className="primary-button"
                disabled={isAnswering}
              >
                {isAnswering ? 'Searching...' : 'Ask bot'}
              </button>
            </div>
          </form>
        </div>

        <aside className="panel admin-panel">
          <div className="panel-header">
            <div>
              <p className="panel-label">Admin overrides</p>
              <h2>Add custom answers</h2>
            </div>
          </div>

          <form className="admin-form" onSubmit={handleAddFaq}>
            <label className="field-label" htmlFor="faq-question">
              Common question
            </label>
            <input
              id="faq-question"
              value={faqQuestion}
              onChange={(event) => setFaqQuestion(event.target.value)}
              placeholder="Do you allow late check-in?"
            />

            <label className="field-label" htmlFor="faq-answer">
              Answer
            </label>
            <textarea
              id="faq-answer"
              value={faqAnswer}
              onChange={(event) => setFaqAnswer(event.target.value)}
              rows={5}
              placeholder="Yes, late check-in is possible if guests contact reception in advance."
            />

            <button type="submit" className="primary-button full-width">
              Save answer
            </button>
          </form>

          <div className="faq-list">
            {faqError ? <p className="empty-state">{faqError}</p> : null}
            {customFaqs.length === 0 ? (
              <p className="empty-state">
                No custom answers yet.
              </p>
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
                    Delete
                  </button>
                </article>
              ))
            )}
          </div>
        </aside>
      </section>
    </main>
  )
}

export default App
