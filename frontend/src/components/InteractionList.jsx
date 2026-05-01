import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchInteractions, updateInteraction, deleteInteraction, setEditingId } from '../store/slices/interactionSlice'
import { RefreshCw, Pencil, Trash2, ChevronDown, ChevronUp, Save, X } from 'lucide-react'

const FIELDS = [
  { key: 'hcp_name', label: 'HCP Name' },
  { key: 'interaction_type', label: 'Type' },
  { key: 'date', label: 'Date' },
  { key: 'topics_discussed', label: 'Topics' },
  { key: 'outcome', label: 'Outcome' },
  { key: 'sentiment', label: 'Sentiment' },
  { key: 'follow_up_actions', label: 'Follow-ups' },
]

function sentimentClass(s) {
  if (!s) return ''
  return `sentiment-${s.toLowerCase()}`
}

export default function InteractionList({ onToast }) {
  const dispatch = useDispatch()
  const { list, loading, editingId } = useSelector(s => s.interactions)
  const [expanded, setExpanded] = useState(null)
  const [editField, setEditField] = useState('hcp_name')
  const [editValue, setEditValue] = useState('')

  useEffect(() => { dispatch(fetchInteractions()) }, [dispatch])

  const toggleExpand = (id) => setExpanded(prev => prev === id ? null : id)

  const startEdit = (interaction) => {
    dispatch(setEditingId(interaction.id))
    setEditField('outcome')
    setEditValue(interaction.outcome || '')
  }

  const cancelEdit = () => dispatch(setEditingId(null))

  const saveEdit = async (id) => {
    const result = await dispatch(updateInteraction({ id, updates: { [editField]: editValue } }))
    if (updateInteraction.fulfilled.match(result)) {
      onToast?.('Interaction updated!')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interaction?')) return
    await dispatch(deleteInteraction(id))
    onToast?.('Interaction deleted.', 'error')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
      <div className="section-header">
        <span className="section-title">Logged Interactions ({list.length})</span>
        <button id="refresh-interactions" className="btn btn-ghost btn-sm" onClick={() => dispatch(fetchInteractions())} disabled={loading}>
          <RefreshCw size={12} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="list-scroll">
        {list.length === 0 && !loading && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>No interactions yet</p>
            <p style={{ fontSize: 12 }}>Use the form or AI chat to log your first HCP interaction.</p>
          </div>
        )}

        {list.map(interaction => (
          <div
            key={interaction.id}
            id={`interaction-card-${interaction.id}`}
            className={`interaction-card ${editingId === interaction.id ? 'editing' : ''}`}
          >
            <div className="card-header">
              <div>
                <div className="card-hcp">{interaction.hcp_name}</div>
                <div className="card-meta">
                  <span>📅 {interaction.date}</span>
                  {interaction.time && <span>⏰ {interaction.time}</span>}
                  <span>ID: #{interaction.id}</span>
                </div>
              </div>
              <span className="card-type">{interaction.interaction_type}</span>
            </div>

            {interaction.sentiment && (
              <span className={`card-sentiment ${sentimentClass(interaction.sentiment)}`}>
                {interaction.sentiment === 'Positive' ? '😊' : interaction.sentiment === 'Neutral' ? '😐' : '😟'}
                {interaction.sentiment}
              </span>
            )}

            {interaction.ai_summary && (
              <p className="card-summary" style={{ marginTop: 8 }}>
                🤖 {interaction.ai_summary}
              </p>
            )}

            {/* Expandable details */}
            {expanded === interaction.id && (
              <div style={{ marginTop: 10, padding: '10px', background: 'var(--bg-base)', borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {interaction.topics_discussed && <div><strong>Topics:</strong> {interaction.topics_discussed}</div>}
                {interaction.samples_distributed && <div><strong>Samples:</strong> {interaction.samples_distributed}</div>}
                {interaction.outcome && <div><strong>Outcome:</strong> {interaction.outcome}</div>}
                {interaction.follow_up_actions && <div><strong>Follow-ups:</strong> {interaction.follow_up_actions}</div>}
                {interaction.attendees && <div><strong>Attendees:</strong> {interaction.attendees}</div>}
              </div>
            )}

            {/* Inline edit panel */}
            {editingId === interaction.id && (
              <div className="edit-panel">
                <div className="edit-row">
                  <div className="form-group">
                    <label className="form-label">Field to edit</label>
                    <select
                      id={`edit-field-select-${interaction.id}`}
                      className="form-select"
                      value={editField}
                      onChange={e => { setEditField(e.target.value); setEditValue(interaction[e.target.value] || '') }}
                    >
                      {FIELDS.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
                    </select>
                  </div>
                  <div className="form-group" style={{ flex: 2 }}>
                    <label className="form-label">New value</label>
                    <input
                      id={`edit-value-input-${interaction.id}`}
                      className="form-input"
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button id={`save-edit-${interaction.id}`} className="btn btn-primary btn-sm" onClick={() => saveEdit(interaction.id)}>
                    <Save size={12} /> Save
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={cancelEdit}>
                    <X size={12} /> Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="card-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => toggleExpand(interaction.id)}>
                {expanded === interaction.id ? <><ChevronUp size={12} /> Less</> : <><ChevronDown size={12} /> Details</>}
              </button>
              <button id={`edit-btn-${interaction.id}`} className="btn btn-ghost btn-sm" onClick={() => startEdit(interaction)}>
                <Pencil size={12} /> Edit
              </button>
              <button id={`delete-btn-${interaction.id}`} className="btn btn-danger btn-sm" onClick={() => handleDelete(interaction.id)}>
                <Trash2 size={12} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
