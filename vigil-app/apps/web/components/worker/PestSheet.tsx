'use client'

import { useState } from 'react'
import type { Severity } from '@/lib/types'
import { SuggestionCard, type AISuggestion } from './SuggestionCard'
import { VoiceNoteRecorder } from './VoiceNoteRecorder'
import { Icon } from './icons'
import { RiskPill } from './RiskPill'

const AI_SUGGESTIONS: AISuggestion[] = [
  {
    species: 'Botrytis cinerea',
    commonName: 'Grey mould',
    latinName: 'Botrytis cinerea',
    confidence: 94,
    risk: 'high',
    action: 'Treat immediately — remove affected tissue, apply fungicide',
  },
  {
    species: 'Spider Mites',
    commonName: 'Spider Mites',
    latinName: 'Tetranychus urticae',
    confidence: 61,
    risk: 'medium',
    action: 'Release predatory mites, increase humidity',
  },
  {
    species: 'Pythium spp.',
    commonName: 'Root rot',
    latinName: 'Pythium spp.',
    confidence: 38,
    risk: 'low',
    action: 'Improve drainage, reduce overwatering',
  },
]

type Phase = 'results' | 'voice'

interface PestSheetProps {
  zoneLabel: string
  onClose: () => void
  onLogged: (species: string, confidence: number, severity: Severity, audio: Blob | null) => void
}

export function PestSheet({ zoneLabel, onClose, onLogged }: PestSheetProps) {
  const [phase, setPhase] = useState<Phase>('results')
  const [selected, setSelected] = useState<number | null>(null)
  const [severity, setSeverity] = useState<Severity>('medium')

  const handleConfirm = () => {
    if (selected === null) return
    // Default severity to match the selected suggestion's risk
    const sugRisk = AI_SUGGESTIONS[selected].risk
    if (sugRisk === 'high' || sugRisk === 'medium' || sugRisk === 'low') {
      setSeverity(sugRisk)
    }
    setPhase('voice')
  }

  const handleLog = (audio: Blob | null) => {
    if (selected === null) return
    onLogged(AI_SUGGESTIONS[selected].species, AI_SUGGESTIONS[selected].confidence, severity, audio)
  }

  const confirmed = selected !== null ? AI_SUGGESTIONS[selected] : null

  return (
    <>
      {/* Backdrop */}
      <div
        className="sheet-backdrop"
        onClick={phase === 'results' ? onClose : undefined}
      />
      {/* Sheet */}
      <div className="sheet">
        <div className="sheet-handle" />
        <div className="sheet-scroll">
          {phase === 'results' && (
            <div className="fade-up">
              <div className="between" style={{ marginBottom: 4 }}>
                <div>
                  <span className="eyebrow">AI detected · top 3</span>
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: 21,
                      marginTop: 4,
                    }}
                  >
                    Confirm the species
                  </h3>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--mute)',
                    background: 'var(--canvas-soft)',
                    padding: '4px 10px',
                    borderRadius: 99,
                  }}
                >
                  {zoneLabel}
                </div>
              </div>

              <div className="stack" style={{ gap: 10, marginTop: 16 }}>
                {AI_SUGGESTIONS.map((s, i) => (
                  <SuggestionCard
                    key={s.species}
                    suggestion={s}
                    index={i}
                    selected={selected === i}
                    onSelect={() => setSelected(i)}
                  />
                ))}
              </div>

              <button className="btn-ghost btn" style={{ marginTop: 12, fontSize: 14 }}>
                None of these — enter manually
              </button>

              <div style={{ marginTop: 18 }}>
                <div className="eyebrow" style={{ marginBottom: 8 }}>Severity</div>
                <div className="segmented">
                  {(['low', 'medium', 'high'] as const).map((s) => (
                    <button
                      key={s}
                      className={severity === s ? 'on' : ''}
                      onClick={() => setSeverity(s)}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                className="btn btn-primary"
                style={{ marginTop: 20 }}
                disabled={selected === null}
                onClick={handleConfirm}
              >
                Confirm &amp; continue <Icon name="arrowRight" size={18} />
              </button>
            </div>
          )}

          {phase === 'voice' && confirmed && (
            <div className="fade-up">
              <span className="eyebrow">Step 2 of 2</span>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 21,
                  marginTop: 4,
                }}
              >
                Add a voice note
              </h3>
              <p style={{ color: 'var(--body)', fontSize: 14, marginTop: 4 }}>
                Optional — describe what you see. Max 30s.
              </p>

              {/* Confirmed species chip */}
              <div
                className="card-sage"
                style={{
                  marginTop: 16,
                  padding: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <Icon name="checkCircle" size={22} style={{ color: 'var(--positive)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{confirmed.commonName}</div>
                  <div className="latin" style={{ fontSize: 12.5 }}>{confirmed.latinName}</div>
                </div>
                <RiskPill risk={severity} />
              </div>

              <VoiceNoteRecorder onDone={handleLog} />
            </div>
          )}
        </div>
      </div>
    </>
  )
}
