'use client'

import { useRef, useState } from 'react'
import { Icon } from './icons'
import type { Zone } from '@vigil/types'

interface LiveWalkScreenProps {
  zone: Zone
  onBack: () => void
  onFlag: (photo?: { uri: string; file: File }) => void
}

export function LiveWalkScreen({ zone, onBack, onFlag }: LiveWalkScreenProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState(0)
  const [plantsChecked, setPlantsChecked] = useState(0)

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const uri = URL.createObjectURL(file)
    onFlag({ uri, file })
    // reset so same file can be selected again
    e.target.value = ''
  }

  return (
    <div
      className="screen fade-enter"
      style={{
        background: '#0a1a0c',
        color: '#fff',
      }}
    >
      {/* Top bar */}
      <div
        style={{
          padding: '10px 16px 8px',
          borderBottom: '1px solid rgba(255,255,255,.07)',
        }}
      >
        <div className="nav-head" style={{ gap: 10 }}>
          <button
            className="iconbtn"
            onClick={onBack}
            style={{ background: 'rgba(255,255,255,.1)', color: '#fff' }}
          >
            <Icon name="arrowLeft" size={18} />
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#fff' }}>{zone.label}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', fontFamily: 'monospace' }}>
              {zone.tag_code}
            </div>
          </div>
          <button
            className="iconbtn"
            onClick={() => onFlag()}
            style={{ background: 'rgba(159,232,112,.15)', color: '#9fe870' }}
            title="Flag detection without photo"
          >
            <Icon name="flag" size={18} />
          </button>
        </div>

        {/* Progress bar */}
        <div style={{ marginTop: 10, padding: '0 4px' }}>
          <div
            style={{
              height: 5,
              borderRadius: 99,
              background: 'rgba(255,255,255,.1)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progress}%`,
                background: '#9fe870',
                borderRadius: 99,
                transition: 'width .4s ease',
              }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 5,
              fontSize: 11,
              color: 'rgba(255,255,255,.3)',
            }}
          >
            <span>{progress}% walked</span>
            <button
              style={{
                background: 'none',
                border: 'none',
                color: '#9fe870',
                fontSize: 11,
                cursor: 'pointer',
                padding: 0,
              }}
              onClick={() => setProgress((p) => Math.min(100, p + 10))}
            >
              +10%
            </button>
          </div>
        </div>
      </div>

      {/* Camera preview area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          color: 'rgba(255,255,255,.2)',
          fontSize: 13,
          padding: 24,
        }}
      >
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: 24,
            background: 'rgba(159,232,112,.06)',
            border: '1.5px dashed rgba(159,232,112,.2)',
            display: 'grid',
            placeItems: 'center',
            color: 'rgba(159,232,112,.4)',
          }}
        >
          <Icon name="camera" size={32} />
        </div>
        <span style={{ marginTop: 6 }}>Tap camera to photograph a pest</span>
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,.12)' }}>
          or tap ⚑ to flag without a photo
        </span>
      </div>

      {/* Stats strip */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          padding: '12px 20px',
          borderTop: '1px solid rgba(255,255,255,.06)',
          fontSize: 12,
          color: 'rgba(255,255,255,.35)',
        }}
      >
        <span>📍 {zone.label}</span>
        <button
          style={{ background: 'none', border: 'none', color: 'rgba(159,232,112,.5)', fontSize: 12, cursor: 'pointer' }}
          onClick={() => setPlantsChecked((n) => n + 1)}
        >
          🌱 {plantsChecked} checked
        </button>
      </div>

      {/* Bottom control bar */}
      <div
        style={{
          padding: '16px 24px 28px',
          background: 'rgba(14,15,12,.95)',
          borderTop: '1px solid rgba(255,255,255,.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
        }}
      >
        {/* Gallery placeholder */}
        <button
          className="iconbtn"
          style={{ width: 48, height: 48, background: 'rgba(255,255,255,.08)', color: 'rgba(255,255,255,.5)' }}
        >
          <Icon name="image" size={20} />
        </button>

        {/* Camera shutter */}
        <button
          onClick={() => fileRef.current?.click()}
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: '#9fe870',
            border: '4px solid rgba(255,255,255,.15)',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            color: '#0e0f0c',
            boxShadow: '0 0 20px rgba(159,232,112,.3)',
          }}
        >
          <Icon name="camera" size={28} />
        </button>

        {/* Flag detection */}
        <button
          className="iconbtn"
          onClick={() => onFlag()}
          style={{ width: 48, height: 48, background: 'rgba(255,255,255,.08)', color: 'rgba(255,255,255,.5)' }}
        >
          <Icon name="flag" size={20} />
        </button>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handlePhoto}
      />
    </div>
  )
}
