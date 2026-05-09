const SEVERITY_STYLE = {
  CRITICAL: { color: '#f87171', bg: '#f8717115', icon: '🔴' },
  HIGH:     { color: '#fbbf24', bg: '#fbbf2415', icon: '🟠' },
  MEDIUM:   { color: '#a78bfa', bg: '#a78bfa15', icon: '🟡' },
  LOW:      { color: '#60a5fa', bg: '#60a5fa15', icon: '🔵' },
}

export default function AlertsPanel({ alerts = [] }) {
  if (alerts.length === 0) {
    return (
      <div style={{
        background: '#0f172a',
        border: '1px solid #1f2937',
        borderRadius: '10px',
        padding: '2rem',
        textAlign: 'center',
        color: '#34d399',
      }}>
        ✅ No security alerts detected
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {alerts.map((alert, i) => {
        const style = SEVERITY_STYLE[alert.severity] || SEVERITY_STYLE.LOW
        return (
          <div key={i} style={{
            background: style.bg,
            border: `1px solid ${style.color}44`,
            borderLeft: `4px solid ${style.color}`,
            borderRadius: '8px',
            padding: '1rem 1.25rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span>{style.icon}</span>
              <span style={{ color: style.color, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                {alert.severity}
              </span>
              <span style={{ color: '#6b7280', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                [{alert.rule}]
              </span>
            </div>
            <div style={{ color: '#d1d5db', fontSize: '0.9rem' }}>
              {alert.message}
            </div>
          </div>
        )
      })}
    </div>
  )
}
