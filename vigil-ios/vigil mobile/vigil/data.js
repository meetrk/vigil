/* ============================================================
   VIGIL — mock greenhouse data (plausible German greenhouse farm)
   ============================================================ */
window.VIGIL_DATA = {
  farm: { name: "Hofgut Grünwald", greenhouse: "Glashaus 3", date: "Mon · 12 May" },
  worker: { name: "Lena Brandt", initials: "LB", role: "Scout" },

  // Pest reference library (used by the Pest Sheet)
  pests: {
    botrytis: { name: "Botrytis cinerea", common: "Grey mould", risk: "high", action: "Treat immediately" },
    sclerotinia: { name: "Sclerotinia sclerotiorum", common: "White mould", risk: "medium", action: "Monitor closely" },
    pythium: { name: "Pythium spp.", common: "Root rot", risk: "low", action: "Improve drainage" },
    spidermite: { name: "Tetranychus urticae", common: "Two-spotted spider mite", risk: "high", action: "Release predators" },
    whitefly: { name: "Trialeurodes vaporariorum", common: "Greenhouse whitefly", risk: "medium", action: "Sticky traps + scout" },
    aphid: { name: "Macrosiphum euphorbiae", common: "Potato aphid", risk: "medium", action: "Biocontrol release" },
  },

  // Today's scouting assignments (sorted by risk, high floats to top)
  assignments: [
    { id: "a1", row: "Row 14", tag: "VIGIL-ROW-14", crop: "Tomato", section: "Section A",
      risk: "high", detections: 3, walk: "180 m", plants: 96, done: false },
    { id: "a2", row: "Row 09", tag: "VIGIL-ROW-09", crop: "Cucumber", section: "Section A",
      risk: "high", detections: 2, walk: "165 m", plants: 88, done: false },
    { id: "a3", row: "Row 22", tag: "VIGIL-ROW-22", crop: "Pepper", section: "Section B",
      risk: "medium", detections: 1, walk: "172 m", plants: 90, done: false },
    { id: "a4", row: "Row 05", tag: "VIGIL-ROW-05", crop: "Tomato", section: "Section A",
      risk: "medium", detections: 1, walk: "180 m", plants: 96, done: false },
    { id: "a5", row: "Row 31", tag: "VIGIL-ROW-31", crop: "Basil", section: "Section C",
      risk: "low", detections: 0, walk: "120 m", plants: 64, done: true },
    { id: "a6", row: "Row 18", tag: "VIGIL-ROW-18", crop: "Cucumber", section: "Section B",
      risk: "low", detections: 0, walk: "165 m", plants: 88, done: true },
  ],

  // Pre-populated AI result for the static Pest Sheet (top-3 candidates)
  detection: {
    candidates: [
      { key: "botrytis", confidence: 94 },
      { key: "sclerotinia", confidence: 61 },
      { key: "pythium", confidence: 38 },
    ],
  },

  // Treatment tasks assigned by the leader
  tasks: [
    { id: "t1", row: "Row 14", tag: "VIGIL-ROW-14", crop: "Tomato", section: "Section A",
      pestKey: "botrytis", product: "Fungicide spray — Serenade ASO",
      concentration: "2.5 mL/L", note: "Cover full row, focus on lower canopy where airflow is poor.",
      priority: "urgent", assignedBy: "M. Hofer (Leader)", assignedAgo: "2h ago", status: "pending" },
    { id: "t2", row: "Row 09", tag: "VIGIL-ROW-09", crop: "Cucumber", section: "Section A",
      pestKey: "spidermite", product: "Biocontrol release — Phytoseiulus",
      concentration: "4 sachets / 10 m", note: "Hang sachets at head height, every 10 metres along the row.",
      priority: "urgent", assignedBy: "M. Hofer (Leader)", assignedAgo: "3h ago", status: "pending" },
    { id: "t3", row: "Row 22", tag: "VIGIL-ROW-22", crop: "Pepper", section: "Section B",
      pestKey: "whitefly", product: "Sticky trap refresh — yellow",
      concentration: "1 trap / 8 m²", note: "Replace saturated traps, log count before discarding.",
      priority: "normal", assignedBy: "M. Hofer (Leader)", assignedAgo: "Yesterday", status: "in_progress" },
    { id: "t4", row: "Row 05", tag: "VIGIL-ROW-05", crop: "Tomato", section: "Section A",
      pestKey: "aphid", product: "Biocontrol release — Aphidius",
      concentration: "2 sachets / 10 m", note: "Release early morning before vents open.",
      priority: "normal", assignedBy: "M. Hofer (Leader)", assignedAgo: "Yesterday", status: "completed" },
  ],
};
