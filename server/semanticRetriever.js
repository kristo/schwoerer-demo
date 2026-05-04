import { env, pipeline } from '@xenova/transformers'

import { knowledgeBase } from './knowledge.js'

const FALLBACK_THRESHOLD = 0.2

const fallbackAnswer =
  'I do not have a precise answer for that yet. Please contact Hotel Schwoerer directly at +49 7653 219 or hotel.schwoerer@t-online.de, or add a custom answer in the admin panel.'

env.allowLocalModels = false

let extractorPromise = null
const embeddingCache = new Map()

const retrieverStatus = {
  state: 'loading',
  message: 'Loading semantic search model on the API server...',
}

const getExtractor = () => {
  if (!extractorPromise) {
    extractorPromise = pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2')
  }

  return extractorPromise
}

const warmRetriever = async () => {
  try {
    await getExtractor()
    retrieverStatus.state = 'ready'
    retrieverStatus.message = 'Semantic retrieval is ready on the API server.'
  } catch {
    retrieverStatus.state = 'error'
    retrieverStatus.message =
      'Semantic retrieval could not load on the API server. Fallback answers will be used.'
  }
}

const embedText = async (text) => {
  const extractor = await getExtractor()
  const output = await extractor(text, {
    pooling: 'mean',
    normalize: true,
  })

  return Array.from(output.data)
}

const getEmbedding = (text) => {
  const cached = embeddingCache.get(text)

  if (cached) {
    return cached
  }

  const embeddingPromise = embedText(text)
  embeddingCache.set(text, embeddingPromise)
  return embeddingPromise
}

const cosineSimilarity = (left, right) => {
  let score = 0

  for (let index = 0; index < left.length; index += 1) {
    score += left[index] * right[index]
  }

  return score
}

const sanitizeCustomFaqs = (value) => {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .filter(
      (item) =>
        item && typeof item.question === 'string' && typeof item.answer === 'string',
    )
    .slice(0, 200)
    .map((item, index) => ({
      id: `custom-${index}`,
      question: item.question.trim(),
      answer: item.answer.trim(),
    }))
    .filter((item) => item.question && item.answer)
}

const buildEntries = (customFaqs) => {
  const customEntries = customFaqs.map((faq) => ({
    id: faq.id,
    source: 'custom',
    answer: faq.answer,
    content: `${faq.question}\n${faq.answer}`,
  }))

  const siteEntries = knowledgeBase.map((entry) => ({
    id: entry.id,
    source: 'site',
    answer: entry.answer,
    content: `${entry.question}\n${entry.answer}\n${entry.keywords.join(', ')}`,
  }))

  return [...customEntries, ...siteEntries]
}

const findBestMatch = async (question, customFaqsInput) => {
  const retrieval = await retrieveSemanticContext(question, customFaqsInput)

  if (!retrieval.bestMatch) {
    return {
      answer: fallbackAnswer,
      score: retrieval.bestScore,
      source: 'fallback',
    }
  }

  return {
    answer: retrieval.bestMatch.answer,
    score: retrieval.bestMatch.score,
    source: retrieval.bestMatch.source,
  }
}

const retrieveSemanticContext = async (question, customFaqsInput) => {
  if (!question || !question.trim()) {
    return { bestMatch: null, bestScore: 0, matches: [] }
  }

  const customFaqs = sanitizeCustomFaqs(customFaqsInput)
  const entries = buildEntries(customFaqs)

  if (entries.length === 0) {
    return { bestMatch: null, bestScore: 0, matches: [] }
  }

  const queryEmbedding = await getEmbedding(question)
  const scoredEntries = await Promise.all(
    entries.map(async (entry) => {
      const contentEmbedding = await getEmbedding(entry.content)

      return {
        ...entry,
        score: cosineSimilarity(queryEmbedding, contentEmbedding),
      }
    }),
  )

  const bestEntry = scoredEntries.reduce((best, current) =>
    current.score > best.score ? current : best,
  )

  if (bestEntry.score < FALLBACK_THRESHOLD) {
    return {
      bestMatch: null,
      bestScore: bestEntry.score,
      matches: scoredEntries.sort((left, right) => right.score - left.score).slice(0, 3),
    }
  }

  return {
    bestMatch: bestEntry,
    bestScore: bestEntry.score,
    matches: scoredEntries.sort((left, right) => right.score - left.score).slice(0, 3),
  }
}

const getRetrieverStatus = () => retrieverStatus

warmRetriever()

export { fallbackAnswer, findBestMatch, getRetrieverStatus, retrieveSemanticContext }