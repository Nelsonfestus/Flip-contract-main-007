import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic()

type ChatMessage = { role: 'user' | 'assistant'; content: string }

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  let body: { messages?: ChatMessage[]; systemPrompt?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { messages, systemPrompt } = body
  if (!Array.isArray(messages) || messages.length === 0 || typeof systemPrompt !== 'string') {
    return Response.json({ error: 'Missing messages or systemPrompt' }, { status: 400 })
  }

  try {
    const result = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    })

    const reply = result.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim()

    return Response.json({ reply })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: `AI request failed: ${message}` }, { status: 500 })
  }
}

export const config = {
  path: '/api/script-coach',
}
