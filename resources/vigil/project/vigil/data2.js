/* ============================================================
   Vigil v2 — augments window.VIGIL with inputs / pesticide /
   weather / AI / expert data. Load AFTER data.js.
   ============================================================ */
(function () {
  const V = window.VIGIL;

  // ---- Weather (greenhouse climate) ---------------------------------------
  V.WEATHER = {
    place: "Starnberg, DE",
    day: "Monday",
    date: "8 June 2026",
    cond: "Partly Cloudy",
    glyph: "⛅",
    tempC: 24,
    feels: 23,
    hi: 27, lo: 16,
    highlights: [
      { k: "Humidity", v: 80, u: "%", note: "Optimal range", icon: "droplet", tone: "low" },
      { k: "Soil Moisture", v: 68, u: "%", note: "Holding steady", icon: "droplet", tone: "low" },
      { k: "Airflow", v: 3.0, u: "m/s", note: "Good ventilation", icon: "spray", tone: "low" },
      { k: "CO₂", v: 720, u: "ppm", note: "Slightly high", icon: "spray", tone: "med" },
      { k: "Light / PAR", v: 412, u: "µmol", note: "Mid-day peak", icon: "zap", tone: "low" },
      { k: "Leaf Temp", v: 26, u: "°C", note: "Within target", icon: "flame", tone: "low" },
    ],
  };

  // ---- Greenhouse health gauge (fan gauge data) ---------------------------
  V.HEALTH = {
    score: 87,
    label: "Greenhouse Health",
    sub: "Stable — balanced climate & low pressure",
    max: 100,
    band: "low",
    legend: [
      { k: "Healthy rows", v: 64, c: "#22c55e" },
      { k: "Watch", v: 8, c: "#8b5cf6" },
      { k: "Critical", v: 12, c: "#38bdf8" },
    ],
  };

  // ---- Detections over time (area line chart) -----------------------------
  // Monthly detections Jan–Jun 2026 (current month = Jun). Sum = 142 = Total Detections.
  V.DETECT_SERIES = {
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    values: [18, 22, 27, 24, 20, 31],
    markerIndex: 5, markerLabel: "31 in June",
    total: 142,
  };

  // Detection mix: breakdown of the 142 season-to-date detections by pest type.
  // counts sum to 142; percentages are derived from counts (single source of truth).
  V.DETECTION_MIX = [
    { k: "Botrytis", count: 54, c: "#16a34a" },
    { k: "Spider Mites", count: 38, c: "#0ea5e9" },
    { k: "Whitefly", count: 31, c: "#8b5cf6" },
    { k: "Aphids", count: 19, c: "#eab308" },
  ].map((m) => ({ ...m, pct: Math.round((m.count / 142) * 100) }));

  // ---- Pesticide inventory: usage, cost, regulatory limits ----------------
  // limit = seasonal application cap (litres) per regulation / label.
  V.PESTICIDES = [
    { id: "p1", name: "Mancozeb 80 WP", chem: "Mancozeb", target: "Botrytis cinerea", cat: "Fungicide",
      used: 42, limit: 60, unit: "L", price: 8.4, trend: 12, lastApplied: "Today, Row 14" },
    { id: "p2", name: "Abamectin 1.8 EC", chem: "Abamectin", target: "Spider Mites", cat: "Acaricide",
      used: 18.5, limit: 20, unit: "L", price: 21.0, trend: 6, lastApplied: "2 d ago, Row 42" },
    { id: "p3", name: "Imidacloprid 200 SL", chem: "Imidacloprid", target: "Whitefly", cat: "Insecticide",
      used: 9, limit: 25, unit: "L", price: 15.5, trend: -4, lastApplied: "5 d ago, Row 9" },
    { id: "p4", name: "Insecticidal Soap", chem: "Potassium salts", target: "Aphids", cat: "Biocontrol",
      used: 30, limit: 100, unit: "L", price: 4.2, trend: 0, lastApplied: "Yesterday, Row 27" },
  ].map((p) => ({ ...p, spend: +(p.used * p.price).toFixed(2), pctLimit: Math.round((p.used / p.limit) * 100) }));

  V.PEST_BUDGET = { spent: 0, cap: 1500 };
  V.PEST_BUDGET.spent = +V.PESTICIDES.reduce((s, p) => s + p.spend, 0).toFixed(2);

  // pesticide spend trend (area/bars)
  V.PEST_SPEND_SERIES = {
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6"],
    values: [180, 240, 210, 320, 286, 290],
  };

  // ---- pH balancer ---------------------------------------------------------
  V.PH = {
    current: 6.4,
    targetLo: 5.8, targetHi: 6.5,
    min: 4, max: 8,
    auto: true,
    status: "Stable",
    dosed: "12 mL acid · 2 h ago",
    history: [6.9, 6.7, 6.6, 6.5, 6.4, 6.4, 6.3],
  };

  // ---- Field metrics gauge (multi-segment) --------------------------------
  V.FIELD_METRICS = {
    rows: [
      { k: "pH Level", v: 6.4, c: "#22c55e" },
      { k: "Leaf Temp", v: "26°C", c: "#38bdf8" },
      { k: "Soil Moisture", v: "68%", c: "#cbd5d1" },
    ],
    segments: [55, 30, 15], // green / blue / grey arc weights
  };

  // ---- Experts (Ask an Expert) --------------------------------------------
  V.EXPERTS = [
    { id: "e1", name: "Dr. Marta Kovač", field: "Plant Pathology", org: "Wageningen UR", initials: "MK", online: true, eta: "~15 min", rating: 4.9 },
    { id: "e2", name: "Jonas Pfeiffer", field: "IPM Agronomist", org: "Vigil Network", initials: "JP", online: true, eta: "~30 min", rating: 4.8 },
    { id: "e3", name: "Dr. Aiko Tanaka", field: "Entomology", org: "Kyoto Agri Lab", initials: "AT", online: false, eta: "next morning", rating: 5.0 },
  ];

  // ---- AI assistant: curated pest / pesticide knowledge -------------------
  V.AI_SUGGESTIONS = [
    "What should I spray for Botrytis in Row 14?",
    "Am I near any pesticide legal limits?",
    "Is Abamectin safe to reapply this week?",
    "How do I lower CO₂ in the greenhouse?",
    "What's the cheapest treatment for whitefly?",
  ];

  V.AI_CANNED = {
    botrytis: {
      match: ["botrytis", "grey mould", "grey mold", "row 14", "fungus", "mould", "mold"],
      title: "Botrytis in Row 14",
      body: "Row 14 is at risk 78 with Botrytis cinerea as the dominant pest. Recommended action:",
      bullets: [
        "Apply **Mancozeb 80 WP** at 2.5 g/L — you have 18 L of seasonal allowance left.",
        "Improve airflow: CO₂ is 720 ppm and humidity 80% — vent to drop humidity below 75%.",
        "Remove and bag visibly infected leaves before spraying.",
        "Re-scout in 3 days; forecast shows threshold in ~9 days if untreated.",
      ],
      cta: { label: "Assign Mancozeb task to Row 14", action: "task", zone: 14, pest: "botrytis", product: "Fungicide spray" },
    },
    limits: {
      match: ["limit", "legal", "mrl", "allowance", "cap", "regulation", "near"],
      title: "Pesticide limit check",
      body: "One product is close to its seasonal cap:",
      bullets: [
        "**Abamectin 1.8 EC** — 18.5 L of 20 L used (**92%**). Only 1.5 L left this season.",
        "Mancozeb 80 WP — 42 L of 60 L (70%). Headroom OK.",
        "Imidacloprid & Insecticidal Soap are both under 40% — no concern.",
      ],
      note: "Consider rotating Abamectin to a biocontrol (predatory mites) for the remaining mite pressure to stay within the cap.",
    },
    abamectin: {
      match: ["abamectin", "reapply", "mite", "spider"],
      title: "Abamectin reapplication",
      body: "Caution — reapplying this week is risky on two fronts:",
      bullets: [
        "You're at **92% of the seasonal Abamectin cap** (1.5 L left).",
        "Repeated abamectin use accelerates mite resistance. Rotate the mode of action.",
        "Better option: release **Phytoseiulus persimilis** (predatory mites) in Row 42 — already scheduled in Biocontrol Phase 1.",
      ],
      cta: { label: "Open Biocontrol campaign", action: "nav", route: "campaigns" },
    },
    co2: {
      match: ["co2", "co₂", "carbon", "lower co", "ventilation", "airflow"],
      title: "Lowering CO₂",
      body: "CO₂ is 720 ppm — slightly above the 600–650 ppm daytime target. To reduce:",
      bullets: [
        "Increase ridge-vent opening by 15–20% during peak light.",
        "Confirm circulation fans are running (current airflow 3.0 m/s is adequate).",
        "Avoid CO₂ enrichment dosing until levels normalise.",
      ],
    },
    whitefly: {
      match: ["whitefly", "cheapest", "cheap", "white fly", "row 9"],
      title: "Cheapest whitefly treatment",
      body: "For whitefly in Row 9, ranked by cost-effectiveness:",
      bullets: [
        "**Insecticidal Soap** — €4.20/L, lowest cost, good on light infestations.",
        "Yellow sticky traps — cheap monitoring + mass-trapping, no chemical load.",
        "Imidacloprid 200 SL — €15.50/L, stronger but pricier; reserve for high pressure.",
      ],
      cta: { label: "Assign soap spray to Row 9", action: "task", zone: 9, pest: "whitefly", product: "Insecticidal soap" },
    },
    unknown: {
      title: "I'm not fully sure about that one",
      body: "I couldn't confidently match that to a known pest or product in your greenhouse. When a detection is ambiguous, the safest move is a second opinion.",
      bullets: [
        "Upload a clear photo of the affected leaf (top & underside).",
        "Note the row, plant, and how fast it's spreading.",
        "Send it to a plant-health expert for confirmation before treating.",
      ],
      cta: { label: "Ask an Expert", action: "expert" },
    },
  };

  function aiAnswer(q) {
    const t = (q || "").toLowerCase();
    for (const key of ["limits", "abamectin", "botrytis", "co2", "whitefly"]) {
      const e = V.AI_CANNED[key];
      if (e.match && e.match.some((m) => t.includes(m))) return e;
    }
    return V.AI_CANNED.unknown;
  }
  V.aiAnswer = aiAnswer;
})();
