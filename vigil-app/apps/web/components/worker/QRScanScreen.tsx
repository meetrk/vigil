'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from './icons'

interface QRScanScreenProps {
  zoneLabel: string
  onScanned: (tagCode: string) => void
  onBack: () => void
}

export function QRScanScreen({ zoneLabel, onScanned, onBack }: QRScanScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)
  const streamRef = useRef<MediaStream | null>(null)
  const [manualMode, setManualMode] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [cameraError, setCameraError] = useState(false)
  const [scanning, setScanning] = useState(true)

  useEffect(() => {
    let active = true

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        })
        streamRef.current = stream
        if (videoRef.current && active) {
          videoRef.current.srcObject = stream
          videoRef.current.play()
          tick()
        }
      } catch {
        if (active) setCameraError(true)
      }
    }

    async function tick() {
      if (!active) return
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas || video.readyState < 2) {
        rafRef.current = requestAnimationFrame(tick)
        return
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      ctx.drawImage(video, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

      try {
        const jsQR = (await import('jsqr')).default
        const code = jsQR(imageData.data, imageData.width, imageData.height)
        if (code?.data && active) {
          setScanning(false)
          onScanned(normalise(code.data))
          return
        }
      } catch {}

      rafRef.current = requestAnimationFrame(tick)
    }

    startCamera()
    return () => {
      active = false
      cancelAnimationFrame(rafRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [onScanned])

  function normalise(raw: string) {
    // Accept bare numbers like "1", "01" → "VIGIL-ROW-01"
    const num = raw.trim()
    if (/^\d+$/.test(num)) {
      return `VIGIL-ROW-${num.padStart(2, '0')}`
    }
    return raw.trim().toUpperCase()
  }

  function handleManualSubmit() {
    const val = manualInput.trim()
    if (!val) return
    onScanned(normalise(val))
  }

  return (
    <div className="screen dark fade-enter" style={{ background: '#000' }}>
      {/* Header */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 14px)',
          paddingLeft: 16,
          paddingRight: 16,
          paddingBottom: 10,
          background: 'linear-gradient(to bottom, rgba(0,0,0,.7) 0%, transparent 100%)',
        }}
      >
        <div className="nav-head" style={{ gap: 12 }}>
          <button className="iconbtn" onClick={onBack} style={{ color: '#fff', background: 'rgba(255,255,255,.12)' }}>
            <Icon name="arrowLeft" size={18} />
          </button>
          <div>
            <div className="eyebrow" style={{ color: 'rgba(255,255,255,.5)' }}>Scanning for</div>
            <div className="nav-head title" style={{ color: '#fff', fontSize: 17 }}>{zoneLabel}</div>
          </div>
        </div>
      </div>

      {/* Camera */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{ flex: 1, width: '100%', objectFit: 'cover', display: cameraError ? 'none' : 'block', minHeight: 0 }}
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {cameraError && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'rgba(255,255,255,.4)',
            fontSize: 14,
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <Icon name="bug" size={32} />
          <span>Camera unavailable</span>
        </div>
      )}

      {/* Viewfinder overlay */}
      {!cameraError && scanning && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ position: 'relative', width: 220, height: 220 }}>
            {/* Corner brackets */}
            {[
              { top: 0, left: 0, borderTop: '3px solid #9fe870', borderLeft: '3px solid #9fe870' },
              { top: 0, right: 0, borderTop: '3px solid #9fe870', borderRight: '3px solid #9fe870' },
              { bottom: 0, left: 0, borderBottom: '3px solid #9fe870', borderLeft: '3px solid #9fe870' },
              { bottom: 0, right: 0, borderBottom: '3px solid #9fe870', borderRight: '3px solid #9fe870' },
            ].map((s, i) => (
              <div key={i} style={{ position: 'absolute', width: 24, height: 24, borderRadius: 2, ...s }} />
            ))}
            {/* Scan line */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                height: 2,
                background: 'linear-gradient(90deg, transparent, #9fe870, transparent)',
                animation: 'scanLine 1.8s ease-in-out infinite',
                boxShadow: '0 0 8px #9fe870',
              }}
            />
          </div>
        </div>
      )}

      {/* Bottom panel */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(14,15,12,.92)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px 24px 0 0',
          padding: '20px 24px 32px',
        }}
      >
        {!manualMode ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'rgba(255,255,255,.55)', fontSize: 14, marginBottom: 18 }}>
              Point at the QR code on the row pole
            </p>
            <button
              className="btn btn-ghost"
              style={{ color: '#9fe870', fontSize: 15, width: '100%' }}
              onClick={() => setManualMode(true)}
            >
              Enter row number manually
            </button>
          </div>
        ) : (
          <div>
            <div className="eyebrow" style={{ color: 'rgba(255,255,255,.4)', marginBottom: 12 }}>
              Enter row number or tag
            </div>
            <input
              className="input"
              style={{
                background: 'rgba(255,255,255,.1)',
                border: '1px solid rgba(255,255,255,.2)',
                color: '#fff',
                fontSize: 22,
                fontFamily: 'monospace',
                textAlign: 'center',
                letterSpacing: '.06em',
              }}
              placeholder="e.g. 1  or  VIGIL-ROW-01"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
              autoFocus
            />
            <button
              className="btn btn-primary"
              style={{ marginTop: 14 }}
              disabled={!manualInput.trim()}
              onClick={handleManualSubmit}
            >
              Confirm Row <Icon name="arrowRight" size={18} />
            </button>
            <button
              className="btn btn-ghost"
              style={{ color: 'rgba(255,255,255,.4)', marginTop: 6 }}
              onClick={() => setManualMode(false)}
            >
              Back to scanner
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scanLine {
          0% { top: 10px; }
          50% { top: calc(100% - 12px); }
          100% { top: 10px; }
        }
      `}</style>
    </div>
  )
}
