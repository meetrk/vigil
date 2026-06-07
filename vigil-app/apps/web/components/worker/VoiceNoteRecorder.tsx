'use client'

import { useState, useEffect, useRef } from 'react'
import { Icon } from './icons'

type RecState = 'idle' | 'recording' | 'recorded'

interface VoiceNoteRecorderProps {
  onDone: (recorded: boolean) => void
}

export function VoiceNoteRecorder({ onDone }: VoiceNoteRecorderProps) {
  const [recState, setRecState] = useState<RecState>('idle')
  const [recSecs, setRecSecs] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (recState !== 'recording') {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => setRecSecs((s) => s + 1), 1000)
    // Auto-stop at 30s
    const autoStop = setTimeout(() => {
      setRecState('recorded')
    }, 30_000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      clearTimeout(autoStop)
    }
  }, [recState])

  const fmt = (s: number) => `0:${String(s).padStart(2, '0')}`

  const waveHeights = [8, 16, 11, 22, 14, 26, 18, 30, 20, 12, 24, 16, 28, 14, 20, 10, 22, 16, 12, 18]

  return (
    <div style={{ marginTop: 22, textAlign: 'center' }}>
      {recState === 'idle' && (
        <button
          onClick={() => { setRecState('recording'); setRecSecs(0) }}
          style={{
            width: 84,
            height: 84,
            borderRadius: '50%',
            border: 'none',
            background: 'var(--negative)',
            color: '#fff',
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto',
          }}
          aria-label="Start recording"
        >
          <Icon name="mic" size={30} stroke={2} />
        </button>
      )}

      {recState === 'recording' && (
        <div className="center-col" style={{ gap: 14 }}>
          <button
            className="rec-ring"
            onClick={() => setRecState('recorded')}
            style={{
              width: 84,
              height: 84,
              borderRadius: '50%',
              border: 'none',
              background: 'var(--negative)',
              color: '#fff',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
            aria-label="Stop recording"
          >
            <span style={{ width: 26, height: 26, borderRadius: 6, background: '#fff' }} />
          </button>
          <span className="mono" style={{ color: 'var(--negative)', fontWeight: 700, fontSize: 18 }}>
            {fmt(recSecs)}
          </span>
          <span style={{ fontSize: 12.5, color: 'var(--mute)' }}>Tap to stop</span>
        </div>
      )}

      {recState === 'recorded' && (
        <>
          <div
            className="card-sage fade-up"
            style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}
          >
            <button
              style={{
                width: 44,
                height: 44,
                flex: '0 0 44px',
                borderRadius: '50%',
                border: 'none',
                background: 'var(--primary)',
                color: 'var(--on-primary)',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
              aria-label="Play recording"
            >
              <Icon name="play" size={18} fill="currentColor" stroke={0} />
            </button>
            <div className="wave" style={{ flex: 1 }}>
              {waveHeights.map((h, i) => (
                <i key={i} style={{ height: h }} />
              ))}
            </div>
            <span className="mono" style={{ fontSize: 13, color: 'var(--body)', fontWeight: 600 }}>
              {fmt(recSecs)}
            </span>
          </div>
          <button
            className="btn-ghost btn"
            style={{ marginTop: 10, fontSize: 13 }}
            onClick={() => setRecState('idle')}
          >
            Re-record
          </button>
        </>
      )}

      <button
        className="btn btn-primary"
        style={{ marginTop: 24 }}
        onClick={() => onDone(recState === 'recorded')}
      >
        {recState === 'recorded' ? 'Log & continue' : 'Skip — log & continue'}
        <Icon name="arrowRight" size={18} />
      </button>
    </div>
  )
}
