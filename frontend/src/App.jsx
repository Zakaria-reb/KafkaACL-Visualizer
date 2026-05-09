import { useState } from 'react'
import { useFetch } from './hooks/useFetch.js'
import { fetchACLs, fetchTopics, fetchAlerts, fetchSummary } from './services/api.js'

import SummaryCards from './components/SummaryCards.jsx'
import ACLTable     from './components/ACLTable.jsx'
import AlertsPanel  from './components/AlertsPanel.jsx'
import TopicsPanel  from './components/TopicsPanel.jsx'
import ACLGraph     from './components/ACLGraph.jsx'

const TABS = ['ACL Rules', 'Graph', 'Alerts', 'Topics']

export default function App() {
  const [tab, setTab] = useState('ACL Rules')

  const acls    = useFetch(fetchACLs)
  const topics  = useFetch(fetchTopics)
  const alerts  = useFetch(fetchAlerts)
  const summary = useFetch(fetchSummary)

  const loading = acls.loading || topics.loading || alerts.loading || summary.loading

  return (
    <div style={{
      minHeight: '100vh',
      background: '#030712',
      color: '#e5e7eb',
      fontFamily: '"JetBrains Mono", "Fira Code", "Courier New", monospace',
    }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid #1f2937',
        padding: '0 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '56px',
        background: '#030712',
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#4f8ef7', letterSpacing: '-0.02em' }}>
            ⬡ KafkaACL
          </span>
          <span style={{ color: '#374151', fontSize: '0.9rem' }}>Visualizer</span>
        </div>
        <button
          onClick={() => { acls.refetch(); topics.refetch(); alerts.refetch(); summary.refetch() }}
          style={{
            background: '#111827',
            border: '1px solid #374151',
            borderRadius: '6px',
            color: '#9ca3af',
            padding: '0.375rem 0.875rem',
            cursor: 'pointer',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
          }}
        >
          ↻ Refresh
        </button>
      </header>

      <main style={{ padding: '1.5rem 2rem', maxWidth: '1300px', margin: '0 auto' }}>

        {/* Summary */}
        {summary.data && <SummaryCards summary={summary.data} />}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0', borderBottom: '1px solid #1f2937', marginBottom: '1.5rem' }}>
          {TABS.map(t => {
            const active = t === tab
            const alertCount = t === 'Alerts' && alerts.data ? alerts.data.length : null
            return (
              <button key={t}
                onClick={() => setTab(t)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: active ? '2px solid #4f8ef7' : '2px solid transparent',
                  color: active ? '#4f8ef7' : '#6b7280',
                  padding: '0.625rem 1.25rem',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                  marginBottom: '-1px',
                  transition: 'color 0.15s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                {t}
                {alertCount > 0 && (
                  <span style={{
                    background: '#f87171',
                    color: '#fff',
                    borderRadius: '10px',
                    padding: '0 6px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                  }}>{alertCount}</span>
                )}
              </button>
            )
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ textAlign: 'center', color: '#4b5563', padding: '3rem', fontSize: '0.9rem' }}>
            Connecting to Kafka…
          </div>
        ) : (
          <>
            {tab === 'ACL Rules' && <ACLTable acls={acls.data || []} />}
            {tab === 'Graph'     && <ACLGraph acls={acls.data || []} />}
            {tab === 'Alerts'    && <AlertsPanel alerts={alerts.data || []} />}
            {tab === 'Topics'    && <TopicsPanel topics={topics.data || []} onRefresh={topics.refetch} />}
          </>
        )}

        {/* Errors */}
        {[acls, topics, alerts, summary].map((r, i) =>
          r.error ? (
            <div key={i} style={{
              marginTop: '1rem',
              background: '#f8717115',
              border: '1px solid #f8717144',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              color: '#f87171',
              fontSize: '0.85rem',
            }}>
              ⚠ API error: {r.error}
            </div>
          ) : null
        )}
      </main>
    </div>
  )
}
