import { Brain, Zap } from 'lucide-react'

export default function Header({ activeTab, setActiveTab, interactionCount }) {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="header-logo">🧬</div>
        <span>AVOIA CRM</span>
        <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: 13 }}>
          / HCP Interaction Log
        </span>
      </div>

      <div className="header-tabs">
        <button
          id="tab-form"
          className={`tab-btn ${activeTab === 'form' ? 'active' : ''}`}
          onClick={() => setActiveTab('form')}
        >
          📋 Log Interaction
        </button>
        <button
          id="tab-chat"
          className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <Brain size={13} /> AI Chat
        </button>
      </div>

      <div className="header-badge">
        <div className="badge-dot" />
        <Zap size={12} />
        <span>LangGraph + Groq</span>
        {interactionCount > 0 && (
          <span style={{
            marginLeft: 4,
            background: 'rgba(34,197,94,0.2)',
            padding: '1px 7px',
            borderRadius: 99,
            fontSize: 11,
          }}>
            {interactionCount} logged
          </span>
        )}
      </div>
    </header>
  )
}
