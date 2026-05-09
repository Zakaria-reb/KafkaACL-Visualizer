export default function SummaryCards({ summary }) {
  if (!summary) return null

  const cards = [
    { label: 'ACL Rules',  value: summary.total_acls,    color: '#4f8ef7' },
    { label: 'Topics',     value: summary.total_topics,  color: '#34d399' },
    { label: 'Alerts',     value: summary.total_alerts,  color: summary.total_alerts > 0 ? '#f87171' : '#34d399' },
    { label: 'Principals', value: summary.unique_principals?.length ?? 0, color: '#a78bfa' },
  ]

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
      {cards.map(card => (
        <div key={card.label} style={{
          background: '#111827',
          border: `1px solid #1f2937`,
          borderTop: `3px solid ${card.color}`,
          borderRadius: '8px',
          padding: '1.25rem',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: card.color, fontFamily: 'monospace' }}>
            {card.value}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {card.label}
          </div>
        </div>
      ))}
    </div>
  )
}
