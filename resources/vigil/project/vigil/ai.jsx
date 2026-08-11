/* ============================================================
   Vigil v2 — AI Assistant + Ask an Expert
   ============================================================ */
const { useState: useStateAI, useEffect: useEffectAI, useRef: useRefAI } = React;

/* ---------- render a canned answer object into a bubble ---------- */
function AnswerBubble({ a, app, onExpert }) {
  const bold = (s) => {
    const parts = s.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((p, i) => p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <React.Fragment key={i}>{p}</React.Fragment>);
  };
  return (
    <div className="ai-bubble">
      {a.title && <span className="ai-title">{a.title}</span>}
      {a.body && <div>{bold(a.body)}</div>}
      {a.bullets && <ul>{a.bullets.map((b, i) => <li key={i}>{bold(b)}</li>)}</ul>}
      {a.note && <div className="ai-note">{bold(a.note)}</div>}
      {a.cta && (
        <div className="ai-cta">
          {a.cta.action === "task" && <button className="btn btn-primary btn-sm" onClick={() => app.openComposer({ zone: a.cta.zone, pest: a.cta.pest, product: a.cta.product })}>{a.cta.label}</button>}
          {a.cta.action === "nav" && <button className="btn btn-secondary btn-sm" onClick={() => app.navigate(a.cta.route)}>{a.cta.label}</button>}
          {a.cta.action === "expert" && <button className="btn btn-primary btn-sm" onClick={onExpert}><Icon name="users" size={15} /> {a.cta.label}</button>}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   AI Assistant card (used on Overview + Inputs)
   ============================================================ */
function AIAssistant({ app, compact, seedMsgs, onClose }) {
  const V = window.VIGIL;
  const [msgs, setMsgs] = useStateAI(seedMsgs || [
    { who: "bot", a: { title: "Hi, I'm your Vigil assistant", body: "Ask me anything about pests, treatments, pesticide limits, or greenhouse climate. I read your live data.", } },
  ]);
  const [typing, setTyping] = useStateAI(false);
  const [val, setVal] = useStateAI("");
  const bodyRef = useRefAI();

  useEffectAI(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs, typing]);

  function ask(text) {
    const q = (text != null ? text : val).trim();
    if (!q) return;
    setVal("");
    setMsgs((m) => [...m, { who: "user", text: q }]);
    setTyping(true);
    setTimeout(() => {
      const a = V.aiAnswer(q);
      setTyping(false);
      setMsgs((m) => [...m, { who: "bot", a }]);
    }, 750 + Math.random() * 500);
  }

  return (
    <div className="card ai-card" style={{ height: compact ? 460 : "100%" }}>
      <div className="ai-head">
        <span className="ai-orb"><Icon name="sparkle" size={19} /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 16, color: "var(--head)" }}>AI Assistant</div>
          <div style={{ fontSize: 12, color: "var(--mute)" }}>Pest &amp; pesticide guidance</div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => app.openExpert()}><Icon name="users" size={15} /> Ask an Expert</button>
        {onClose && <button className="panel-close" onClick={onClose} style={{ marginLeft: 2 }}><Icon name="close" /></button>}
      </div>

      <div className="ai-body" ref={bodyRef}>
        {msgs.map((m, i) => (
          <div key={i} className={"ai-msg " + (m.who === "user" ? "user" : "bot")}>
            <span className={"ai-mini-avatar " + (m.who === "user" ? "user" : "bot")}>
              {m.who === "user" ? "You" : <Icon name="sparkle" size={16} />}
            </span>
            {m.who === "user" ? <div className="ai-bubble">{m.text}</div> : <AnswerBubble a={m.a} app={app} onExpert={() => app.openExpert()} />}
          </div>
        ))}
        {typing && (
          <div className="ai-msg bot">
            <span className="ai-mini-avatar bot"><Icon name="sparkle" size={16} /></span>
            <div className="ai-bubble"><div className="ai-typing"><i></i><i></i><i></i></div></div>
          </div>
        )}
        {msgs.length <= 1 && (
          <div style={{ marginTop: 4 }}>
            <div className="eyebrow" style={{ marginBottom: 9 }}>Try asking</div>
            <div className="ai-suggest">
              {V.AI_SUGGESTIONS.slice(0, compact ? 3 : 5).map((s, i) => <span key={i} className="chip" onClick={() => ask(s)}>{s}</span>)}
            </div>
          </div>
        )}
      </div>

      <div className="ai-foot">
        <div className="ai-input-wrap">
          <input placeholder="Ask about a pest or pesticide…" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") ask(); }} />
          <button className="ai-send" disabled={!val.trim()} onClick={() => ask()}><Icon name="arrowright" size={18} /></button>
        </div>
        <div className="ai-disclaimer">AI Assistant can make mistakes. Verify before applying treatments.</div>
      </div>
    </div>
  );
}

/* ============================================================
   Ask an Expert modal
   ============================================================ */
