const llmModel = process.env.OPENAI_MODEL ?? 'gpt-4.1-mini'

const getLlmStatus = () => {
  if (!process.env.OPENAI_API_KEY) {
    return {
      state: 'disabled',
      message:
        'LLM is disabled. Set OPENAI_API_KEY on the API server to enable generated answers.',
    }
  }

  return {
    state: 'ready',
    message: `LLM is enabled with model ${llmModel}.`,
  }
}

const getOutputText = (payload) => {
  if (typeof payload.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text.trim()
  }

  if (!Array.isArray(payload.output)) {
    return ''
  }

  const textParts = []

  for (const outputItem of payload.output) {
    if (!Array.isArray(outputItem.content)) {
      continue
    }

    for (const contentItem of outputItem.content) {
      if (contentItem.type === 'output_text' && typeof contentItem.text === 'string') {
        textParts.push(contentItem.text)
      }
    }
  }

  return textParts.join('\n').trim()
}

const generateAiAnswer = async (question, contextMatches, fallbackAnswer, lang = 'en') => {
  if (!process.env.OPENAI_API_KEY) {
    return {
      answer: contextMatches[0]?.answer ?? fallbackAnswer,
      source: contextMatches[0] ? 'retrieval' : 'fallback',
      usedLlm: false,
    }
  }

  const contextBlock = contextMatches
    .map(
      (entry, index) =>
        `Context ${index + 1} (source=${entry.source}, score=${entry.score.toFixed(3)}):\n${entry.answer}`,
    )
    .join('\n\n')

  const langInstruction =
    lang === 'de'
      ? 'Always respond in German (Deutsch).'
      : 'Always respond in English.'

  const prompt = [
    'You are a helpful hotel assistant for Hotel Schwoerer in Lenzkirch.',
    langInstruction,
    'Answer only from the provided context. If context is insufficient, say you are not sure and provide contact details: +49 7653 219, hotel.schwoerer@t-online.de.',
    'Keep the answer concise and friendly.',
    '',
    `User question: ${question}`,
    '',
    `Retrieved context:\n${contextBlock || 'No context available.'}`,
  ].join('\n')

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: llmModel,
      input: prompt,
      temperature: 0.2,
    }),
  })

  if (!response.ok) {
    return {
      answer: contextMatches[0]?.answer ?? fallbackAnswer,
      source: contextMatches[0] ? 'retrieval' : 'fallback',
      usedLlm: false,
      llmError: `LLM request failed with status ${response.status}.`,
    }
  }

  const payload = await response.json()
  const text = getOutputText(payload)

  if (!text) {
    return {
      answer: contextMatches[0]?.answer ?? fallbackAnswer,
      source: contextMatches[0] ? 'retrieval' : 'fallback',
      usedLlm: false,
      llmError: 'LLM response did not contain text output.',
    }
  }

  return {
    answer: text,
    source: 'llm',
    usedLlm: true,
  }
}

export { generateAiAnswer, getLlmStatus }