'use client'

import { RiskPill } from './RiskPill'
import { Icon } from './icons'

export interface AISuggestion {
  species: string
  commonName: string
  latinName: string
  confidence: number
  risk: 'high' | 'medium' | 'low'
  action: string
}

interface SuggestionCardProps {
  suggestion: AISuggestion
  index: number
  selected: boolean
  onSelect: () => void
}

export function SuggestionCard({ suggestion, selected, onSelect }: SuggestionCardProps) {
  return (
    <button
      onClick={onSelect}
      style={{
        textAlign: 'left',
        width: '100%',
        cursor: 'pointer',
        border: 'none',
        borderRadius: 16,
        padding: 14,
        background: selected ? 'var(--primary-pale)' : 'var(--canvas-soft)',
        boxShadow: selected ? 'inset 0 0 0 2px var(--primary)' : 'none',
        transition: 'all .15s',
      }}
    >
      <div className="between" style={{ alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div className="row" style={{ gap: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 15.5 }}>{suggestion.commonName}</span>
            <RiskPill risk={suggestion.risk} />
          </div>
          <div className="latin" style={{ fontSize: 13.5, marginTop: 1 }}>{suggestion.latinName}</div>
        </div>
        <span
          className="mono"
          style={{ fontWeight: 800, fontSize: 16, fontFamily: 'var(--font-display)' }}
        >
          {suggestion.confidence}%
        </span>
      </div>
      {/* confidence bar */}
      <div className="row" style={{ gap: 10, marginTop: 10 }}>
        <div
          style={{
            flex: 1,
            height: 6,
            borderRadius: 9999,
            background: 'var(--canvas-soft)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${suggestion.confidence}%`,
              background: selected ? 'var(--primary)' : 'var(--canvas-line)',
              borderRadius: 9999,
              transition: 'background .15s',
            }}
          />
        </div>
        {selected && <Icon name="checkCircle" size={18} style={{ color: 'var(--positive)' }} />}
      </div>
      {selected && (
        <div style={{ fontSize: 12.5, color: 'var(--ink-deep)', marginTop: 8, fontWeight: 600 }}>
          ↳ {suggestion.action}
        </div>
      )}
    </button>
  )
}
