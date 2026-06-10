'use client'

import { useState, useEffect, useRef } from 'react'
import { Icon } from './icons'

type RecState = 'idle' | 'recording' | 'recorded'

interface VoiceNoteRecorderProps {
  /**
   * Fires when the user taps "Log & continue".
   * `audioBlob` is non-null when the user actually recorded something.
   */
  onDone: (audioBlob: Blob | null) => void
}

export function VoiceNoteRecorder({ onDone }: VoiceNoteRecorderProps) {
  const [recState, setRecState] = useState<RecState>('idle')
  const [recSecs, setRecSecs] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const blobRef = useRef<Blob | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const previewUrlRef = useRef<string | null>(null)

  useEffect(() => {
    if (recState !== 'recording') {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => setRecSecs((s) => s + 1), 1000)
    const autoStop = setTimeout(() => stopRecording(), 30_000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      clearTimeout(autoStop)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recState])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  async function startRecording() {
    setError(null)
    setRecSecs(0)
    chunksRef.current = []
    blobRef.current = null
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      recorderRef.current = rec
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        blobRef.current = blob
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = URL.createObjectURL(blob)
        streamRef.current?.getTracks().forEach((t) => t.stop())
        streamRef.current = null
        setRecState('recorded')
      }
      rec.start()
      setRecState('recording')
    } catch (err) {
      console.warn('Mic permission denied or unavailable', err)
      setError('Mic not available — you can skip the voice note.')
    }
  }

  function stopRecording() {
    const rec = recorderRef.current
    if (rec && rec.state !== 'inactive') rec.stop()
  }

  function reset() {
    blobRef.current = null
    chunksRef.current = []
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
    setRecSecs(0)
    setRecState('idle')
  }

  const fmt = (s: number) => `0:${String(s).padStart(2, '0')}`
  const waveHeights = [8, 16, 11, 22, 14, 26, 18, 30, 20, 12, 24, 16, 28, 14, 20, 10, 22, 16, 12, 18]

  return (
    <div style={{ marginTop: 22, textAlign: 'center' }}>
      {recState === 'idle' && (
        <button
          onClick={startRecording}
          style={{
            width: 84, height: 84, borderRadius: '50%', border: 'none',
            background: 'var(--negative)', color: '#fff', cursor: 'pointer',
            display: 'grid', placeItems: 'center', margin: '0 auto',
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
            onClick={stopRecording}
            style={{
              width: 84, height: 84, borderRadius: '50%', border: 'none',
              background: 'var(--negative)', color: '#fff', cursor: 'pointer',
              display: 'grid', placeItems: 'center',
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
            <audio
              controls
              src={previewUrlRef.current ?? undefined}
              style={{ width: 44, height: 44, flex: '0 0 44px' }}
              aria-label="Play recording"
            />
            <div className="wave" style={{ flex: 1 }}>
              {waveHeights.map((h, i) => <i key={i} style={{ height: h }} />)}
            </div>
            <span className="mono" style={{ fontSize: 13, color: 'var(--body)', fontWeight: 600 }}>
              {fmt(recSecs)}
            </span>
          </div>
          <button className="btn-ghost btn" style={{ marginTop: 10, fontSize: 13 }} onClick={reset}>
            Re-record
          </button>
        </>
      )}

      {error && (
        <div style={{ marginTop: 10, fontSize: 12.5, color: 'var(--negative)' }}>{error}</div>
      )}

      <button
        className="btn btn-primary"
        style={{ marginTop: 24 }}
        onClick={() => onDone(blobRef.current)}
      >
        {blobRef.current ? 'Log & continue' : 'Skip — log & continue'}
        <Icon name="arrowRight" size={18} />
      </button>
    </div>
  )
}