function AskExpertModal({ initial, onClose, onSent }) {
  const V = window.VIGIL;
  const [step, setStep] = useStateAI(0);
  const [expert, setExpert] = useStateAI(null);
  const [zone, setZone] = useStateAI(initial && initial.zone ? String(initial.zone) : "");
  const [desc, setDesc] = useStateAI("");
  const [urgency, setUrgency] = useStateAI("normal");
  const [photo, setPhoto] = useStateAI(false);
  const [over, setOver] = useStateAI(false);
  const fileRef = useRefAI();

  useEffectAI(() => { const h = (e) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, []);

  const canSend = expert && zone;
  function send() {
    setStep(1);
    setTimeout(() => { onSent(expert); }, 1400);
  }

  if (step === 1) {
    const e = V.EXPERTS.find((x) => x.id === expert);
    return (
      <div className="modal-scrim" onClick={onClose}>
        <div className="modal" onClick={(ev) => ev.stopPropagation()}>
          <div className="modal-body" style={{ alignItems: "center", textAlign: "center", padding: "44px 36px" }}>
            <div style={{ width: 64, height: 64, borderRadius: 20, background: "var(--primary-soft)", display: "grid", placeItems: "center", marginBottom: 6 }}>
              <Icon name="check" size={32} />
            </div>
            <div className="modal-title">Sent to {e.name}</div>
            <p style={{ fontSize: 14, color: "var(--body)", maxWidth: 360, lineHeight: 1.5 }}>
              Your case for <b>Row {zone}</b> is with {e.field.toLowerCase()} expert {e.name}. You'll get a notification when they reply — typically {e.eta}.
            </p>
            <button className="btn btn-primary" onClick={onClose} style={{ marginTop: 8 }}>Done</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="modal-title">Ask an Expert</div>
            <div style={{ fontSize: 13, color: "var(--mute)", marginTop: 3 }}>Not sure what the pest is? Send the case to a plant-health specialist.</div>
          </div>
          <button className="panel-close" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="modal-body">
          <div className="field">
            <label>Upload a photo of the unknown pest / symptom</label>
            <div className={"dropzone" + (over ? " over" : "")} onClick={() => fileRef.current && fileRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); setPhoto(true); }}>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={() => setPhoto(true)} />
              {photo ? (
                <><div className="dz-ic" style={{ color: "var(--primary)" }}><Icon name="check" size={24} /></div>
                  <div style={{ fontWeight: 700, color: "var(--head)" }}>leaf_sample.jpg attached</div>
                  <div style={{ fontSize: 12.5, color: "var(--mute)" }}>Click to replace</div></>
              ) : (
                <><div className="dz-ic"><Icon name="image" size={22} /></div>
                  <div style={{ fontWeight: 700, color: "var(--head)" }}>Drop a clear photo</div>
                  <div style={{ fontSize: 12.5, color: "var(--mute)" }}>Top &amp; underside of the leaf helps diagnosis</div></>
              )}
            </div>
          </div>

          <div className="row-2" style={{ gap: 16 }}>
            <div className="field">
              <label>Location</label>
              <select className="select" value={zone} onChange={(e) => setZone(e.target.value)}>
                <option value="">Select a row…</option>
                {V.ZONES.map((z) => <option key={z.id} value={z.num}>{z.label} — {z.section}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Urgency</label>
              <div className="seg" style={{ width: "100%" }}>
                <button className={urgency === "normal" ? "on" : ""} style={{ flex: 1 }} onClick={() => setUrgency("normal")}>Normal</button>
                <button className={urgency === "urgent" ? "on urgent" : ""} style={{ flex: 1 }} onClick={() => setUrgency("urgent")}>Urgent</button>
              </div>
            </div>
          </div>

          <div className="field">
            <label>What are you seeing? <span style={{ color: "var(--mute)", fontWeight: 400 }}>(optional)</span></label>
            <textarea className="textarea" placeholder="e.g. small white specks under the leaves, spreading fast, yellowing edges…" value={desc} onChange={(e) => setDesc(e.target.value)}></textarea>
          </div>

          <div className="field">
            <label>Choose a specialist</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {V.EXPERTS.map((e) => (
                <div key={e.id} className={"expert-row" + (expert === e.id ? " sel" : "")} onClick={() => setExpert(e.id)}>
                  <span className="expert-av">{e.initials}</span>
                  <div className="expert-meta">
                    <div className="nm">{e.name}</div>
                    <div className="fl">{e.field}</div>
                    <div className="og">{e.org} · ★ {e.rating}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="expert-on" style={{ color: e.online ? "var(--positive)" : "var(--mute)" }}>{e.online ? "● Online" : "○ Offline"}</div>
                    <div style={{ fontSize: 11.5, color: "var(--mute)", marginTop: 3 }}>Replies {e.eta}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={!canSend} onClick={send}>Send to Expert <Icon name="arrowright" size={16} /></button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AIAssistant, AskExpertModal });
