/* ============================================================
   VIGIL — mock greenhouse data
   ============================================================ */
window.VIGIL = (function () {
  const farm = { name: 'Hofgut Rheinaue', greenhouse: 'Greenhouse 3 · Block West', date: 'Friday, 6 June' };
  const worker = { name: 'Lukas Weber', initials: 'LW' };

  // Assignment rows for today — sorted by risk score (high → low)
  const assignments = [
    { id: 'z14', row: 'Row 14', crop: 'Tomato', section: 'Section A', tag: 'VIGIL-ROW-14',
      risk: 'high', score: 87, detections: 3, walk: 180, plants: 96, done: false },
    { id: 'z22', row: 'Row 22', crop: 'Tomato', section: 'Section B', tag: 'VIGIL-ROW-22',
      risk: 'high', score: 78, detections: 2, walk: 165, plants: 88, done: false },
    { id: 'z07', row: 'Row 7', crop: 'Cucumber', section: 'Section A', tag: 'VIGIL-ROW-07',
      risk: 'med', score: 54, detections: 1, walk: 150, plants: 74, done: false },
    { id: 'z31', row: 'Row 31', crop: 'Pepper', section: 'Section C', tag: 'VIGIL-ROW-31',
      risk: 'med', score: 41, detections: 1, walk: 200, plants: 102, done: false },
    { id: 'z03', row: 'Row 3', crop: 'Tomato', section: 'Section A', tag: 'VIGIL-ROW-03',
      risk: 'low', score: 18, detections: 0, walk: 140, plants: 70, done: false },
    { id: 'z19', row: 'Row 19', crop: 'Cucumber', section: 'Section B', tag: 'VIGIL-ROW-19',
      risk: 'low', score: 9, detections: 0, walk: 170, plants: 84, done: true },
  ];

  // Top-3 AI candidates shown in the Pest Sheet (pre-populated, static)
  const suggestions = [
    { id: 'botrytis', name: 'Botrytis cinerea', common: 'Grey mould', latin: 'Botrytis cinerea',
      confidence: 94, risk: 'high', action: 'Treat immediately' },
    { id: 'sclerotinia', name: 'Sclerotinia sclerotiorum', common: 'White mould', latin: 'Sclerotinia sclerotiorum',
      confidence: 61, risk: 'med', action: 'Monitor closely' },
    { id: 'pythium', name: 'Pythium spp.', common: 'Root rot', latin: 'Pythium aphanidermatum',
      confidence: 38, risk: 'med', action: 'Check root zone' },
  ];

  // Treatment tasks assigned by the leader
  const tasks = [
    { id: 't1', row: 'Row 14', section: 'Section A', tag: 'VIGIL-ROW-14', crop: 'Tomato',
      pest: 'Botrytis cinerea', pestCommon: 'Grey mould', risk: 'high',
      product: 'Teldor (Fenhexamid)', dose: '1.5 mL / L', method: 'Fungicide spray',
      note: 'Cover full row, focus on the canopy and lower truss zone.',
      priority: 'urgent', by: 'Farm Leader', when: '2h ago', status: 'pending', detections: 3 },
    { id: 't2', row: 'Row 22', section: 'Section B', tag: 'VIGIL-ROW-22', crop: 'Tomato',
      pest: 'Tetranychus urticae', pestCommon: 'Spider mites', risk: 'high',
      product: 'Phytoseiulus persimilis', dose: '6 / m²', method: 'Biocontrol release',
      note: 'Release predators at row entrance and every 20 m along the row.',
      priority: 'normal', by: 'Farm Leader', when: '3h ago', status: 'pending', detections: 2 },
    { id: 't3', row: 'Row 7', section: 'Section A', tag: 'VIGIL-ROW-07', crop: 'Cucumber',
      pest: 'Trialeurodes vaporariorum', pestCommon: 'Whitefly', risk: 'med',
      product: 'Encarsia formosa', dose: '3 / plant', method: 'Biocontrol release',
      note: 'Hang cards on the support wire, shaded side of the canopy.',
      priority: 'normal', by: 'Farm Leader', when: 'Yesterday', status: 'in_progress', detections: 1 },
    { id: 't4', row: 'Row 9', section: 'Section A', tag: 'VIGIL-ROW-09', crop: 'Tomato',
      pest: 'Leveillula taurica', pestCommon: 'Powdery mildew', risk: 'low',
      product: 'Sulphur dust', dose: '3 kg / ha', method: 'Manual application',
      note: 'Apply early morning while humidity is high.',
      priority: 'normal', by: 'Farm Leader', when: '2 days ago', status: 'completed', detections: 1 },
  ];

  return { farm, worker, assignments, suggestions, tasks };
})();
