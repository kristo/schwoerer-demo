type CustomFaq = {
  id: number
  question: string
  answer: string
}

type RetrieverState = 'loading' | 'ready' | 'error'
type LlmState = 'disabled' | 'ready'

type HealthSection<TState extends string> = {
  state: TState
  message: string
}

export type HealthResponse = {
  retriever: HealthSection<RetrieverState>
  llm: HealthSection<LlmState>
}

export type FaqResponse = {
  faqs: CustomFaq[]
}

export type AddFaqResponse = {
  faq: CustomFaq
}

export type ChatResponse = {
  answer: string
  score?: number
  source?: 'custom' | 'site' | 'retrieval' | 'llm' | 'fallback'
  usedLlm?: boolean
  llmError?: string
  error?: string
}

export const getRetrieverHealth = async (): Promise<HealthResponse> => {
  const response = await fetch('/api/health')

  if (!response.ok) {
    throw new Error('Failed to fetch retriever health.')
  }

  return (await response.json()) as HealthResponse
}

export const askRetriever = async (
  question: string,
  lang: 'en' | 'de' = 'en',
): Promise<ChatResponse> => {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      question,
      lang,
    }),
  })

  const payload = (await response.json()) as ChatResponse

  if (!response.ok) {
    throw new Error(payload.error ?? 'Retriever request failed.')
  }

  return payload
}

export const getFaqs = async (): Promise<CustomFaq[]> => {
  const response = await fetch('/api/faqs')

  if (!response.ok) {
    throw new Error('Failed to load FAQs.')
  }

  const payload = (await response.json()) as FaqResponse
  return payload.faqs
}

export const addFaq = async (question: string, answer: string): Promise<CustomFaq> => {
  const response = await fetch('/api/faqs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ question, answer }),
  })

  const payload = (await response.json()) as AddFaqResponse & { error?: string }

  if (!response.ok) {
    throw new Error(payload.error ?? 'Failed to create FAQ.')
  }

  return payload.faq
}

export const deleteFaq = async (id: number): Promise<void> => {
  const response = await fetch(`/api/faqs/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error('Failed to delete FAQ.')
  }
}