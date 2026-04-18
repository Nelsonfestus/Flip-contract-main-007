import { createFileRoute } from '@tanstack/react-router'
import Anthropic from '@anthropic-ai/sdk'

const anthropic = new Anthropic()

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export const Route = createFileRoute('/api/script-coach')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { messages?: ChatMessage[]; systemPrompt?: string }
        try {
          body = await request.json()
        } catch {
          return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
        }

        const { messages, systemPrompt } = body
        if (!Array.isArray(messages) || messages.length === 0 || typeof systemPrompt !== 'string') {
          return Response.json(
            { error: 'messages (array) and systemPrompt (string) are required' },
            { status: 400 },
          )
        }

        const sanitized: ChatMessage[] = messages
          .filter(
            (m): m is ChatMessage =>
              m !== null &&
              typeof m === 'object' &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.content === 'string',
          )
          .map((m) => ({ role: m.role, content: m.content }))

        if (sanitized.length === 0) {
          return Response.json({ error: 'No valid messages provided' }, { status: 400 })
        }

        try {
          const result = await anthropic.messages.create({
            model: 'claude-haiku-4-5',
            max_tokens: 512,
            system: systemPrompt,
            messages: sanitized,
          })

          const reply = result.content
            .filter((block) => block.type === 'text')
            .map((block) => (block as { text: string }).text)
            .join('\n')
            .trim()

          return Response.json({ reply })
        } catch (err) {
          console.error('script-coach error:', err)
          const message = err instanceof Error ? err.message : 'Unknown error'
          return Response.json(
            { error: 'AI request failed', detail: message },
            { status: 502 },
          )
        }
      },
    },
  },
})
