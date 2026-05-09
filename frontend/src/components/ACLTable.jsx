import { useState, useMemo } from 'react'

const OPERATION_COLORS = {
  READ:    '#60a5fa',
  WRITE:   '#34d399',
  ALL:     '#f87171',
  DELETE:  '#fbbf24',
  CREATE:  '#a78bfa',
  DESCRIBE:'#94a3b8',
}

const PERMISSION_COLORS = {
  ALLOW: '#34d399',
  DENY:  '#f87171',
}

function Badge({ text, color }) {
  return (
    <span style={{
      background: color + '22',
      color,
      border: `1px solid ${color}55`,
      borderRadius: '4px',
      padding: '2px 8px',
      fontSize: '0.75rem',
      fontFamily: 'monospace',
      fontWeight: 600,
    }}>{text}</span>
  )
}

export default function ACLTable({ acls = [] }) {
  const [search,    setSearch]    = useState('')
  const [filterOp,  setFilterOp]  = useState('ALL')
  const [filterPerm,setFilterPerm]= useState('ALL')

  const operations  = ['ALL', ...new Set(acls.map(a => a.operation))]
  const permissions = ['ALL', ...new Set(acls.map(a => a.permission))]

  const filtered = useMemo(() => {
    return acls.filter(acl => {
      const q = search.toLowerCase()
      const matchSearch =
        acl.principal?.toLowerCase().includes(q) ||
        acl.resource_name?.toLowerCase().includes(q) ||
        acl.host?.toLowerCase().includes(q)
      const matchOp   = filterOp   === 'ALL' || acl.operation  === filterOp
      const matchPerm = filterPerm === 'ALL' || acl.permission  === filterPerm
      return matchSearch && matchOp && matchPerm
    })
  }, [acls, search, filterOp, filterPerm])

  const inputStyle = {
    background: '#111827',
    border: '1px solid #374151',
    borderRadius: '6px',
    color: '#e5e7eb',
    padding: '0.5rem 0.75rem',
    fontSize: '0.85rem',
    outline: 'none',
  }

  const thStyle = {
    padding: '0.75rem 1rem',
    textAlign: 'left',
    fontSize: '0.7rem',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    borderBottom: '1px solid #1f2937',
  }

  const tdStyle = {
    padding: '0.75rem 1rem',
    fontSize: '0.85rem',
    color: '#d1d5db',
    borderBottom: '1px solid #111827',
    fontFamily: 'monospace',
  }

  return (
    <div style={{ background: '#0f172a', borderRadius: '10px', border: '1px solid #1f2937', overflow: 'hidden' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem', borderBottom: '1px solid #1f2937', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          style={{ ...inputStyle, flex: 1, minWidth: '180px' }}
          placeholder="Search principal, topic, host…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select style={inputStyle} value={filterOp} onChange={e => setFilterOp(e.target.value)}>
          {operations.map(op => <option key={op}>{op}</option>)}
        </select>
        <select style={inputStyle} value={filterPerm} onChange={e => setFilterPerm(e.target.value)}>
          {permissions.map(p => <option key={p}>{p}</option>)}
        </select>
        <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>{filtered.length} rules</span>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#0a0f1a' }}>
              <th style={thStyle}>Principal</th>
              <th style={thStyle}>Permission</th>
              <th style={thStyle}>Operation</th>
              <th style={thStyle}>Resource type</th>
              <th style={thStyle}>Resource name</th>
              <th style={thStyle}>Pattern</th>
              <th style={thStyle}>Host</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ ...tdStyle, textAlign: 'center', color: '#4b5563', padding: '2rem' }}>
                  No ACL rules found
                </td>
              </tr>
            ) : (
              filtered.map((acl, i) => (
                <tr key={i} style={{ transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#1f2937'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={tdStyle}>{acl.principal}</td>
                  <td style={tdStyle}>
                    <Badge text={acl.permission} color={PERMISSION_COLORS[acl.permission] || '#94a3b8'} />
                  </td>
                  <td style={tdStyle}>
                    <Badge text={acl.operation} color={OPERATION_COLORS[acl.operation] || '#94a3b8'} />
                  </td>
                  <td style={tdStyle}>{acl.resource_type}</td>
                  <td style={tdStyle}>{acl.resource_name}</td>
                  <td style={tdStyle}>{acl.pattern_type}</td>
                  <td style={tdStyle}>{acl.host}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
