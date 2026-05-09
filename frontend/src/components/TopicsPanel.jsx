import { useState } from 'react'
import { createTopic } from '../services/api.js'

export default function TopicsPanel({ topics = [], onRefresh }) {
  const [name,       setName]       = useState('')
  const [partitions, setPartitions] = useState(1)
  const [creating,   setCreating]   = useState(false)
  const [message,    setMessage]    = useState(null)

  const handleCreate = async () => {
    if (!name.trim()) return
    setCreating(true)
    setMessage(null)
    try {
      await createTopic(name.trim(), partitions)
      setMessage({ type: 'success', text: `Topic '${name}' created.` })
      setName('')
      onRefresh?.()
    } catch (e) {
      setMessage({ type: 'error', text: e.response?.data?.error || e.message })
    } finally {
      setCreating(false)
    }
  }

  const inputStyle = {
    background: '#111827',
    border: '1px solid #374151',
    borderRadius: '6px',
    color: '#e5e7eb',
    padding: '0.5rem 0.75rem',
    fontSize: '0.85rem',
    outline: 'none',
  }

  return (
    <div>
      {/* Create topic */}
      <div style={{
        background: '#0f172a',
        border: '1px solid #1f2937',
        borderRadius: '10px',
        padding: '1.25rem',
        marginBottom: '1rem',
      }}>
        <div style={{ color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
          Create topic
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            style={{ ...inputStyle, flex: 1, minWidth: '160px' }}
            placeholder="Topic name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <input
            style={{ ...inputStyle, width: '100px' }}
            type="number"
            min={1}
            max={100}
            placeholder="Partitions"
            value={partitions}
            onChange={e => setPartitions(Number(e.target.value))}
          />
          <button
            onClick={handleCreate}
            disabled={creating || !name.trim()}
            style={{
              background: creating ? '#374151' : '#4f8ef7',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              padding: '0.5rem 1.25rem',
              cursor: creating ? 'not-allowed' : 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            {creating ? 'Creating…' : 'Create'}
          </button>
        </div>
        {message && (
          <div style={{
            marginTop: '0.75rem',
            color: message.type === 'success' ? '#34d399' : '#f87171',
            fontSize: '0.85rem',
          }}>
            {message.text}
          </div>
        )}
      </div>

      {/* Topics list */}
      <div style={{
        background: '#0f172a',
        border: '1px solid #1f2937',
        borderRadius: '10px',
        overflow: 'hidden',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#0a0f1a' }}>
              {['Topic name', 'Partitions', 'Status'].map(h => (
                <th key={h} style={{
                  padding: '0.75rem 1rem',
                  textAlign: 'left',
                  fontSize: '0.7rem',
                  color: '#6b7280',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  borderBottom: '1px solid #1f2937',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {topics.length === 0 ? (
              <tr><td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: '#4b5563', fontFamily: 'monospace' }}>
                No topics found
              </td></tr>
            ) : topics.map((t, i) => (
              <tr key={i}
                onMouseEnter={e => e.currentTarget.style.background = '#1f2937'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '0.75rem 1rem', color: '#e5e7eb', fontFamily: 'monospace', fontSize: '0.9rem', borderBottom: '1px solid #111827' }}>
                  {t.name}
                </td>
                <td style={{ padding: '0.75rem 1rem', color: '#9ca3af', fontFamily: 'monospace', fontSize: '0.85rem', borderBottom: '1px solid #111827' }}>
                  {t.partitions}
                </td>
                <td style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #111827' }}>
                  {t.error
                    ? <span style={{ color: '#f87171', fontSize: '0.8rem' }}>{t.error}</span>
                    : <span style={{ color: '#34d399', fontSize: '0.8rem' }}>● Active</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
