import { useState, useEffect } from 'react'
import Header from './components/Header'
import LogInteractionForm from './components/LogInteractionForm'
import AIChat from './components/AIChat'
import InteractionList from './components/InteractionList'
import { useSelector } from 'react-redux'

export default function App() {
  const [activeTab, setActiveTab] = useState('form')
  const [toast, setToast] = useState(null)
  const interactionCount = useSelector(s => s.interactions.list.length)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        interactionCount={interactionCount}
      />

      <div className="main-layout">
        {/* Left panel — Form or Chat */}
        <div className="left-panel">
          {activeTab === 'form'
            ? <LogInteractionForm onSuccess={showToast} />
            : <AIChat />
          }
        </div>

        {/* Right panel — always visible interaction list */}
        <div className="right-panel">
          <InteractionList onToast={showToast} />
        </div>
      </div>

      {/* Toast notification */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.message}
        </div>
      )}
    </div>
  )
}
