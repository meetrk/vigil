/* ============================================================
   Vigil — sample data + helpers (plain JS, attached to window)
   Data drawn from DASHBOARD_DESIGN_SPEC sample set.
   ============================================================ */
(function () {
  // ---- Risk banding ---------------------------------------------------------
  function riskBand(score) {
    if (score >= 70) return "high";
    if (score >= 40) return "med";
    return "low";
  }
  function riskColor(band) {
    return band === "high" ? "var(--risk-high)" : band === "med" ? "var(--risk-med)" : "var(--risk-low)";
  }
  function mapFill(band) {
    return band === "high" ? "rgba(255,92,92,0.78)" : band === "med" ? "rgba(255,178,62,0.72)" : "rgba(30,58,32,0.85)";
  }

  // ---- Species master -------------------------------------------------------
  const SPECIES = {
    botrytis:   { name: "Botrytis cinerea", common: "Grey mould",   K: 10, r: 0.15 },
    spidermite: { name: "Spider Mites",     common: "Tetranychus",  K: 15, r: 0.20 },
    whitefly:   { name: "Whitefly",         common: "Trialeurodes", K: 12, r: 0.18 },
    aphid:      { name: "Aphids",           common: "Aphidoidea",   K: 8,  r: 0.22 },
  };

  // ---- Workers --------------------------------------------------------------
  const WORKERS = [
    { id: "anna",  name: "Anna K.",   initials: "AK", online: true,  rows: 38 },
    { id: "boris", name: "Boris M.",  initials: "BM", online: true,  rows: 27 },
    { id: "lena",  name: "Lena V.",   initials: "LV", online: true,  rows: 19 },
    { id: "tomas", name: "Tomáš R.",  initials: "TR", online: false, rows: 0 },
  ];

  // ---- Zones: 42-row greenhouse, 7 cols x 6 rows ---------------------------
  // Hand-authored detail for the "interesting" rows; rest generated.
  const SEED = {
    42: { score: 87, top: "botrytis",   trend: 12,
          breakdown: [["spidermite", 12], ["botrytis", 74], ["whitefly", 14]],
          history: [["Today","Mite release"],["3 d","Fungicide spray"],["7 d","Pruning"]] },
    14: { score: 78, top: "spidermite", trend: 8,
          breakdown: [["spidermite", 68], ["whitefly", 22], ["aphid", 10]],
          history: [["Today","Mite release"],["3 d","Fungicide spray"],["7 d","Pruning"]] },
    9:  { score: 61, top: "whitefly",   trend: 0,
          breakdown: [["whitefly", 58], ["aphid", 28], ["spidermite", 14]],
          history: [["2 d","Biocontrol"],["6 d","Sticky traps"]] },
    27: { score: 54, top: "aphid",      trend: 6,
          breakdown: [["aphid", 64], ["whitefly", 24], ["botrytis", 12]],
          history: [["4 d","Soap spray"]] },
    31: { score: 47, top: "botrytis",   trend: -4,
          breakdown: [["botrytis", 70], ["spidermite", 18], ["aphid", 12]],
          history: [["1 d","Ventilation adj."],["5 d","Pruning"]] },
    5:  { score: 41, top: "spidermite", trend: 3,
          breakdown: [["spidermite", 52], ["whitefly", 30], ["aphid", 18]],
          history: [["3 d","Mite release"]] },
    22: { score: 34, top: "whitefly",   trend: -7,
          breakdown: [["whitefly", 48], ["aphid", 32], ["botrytis", 20]],
          history: [["Today","Irrigation"],["8 d","Biocontrol"]] },
    18: { score: 28, top: "aphid",      trend: -2,
          breakdown: [["aphid", 60], ["spidermite", 40]],
          history: [["5 d","Soap spray"]] },
  };

  // deterministic pseudo-random for the calm rows
  function lowScore(n) { return 6 + ((n * 37) % 19); }

  const ZONES = [];
  const COLS = 7, ROWS = 6;
  for (let i = 0; i < COLS * ROWS; i++) {
    const num = i + 1;
    const col = i % COLS, row = Math.floor(i / COLS);
    const seed = SEED[num];
    const score = seed ? seed.score : lowScore(num);
    const band = riskBand(score);
    const topKey = seed ? seed.top : ["spidermite", "whitefly", "aphid", "botrytis"][num % 4];
    // layout: padded grid in percentage units
    const padX = 5, padY = 8, gapX = 1.6, gapY = 2.4;
    const w = (100 - padX * 2 - gapX * (COLS - 1)) / COLS;
    const h = (100 - padY * 2 - gapY * (ROWS - 1)) / ROWS;
    ZONES.push({
      id: "z" + num,
      num,
      label: "Row " + num,
      tag: "GH-A-" + String(num).padStart(2, "0"),
      x: padX + col * (w + gapX),
      y: padY + row * (h + gapY),
      w, h,
      score, band,
      top: topKey,
      topName: SPECIES[topKey].name,
      trend: seed ? seed.trend : 0,
      breakdown: seed ? seed.breakdown : [[topKey, 70], [["whitefly","aphid"][num % 2], 30]],
      history: seed ? seed.history : [],
      section: "Section " + "ABCDEFG"[col],
    });
  }
  function zoneByNum(n) { return ZONES.find((z) => z.num === n); }

  // ---- Live detection feed --------------------------------------------------
  const DETECTIONS = [
    { id: "d1", sev: "high", species: "Botrytis cinerea", zone: 14, plant: 23, dist: "46 m", worker: "anna",  ago: "2 min ago" },
    { id: "d2", sev: "high", species: "Spider Mites",     zone: 42, plant: 8,  dist: "12 m", worker: "boris", ago: "6 min ago" },
    { id: "d3", sev: "med",  species: "Whitefly",         zone: 9,  plant: 51, dist: "88 m", worker: "lena",  ago: "11 min ago" },
    { id: "d4", sev: "med",  species: "Aphids",           zone: 27, plant: 17, dist: "33 m", worker: "anna",  ago: "18 min ago" },
    { id: "d5", sev: "low",  species: "Whitefly",         zone: 22, plant: 4,  dist: "9 m",  worker: "boris", ago: "24 min ago" },
    { id: "d6", sev: "high", species: "Botrytis cinerea", zone: 31, plant: 39, dist: "71 m", worker: "lena",  ago: "33 min ago" },
    { id: "d7", sev: "med",  species: "Spider Mites",     zone: 5,  plant: 12, dist: "21 m", worker: "anna",  ago: "41 min ago" },
    { id: "d8", sev: "low",  species: "Aphids",           zone: 18, plant: 28, dist: "55 m", worker: "boris", ago: "52 min ago" },
  ];

  // incoming items used to simulate the live feed
  const INCOMING = [
    { sev: "high", species: "Botrytis cinerea", zone: 42, plant: 11, dist: "18 m", worker: "lena",  ago: "just now" },
    { sev: "med",  species: "Whitefly",         zone: 9,  plant: 62, dist: "94 m", worker: "anna",  ago: "just now" },
    { sev: "high", species: "Spider Mites",     zone: 14, plant: 3,  dist: "6 m",  worker: "boris", ago: "just now" },
  ];

  // ---- Forecast (logistic growth, per PRD §7) ------------------------------
  // N(t) = K / (1 + ((K-N0)/N0) e^{-r t}); solve N(t) >= K -> eta days
  function etaDays(N0, K, r) {
    if (N0 <= 0) return 99;
    if (N0 >= K) return 0;
    // exact threshold is asymptotic; use 95% of K as practical threshold
    const target = 0.95 * K;
    const t = (1 / r) * Math.log((target * (K - N0)) / (N0 * (K - target)));
    return Math.max(0, Math.round(t));
  }
  // projected severity at day t (for heatmap extrapolation)
  function projN(N0, K, r, t) {
    if (N0 <= 0) return 0;
    return K / (1 + ((K - N0) / N0) * Math.exp(-r * t));
  }

  const FORECASTS = [
    { key: "botrytis",   N0: 9.0,  zones: [14, 42, 9],   sev: "HIGH" },
    { key: "spidermite", N0: 11.5, zones: [14, 42, 5],   sev: "HIGH" },
    { key: "whitefly",   N0: 7.2,  zones: [9, 22, 27],   sev: "MEDIUM" },
    { key: "aphid",      N0: 3.4,  zones: [27, 18],      sev: "LOW" },
  ].map((f) => {
    const s = SPECIES[f.key];
    const eta = etaDays(f.N0, s.K, s.r);
    return { ...f, name: s.name, common: s.common, K: s.K, r: s.r, eta,
      status: eta <= 7 ? "CRITICAL" : eta <= 14 ? "WATCH" : "CLEAR",
      band: eta <= 7 ? "high" : eta <= 14 ? "med" : "low" };
  });

  // ---- Tasks (shared via localStorage) -------------------------------------
  const SEED_TASKS = [
    { id: "t1", zone: 14, pest: "Botrytis cinerea", product: "Fungicide spray", worker: "anna",  priority: "urgent", status: "pending",     by: "Leader", ago: "8 min ago" },
    { id: "t2", zone: 9,  pest: "Whitefly",         product: "Biocontrol release", worker: "boris", priority: "normal", status: "in_progress", by: "Leader", ago: "1 h ago" },
    { id: "t3", zone: 22, pest: "Aphids",           product: "Irrigation adjust", worker: "anna",  priority: "normal", status: "completed",  by: "Leader", ago: "3 h ago" },
    { id: "t4", zone: 42, pest: "Spider Mites",     product: "Manual removal", worker: "lena",  priority: "urgent", status: "pending",     by: "Leader", ago: "20 min ago" },
  ];
  function loadTasks() {
    try {
      const raw = localStorage.getItem("vigil_tasks");
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    localStorage.setItem("vigil_tasks", JSON.stringify(SEED_TASKS));
    return SEED_TASKS.slice();
  }
  function saveTasks(tasks) { try { localStorage.setItem("vigil_tasks", JSON.stringify(tasks)); } catch (e) {} }

  // ---- Campaigns ------------------------------------------------------------
  const CAMPAIGNS = [
    { id: "c1", name: "Whitefly Control", zones: "Row 9, 14", status: "active", progress: 48, started: "3 days ago",
      product: "NaturaPred biocontrol", rate: "2.5 mL/L", efficacy: 48,
      bars: [["Day 0", 87], ["Day 3", 61], ["Day 7", 43]],
      verdict: "Reducing. Continue treatment.", note: "Applied at 2.5 mL/L. Some resistance observed in Row 14." },
    { id: "c2", name: "Fungicide Round 2", zones: "Row 42", status: "active", progress: 83, started: "7 days ago",
      product: "Fungicide X", rate: "3.0 mL/L", efficacy: 71,
      bars: [["Day 0", 91], ["Day 4", 58], ["Day 7", 26]],
      verdict: "Strong response. One more pass advised.", note: "Botrytis pressure dropping fast after second application." },
    { id: "c3", name: "Biocontrol Phase 1", zones: "All rows", status: "scheduled", progress: 0, started: "Tomorrow",
      product: "Predatory mites", rate: "—", efficacy: null,
      bars: [], verdict: "Awaiting release window.", note: "Scheduled greenhouse-wide preventive release." },
    { id: "c4", name: "Spider Mite Strike", zones: "Row 14", status: "completed", progress: 100, started: "14 days ago",
      product: "Mite release + soap", rate: "2.0 mL/L", efficacy: 82,
      bars: [["Day 0", 79], ["Day 5", 41], ["Day 10", 14]],
      verdict: "Suppressed. Monitor for rebound.", note: "Population collapsed by day 10. Keep weekly checks." },
  ];

  // ---- Action history -------------------------------------------------------
  const HISTORY = [
    { id: "h1", date: "Today 14:23", zone: 14, treatment: "Fungicide spray", product: "Fungicide X", worker: "anna",  status: "completed",
      note: "Applied 3.0 mL/L across full row. Coverage good, no runoff.", gps: "Row 14 · Section C" },
    { id: "h2", date: "Today 11:00", zone: 9,  treatment: "Biocontrol release", product: "NaturaPred", worker: "boris", status: "completed",
      note: "Released 2 sachets per 5 m. Predators active on inspection.", gps: "Row 9 · Section B" },
    { id: "h3", date: "Today 09:42", zone: 42, treatment: "Manual removal", product: "—", worker: "lena",  status: "completed",
      note: "Removed 14 infected leaves, bagged and disposed offsite.", gps: "Row 42 · Section G" },
    { id: "h4", date: "Yesterday 16:10", zone: 42, treatment: "Irrigation adjust", product: "—", worker: "anna",  status: "followup",
      note: "Reduced drip cycle. Humidity still high — recheck tomorrow.", gps: "Row 42 · Section G" },
    { id: "h5", date: "Yesterday 13:30", zone: 27, treatment: "Soap spray", product: "Insecticidal soap", worker: "boris", status: "completed",
      note: "Aphid clusters on undersides treated. Good knockdown.", gps: "Row 27 · Section F" },
    { id: "h6", date: "Yesterday 10:05", zone: 5,  treatment: "Mite release", product: "Phytoseiulus", worker: "lena",  status: "completed",
      note: "Predatory mites distributed evenly. Prey present.", gps: "Row 5 · Section E" },
    { id: "h7", date: "2 days ago", zone: 31, treatment: "Pruning", product: "—", worker: "anna",  status: "failed",
      note: "Pruning halted — tool sterilisation issue. Rescheduled.", gps: "Row 31 · Section D" },
    { id: "h8", date: "2 days ago", zone: 18, treatment: "Sticky traps", product: "Yellow traps", worker: "boris", status: "completed",
      note: "12 traps installed at canopy height along the row.", gps: "Row 18 · Section D" },
  ];

  // ---- Notifications --------------------------------------------------------
  const NOTIFS = [
    { id: "n1", type: "high",  t: "Risk threshold crossed", d: "Row 42 hit risk 87 — Botrytis cinerea climbing fast.", tm: "4 min ago" },
    { id: "n2", type: "high",  t: "New high-severity detection", d: "Anna K. logged Botrytis in Row 14, Plant 23.", tm: "2 min ago" },
    { id: "n3", type: "low",   t: "Task completed", d: "Boris M. finished Biocontrol release in Row 9.", tm: "1 h ago" },
    { id: "n4", type: "med",   t: "Forecast updated", d: "Spider Mites in Row 14 now 6 days to threshold.", tm: "1 h ago" },
  ];

  window.VIGIL = {
    SPECIES, WORKERS, ZONES, DETECTIONS, INCOMING, FORECASTS, CAMPAIGNS, HISTORY, NOTIFS,
    SEED_TASKS, loadTasks, saveTasks,
    riskBand, riskColor, mapFill, etaDays, projN, zoneByNum,
    workerById: (id) => WORKERS.find((w) => w.id === id) || { name: id, initials: "?" },
    stats: { detections: 142, detectionsDelta: 23, hotspots: 12, hotspotsDelta: 2, tasksPending: 4, tasksUrgent: 1, scouted: 84, scoutedTotal: 100 },
  };
})();
