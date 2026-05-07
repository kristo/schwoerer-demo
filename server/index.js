import 'dotenv/config'
import express from 'express'

import { generateAiAnswer, getLlmStatus } from './aiResponder.js'
import { addFaq, deleteFaq, initFaqStore, listFaqs } from './faqStore.js'
import {
  fallbackAnswer,
  getRetrieverStatus,
  retrieveSemanticContext,
} from './semanticRetriever.js'

const app = express()
const port = Number(process.env.API_PORT ?? 8787)

// CORS — allow origins listed in ALLOWED_ORIGINS (comma-separated) or all in dev
const rawOrigins = process.env.ALLOWED_ORIGINS ?? ''
const allowedOrigins = rawOrigins
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

app.use((request, response, next) => {
  const origin = request.headers.origin ?? ''
  const allowed =
    allowedOrigins.length === 0 || allowedOrigins.includes(origin) || allowedOrigins.includes('*')

  if (allowed && origin) {
    response.setHeader('Access-Control-Allow-Origin', origin)
    response.setHeader('Vary', 'Origin')
  }

  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS')
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (request.method === 'OPTIONS') {
    response.status(204).end()
    return
  }

  next()
})

app.use(express.json({ limit: '256kb' }))

app.get('/api/health', (_request, response) => {
  response.json({
    retriever: getRetrieverStatus(),
    llm: getLlmStatus(),
  })
})

app.get('/api/faqs', (_request, response) => {
  response.json({
    faqs: listFaqs(),
  })
})

app.post('/api/faqs', async (request, response) => {
  const question = typeof request.body?.question === 'string' ? request.body.question : ''
  const answer = typeof request.body?.answer === 'string' ? request.body.answer : ''

  if (!question.trim() || !answer.trim()) {
    response.status(400).json({
      error: 'Both question and answer are required.',
    })
    return
  }

  const faq = await addFaq(question, answer)
  response.status(201).json({ faq })
})

app.delete('/api/faqs/:id', async (request, response) => {
  const id = Number(request.params.id)

  if (!Number.isFinite(id)) {
    response.status(400).json({
      error: 'Invalid FAQ id.',
    })
    return
  }

  const removed = await deleteFaq(id)

  if (!removed) {
    response.status(404).json({
      error: 'FAQ not found.',
    })
    return
  }

  response.status(204).end()
})

app.post('/api/chat', async (request, response) => {
  const question = typeof request.body?.question === 'string' ? request.body.question : ''
  const lang = request.body?.lang === 'de' ? 'de' : 'en'

  if (!question.trim()) {
    response.status(400).json({
      answer: fallbackAnswer,
      error: 'A question is required.',
    })
    return
  }

  try {
    const persistentFaqs = listFaqs()
    const retrieval = await retrieveSemanticContext(question, persistentFaqs)
    const aiResult = await generateAiAnswer(question, retrieval.matches, fallbackAnswer, lang)

    response.json({
      answer: aiResult.answer,
      source: aiResult.source,
      usedLlm: aiResult.usedLlm,
      llmError: aiResult.llmError,
      score: retrieval.bestScore,
    })
  } catch {
    response.status(500).json({
      answer: fallbackAnswer,
      error: 'AI retrieval failed on the API server.',
    })
  }
})

initFaqStore()
  .then(() => {
    app.listen(port, () => {
      console.log(`Semantic API server listening on http://127.0.0.1:${port}`)
    })
  })
  .catch((error) => {
    console.error('Failed to initialize FAQ store:', error)
    process.exit(1)
  })