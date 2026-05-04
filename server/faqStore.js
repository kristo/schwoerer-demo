import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dataDirectory = path.join(__dirname, 'data')
const faqFilePath = path.join(dataDirectory, 'faqs.json')

let faqs = []
let saveQueue = Promise.resolve()

const persistFaqs = () => {
  saveQueue = saveQueue.then(() =>
    writeFile(faqFilePath, JSON.stringify(faqs, null, 2), 'utf-8'),
  )

  return saveQueue
}

const normalizeFaqItem = (item) => ({
  id: Number(item.id),
  question: String(item.question ?? '').trim(),
  answer: String(item.answer ?? '').trim(),
  createdAt: String(item.createdAt ?? new Date().toISOString()),
})

const initFaqStore = async () => {
  await mkdir(dataDirectory, { recursive: true })

  try {
    const raw = await readFile(faqFilePath, 'utf-8')
    const parsed = JSON.parse(raw)

    if (!Array.isArray(parsed)) {
      faqs = []
      await persistFaqs()
      return
    }

    faqs = parsed
      .map(normalizeFaqItem)
      .filter((item) => item.question.length > 0 && item.answer.length > 0)
  } catch {
    faqs = []
    await persistFaqs()
  }
}

const listFaqs = () => faqs

const addFaq = async (question, answer) => {
  const faq = {
    id: Date.now(),
    question: question.trim(),
    answer: answer.trim(),
    createdAt: new Date().toISOString(),
  }

  faqs = [faq, ...faqs]
  await persistFaqs()
  return faq
}

const deleteFaq = async (id) => {
  const startLength = faqs.length
  faqs = faqs.filter((faq) => faq.id !== id)

  if (faqs.length === startLength) {
    return false
  }

  await persistFaqs()
  return true
}

export { addFaq, deleteFaq, initFaqStore, listFaqs }