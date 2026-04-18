import type { Context } from '@netlify/functions'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic()

interface IncomingMessage {
  role: 'user' | 'assistant'
  content: string
}

export default async (req: Request, _context: Context) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  let payload: { messages?: IncomingMessage[]; systemPrompt?: string }
  try {
    payload = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { messages, systemPrompt } = payload
  if (!Array.isArray(messages) || messages.length === 0 || typeof systemPrompt !== 'string') {
    return Response.json({ error: 'messages[] and systemPrompt are required' }, { status: 400 })
  }

  const sanitized = messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content }))

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: sanitized,
    })

    const reply = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as { type: 'text'; text: string }).text)
      .join('')

    return Response.json({ reply })
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: 'AI request failed', detail }, { status: 502 })
  }
}

export const config = {
  path: '/api/script-coach',
}
