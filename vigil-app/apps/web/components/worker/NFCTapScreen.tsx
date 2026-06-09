'use client'

import { useState } from 'react'
import { Icon } from './icons'

interface NFCTapScreenProps {
  zoneLabel: string
  onConfirmed: () => void
  onBack: () => void
}

export function NFCTapScreen({ zoneLabel, onConfirmed, onBack }: NFCTapScreenProps) {
  const [manualMode, setManualMode] = useState(false)
  const [input, setInput] = useState('')
  const [tapped, setTapped] = useState(false)

  function handleManualSubmit() {
    const val = input.trim()
    if (!val) return
    setTapped(true)
    setTimeout(onConfirmed, 600)
  }

  function handleSimTap() {
    setTapped(true)
    setTimeout(onConfirmed, 700)
  }

  return (
    <div className="screen dark fade-enter" style={{ background: '#0a120c' }}>
      {/* Header */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20,
        paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)',
        paddingLeft: 16, paddingRight: 16, paddingBottom: 10,
        background: 'linear-gradient(to bottom, rgba(0,0,0,.6) 0%, transparent 100%)',
      }}>
        <div className="nav-head" style={{ gap: 12 }}>
          <button className="iconbtn" onClick={onBack}
            style={{ color: '#fff', background: 'rgba(255,255,255,.12)' }}>
            <Icon name="arrowLeft" size={18} />
          </button>
          <div>
            <div className="eyebrow" style={{ color: 'rgba(255,255,255,.45)' }}>Navigate to</div>
            <div style={{ color: '#fff', fontWeight: 800, fontSize: 17 }}>{zoneLabel}</div>
          </div>
        </div>
      </div>

      {/* NFC animation */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 28,
      }}>
        <div style={{ position: 'relative', width: 140, height: 140 }}>
          {/* Ripple rings */}
          {[0, 1, 2].map((i) => (
            <div key={i} style={{
              position: 'absolute', inset: 0, borderRadius: 99,
              border: `2px solid rgba(159,232,112,${tapped ? 0.9 : 0.35})`,
              transform: `scale(${1 + i * 0.28})`,
              animation: tapped ? 'none' : `nfcPulse 2s ease-out ${i * 0.4}s infinite`,
              transition: 'all .3s',
            }} />
          ))}
          {/* Phone icon */}
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 99,
            background: tapped ? 'rgba(159,232,112,.25)' : 'rgba(159,232,112,.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background .3s',
          }}>
            <svg viewBox="0 0 24 24" fill="none" stroke={tapped ? '#9fe870' : 'rgba(159,232,112,.7)'}
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width={48} height={48}>
              <rect x="5" y="2" width="14" height="20" rx="2" />
              <path d="M12 18h.01" />
            </svg>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <div style={{
            color: tapped ? '#9fe870' : '#fff',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22,
            transition: 'color .3s',
          }}>
            {tapped ? 'Tag confirmed ✓' : 'Tap NFC tag'}
          </div>
          <div style={{ color: 'rgba(255,255,255,.4)', fontSize: 14, marginTop: 6 }}>
            {tapped ? `Starting walk for ${zoneLabel}…` : `Hold phone near the tag on ${zoneLabel}`}
          </div>
        </div>

        {/* Demo tap button */}
        {!tapped && (
          <button
            onClick={handleSimTap}
            style={{
              marginTop: 8, padding: '14px 32px',
              background: 'rgba(159,232,112,.15)',
              border: '1.5px solid rgba(159,232,112,.4)',
              borderRadius: 'var(--r-pill)',
              color: '#9fe870', fontWeight: 700, fontSize: 15, cursor: 'pointer',
            }}
          >
            Simulate NFC tap
          </button>
        )}
      </div>

      {/* Bottom panel */}
      {!tapped && (
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'rgba(14,15,12,.92)', backdropFilter: 'blur(20px)',
          borderRadius: '24px 24px 0 0', padding: '20px 24px 32px',
        }}>
          {!manualMode ? (
            <button className="btn btn-ghost"
              style={{ color: 'rgba(255,255,255,.4)', width: '100%' }}
              onClick={() => setManualMode(true)}>
              Enter row number manually
            </button>
          ) : (
            <div>
              <div className="eyebrow" style={{ color: 'rgba(255,255,255,.4)', marginBottom: 12 }}>
                Row number or tag code
              </div>
              <input
                className="input"
                style={{
                  background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.2)',
                  color: '#fff', fontSize: 22, fontFamily: 'monospace',
                  textAlign: 'center', letterSpacing: '.06em',
                }}
                placeholder="e.g. 1  or  VIGIL-ROW-01"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                autoFocus
              />
              <button className="btn btn-primary" style={{ marginTop: 14 }}
                disabled={!input.trim()} onClick={handleManualSubmit}>
                Confirm Row <Icon name="arrowRight" size={18} />
              </button>
              <button className="btn btn-ghost"
                style={{ color: 'rgba(255,255,255,.4)', marginTop: 6 }}
                onClick={() => setManualMode(false)}>
                Back
              </button>
            </div>
          )}
        </div>
      )}

      <style>{`
        @keyframes nfcPulse {
          0%   { opacity: 0.6; transform: scale(var(--s, 1)); }
          60%  { opacity: 0.15; transform: scale(calc(var(--s, 1) * 1.18)); }
          100% { opacity: 0; transform: scale(calc(var(--s, 1) * 1.3)); }
        }
      `}</style>
    </div>
  )
}
