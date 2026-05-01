import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createInteraction } from '../store/slices/interactionSlice'
import { Send, RotateCcw } from 'lucide-react'

const INTERACTION_TYPES = ['Briefing', 'Detail Call', 'Follow-up', 'Conference', 'Email', 'Phone Call', 'In-Clinic Visit']

const EMPTY_FORM = {
  hcp_name: '',
  interaction_type: 'Briefing',
  date: new Date().toISOString().split('T')[0],
  time: '',
  attendees: '',
  topics_discussed: '',
  samples_distributed: '',
  sentiment: '',
  outcome: '',
  follow_up_actions: '',
}

export default function LogInteractionForm({ onSuccess }) {
  const dispatch = useDispatch()
  const { loading } = useSelector(s => s.interactions)
  const [form, setForm] = useState(EMPTY_FORM)

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))
  const setSentiment = (val) => setForm(prev => ({ ...prev, sentiment: prev.sentiment === val ? '' : val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.hcp_name || !form.interaction_type || !form.date) return
    const result = await dispatch(createInteraction(form))
    if (createInteraction.fulfilled.match(result)) {
      setForm(EMPTY_FORM)
      onSuccess?.('Interaction logged successfully! AI summary generated.')
    } else {
      onSuccess?.('Error logging interaction. Check backend.', 'error')
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div className="section-header">
        <span className="section-title">Log HCP Interaction</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(EMPTY_FORM)}>
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      <div className="form-scroll">
        {/* ── Section: Interaction Details ── */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
            Interaction Details
          </p>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">HCP Name <span className="required">*</span></label>
              <input id="hcp-name" className="form-input" placeholder="Dr. Priya Sharma" value={form.hcp_name} onChange={set('hcp_name')} required />
            </div>

            <div className="form-group">
              <label className="form-label">Interaction Type <span className="required">*</span></label>
              <select id="interaction-type" className="form-select" value={form.interaction_type} onChange={set('interaction_type')}>
                {INTERACTION_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Date <span className="required">*</span></label>
              <input id="interaction-date" type="date" className="form-input" value={form.date} onChange={set('date')} required />
            </div>

            <div className="form-group">
              <label className="form-label">Time</label>
              <input id="interaction-time" type="time" className="form-input" value={form.time} onChange={set('time')} />
            </div>

            <div className="form-group full">
              <label className="form-label">Attendees</label>
              <input id="attendees" className="form-input" placeholder="Sales rep, colleague names..." value={form.attendees} onChange={set('attendees')} />
            </div>

            <div className="form-group full">
              <label className="form-label">Topics Discussed</label>
              <textarea id="topics-discussed" className="form-textarea" placeholder="Key topics, products, clinical data..." value={form.topics_discussed} onChange={set('topics_discussed')} />
            </div>
          </div>
        </div>

        {/* ── Section: Samples & Sentiment ── */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
            Recommendations & Sentiment
          </p>
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Samples Distributed</label>
              <input id="samples-distributed" className="form-input" placeholder="Product name + qty..." value={form.samples_distributed} onChange={set('samples_distributed')} />
            </div>

            <div className="form-group full">
              <label className="form-label">HCP Sentiment</label>
              <div className="sentiment-group">
                {['Positive', 'Neutral', 'Negative'].map(s => (
                  <button
                    id={`sentiment-${s.toLowerCase()}`}
                    key={s}
                    type="button"
                    className={`sentiment-btn ${form.sentiment === s ? `selected-${s.toLowerCase()}` : ''}`}
                    onClick={() => setSentiment(s)}
                  >
                    {s === 'Positive' ? '😊' : s === 'Neutral' ? '😐' : '😟'} {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Section: Outcome & Follow-ups ── */}
        <div>
          <p style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
            Outcome & Follow-ups
          </p>
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Outcome</label>
              <textarea id="outcome" className="form-textarea" placeholder="Result of the interaction..." value={form.outcome} onChange={set('outcome')} />
            </div>

            <div className="form-group full">
              <label className="form-label">Follow-up Actions</label>
              <textarea id="follow-up-actions" className="form-textarea" placeholder="Planned next steps..." value={form.follow_up_actions} onChange={set('follow_up_actions')} />
            </div>
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={() => setForm(EMPTY_FORM)}>Cancel</button>
        <button id="submit-interaction" type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loader" /> : <Send size={14} />}
          {loading ? 'Logging...' : 'Log Interaction'}
        </button>
      </div>
    </form>
  )
}
