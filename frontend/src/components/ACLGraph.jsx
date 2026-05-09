import { useMemo } from 'react'
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow'
import 'reactflow/dist/style.css'

const NODE_STYLES = {
  principal: {
    background: '#1e3a5f',
    border: '1px solid #4f8ef7',
    color: '#93c5fd',
    borderRadius: '8px',
    padding: '8px 14px',
    fontSize: '13px',
    fontFamily: 'monospace',
  },
  topic: {
    background: '#1a3a2a',
    border: '1px solid #34d399',
    color: '#6ee7b7',
    borderRadius: '8px',
    padding: '8px 14px',
    fontSize: '13px',
    fontFamily: 'monospace',
  },
}

const EDGE_COLORS = {
  READ:    '#60a5fa',
  WRITE:   '#34d399',
  ALL:     '#f87171',
  DELETE:  '#fbbf24',
  CREATE:  '#a78bfa',
  DESCRIBE:'#94a3b8',
}

export default function ACLGraph({ acls = [] }) {
  const { nodes, edges } = useMemo(() => {
    const principals = [...new Set(acls.map(a => a.principal))]
    const resources  = [...new Set(acls.map(a => a.resource_name).filter(Boolean))]

    const principalNodes = principals.map((p, i) => ({
      id: `p_${p}`,
      data: { label: p },
      position: { x: 60, y: 60 + i * 90 },
      style: NODE_STYLES.principal,
    }))

    const topicNodes = resources.map((r, i) => ({
      id: `r_${r}`,
      data: { label: r },
      position: { x: 480, y: 60 + i * 90 },
      style: NODE_STYLES.topic,
    }))

    const edgeList = acls
      .filter(a => a.resource_name)
      .map((a, i) => ({
        id:           `e_${i}`,
        source:       `p_${a.principal}`,
        target:       `r_${a.resource_name}`,
        label:        a.operation,
        labelStyle:   { fill: EDGE_COLORS[a.operation] || '#94a3b8', fontSize: 11, fontFamily: 'monospace' },
        style:        { stroke: EDGE_COLORS[a.operation] || '#94a3b8', strokeWidth: 1.5 },
        animated:     a.operation === 'ALL',
        markerEnd:    { type: 'arrowclosed', color: EDGE_COLORS[a.operation] || '#94a3b8' },
      }))

    return { nodes: [...principalNodes, ...topicNodes], edges: edgeList }
  }, [acls])

  if (acls.length === 0) {
    return (
      <div style={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b5563', background: '#0f172a', borderRadius: '10px', border: '1px solid #1f2937' }}>
        No ACL data to visualize
      </div>
    )
  }

  return (
    <div style={{ height: Math.max(400, Math.max(nodes.length) * 90 + 120), borderRadius: '10px', overflow: 'hidden', border: '1px solid #1f2937' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        proOptions={{ hideAttribution: true }}
        style={{ background: '#0a0f1a' }}
      >
        <Background color="#1f2937" gap={24} />
        <Controls style={{ background: '#111827', border: '1px solid #374151' }} />
        <MiniMap
          style={{ background: '#111827' }}
          nodeColor={node => node.style?.border?.includes('4f8ef7') ? '#4f8ef7' : '#34d399'}
        />
      </ReactFlow>
    </div>
  )
}
