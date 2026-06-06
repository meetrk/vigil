import Link from 'next/link'

export default function LandingPage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#004C22',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '32px',
        padding: '40px 24px',
        fontFamily: '"Inter", system-ui, sans-serif',
      }}
    >
      {/* Logo */}
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 20,
            background: '#9fe870',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            fontSize: 36,
          }}
        >
          🌿
        </div>
        <h1
          style={{
            fontFamily: '"Manrope", system-ui, sans-serif',
            fontWeight: 800,
            fontSize: 52,
            letterSpacing: '-0.03em',
            color: '#ffffff',
            margin: 0,
            lineHeight: 1,
          }}
        >
          Vigil
        </h1>
        <p
          style={{
            fontSize: 18,
            color: '#9fe870',
            marginTop: 12,
            fontWeight: 500,
            letterSpacing: '0.04em',
          }}
        >
          Scout. Track. Treat.
        </p>
        <p
          style={{
            fontSize: 15,
            color: 'rgba(255,255,255,0.55)',
            marginTop: 8,
            maxWidth: 360,
          }}
        >
          Greenhouse pest detection — from field observation to treatment task in seconds.
        </p>
      </div>

      {/* Role selector */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          width: '100%',
          maxWidth: 340,
        }}
      >
        <Link
          href="/dashboard"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            background: '#9fe870',
            color: '#0e0f0c',
            borderRadius: 16,
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: 17,
            transition: 'background 0.15s',
          }}
        >
          <span>
            <span style={{ fontSize: 22, marginRight: 12 }}>🖥</span>
            Leader Dashboard
          </span>
          <span style={{ fontSize: 20, opacity: 0.7 }}>→</span>
        </Link>

        <Link
          href="/worker"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            background: 'rgba(255,255,255,0.10)',
            color: '#ffffff',
            borderRadius: 16,
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: 17,
            border: '1.5px solid rgba(255,255,255,0.18)',
          }}
        >
          <span>
            <span style={{ fontSize: 22, marginRight: 12 }}>📱</span>
            Worker App
          </span>
          <span style={{ fontSize: 20, opacity: 0.7 }}>→</span>
        </Link>
      </div>

      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', marginTop: 8 }}>
        Demo mode — no authentication required
      </p>
    </main>
  )
}
