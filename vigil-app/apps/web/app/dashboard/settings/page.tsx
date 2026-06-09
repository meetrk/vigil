'use client'

import { useState } from 'react'
import { Icon } from '@/components/dashboard/Icons'
import { Toast } from '@/components/dashboard/Toast'
import { ComingSoonButton } from '@/components/dashboard/ComingSoonButton'

const WORKERS = [
  { id: 'anna',  name: 'Anna K.',   initials: 'AK', online: true,  rows: 38 },
  { id: 'boris', name: 'Boris M.',  initials: 'BM', online: true,  rows: 27 },
  { id: 'lena',  name: 'Lena V.',   initials: 'LV', online: true,  rows: 19 },
  { id: 'tomas', name: 'Tomáš R.',  initials: 'TR', online: false, rows: 0  },
]

const TABS: [string, string][] = [
  ['farm',          'Farm'],
  ['workers',       'Workers'],
  ['greenhouses',   'Greenhouses'],
  ['notifications', 'Notifications'],
  ['account',       'Account'],
]

const NOTIF_TOGGLES: [string, boolean][] = [
  ['New high-severity detections',          true],
  ['Task completed by a worker',            true],
  ['Forecast threshold within 7 days',      true],
  ['Daily morning summary email',           false],
]

export default function SettingsPage() {
  const [tab, setTab]       = useState('farm')
  const [threshold, setThreshold] = useState(80)
  const [toggles, setToggles]     = useState(NOTIF_TOGGLES.map(([, v]) => v))
  const [workers, setWorkers]     = useState(WORKERS)
  const [toast, setToast]         = useState<string | null>(null)

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <div className="page-title">Settings</div>
          <div className="page-sub">Configure your farm, team, and alert thresholds.</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '208px 1fr', gap: 24, alignItems: 'start' }}>
        {/* sidebar tabs */}
        <div className="card" style={{ padding: 8 }}>
          {TABS.map(([k, lbl]) => (
            <button
              key={k}
              className={'settings-tab' + (tab === k ? ' active' : '')}
              onClick={() => setTab(k)}
            >
              {lbl}
            </button>
          ))}
        </div>

        {/* content */}
        <div className="card" style={{ padding: 28 }}>

          {tab === 'farm' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 460 }}>
              <div className="sec-title" style={{ fontSize: 18 }}>Farm details</div>
              <div className="field">
                <label>Farm name</label>
                <input className="input" defaultValue="Hofgut Grünwald" />
              </div>
              <div className="field">
                <label>Address</label>
                <input className="input" defaultValue="Gärtnerweg 14, 82319 Starnberg, Germany" />
              </div>
              <div className="field">
                <label>Greenhouses</label>
                <input className="input" defaultValue="3" style={{ maxWidth: 120 }} />
              </div>
              <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => setToast('Farm details saved')}>
                Save changes
              </button>
            </div>
          )}

          {tab === 'workers' && (
            <div>
              <div className="sec-head" style={{ marginBottom: 16 }}>
                <div className="sec-title" style={{ fontSize: 18 }}>Workers</div>
                <ComingSoonButton className="btn btn-primary btn-sm" reason="Email invites coming soon">
                  <Icon name="plus" size={15} /> Invite by email
                </ComingSoonButton>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {workers.length === 0 && (
                  <div style={{ fontSize: 13.5, color: 'var(--mute)', padding: '8px 2px' }}>No workers on the team.</div>
                )}
                {workers.map((w) => (
                  <div
                    key={w.id}
                    className="zone-list-row"
                    style={{ cursor: 'default', border: '1px solid var(--border)' }}
                  >
                    <div className="zl-left">
                      <span className="tb-avatar">{w.initials}</span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{w.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--mute)' }}>
                          {w.online
                            ? `Online · ${w.rows} rows scouted today`
                            : 'Offline'}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="pill pill-neutral">Worker</span>
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--negative)' }}
                        onClick={() => {
                          setWorkers((ws) => ws.filter((x) => x.id !== w.id))
                          setToast(`${w.name} removed from the team`)
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'greenhouses' && (
            <div>
              <div className="sec-title" style={{ fontSize: 18, marginBottom: 16 }}>
                Greenhouses
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {([
                  ['Greenhouse A', '42 rows', 'Summer 2026', true],
                  ['Greenhouse B', '38 rows', 'Summer 2026', false],
                  ['Greenhouse C', '—',       'Not configured', false],
                ] as [string, string, string, boolean][]).map(([n, r, s, act], i) => (
                  <div
                    key={i}
                    className="zone-list-row"
                    style={{ cursor: 'default', border: '1px solid var(--border)' }}
                  >
                    <div className="zl-left">
                      <span
                        className="zl-tag"
                        style={{ background: act ? 'var(--ink-deep)' : 'var(--mute)' }}
                      >
                        <Icon name="building" size={16} />
                      </span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{n}</div>
                        <div style={{ fontSize: 12, color: 'var(--mute)' }}>{r} · {s}</div>
                      </div>
                    </div>
                    {act
                      ? <span className="pill pill-low"><span className="pdot" />Active</span>
                      : <ComingSoonButton className="btn btn-secondary btn-sm" reason="Greenhouse configuration coming soon">Configure</ComingSoonButton>}
                  </div>
                ))}
                <div style={{ alignSelf: 'flex-start', marginTop: 6 }}>
                  <ComingSoonButton className="btn btn-tertiary" reason="Adding greenhouses coming soon">
                    <Icon name="plus" size={15} /> Add greenhouse
                  </ComingSoonButton>
                </div>
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div style={{ maxWidth: 480 }}>
              <div className="sec-title" style={{ fontSize: 18, marginBottom: 16 }}>Alert thresholds</div>
              <div className="field" style={{ marginBottom: 18 }}>
                <label>Alert me when any zone reaches risk score</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <input
                    type="range" min={50} max={100} value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    style={{ flex: 1, accentColor: 'var(--ink-deep)' }}
                  />
                  <span className="mono" style={{ fontWeight: 700, fontSize: 15, width: 36 }}>
                    {threshold}+
                  </span>
                </div>
              </div>
              {NOTIF_TOGGLES.map(([lbl], i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '13px 0', borderTop: '1px solid var(--border)',
                  }}
                >
                  <span style={{ fontSize: 14 }}>{lbl}</span>
                  <span
                    onClick={() => setToggles((t) => t.map((v, j) => j === i ? !v : v))}
                    style={{
                      width: 42, height: 24, borderRadius: 99,
                      background: toggles[i] ? 'var(--primary)' : 'var(--border-strong)',
                      position: 'relative', cursor: 'pointer', flexShrink: 0,
                    }}
                  >
                    <span style={{
                      position: 'absolute', top: 2, left: toggles[i] ? 20 : 2,
                      width: 20, height: 20, borderRadius: 99, background: '#fff',
                      transition: 'left .16s', boxShadow: '0 1px 4px rgba(0,0,0,0.14)',
                    }} />
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === 'account' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 460 }}>
              <div className="sec-title" style={{ fontSize: 18 }}>Account</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="tb-avatar" style={{ width: 56, height: 56, fontSize: 20 }}>LE</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>Leader</div>
                  <div style={{ fontSize: 13, color: 'var(--mute)' }}>leader@hofgut-gruenwald.de</div>
                </div>
              </div>
              <div className="field"><label>Display name</label><input className="input" defaultValue="Leader" /></div>
              <div className="field"><label>Email</label><input className="input" defaultValue="leader@hofgut-gruenwald.de" /></div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-primary" onClick={() => setToast('Account updated')}>Save</button>
                <ComingSoonButton className="btn btn-tertiary" reason="Sign-out coming soon" style={{ color: 'var(--negative)', borderColor: 'var(--negative)' }}>
                  <Icon name="signout" size={16} /> Sign out
                </ComingSoonButton>
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  )
}
