'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const SUGGESTIONS = [
  "What's our biggest hotspot right now?",
  'Which species is spreading fastest this week?',
  'What treatments are pending?',
  'When will Botrytis cross the threshold?',
]

interface AIChatPanelProps {
  open: boolean
  onClose: () => void
}

export function AIChatPanel({ open, onClose }: AIChatPanelProps) {
  const [input, setInput] = useState('')
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  })
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [messages, open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const isBusy = status === 'submitted' || status === 'streaming'

  function submit(text: string) {
    const trimmed = text.trim()
    if (!trimmed || isBusy) return
    sendMessage({ text: trimmed })
    setInput('')
  }

  return (
    <>
      {open && <div className="ai-backdrop" onClick={onClose} aria-hidden />}
      <aside className={`ai-panel${open ? ' open' : ''}`} aria-hidden={!open} role="dialog" aria-label="Vigil AI assistant">
        <header className="ai-head">
          <div className="ai-title">
            <span className="ai-sparkle" aria-hidden>✦</span>
            <div>
              <div className="ai-name">Vigil Assistant</div>
              <div className="ai-sub">Ask anything about your farm</div>
            </div>
          </div>
          <button className="ai-close" onClick={onClose} aria-label="Close assistant">×</button>
        </header>

        <div className="ai-body" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="ai-empty">
              <p className="ai-empty-lead">Hi — I can help you read the farm. Try one of these:</p>
              <div className="ai-chips">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="ai-chip" onClick={() => submit(s)} disabled={isBusy}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="ai-messages">
              {messages.map((m) => {
                const text = m.parts
                  .filter((p) => p.type === 'text')
                  .map((p) => (p as { type: 'text'; text: string }).text)
                  .join('')
                return (
                  <div key={m.id} className={`ai-msg ai-msg-${m.role}`}>
                    <div className="ai-msg-bubble">
                      {m.role === 'assistant' ? (
                        text ? (
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
                        ) : isBusy ? '…' : ''
                      ) : (
                        text
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          {error && (
            <div className="ai-error">
              Something went wrong. Try again.
              {error.message && (
                <div className="ai-error-detail">{error.message.slice(0, 140)}</div>
              )}
            </div>
          )}
        </div>

        <form
          className="ai-input-row"
          onSubmit={(e) => {
            e.preventDefault()
            submit(input)
          }}
        >
          <input
            className="ai-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about pests, zones, forecasts…"
            disabled={isBusy}
            autoFocus={open}
          />
          <button type="submit" className="ai-send" disabled={isBusy || !input.trim()} aria-label="Send">
            {isBusy ? '…' : '→'}
          </button>
        </form>
      </aside>
    </>
  )
}
