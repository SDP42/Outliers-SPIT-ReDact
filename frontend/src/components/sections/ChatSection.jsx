import React, { useState } from 'react'
import { sendChatMessage } from '../../api/chat'

function ChatSection() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hi, I am ChainForecast AI. Ask me anything about your sales, forecasts, or customer management (retention, upsell, offers).',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSend = async (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return

    setError('')
    setMessages((prev) => [...prev, { role: 'user', content: text }])
    setInput('')
    setLoading(true)

    try {
      const data = await sendChatMessage(text)
      setMessages((prev) => [...prev, { role: 'assistant', content: data.answer }])
    } catch (err) {
      setError('Failed to get response from AI assistant.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-6rem)]">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold">AI Sales & CRM Copilot</h2>
        <p className="text-sm text-slate-400">
          Ask about retention strategies, how to grow sales, or data-driven questions like expected sales next
          month and why.
        </p>
      </div>
      <div className="flex-1 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950/60 p-4 space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`max-w-3xl px-3 py-2 rounded-lg text-sm whitespace-pre-wrap ${
              m.role === 'assistant'
                ? 'bg-slate-800 text-slate-50 border border-slate-700'
                : 'bg-emerald-500 text-slate-900 ml-auto'
            }`}
          >
            {m.content}
          </div>
        ))}
        {loading && <p className="text-xs text-slate-400">Thinking with Gemini...</p>}
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
      <form onSubmit={handleSend} className="mt-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. How can I improve customer retention for at-risk customers?"
          className="flex-1 bg-slate-900 border border-slate-700 rounded-md px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-sm font-medium disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </div>
  )
}

export default ChatSection
