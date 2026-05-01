import { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { sendChatMessage, addUserMessage, clearChat } from '../store/slices/chatSlice'
import { Send, Trash2, Bot } from 'lucide-react'

const QUICK_PROMPTS = [
  'Log my meeting with Dr. Smith about Metformin',
  'Show history for Dr. Priya Sharma',
  'Suggest follow-ups for my last interaction',
  'Analyze sentiment of my notes',
  'Edit interaction ID 1',
]

export default function AIChat() {
  const dispatch = useDispatch()
  const { messages, loading } = useSelector(s => s.chat)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSend = () => {
    const text = input.trim()
    if (!text || loading) return
    dispatch(addUserMessage(text))
    dispatch(sendChatMessage(text))
    setInput('')
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleQuickPrompt = (prompt) => {
    dispatch(addUserMessage(prompt))
    dispatch(sendChatMessage(prompt))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div className="section-header">
        <span className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Bot size={14} /> AI Agent Chat
        </span>
        <button className="btn btn-ghost btn-sm" onClick={() => dispatch(clearChat())}>
          <Trash2 size={12} /> Clear
        </button>
      </div>

      {/* Quick action chips */}
      <div className="quick-actions">
        {QUICK_PROMPTS.map((p, i) => (
          <button key={i} id={`quick-prompt-${i}`} className="quick-chip" onClick={() => handleQuickPrompt(p)}>
            {p.length > 32 ? p.slice(0, 32) + '…' : p}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === 'user' ? '👤' : '🤖'}
            </div>
            <div className="message-bubble">{msg.content}</div>
          </div>
        ))}

        {loading && (
          <div className="message assistant">
            <div className="message-avatar">🤖</div>
            <div className="message-bubble">
              <div className="typing-indicator">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <textarea
          id="chat-input"
          ref={textareaRef}
          className="chat-input"
          placeholder="Ask the AI agent anything… (Enter to send)"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={loading}
        />
        <button
          id="chat-send-btn"
          className="chat-send-btn"
          onClick={handleSend}
          disabled={!input.trim() || loading}
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  )
}
