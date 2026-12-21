/* Der MVP-Case für Brock Purdy: Diagramme und Umschalter. Daten: Sumer Brain (2026 bis Week 14) und data/stats/qb-passing.csv (Historie). */
{
  let LANG = document.documentElement.lang === 'en' ? 'en' : 'de';
  const root = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (de, en) => LANG === 'de' ? de : en;
  const fmt = (v, d, pct) => { let t = Math.abs(v).toFixed(d); if (LANG === 'de') t = t.replace('.', ','); return (v < 0 ? '−' : '') + t + (pct ? (LANG === 'de' ? ' %' : '%') : ''); };
  const sign = (v, d, pct) => (v > 0 ? '+' : '') + fmt(v, d, pct);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ord = (n) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const rankTxt = (r, f) => T('Platz ' + r + ' von ' + f, ord(r) + ' of ' + f);

  // ---------- Daten: Sumer Brain, 2026 bis Week 15 ----------
  // Name, EPA/Play, Success %, Rating, ANY/A, Y/A, Cmp %, ESPN Total QBR (Stand Week 15)
  const QB = [
    ['Brock Purdy', 0.356, 58.0, 120.4, 9.23, 9.03, 71.4, 84.1],
    ['Jared Goff', 0.19, 50.7, 106.3, 7.90, 8.20, 68.4, 64.1],
    ['Josh Allen', 0.185, 50.0, 94.6, 6.90, 8.12, 64.2, 74.8],
    ['Dak Prescott', 0.181, 49.2, 99.1, 7.19, 7.47, 65.6, 81.0],
    ['Joe Burrow', 0.173, 51.5, 107.3, 7.58, 7.83, 70.0, 73.6],
    ['Patrick Mahomes', 0.163, 50.3, 99.3, 7.54, 7.77, 65.2, 63.6],
    ['Trevor Lawrence', 0.135, 49.0, 95.4, 7.00, 7.86, 63.5, 64.7],
    ['Caleb Williams', 0.133, 47.9, 99.6, 7.19, 8.18, 65.8, 71.8],
    ['Jordan Love', 0.127, 45.6, 98.9, 7.27, 7.85, 63.6, 70.6],
    ['Bryce Young', 0.117, 45.4, 101.9, 7.30, 7.79, 63.7, 66.6],
    ['Drake Maye', 0.102, 50.0, 97.0, 7.04, 8.44, 65.6, 72.9],
    ['C.J. Stroud', 0.083, 45.2, 95.5, 6.72, 7.13, 63.5, 67.2],
    ['J.J. McCarthy', 0.067, 39.6, 83.6, 6.03, 7.70, 58.5, 58.8],
    ['Matthew Stafford', 0.053, 48.4, 90.9, 5.93, 6.90, 67.2, 59.9],
    ['Geno Smith', 0.051, 47.4, 101.5, 6.94, 7.73, 66.6, 56.1],
    ['Kirk Cousins', 0.038, 48.1, 92.2, 6.25, 7.22, 66.1, 59.9],
    ['Sam Darnold', 0.015, 46.0, 93.3, 5.92, 7.65, 64.1, 56.3],
    ['Bo Nix', 0.005, 42.6, 85.6, 5.80, 6.46, 62.4, 52.1],
    ['Jayden Daniels', -0.006, 44.8, 92.2, 5.99, 6.91, 65.1, 58.7],
    ['Tyler Shough', -0.028, 45.2, 86.5, 5.21, 6.22, 64.8, 59.0],
    ['Cameron Ward', -0.035, 43.7, 92.2, 5.88, 6.60, 66.8, 62.6],
    ['Deshaun Watson', -0.037, 45.1, 89.9, 5.85, 7.33, 65.0, 44.1],
    ['Jacoby Brissett', -0.091, 41.6, 82.1, 5.32, 6.35, 63.2, 48.7],
    ['Malik Willis', -0.092, 41.3, 78.1, 4.87, 6.75, 58.3, 54.6],
    ['Aaron Rodgers', -0.118, 40.3, 86.6, 5.19, 6.21, 60.9, 44.5],
    ['Michael Penix', -0.138, 42.1, 79.8, 5.58, 7.22, 61.0, 47.3],
    ['Justin Herbert', -0.145, 40.6, 79.6, 4.64, 6.98, 63.0, 41.3],
    ['Baker Mayfield', -0.156, 42.6, 81.6, 4.75, 6.50, 63.2, 47.8],
    ['Daniel Jones', -0.264, 38.6, 65.4, 3.58, 5.62, 58.4, 29.6]
  ];
  // Kennzahlen im Kopf: Spalte, Name de/en, Nachkommastellen, Prozent
  const GM = [[1, 'EPA/Play', 'EPA/play', 3, false], [2, 'Success Rate', 'Success rate', 1, true], [3, 'Passer Rating', 'Passer rating', 1, false], [4, 'ANY/A', 'ANY/A', 2, false], [5, 'Yards/Versuch', 'Yards/attempt', 2, false], [6, 'Completion %', 'Completion %', 1, true], [7, 'QBR', 'QBR', 1, false]];

  // Duell: key, de, en, Nachkommastellen, Prozent, niedriger besser
  const CAT = [
    ['rec', 'Bilanz als Starter', 'Record as starter', 3, false, false],
    ['epa', 'EPA/Play', 'EPA/play', 3, false, false], ['sr', 'Success Rate', 'Success rate', 1, true, false], ['rtg', 'Passer Rating', 'Passer rating', 1, false, false],
    ['qbr', 'QBR*', 'QBR*', 1, false, false], ['anya', 'ANY/A', 'ANY/A', 2, false, false], ['ypa', 'Yards/Versuch', 'Yards/attempt', 2, false, false],
    ['cmp', 'Completion %', 'Completion %', 1, true, false], ['td', 'Touchdowns', 'Touchdowns', 0, false, false], ['int', 'Interceptions', 'Interceptions', 0, false, true],
    ['sack', 'Sack-%', 'Sack %', 1, true, true], ['yds', 'Passing Yards', 'Passing yards', 0, false, false], ['db', 'Dropbacks', 'Dropbacks', 0, false, false]
  ];
  const RIV = {
    'Brock Purdy': { rec: [0.923, null, '12–1'], epa: [0.356, 1], sr: [58.0, 1], rtg: [120.4, 1], qbr: [84.1, 1], anya: [9.23, 1], ypa: [9.03, 1], cmp: [71.4, 1], td: [32, 1], int: [6, 5], sack: [4.9, 7], yds: [3476, 8], db: [433] },
    'Jared Goff': { rec: [0.786, null, '11–3'], epa: [0.19, 2], sr: [50.7, 3], rtg: [106.3, 3], qbr: [64.1, 11], anya: [7.90, 2], ypa: [8.20, 3], cmp: [68.4, 3], td: [24, 8], int: [5, 3], sack: [5.6, 11], yds: [3740, 5], db: [495] },
    'Joe Burrow': { rec: [0.643, null, '9–5'], epa: [0.173, 5], sr: [51.5, 2], rtg: [107.3, 2], qbr: [73.6, 4], anya: [7.58, 3], ypa: [7.83, 8], cmp: [70.0, 2], td: [32, 1], int: [8, 12], sack: [5.4, 9], yds: [4016, 1], db: [561] },
    'Dak Prescott': { rec: [0.357, null, '5–9'], epa: [0.181, 4], sr: [49.2, 7], rtg: [99.1, 8], qbr: [81.0, 2], anya: [7.19, 7], ypa: [7.47, 14], cmp: [65.6, 9], td: [28, 5], int: [9, 15], sack: [4.4, 3], yds: [3714, 7], db: [553] },
    'Josh Allen': { rec: [0.857, null, '12–2'], epa: [0.185, 3], sr: [50.0, 5], rtg: [94.6, 13], qbr: [74.8, 3], anya: [6.90, 12], ypa: [8.12, 5], cmp: [64.2, 15], td: [24, 8], int: [14, 27], sack: [5.9, 14], yds: [3377, 10], db: [480] },
    'Patrick Mahomes': { rec: [0.692, null, '9–4'], epa: [0.163, 6], sr: [50.3, 4], rtg: [99.3, 7], qbr: [63.6, 12], anya: [7.54, 4], ypa: [7.77, 10], cmp: [65.2, 11], td: [24, 8], int: [8, 12], sack: [3.5, 1], yds: [3441, 9], db: [481] }
  };
  const RIVALS = ['Joe Burrow', 'Jared Goff', 'Josh Allen', 'Dak Prescott', 'Patrick Mahomes'];

  // Filter: de, en, Plays, EPA, EPA-Rang, Success %, SR-Rang, Feld, EPA Δ Liga, SR Δ Liga, EPA-Vorsprung, SR-Vorsprung
  const F = [
    ['Pass Plays', 'Pass plays', [
      ['Pure Dropback', 'Pure dropback', 327, 0.45, 1, 58.4, 1, 29, null, null, ['Jared Goff', 0.247], ['Joe Burrow', 6.8]],
      ['No Blitz', 'No blitz', 301, 0.353, 1, 57.5, 1, 29, 0.288, 11.1, ['Caleb Williams', 0.066], ['Caleb Williams', 4.1]],
      ['vs. 5 Pass Rusher', 'vs. 5 pass rushers', 100, 0.357, 1, 60.0, 1, 29, 0.36, 13.9, ['Jayden Daniels', 0.042], ['Jordan Love', 6.1]],
      ['vs. 6+ Pass Rusher', 'vs. 6+ pass rushers', 32, 0.381, 4, 56.3, 4, 29, 0.367, 11.6, null, null],
      ['Außerhalb der Pocket', 'Outside of pocket', 90, 0.112, 3, 50.0, 2, 29, 0.358, 15.6, null, null],
      ['vs. Man Coverage', 'vs. man coverage', 95, 0.544, 1, 55.8, 1, 29, 0.495, 11.8, ['Josh Allen', 0.158], ['Joe Burrow', 4.1]],
      ['vs. Zone Coverage', 'vs. zone coverage', 316, 0.31, 1, 58.9, 1, 29, 0.261, 11.5, ['Jared Goff', 0.095], ['Trevor Lawrence', 6.5]],
      ['Kurz (bis 9 Yds)', 'Short (up to 9 yds)', 248, 0.286, 1, 58.9, 1, 29, 0.261, 10.7, ['Patrick Mahomes', 0.128], ['Jared Goff', 5.8]],
      ['Mittel (10–19 Yds)', 'Intermediate (10–19 yds)', 105, 0.52, 10, 61.0, 8, 29, 0.114, 5.1, null, null],
      ['Tief (20+ Yds)', 'Deep (20+ yds)', 32, 1.326, 2, 59.4, 1, 29, 0.92, 22.6, null, ['Sam Darnold', 4.5]],
      ['Play Action', 'Play action', 106, 0.064, 16, 56.6, 3, 29, -0.014, 7.1, null, null],
      ['Unter Pressure', 'Pressured', 149, -0.114, 3, 42.3, 2, 29, 0.242, 10.3, null, null],
      ['Saubere Pocket', 'Clean pocket', 284, 0.602, 1, 66.2, 1, 29, 0.315, 11.5, ['Sam Darnold', 0.158], ['Jared Goff', 6.8]],
      ['Single-High', 'Single-high', 200, 0.391, 1, 59.0, 1, 29, 0.335, 12.7, ['Bryce Young', 0.151], ['Kirk Cousins', 5.3]],
      ['Two-High', 'Two-high', 231, 0.33, 1, 57.6, 1, 29, 0.291, 11.3, ['Drake Maye', 0.075], ['Joe Burrow', 2.5]]]],
    ['Spielsituation', 'Game situation', [
      ['In Führung', 'Leading', 253, 0.333, 2, 57.7, 1, 29, 0.231, 10.3, null, ['Michael Penix', 4.2]],
      ['Im Rückstand', 'Trailing', 100, 0.346, 1, 57.0, 1, 29, 0.332, 11.7, ['Josh Allen', 0.033], ['Jared Goff', 2.0]],
      ['Unentschieden', 'Tied', 80, 0.438, 1, 60.0, 1, 29, 0.398, 13.4, ['Caleb Williams', 0.068], ['Caleb Williams', 4.0]],
      ['1. Halbzeit', '1st half', 232, 0.447, 1, 59.9, 1, 29, 0.394, 14.1, ['Trevor Lawrence', 0.258], ['Patrick Mahomes', 7.8]],
      ['2. Halbzeit', '2nd half', 201, 0.25, 3, 55.7, 1, 29, 0.215, 9.3, null, ['Jared Goff', 1.4]],
      ['Early Downs', 'Early downs', 323, 0.348, 1, 59.8, 1, 29, 0.272, 11.5, ['Jared Goff', 0.059], ['Jared Goff', 3.5]],
      ['Late Downs', 'Late downs', 110, 0.379, 1, 52.7, 1, 29, 0.407, 11.6, ['Josh Allen', 0.117], ['Josh Allen', 3.5]],
      ['1st Down', '1st down', 174, 0.159, 10, 57.5, 1, 29, 0.051, 7.7, null, ['Patrick Mahomes', 0.9]],
      ['2nd Down', '2nd down', 149, 0.568, 1, 62.4, 1, 29, 0.526, 15.8, ['Jared Goff', 0.278], ['Jared Goff', 6.5]],
      ['3rd Down', '3rd down', 106, 0.35, 1, 51.9, 1, 29, 0.388, 11.4, ['Caleb Williams', 0.09], ['Josh Allen', 3.9]],
      ['4th Down', '4th down', 4, 1.139, 6, 75.0, 2, 29, 1.05, 25.7, null, null],
      ['No Huddle', 'No huddle', 12, -0.285, 25, 16.7, 29, 29, -0.33, -30.4, null, null],
      ['Red Zone', 'Red zone', 73, 0.596, 1, 63.0, 1, 29, 0.529, 20.2, ['Caleb Williams', 0.201], ['Joe Burrow', 11.8]]]],
    ['Formation', 'Formation', [
      ['≤ 6 in der Box', '≤ 6 in the box', 205, 0.517, 1, 59.0, 1, 29, 0.46, 14.0, ['Jared Goff', 0.167], ['Joe Burrow', 5.3]],
      ['7 in der Box', '7 in the box', 146, 0.23, 3, 58.2, 1, 29, 0.229, 11.6, null, ['Josh Allen', 2.4]],
      ['8+ in der Box', '8+ in the box', 82, 0.175, 8, 54.9, 6, 29, 0.088, 5.4, null, null],
      ['Base Defense', 'Base defense', 125, 0.418, 1, 65.6, 1, 29, 0.331, 14.8, ['Trevor Lawrence', 0.052], ['Drake Maye', 4.5]],
      ['Nickel Defense', 'Nickel defense', 241, 0.354, 1, 56.0, 1, 29, 0.318, 10.2, ['Josh Allen', 0.1], ['Joe Burrow', 5.0]],
      ['Dime Defense', 'Dime defense', 53, 0.279, 8, 52.8, 4, 29, 0.244, 12.7, null, null],
      ['11 Personnel', '11 personnel', 202, 0.446, 1, 54.0, 1, 29, 0.423, 9.6, ['Josh Allen', 0.207], ['Josh Allen', 3.3]],
      ['12 Personnel', '12 personnel', 67, 0.312, 4, 58.2, 3, 29, 0.215, 9.0, null, null],
      ['13 Personnel', '13 personnel', 8, -0.135, 24, 37.5, 26, 27, -0.2, -13.7, null, null],
      ['21 Personnel', '21 personnel', 125, 0.223, 8, 66.4, 5, 25, 0.185, 16.5, null, null],
      ['22 Personnel', '22 personnel', 27, 0.604, 9, 55.6, 11, 20, 0.375, 1.2, null, null],
      ['Shotgun', 'Shotgun', 304, 0.402, 1, 56.3, 1, 29, 0.364, 11.1, ['Jared Goff', 0.174], ['Joe Burrow', 3.5]],
      ['Under Center', 'Under center', 125, 0.225, 4, 61.6, 1, 29, 0.156, 11.7, null, ['Trevor Lawrence', 1.6]],
      ['Pistol', 'Pistol', 4, 0.878, 2, 75.0, 5, 26, 0.786, 26.4, null, null]]]
  ];

  // Spiele: Woche, Gegner, Ergebnis de/en, Sieg, Dropbacks, EPA, SR
  const GAMES = [[1, '@ LAR', '27:7', '27-7', 1, 36, .230, 55.6], [2, 'MIA', '35:13', '35-13', 1, 25, 1.019, 80.0], [3, 'ARI', '36:30', '36-30', 1, 28, .863, 57.1], [4, 'DEN', '24:14', '24-14', 1, 34, .266, 58.8],
    [5, '@ SEA', '32:29', '32-29', 1, 34, -.188, 38.2], [6, 'WAS', '23:17', '23-17', 1, 34, .081, 50.0], [7, '@ ATL', '20:29', '20-29', 0, 42, -.059, 52.4], [9, 'LV', '38:17', '38-17', 1, 30, .402, 60.0],
    [10, '@ DAL', '46:40', '46-40', 1, 35, .765, 65.7], [11, 'MIN', '35:10', '35-10', 1, 27, .667, 70.4], [13, '@ NYG', '33:23', '33-23', 1, 38, .431, 57.9], [14, 'LAR', '27:12', '27-12', 1, 33, .303, 57.6], [15, 'LAC', '31:21', '31-21', 1, 37, .270, 59.5]];

  // Historie (QB-Passing-Dashboard): Name, EPA/Play, Success %, Purdy
  const MVP = [['Purdy 2026', .322, 56.8, 1], ['Warner 2001', .257, 53.3], ['Gannon 2002', .185, 53.1], ['Manning 2003', .221, 50.3], ['McNair 2003', .234, 49.5], ['Manning 2004', .406, 57.1], ['Brady 2007', .373, 58.1], ['Manning 2008', .225, 52.2], ['Manning 2009', .270, 54.9], ['Brady 2010', .266, 49.9], ['Rodgers 2011', .392, 54.4], ['Manning 2013', .359, 55.2], ['Rodgers 2014', .284, 51.5], ['Newton 2015', .151, 47.7], ['Ryan 2016', .270, 53.4], ['Brady 2017', .195, 49.8], ['Mahomes 2018', .313, 52.0], ['Jackson 2019', .284, 49.1], ['Rodgers 2020', .300, 53.5], ['Rodgers 2021', .199, 50.3], ['Mahomes 2022', .237, 53.0], ['Jackson 2023', .101, 48.2], ['Allen 2024', .217, 49.1], ['Stafford 2025', .216, 53.7]];
  const OWN = [['2023', .252, 54.2], ['2024', .131, 49.6], ['2025*', .170, 53.6], ['2026', .322, 56.8, 1]];
  const ALL = [[0.25,49.3],[0.279,52.6],[0.192,48.4],[0.215,45.5],[0.238,48.4],[0.193,45.1],[0.116,44.9],[0.065,45.4],[-0.069,42.3],[0.035,42.4],[0.152,44.9],[0.014,44.8],[0.009,45.7],[0.037,41.8],[0.004,39.9],[-0.018,41.7],[0.024,43.1],[-0.003,40.4],[0.012,43.2],[0.108,42.3],[0.022,39.2],[-0.161,39.6],[-0.011,42.5],[-0.164,36.5],[-0.163,35.5],[-0.075,39.4],[-0.189,34.8],[-0.312,27.4],[0.257,53.3],[0.153,50.5],[0.16,47.5],[0.13,46.9],[0.14,46.4],[0.042,44.7],[0.016,38.3],[0.041,47.7],[0.05,44.1],[0.001,45.5],[0.04,45.1],[0.112,44.6],[0.083,46.4],[0.071,40.3],[-0.025,44.4],[0.014,43.3],[0.01,43.2],[-0.027,40.6],[0.074,43.0],[0.039,39.5],[0.011,42.0],[-0.026,39.7],[-0.088,38.4],[0.056,43.2],[-0.084,38.6],[-0.001,43.1],[-0.055,42.0],[-0.062,37.9],[-0.148,38.9],[-0.062,42.2],[0.257,50.4],[0.185,53.1],[0.107,46.2],[0.175,45.2],[0.124,46.6],[0.129,48.8],[0.035,43.7],[0.092,47.7],[0.044,42.8],[0.038,44.1],[0.134,45.3],[0.075,48.0],[0.08,52.6],[0.182,46.9],[0.119,47.5],[0.076,46.2],[0.147,48.3],[0.085,39.9],[0.034,38.7],[-0.008,45.5],[-0.008,42.1],[-0.029,40.0],[0.009,40.6],[0.032,42.4],[0.025,42.3],[0.052,45.6],[-0.062,39.9],[-0.203,35.0],[-0.146,35.2],[0.234,49.5],[0.221,50.3],[0.129,48.2],[0.183,47.3],[0.145,50.6],[0.123,49.3],[0.136,47.6],[0.058,44.6],[0.098,47.3],[0.08,43.6],[0.086,44.7],[0.076,45.1],[0.068,47.3],[0.056,43.6],[0.06,44.7],[0.02,39.8],[-0.04,39.9],[-0.028,43.6],[-0.046,44.0],[-0.084,39.6],[-0.008,41.9],[-0.013,42.3],[-0.059,39.8],[-0.019,43.4],[-0.057,42.9],[-0.135,37.0],[-0.122,35.8],[-0.122,37.9],[0.406,57.1],[0.286,52.7],[0.305,49.2],[0.231,48.7],[0.188,52.0],[0.162,50.3],[0.244,51.4],[0.149,46.8],[0.236,49.8],[0.244,49.7],[0.088,48.2],[0.133,46.1],[0.03,42.1],[0.029,46.2],[0.131,46.8],[0.071,44.7],[0.119,46.3],[0.053,41.2],[0.046,41.3],[-0.045,44.5],[-0.137,38.0],[-0.065,38.5],[-0.034,42.9],[0.0,43.7],[0.038,45.6],[0.027,42.3],[-0.057,39.2],[-0.11,37.5],[-0.161,37.5],[0.353,56.4],[0.227,50.1],[0.203,53.5],[0.16,49.8],[0.202,49.1],[0.145,48.0],[0.144,47.9],[0.093,42.2],[0.132,47.1],[0.04,41.8],[0.131,45.2],[0.079,42.4],[0.081,46.2],[0.058,45.7],[0.102,44.7],[0.012,46.0],[-0.043,42.8],[-0.09,42.0],[-0.03,44.4],[0.033,42.1],[0.086,43.1],[-0.014,39.4],[-0.068,39.0],[0.008,39.4],[-0.004,42.7],[0.015,46.4],[0.006,41.4],[-0.17,35.9],[0.287,55.5],[0.208,48.9],[0.217,54.5],[0.108,43.3],[0.108,48.4],[0.086,46.6],[0.158,46.3],[0.112,45.3],[-0.036,42.6],[0.051,46.5],[0.01,43.3],[0.074,44.4],[-0.072,43.8],[-0.031,46.3],[0.008,44.8],[-0.041,39.6],[-0.016,43.0],[-0.109,37.6],[0.023,44.6],[-0.034,40.3],[0.02,40.9],[-0.003,42.4],[-0.153,40.7],[-0.115,40.5],[-0.052,40.3],[-0.08,43.0],[-0.099,36.4],[-0.195,34.6],[-0.266,36.0],[0.373,58.1],[0.172,47.3],[0.204,49.3],[0.26,53.2],[0.233,52.3],[0.183,49.8],[0.122,45.7],[0.101,49.4],[0.064,46.0],[0.117,48.7],[0.09,51.9],[0.097,46.0],[0.028,48.2],[0.093,49.2],[0.079,45.6],[0.069,44.0],[-0.016,46.0],[0.036,45.1],[-0.076,40.5],[-0.055,41.5],[-0.066,43.1],[-0.024,46.2],[-0.042,38.6],[-0.01,45.7],[-0.085,40.7],[0.225,51.3],[0.156,51.1],[0.167,50.4],[0.227,52.0],[0.225,52.2],[0.117,46.5],[0.078,45.2],[0.105,46.1],[0.089,46.4],[0.117,47.0],[0.156,45.9],[0.091,46.0],[0.082,47.0],[0.084,45.2],[0.169,50.6],[0.033,46.9],[0.092,44.7],[0.004,42.3],[0.021,46.1],[0.038,48.9],[0.0,40.1],[-0.002,44.7],[0.06,43.4],[-0.016,43.6],[-0.118,37.5],[-0.019,42.4],[-0.061,41.8],[-0.137,36.3],[-0.149,40.5],[0.274,54.1],[0.224,50.9],[0.296,51.7],[0.183,46.9],[0.151,50.0],[0.27,54.9],[0.201,51.7],[0.171,47.3],[0.213,52.8],[0.109,50.4],[0.153,47.3],[0.082,44.5],[0.098,45.7],[0.054,43.7],[0.021,46.3],[0.102,47.4],[-0.004,42.5],[-0.013,39.6],[0.107,46.4],[-0.052,41.6],[0.027,45.7],[-0.076,41.7],[-0.123,36.4],[-0.146,38.6],[-0.134,40.0],[-0.137,39.7],[-0.142,42.7],[0.266,49.9],[0.255,49.9],[0.22,50.0],[0.149,45.5],[0.172,46.1],[0.143,45.2],[0.085,43.1],[0.132,46.4],[0.112,46.0],[0.175,52.1],[0.159,46.5],[0.121,50.0],[0.083,45.0],[0.083,46.6],[0.062,42.9],[0.002,42.6],[0.088,47.0],[0.052,42.3],[0.051,48.4],[-0.018,39.8],[0.037,41.5],[0.056,45.3],[0.003,42.6],[-0.043,40.9],[0.002,45.1],[-0.011,40.8],[-0.026,43.8],[-0.082,43.9],[-0.119,38.9],[-0.229,31.6],[0.392,54.4],[0.306,55.1],[0.291,54.9],[0.161,48.9],[0.131,48.8],[0.188,50.0],[0.14,47.5],[0.144,47.1],[0.044,41.7],[0.138,48.1],[0.155,49.2],[0.011,40.5],[0.022,42.7],[0.114,47.8],[0.09,44.7],[0.029,42.5],[0.052,42.6],[0.096,48.1],[0.019,42.2],[-0.015,42.3],[-0.002,44.8],[-0.081,39.7],[-0.05,44.8],[-0.058,41.0],[-0.174,34.2],[-0.016,43.9],[-0.156,37.4],[-0.13,37.1],[-0.19,32.7],[0.192,51.4],[0.249,52.8],[0.189,47.3],[0.184,48.1],[0.218,52.1],[0.269,53.0],[0.137,49.3],[0.167,49.6],[0.133,47.5],[0.119,50.1],[0.014,43.8],[0.035,42.6],[0.01,45.1],[0.102,47.7],[0.098,45.1],[0.035,44.3],[0.03,42.4],[0.017,44.2],[0.046,40.9],[-0.025,41.1],[-0.008,42.7],[0.051,46.2],[-0.002,41.7],[-0.112,39.3],[0.03,43.6],[-0.033,43.4],[-0.058,36.6],[-0.039,40.7],[-0.113,39.6],[-0.111,41.1],[0.303,46.7],[0.359,55.2],[0.278,53.3],[0.292,50.8],[0.208,51.5],[0.162,46.3],[0.113,47.2],[0.096,46.6],[0.131,43.1],[0.058,46.0],[0.045,44.9],[0.054,44.1],[0.109,46.2],[0.061,44.0],[0.097,46.7],[0.037,44.2],[0.087,46.0],[0.032,45.7],[-0.047,40.8],[0.021,43.1],[0.075,43.9],[0.008,43.3],[-0.101,41.9],[-0.052,39.0],[-0.046,42.3],[-0.041,39.3],[-0.069,41.7],[-0.068,41.5],[-0.1,40.3],[-0.107,39.7],[0.286,52.2],[0.284,51.5],[0.223,51.5],[0.186,51.1],[0.163,47.8],[0.143,51.7],[0.117,47.4],[0.134,45.6],[0.08,41.3],[0.103,49.6],[0.125,47.9],[0.11,46.4],[0.046,48.3],[0.099,45.2],[0.119,47.5],[-0.03,45.1],[0.109,48.8],[0.026,44.0],[0.008,42.3],[0.048,44.7],[0.002,44.4],[-0.087,46.3],[0.015,45.6],[-0.006,44.2],[0.037,42.5],[-0.028,41.3],[-0.077,39.2],[-0.001,42.2],[-0.069,40.2],[-0.173,37.7],[0.22,49.4],[0.262,51.7],[0.25,51.8],[0.178,47.3],[0.165,49.6],[0.153,48.2],[0.129,42.1],[0.151,47.7],[0.059,48.9],[0.065,45.0],[0.17,52.1],[0.088,47.9],[0.084,44.8],[0.048,43.8],[-0.002,42.2],[0.057,46.9],[0.003,44.6],[0.041,45.9],[0.006,42.2],[0.12,50.6],[-0.005,41.5],[-0.001,40.3],[0.016,43.8],[0.115,43.5],[0.018,44.8],[-0.079,38.1],[0.072,46.4],[0.016,46.2],[0.0,40.9],[-0.206,34.5],[-0.074,40.3],[0.27,53.4],[0.29,51.0],[0.212,51.0],[0.187,48.2],[0.161,52.0],[0.073,48.2],[0.158,52.0],[0.123,45.1],[0.084,48.5],[0.122,46.0],[0.154,48.1],[0.036,44.5],[0.109,47.7],[0.08,47.4],[0.097,47.8],[0.073,45.8],[-0.002,39.5],[0.063,43.3],[0.076,46.4],[0.06,47.9],[0.077,48.5],[0.009,44.1],[0.031,44.9],[-0.024,43.3],[0.013,43.6],[-0.056,42.3],[-0.087,39.1],[-0.031,41.4],[-0.079,43.8],[-0.046,41.5],[0.144,46.9],[0.177,50.0],[0.195,49.8],[0.187,47.0],[0.169,45.0],[0.07,44.4],[0.109,48.1],[0.174,47.0],[0.052,44.1],[0.039,43.6],[0.023,44.2],[0.134,48.9],[0.096,49.7],[0.107,50.3],[0.011,41.6],[-0.042,43.3],[-0.027,40.7],[0.055,43.6],[0.05,44.6],[-0.072,39.7],[-0.033,41.6],[0.009,41.7],[-0.069,40.5],[-0.071,42.5],[-0.006,45.0],[-0.101,37.7],[-0.105,40.1],[-0.173,38.8],[-0.177,32.7],[0.271,56.7],[0.313,52.0],[0.122,45.8],[0.168,51.4],[0.219,50.9],[0.088,47.3],[0.066,49.8],[0.159,51.2],[-0.002,47.8],[0.145,51.3],[0.135,49.9],[0.075,45.4],[0.029,45.2],[0.174,49.2],[0.089,47.8],[0.057,49.0],[-0.01,47.0],[0.067,45.0],[-0.126,40.8],[0.041,42.7],[0.014,45.0],[0.108,50.1],[0.02,43.9],[0.074,47.7],[-0.014,43.4],[0.046,44.3],[-0.012,43.2],[-0.045,42.2],[-0.033,42.3],[-0.102,38.0],[-0.287,34.2],[0.179,52.7],[0.218,55.9],[0.284,49.1],[0.164,47.2],[0.133,47.5],[0.19,49.8],[0.244,50.1],[0.141,50.4],[0.154,49.8],[0.161,52.0],[0.121,48.2],[0.089,43.6],[0.064,46.9],[0.032,47.0],[-0.017,41.6],[0.094,50.4],[0.023,43.2],[0.038,42.0],[-0.072,39.2],[-0.005,42.9],[0.074,47.7],[0.042,45.2],[-0.021,40.7],[-0.029,43.0],[0.059,47.8],[-0.048,42.8],[-0.033,47.1],[-0.028,42.7],[-0.027,42.3],[0.3,53.5],[0.19,52.8],[0.264,53.3],[0.247,55.7],[0.218,50.9],[0.172,51.1],[0.125,50.4],[0.144,51.2],[0.187,49.9],[0.103,49.2],[0.111,46.9],[0.134,47.4],[0.156,50.2],[0.096,48.6],[0.142,51.0],[0.045,45.5],[0.052,48.4],[0.08,46.5],[0.074,53.0],[0.092,46.8],[0.044,46.3],[0.046,50.4],[0.086,46.6],[-0.025,46.5],[-0.028,46.5],[0.024,48.4],[-0.013,45.4],[-0.075,41.2],[-0.044,43.4],[-0.065,39.0],[-0.148,39.6],[-0.181,39.6],[0.199,50.3],[0.149,47.8],[0.152,51.0],[0.117,45.7],[0.049,43.0],[0.17,50.4],[0.168,51.0],[0.114,50.8],[0.174,49.4],[0.168,52.0],[0.154,49.9],[0.11,46.4],[0.03,44.9],[0.059,48.0],[0.068,49.0],[0.105,49.4],[-0.023,45.4],[0.02,46.2],[0.052,48.8],[0.031,48.4],[-0.076,43.5],[0.034,42.8],[0.036,46.7],[-0.065,39.3],[-0.039,44.2],[-0.041,40.2],[-0.016,43.0],[-0.182,40.2],[-0.144,40.6],[-0.081,43.5],[-0.186,35.8],[0.2,50.1],[0.237,53.0],[0.179,50.6],[0.126,46.4],[0.036,47.9],[0.119,50.4],[0.135,48.7],[0.143,50.3],[0.048,49.6],[0.103,48.9],[0.045,45.5],[0.035,46.0],[0.025,46.1],[0.03,47.5],[0.084,49.8],[-0.003,44.9],[0.018,45.5],[0.067,48.3],[0.035,44.8],[0.004,46.0],[-0.053,48.2],[-0.026,42.4],[0.048,43.3],[-0.146,36.2],[-0.054,39.9],[-0.084,36.4],[-0.045,44.1],[-0.107,40.4],[-0.114,36.1],[-0.121,38.2],[-0.037,44.0],[0.252,54.2],[0.156,49.9],[0.104,46.0],[0.101,48.2],[0.17,50.9],[0.106,46.9],[-0.018,43.5],[0.123,49.9],[0.045,46.5],[0.116,47.0],[0.072,44.7],[0.055,45.4],[0.067,47.6],[0.091,47.9],[0.13,49.1],[0.048,47.7],[0.011,46.5],[0.087,46.0],[0.006,45.9],[-0.084,38.2],[-0.024,42.0],[-0.022,42.8],[-0.069,44.6],[-0.099,40.9],[-0.151,40.9],[-0.122,42.2],[-0.206,37.7],[-0.133,42.2],[-0.232,36.0],[0.304,51.9],[0.246,53.7],[0.14,52.1],[0.153,52.8],[0.093,45.9],[0.075,48.1],[0.108,44.6],[0.217,49.1],[0.161,53.1],[0.103,46.7],[0.107,47.6],[0.131,49.6],[-0.002,42.0],[0.053,50.1],[0.085,50.6],[0.103,50.7],[0.062,42.6],[0.045,48.4],[0.007,43.1],[0.047,48.0],[-0.053,45.7],[-0.037,41.0],[-0.02,41.4],[-0.012,42.3],[0.015,43.4],[-0.055,39.9],[-0.039,39.7],[-0.16,36.0],[-0.111,43.0],[-0.051,43.8],[-0.073,42.7],[0.244,53.1],[0.216,53.7],[0.151,47.2],[0.044,45.6],[0.131,47.2],[0.189,50.2],[0.139,51.0],[0.139,49.0],[0.111,50.8],[0.07,43.2],[0.135,53.4],[0.048,43.6],[0.034,45.8],[0.004,44.3],[0.086,45.1],[0.018,40.4],[0.022,42.2],[0.056,46.6],[0.009,42.8],[0.062,43.9],[0.099,47.8],[0.032,45.9],[0.079,45.1],[-0.028,42.8],[-0.093,42.7],[-0.146,36.5],[-0.077,41.0],[0.322,56.8],[0.18,52.4],[0.189,51.8],[0.118,45.4],[0.067,45.6],[0.139,46.9],[0.155,50.1],[0.168,49.8],[0.142,45.6],[0.129,47.8],[0.07,44.1],[0.143,48.7],[0.164,47.5],[0.037,45.6],[-0.013,44.1],[0.1,48.8],[-0.015,41.4],[0.083,48.2],[-0.002,45.4],[-0.056,39.3],[0.007,44.1],[0.023,41.5],[0.076,39.6],[-0.014,43.1],[-0.087,41.8],[-0.093,42.5],[-0.1,38.0],[-0.091,38.6],[-0.184,38.6]];

  const chips = (el, items, cur, onPick) => {
    el.innerHTML = items.map((it) => `<button type="button" class="m-chip" data-k="${esc(it[0])}" aria-pressed="${it[0] === cur}">${it[1]}</button>`).join('');
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      onPick(b.dataset.k);
    }));
  };
  const tipAt = (tip, box, html, cx, cy) => {
    tip.innerHTML = html; tip.style.display = 'block';
    const r = box.getBoundingClientRect(), tw = tip.offsetWidth;
    tip.style.left = Math.max(0, Math.min(r.width - tw, cx - r.left - tw / 2)) + 'px';
    tip.style.top = Math.max(-40, cy - r.top - tip.offsetHeight - 14) + 'px';
  };
  const niceStep = (s) => { const p = Math.pow(10, Math.floor(Math.log10(s))), m = s / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };

  // ================= Kopf: die Lücke =================
  let gm = 0;
  function strip() {
    const box = document.getElementById('strip');
    const W = box.clientWidth; if (!W) return;
    const [col, nd, ne, d, pct] = GM[gm];
    const data = QB.map((q, i) => ({ i, n: q[0], v: q[col] })).filter((x) => x.v !== null).sort((a, b) => b.v - a.v);
    const N = data.length;
    box.querySelectorAll('.m-dotq').forEach((b) => { b.hidden = QB[+b.dataset.i][col] === null; });
    document.getElementById('qbrNote').hidden = col !== 7;
    const vals = data.map((x) => x.v), lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * .03, x0 = lo - pad, x1 = hi + pad;
    const pl = 8, pr = W < 600 ? 18 : 28;
    const X = (v) => pl + (v - x0) / (x1 - x0) * (W - pl - pr);
    const base = box.clientHeight - 66, R = W < 600 ? 12 : 15;
    const lanes = [];
    data.forEach((p, j) => {
      p.x = X(p.v);
      if (j === 0) { p.y = base - 40; return; }
      let lane = 0;
      while ((lanes[lane] || []).some((x) => Math.abs(x - p.x) < R)) lane++;
      (lanes[lane] = lanes[lane] || []).push(p.x);
      p.y = base - lane * R;
    });
    if (!box.dataset.ready) {
      box.dataset.ready = 1;
      box.insertAdjacentHTML('beforeend', '<div class="m-avg"><span></span></div><div class="m-gap"></div><div class="m-gapv"></div>' +
        QB.map((q, i) => `<button type="button" class="m-dotq${i === 0 ? ' me' : ''}" data-i="${i}" aria-label="${esc(q[0])}"></button>`).join('') +
        '<span class="m-lab me"></span><span class="m-lab two"></span>');
      const tip = box.querySelector('.m-tip');
      const show = (e) => {
        const b = e.target.closest && e.target.closest('.m-dotq'); if (!b) return;
        const i = +b.dataset.i, g = GM[gm], c = g[0];
        const vs = QB.map((q) => q[c]).filter((x) => x !== null).sort((a, z) => z - a), rk = vs.indexOf(QB[i][c]) + 1;
        const r = b.getBoundingClientRect();
        tipAt(tip, box, `<b>${esc(QB[i][0])}</b><br><span class="s">${T(g[1], g[2])}</span> ${fmt(QB[i][c], g[3], g[4])} · ${rankTxt(rk, vs.length)}`, r.left + r.width / 2, r.top);
      };
      box.addEventListener('pointerover', show); box.addEventListener('focusin', show); box.addEventListener('click', show);
      box.addEventListener('pointerleave', () => { tip.style.display = 'none'; });
      box.addEventListener('focusout', () => { tip.style.display = 'none'; });
    }
    if (!box.querySelector('.m-dotq')) return;
    data.forEach((p) => { box.querySelector(`.m-dotq[data-i="${p.i}"]`).style.transform = `translate(${p.x}px, ${p.y}px)`; });
    box.querySelectorAll('.m-dotq').forEach((b) => b.classList.toggle('two', +b.dataset.i === data[1].i));
    const me = box.querySelector('.m-lab.me'), two = box.querySelector('.m-lab.two');
    me.textContent = 'Purdy ' + fmt(data[0].v, d, pct);
    two.textContent = data[1].n.split(' ').pop() + ' ' + fmt(data[1].v, d, pct);
    const mw = me.offsetWidth, tw = two.offsetWidth;
    me.style.transform = `translate(${Math.max(0, Math.min(W - mw, data[0].x - mw / 2))}px, ${data[0].y + 18}px)`;
    two.style.transform = `translate(${Math.max(0, Math.min(W - tw, data[1].x - tw / 2))}px, ${base + 10}px)`;
    // Klammer zwischen Platz 2 und Purdy
    const g = box.querySelector('.m-gap'), gv = box.querySelector('.m-gapv');
    const gy = data[0].y - 40;
    g.style.width = Math.max(2, data[0].x - data[1].x) + 'px';
    g.style.transform = `translate(${data[1].x}px, ${gy}px)`;
    gv.textContent = '+' + fmt(data[0].v - data[1].v, d, false);
    const gw = gv.offsetWidth;
    gv.style.transform = `translate(${Math.max(0, Math.min(W - gw, (data[0].x + data[1].x) / 2 - gw / 2))}px, ${gy - 32}px)`;
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const avg = box.querySelector('.m-avg'); avg.style.left = X(mean) + 'px';
    avg.querySelector('span').textContent = T(`Ø ${N} QBs `, `Avg of ${N} QBs `) + fmt(mean, d, pct);
    box.querySelectorAll('.m-tick').forEach((t) => t.remove());
    const step = niceStep((x1 - x0) / (W < 600 ? 4 : 7));
    const sd = step < .1 ? 2 : step < 1 ? 1 : 0;
    for (let t = Math.ceil(x0 / step) * step; t <= x1 + 1e-9; t += step) box.insertAdjacentHTML('beforeend', `<span class="m-tick" style="left:${X(t)}px">${fmt(Math.abs(t) < 1e-9 ? 0 : t, sd, false)}</span>`);
    const lead = data[0].v - data[1].v;
    let k = 2; while (k < data.length && data[1].v - data[k].v <= lead) k++;
    const nm = T(nd, ne);
    const n2 = data[1].n.split(' ').pop();
    document.getElementById('gapClaim').innerHTML = k <= 2
      ? T(`${nm}: Purdy führt <b>mit ${fmt(lead, d, pct)} vor ${n2}</b> und hat Platz 1 sicher.`, `${nm}: Purdy leads <b>by ${fmt(lead, d, pct)} over ${n2}</b> and holds 1st place.`)
      : k >= data.length
      ? T(`${nm}: Purdys Vorsprung auf Platz 2 ist <b>größer als der Abstand von Platz 2 zum Letzten</b>.`, `${nm}: Purdy's lead over No. 2 is <b>bigger than the gap from No. 2 to last place</b>.`)
      : T(`${nm}: Purdys Vorsprung auf Platz 2 ist <b>so groß wie der Abstand von Platz 2 bis Platz ${k}</b>.`, `${nm}: Purdy's lead over No. 2 is <b>as big as the gap from No. 2 down to No. ${k}</b>.`);
  }

  // ================= Duell =================
  let rival = 'Joe Burrow';
  const num = (k, x, d, pct, e) => k === 'rec' ? e : k === 'yds' || k === 'db' ? x.toLocaleString(LANG === 'de' ? 'de-DE' : 'en-US') : fmt(x, d, pct);
  function duel(anim) {
    const P = RIV['Brock Purdy'], Q = RIV[rival];
    let sp = 0, sq = 0;
    const box = document.getElementById('duel');
    box.innerHTML = CAT.map(([k, de, en, d, pct, low]) => {
      const a = P[k][0], b = Q[k][0], neutral = k === 'db';
      const pw = !neutral && (low ? a < b : a > b), qw = !neutral && (low ? b < a : b > a);
      if (pw) sp++; if (qw) sq++;
      const mx = Math.max(a, b) || 1;
      const v = (x, r, w, e) => `<span class="m-dval${w ? ' win' : ''}">${num(k, x, d, pct, e)}${r ? `<sup>${r}</sup>` : ''}</span>`;
      return `<div class="m-drow"><div class="m-dside l">${v(a, P[k][1], pw, P[k][2])}<div class="m-dtrack"><i class="m-dbar${pw ? ' win' : ''}" data-s="${a / mx}"></i></div></div>` +
        `<div class="m-dlab">${T(de, en)}${low ? `<small>${T('weniger ist besser', 'lower is better')}</small>` : neutral ? `<small>${T('Volumen', 'volume')}</small>` : ''}</div>` +
        `<div class="m-dside r"><div class="m-dtrack"><i class="m-dbar${qw ? ' win' : ''}" data-s="${b / mx}"></i></div>${v(b, Q[k][1], qw, Q[k][2])}</div></div>`;
    }).join('');
    const bars = box.querySelectorAll('.m-dbar');
    if (anim && !RM) { bars.forEach((b) => { b.style.transform = 'scaleX(0)'; }); box.offsetWidth; }
    bars.forEach((b) => { b.style.transform = `scaleX(${b.dataset.s})`; });
    document.getElementById('scoreP').textContent = sp; document.getElementById('scoreR').textContent = sq;
    document.getElementById('scoreName').textContent = rival.split(' ').pop();
    document.getElementById('duelName').textContent = rival;
  }
  function rivalsTable() {
    const cols = CAT.filter((c) => c[0] !== 'db'), names = ['Brock Purdy', ...RIVALS];
    const best = cols.map(([k, , , , , low]) => { const vs = names.map((n) => RIV[n][k][0]); return low ? Math.min(...vs) : Math.max(...vs); });
    document.getElementById('rivals').innerHTML = `<thead><tr><th>QB</th><th>Dropbacks</th>${cols.map((c) => `<th>${T(c[1], c[2])}</th>`).join('')}</tr></thead><tbody>` +
      names.map((n, i) => `<tr${i === 0 ? ' class="me"' : ''}><td>${n}</td><td>${RIV[n].db[0]}</td>${cols.map(([k, , , d, pct], j) => { const [v, r, e] = RIV[n][k]; return `<td${v === best[j] ? ' class="best"' : ''}>${num(k, v, d, pct, e)}${r ? `<sup>${r}</sup>` : ''}</td>`; }).join('')}</tr>`).join('') + '</tbody>';
  }

  // ================= Situationen =================
  let sm = 'epa', sel = [1, 12];
  function tiles() {
    const ep = sm === 'epa';
    let n1 = 0, n5 = 0, nL = 0;
    document.getElementById('tiles').innerHTML = F.map(([gd, ge, list], gi) => `<div class="m-grp"><h3>${T(gd, ge)}</h3><div class="m-tiles">` + list.map((f, fi) => {
      const rk = ep ? f[4] : f[6];
      if (rk === 1) n1++; if (rk <= 5) n5++; if ((ep ? f[8] : f[9]) > 0 || (ep ? f[8] : f[9]) === null) nL++;
      const cls = rk === 1 ? 't1' : rk <= 5 ? 't2' : rk <= 10 ? 't3' : 't4', ss = f[2] < 30;
      return `<button type="button" class="m-tile ${cls}${ss ? ' ss' : ''}" data-g="${gi}" data-f="${fi}" aria-pressed="${sel[0] === gi && sel[1] === fi}"><span class="f">${T(f[0], f[1])}</span>${ss ? `<span class="w">${f[2]}</span>` : ''}<span class="v">${ep ? fmt(f[3], 3) : fmt(f[5], 1, true)}</span><span class="x">${rankTxt(rk, f[7])}</span></button>`;
    }).join('') + '</div></div>').join('');
    document.getElementById('tal1').textContent = n1; document.getElementById('tal5').textContent = n5; document.getElementById('talL').textContent = nL;
    document.getElementById('tal1l').textContent = T('von 42 Filtern auf Platz 1 in ', 'of 42 filters ranked 1st in ') + (ep ? 'EPA/Play' : 'Success Rate');
    document.getElementById('tal5l').textContent = T('Filter in den Top 5', 'filters in the top 5');
    document.getElementById('talLl').textContent = T('Filter über dem Ligaschnitt', 'filters above the league average');
    document.querySelectorAll('#tiles .m-tile').forEach((b) => b.addEventListener('click', () => {
      sel = [+b.dataset.g, +b.dataset.f];
      document.querySelectorAll('#tiles .m-tile').forEach((x) => x.setAttribute('aria-pressed', x === b));
      detail();
      if (innerWidth < 900) document.getElementById('detail').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    }));
    detail();
  }
  function detail() {
    const ep = sm === 'epa', [gd, ge, list] = F[sel[0]], f = list[sel[1]];
    const v = ep ? f[3] : f[5], rk = ep ? f[4] : f[6], dl = ep ? f[8] : f[9], ld = ep ? f[10] : f[11], d = ep ? 3 : 1;
    const rows = [['Purdy', v, 'p']];
    if (ld) rows.push([ld[0].split(' ').pop() + T(' (2.)', ' (2nd)'), v - ld[1], '']);
    if (dl !== null) rows.push([T('Ligaschnitt', 'League avg'), v - dl, '']);
    const lo = Math.min(0, ...rows.map((r) => r[1])), hi = Math.max(...rows.map((r) => r[1]));
    const sc = (x) => hi - lo ? (x - lo) / (hi - lo) : 0;
    document.getElementById('detail').innerHTML =
      `<span class="g">${T(gd, ge)}, ${ep ? 'EPA/Play' : 'Success Rate'}</span><h3>${T(f[0], f[1])}</h3>` +
      `<span class="big">${fmt(v, d, !ep)}</span><span class="rk${rk === 1 ? '' : ' soft'}">${rankTxt(rk, f[7])}</span>` +
      `<div class="cmp">${rows.map((r) => `<div class="cr"><span>${r[0]}</span><div class="ct"><i class="${r[2]}" style="transform:scaleX(${Math.max(.02, sc(r[1]))})"></i></div><b>${fmt(r[1], d, !ep)}</b></div>`).join('')}</div>` +
      `<p class="lead">${ld ? T(`<b>${sign(ld[1], d, !ep)}</b> Vorsprung auf ${esc(ld[0])}. `, `<b>${sign(ld[1], d, !ep)}</b> ahead of ${esc(ld[0])}. `) : ''}${dl === null ? T(`${f[2]} Plays.`, `${f[2]} plays.`) : T(`${sign(dl, d, !ep)} zum Ligaschnitt, ${f[2]} Plays.`, `${sign(dl, d, !ep)} vs the league average, ${f[2]} plays.`)}</p>` +
      (f[2] < 30 ? `<p class="warn">${T('Weniger als 30 Plays, nur bedingt aussagekräftig.', 'Fewer than 30 plays, read with caution.')}</p>` : '');
  }


  // ================= Gleiches System (QB-Passing-Dashboard) =================
  // Name, Saison, Dropbacks, qualifiziert, dann je Kennzahl: Wert, Rang, Feld (EPA, Success, QBR, CPOE, Rating)
  const SCH = [["Matt Ryan", 2016, 571, true, 0.27, 2, 30, 53.4, 1, 30, 79.6, 1, 30, 6.9, 1, 30, 117.1, 1, 30], ["Garoppolo", 2019, 512, true, 0.141, 9, 29, 50.4, 4, 29, 60.8, 12, 29, 2.4, 9, 29, 102.0, 8, 29], ["Mullens", 2020, 345, true, 0.024, 24, 32, 48.4, 16, 32, 36.3, 30, 32, -2.6, 30, 32, 84.1, 26, 32], ["Garoppolo", 2021, 470, true, 0.174, 2, 31, 49.4, 8, 31, 59.2, 13, 31, 2.6, 7, 31, 98.7, 9, 31], ["Garoppolo", 2022, 326, true, 0.179, 3, 31, 50.6, 2, 31, 56.3, 15, 30, -1.0, 24, 31, 103.0, 3, 31], ["Purdy", 2023, 472, true, 0.252, 1, 29, 54.2, 1, 29, 73.4, 1, 28, 5.4, 1, 29, 113.0, 1, 29], ["Purdy", 2024, 486, true, 0.131, 7, 31, 49.6, 9, 31, 64.8, 7, 31, 2.1, 13, 31, 96.1, 12, 31], ["Mac Jones", 2025, 305, true, 0.135, 7, 27, 53.4, 2, 27, 62.3, 9, 26, 3.7, 4, 27, 97.4, 11, 27], ["Purdy", 2025, 295, false, 0.17, null, 27, 53.6, null, 27, 72.8, null, 26, 7.2, null, 27, 100.5, null, 27], ["Purdy", 2026, 405, true, 0.322, 1, 29, 56.8, 1, 29, 84.1, 1, 29, 6.7, 3, 29, 120.4, 1, 29]];
  const SM = [['epa', 'EPA/Play', 'EPA/play', 3, false, null], ['sr', 'Success Rate', 'Success rate', 1, true, 40], ['qbr', 'QBR', 'QBR', 1, false, 30], ['cpoe', 'CPOE', 'CPOE', 1, false, null], ['rtg', 'Passer Rating', 'Passer rating', 1, false, 75]];
  let schm = 0;
  function scheme() {
    const [key, de, en, d, pct, axMin] = SM[schm], o = 4 + schm * 3;
    const rows = SCH.map((r) => ({ n: r[0], y: r[1], db: r[2], q: r[3], v: r[o], rk: r[o + 1], f: r[o + 2], me: r[0] === 'Purdy' }));
    const others = rows.filter((r) => !r.me).map((r) => r.v);
    const vs = rows.map((r) => r.v);
    const lo = axMin !== null ? axMin : Math.min(0, ...vs), hi = Math.max(...vs);
    const X = (v) => (v - lo) / (hi - lo) * 84;
    const z = X(Math.max(lo, 0));
    const bl = Math.min(...others), bh = Math.max(...others);
    document.getElementById('sch').innerHTML = rows.map((r) => {
      const a = Math.min(X(r.v), z), w = Math.max(.6, Math.abs(X(r.v) - z));
      return `<div class="m-srow${r.me ? ' me' : ''}${r.q ? '' : ' nq'}"><span class="nm"><b>${r.n}</b> ${r.y}${r.q ? '' : '*'}</span><div class="m-strk"><span class="m-band" style="left:${X(bl)}%;width:${X(bh) - X(bl)}%"></span>${lo < 0 ? `<span class="m-zero" style="left:${z}%"></span>` : ''}<i class="m-sbar" style="left:${a}%;width:${w}%"></i><b class="m-sval" style="left:calc(${Math.max(X(r.v), z)}% + 6px)">${fmt(r.v, d, pct)}</b></div><span class="rk">${r.rk ? rankTxt(r.rk, r.f) : T('nicht qualifiziert', 'not qualified')}</span></div>`;
    }).join('');
    const best = rows.filter((r) => !r.me).sort((a, b) => b.v - a.v)[0], p26 = rows[rows.length - 1];
    document.getElementById('schClaim').innerHTML = T(`${de}: Bester Wert eines anderen Shanahan-QBs ist ${best.n} ${best.y} mit ${fmt(best.v, d, pct)}. Purdy 2026 liegt bei <b>${fmt(p26.v, d, pct)}</b>.`, `${en}: The best mark by another Shanahan QB is ${best.n} ${best.y} at ${fmt(best.v, d, pct)}. Purdy 2026 is at <b>${fmt(p26.v, d, pct)}</b>.`);
    document.getElementById('schAxis').textContent = axMin !== null ? T(`Achse beginnt bei ${fmt(axMin, 0, pct)}`, `Axis starts at ${fmt(axMin, 0, pct)}`) : '';
  }

  // ================= Splits im System (Sumer Brain; Purdy 2026 bis Week 15, Vergleichssaisons Weeks 1–14) =================
  const SS = [['Garoppolo', 2022, 31, 4, 1], ['Purdy', 2023, 28, 0, 1], ['Purdy', 2024, 31, 1, 1], ['Mac Jones', 2025, 29, 5, 1], ['Purdy', 2025, 30, 2, 0], ['Purdy', 2026, 29, 3, 1]]; // Name, Saison, Feld, Index in SP, qualifiziert
  // je Split: [Plays, EPA, EPA-Rang, Success %, SR-Rang] in der Reihenfolge Purdy 23, 24, 25, 26, Garoppolo 22, Jones 25
  const SP = [
    ['all', 'Alle Dropbacks', 'All dropbacks', [[401, .301, 1, 54.1, 1], [412, .184, 5, 51.5, 5], [170, .087, 11, 50.0, 7], [433, .356, 1, 58.0, 1], [329, .154, 4, 49.8, 9], [313, .106, 10, 52.7, 2]]],
    ['pd', 'Ohne Play Action', 'Pure dropback', [[306, .223, 2, 50.7, 2], [322, .139, 6, 51.6, 2], [123, .279, 1, 51.2, 3], [327, .450, 1, 58.4, 1], [256, .213, 3, 50.0, 5], [252, .097, 8, 50.8, 4]]],
    ['pa', 'Play Action', 'Play action', [[94, .550, 1, 64.9, 1], [89, .355, 6, 51.7, 14], [47, -.417, 30, 46.8, 19], [106, .064, 16, 56.6, 3], [73, -.053, 27, 49.3, 17], [61, .140, 13, 60.7, 2]]],
    ['clean', 'Saubere Pocket', 'Clean pocket', [[242, .677, 1, 65.3, 1], [236, .397, 4, 58.1, 6], [94, .432, 6, 63.8, 1], [284, .602, 1, 66.2, 1], [225, .396, 3, 56.4, 8], [213, .361, 7, 62.0, 5]]],
    ['press', 'Unter Pressure', 'Pressured', [[159, -.273, 9, 37.1, 4], [176, -.101, 5, 42.6, 3], [76, -.340, 13, 32.9, 14], [149, -.114, 3, 42.3, 2], [104, -.369, 19, 35.6, 11], [100, -.438, 22, 33.0, 11]]],
    ['man', 'vs. Man', 'vs. man', [[109, .432, 1, 52.3, 2], [113, .071, 12, 46.0, 11], [46, .246, 5, 50.0, 7], [95, .544, 1, 55.8, 1], [85, .147, 8, 48.2, 9], [60, .001, 18, 43.3, 20]]],
    ['zone', 'vs. Zone', 'vs. zone', [[279, .256, 1, 55.2, 1], [268, .246, 2, 54.5, 4], [115, .052, 15, 51.3, 9], [316, .310, 1, 58.9, 1], [228, .144, 5, 50.9, 9], [241, .115, 11, 55.2, 1]]],
    ['short', 'Kurz (bis 9 Yds)', 'Short (to 9 yds)', [[227, .253, 1, 56.8, 1], [217, .022, 17, 49.3, 17], [113, .218, 1, 48.7, 16], [248, .286, 1, 58.9, 1], [227, .245, 1, 54.6, 4], [199, .094, 7, 56.3, 1]]],
    ['inter', 'Mittel (10–19)', 'Intermediate (10–19)', [[91, .544, 9, 59.3, 9], [96, .706, 3, 64.6, 4], [27, -.080, 30, 55.6, 14], [105, .520, 10, 61.0, 8], [50, .721, 2, 62.0, 5], [68, .737, 1, 66.2, 2]]],
    ['deep', 'Tief (20+)', 'Deep (20+)', [[41, 1.320, 1, 58.5, 1], [36, .771, 2, 47.2, 2], [20, .086, 24, 50.0, 2], [32, 1.326, 2, 59.4, 1], [31, -.177, 29, 25.8, 29], [22, -.341, 29, 18.2, 29]]],
    ['sg', 'Shotgun', 'Shotgun', [[316, .265, 1, 52.8, 1], [312, .103, 6, 49.4, 6], [122, .231, 2, 50.0, 7], [304, .402, 1, 56.3, 1], [278, .151, 4, 49.3, 7], [229, .076, 8, 51.1, 4]]],
    ['uc', 'Under Center', 'Under center', [[78, .414, 2, 59.0, 3], [89, .402, 4, 59.6, 6], [47, -.297, 29, 48.9, 16], [125, .225, 4, 61.6, 1], [49, .082, 21, 51.0, 18], [81, .221, 9, 59.3, 1]]]
  ];
  // Spielprofil: aDOT, Rang, TTT, Rang, Sack %, Rang, Air %, Rang (Reihenfolge wie SS)
  const PROF = [[6.9, 26, 2.49, 23, 5.5, 11, 40.8, 31], [8.1, 9, 2.61, 16, 6.8, 19, 51.6, 19], [8.7, 6, 2.84, 4, 6.2, 14, 60.2, 3], [7.4, 22, 2.59, 24, 5.2, 9, 55.5, 11], [7.5, 21, 3.02, 2, 2.4, 1, 56.5, 9], [7.8, 12, 2.88, 4, 4.9, 7, 53.3, 13]];
  let spk = 1, spm = 'epa';
  function splits() {
    const ep = spm === 'epa', [, de, en, vals] = SP[spk], d = ep ? 3 : 1, pct = !ep;
    const rows = SS.map(([n, y, f, k, q]) => { const r = vals[k]; return { n, y, f, q, pl: r[0], v: ep ? r[1] : r[3], rk: ep ? r[2] : r[4], me: n === 'Purdy' }; });
    const vs = rows.map((r) => r.v), lo = ep ? Math.min(0, ...vs) : 0, hi = Math.max(...vs);
    const X = (v) => (v - lo) / (hi - lo) * 84, z = X(Math.max(lo, 0));
    document.getElementById('spl').innerHTML = rows.map((r) => {
      const a = Math.min(X(r.v), z), w = Math.max(.6, Math.abs(X(r.v) - z));
      return `<div class="m-srow${r.me ? ' me' : ''}${r.q ? '' : ' nq'}"><span class="nm"><b>${r.n}</b> ${r.y}${r.q ? '' : '*'}${r.pl < 30 ? `<span class="cnt">${r.pl}</span>` : ''}</span><div class="m-strk">${lo < 0 ? `<span class="m-zero" style="left:${z}%"></span>` : ''}<i class="m-sbar" style="left:${a}%;width:${w}%"></i><b class="m-sval" style="left:calc(${Math.max(X(r.v), z)}% + 6px)">${fmt(r.v, d, pct)}</b></div><span class="rk">${rankTxt(r.rk, r.f)}</span></div>`;
    }).join('');
    const p26 = rows[5], g = rows[0], j = rows[3];
    document.getElementById('splClaim').innerHTML = T(`${de}: Purdy 2026 <b>${fmt(p26.v, d, pct)}</b> (Platz ${p26.rk}), Garoppolo 2022 ${fmt(g.v, d, pct)} (Platz ${g.rk}), Mac Jones 2025 ${fmt(j.v, d, pct)} (Platz ${j.rk}).`,
      `${en}: Purdy 2026 <b>${fmt(p26.v, d, pct)}</b> (${ord(p26.rk)}), Garoppolo 2022 ${fmt(g.v, d, pct)} (${ord(g.rk)}), Mac Jones 2025 ${fmt(j.v, d, pct)} (${ord(j.rk)}).`);
  }
  function profile() {
    const h = [T('QB', 'QB'), 'aDOT', 'Time to Throw', T('Sack-%', 'Sack %'), T('Air- / YAC-Anteil', 'Air / YAC share')];
    document.getElementById('prof').innerHTML = `<thead><tr>${h.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>` + SS.map(([n, y, f, k, q], i) => {
      const p = PROF[i];
      return `<tr${n === 'Purdy' && y === 2026 ? ' class="me"' : ''}><td>${n} ${y}${q ? '' : '*'}</td><td>${fmt(p[0], 1)}<sup>${p[1]}</sup></td><td>${fmt(p[2], 2)} s<sup>${p[3]}</sup></td><td>${fmt(p[4], 1, true)}<sup>${p[5]}</sup></td><td><span class="m-mini"><i style="width:${p[6]}%"></i></span>${fmt(p[6], 1, true)} / ${fmt(100 - p[6], 1, true)}<sup>${p[7]}</sup></td></tr>`;
    }).join('') + '</tbody>';
  }
  // ================= Saisonverlauf =================
  let gmm = 'epa';
  function games() {
    const box = document.getElementById('games'), tip = box.querySelector('.m-tip');
    const ep = gmm === 'epa', k = ep ? 6 : 7, avg = ep ? .356 : 58.0;
    const W = Math.max(300, Math.round(box.clientWidth || 760)), nar = W < 560, H = nar ? 250 : 300, m = { l: 44, r: 8, t: 14, b: nar ? 30 : 48 };
    const lo = ep ? -.3 : 30, hi = ep ? 1.1 : 85, base = ep ? 0 : 30;
    const y = (v) => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
    const bw = (W - m.l - m.r) / GAMES.length;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${T('Purdy pro Spiel', 'Purdy by game')}">`;
    (ep ? [-.2, 0, .2, .4, .6, .8, 1] : [30, 40, 50, 60, 70, 80]).forEach((t) => { s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" stroke="${t === 0 ? '#8E8A80' : '#DCD7CB'}"/><text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end">${fmt(t, ep ? 1 : 0, !ep)}</text>`; });
    GAMES.forEach((g, i) => {
      const x = m.l + i * bw + bw * .18, w = bw * .64, v = g[k];
      const top = y(Math.max(base, v)), h = Math.max(2, Math.abs(y(v) - y(base)));
      const col = !g[4] ? '#B9B4A8' : v >= avg ? '#C8102E' : '#111';
      s += `<rect data-i="${i}" x="${x}" y="${top}" width="${w}" height="${h}" rx="3" fill="${col}" style="cursor:pointer;transform-origin:${x + w / 2}px ${y(base)}px;${RM ? '' : `animation:mgrow2 .6s ${i * 35}ms both cubic-bezier(.16,1,.3,1)`}"/>`;
      s += `<text x="${x + w / 2}" y="${H - m.b + 18}" text-anchor="middle" style="fill:#111;font-weight:600">${nar ? g[0] : 'W' + g[0]}</text>`;
      if (!nar) s += `<text x="${x + w / 2}" y="${H - m.b + 34}" text-anchor="middle">${g[1].replace('@ ', '@')}</text>`;
    });
    s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(avg)}" y2="${y(avg)}" stroke="#C8102E" stroke-dasharray="5 4" stroke-width="1.5"/></svg>`;
    box.innerHTML = s; box.appendChild(tip); box.dataset.w = W;
    const show = (e) => {
      const i = e.target.getAttribute && e.target.getAttribute('data-i'); if (i === null) { tip.style.display = 'none'; return; }
      const g = GAMES[+i];
      tipAt(tip, box, `<b>Week ${g[0]} ${g[1]}</b>, ${g[4] ? T('Sieg ', 'W ') : T('Niederlage ', 'L ')}${T(g[2], g[3])}<br><span class="s">EPA/Play</span> ${fmt(g[6], 3)} · <span class="s">Success</span> ${fmt(g[7], 1, true)} · <span class="s">Dropbacks</span> ${g[5]}`, e.clientX, e.clientY);
    };
    const svg = box.querySelector('svg'); svg.addEventListener('pointermove', show); svg.addEventListener('click', show); svg.addEventListener('pointerleave', () => { tip.style.display = 'none'; });
  }

  // ================= Historie =================
  let hm = 'epa';
  function bars(el, data, o) {
    const min = o.min || 0, max = Math.max(...data.map((d) => d[1])), span = max - min, pad = o.pct ? 20 : 14;
    el.innerHTML = data.map((d, i) => {
      const w = (d[1] - min) / span * (100 - pad);
      return `<div class="r${d[2] ? ' me' : ''}"><span class="p">${o.rank ? i + 1 : ''}</span><span class="nm">${esc(d[0])}</span><div class="bt"><i style="width:${w}%;${RM ? '' : `animation-delay:${i * 16}ms`}"></i><b style="left:calc(${w}% + 6px)">${fmt(d[1], o.d, o.pct)}</b></div></div>`;
    }).join('');
  }
  const CAREER = [['Peyton Manning', .252], ['Brock Purdy', .241, 1], ['Patrick Mahomes', .210], ['Tom Brady', .197], ['Drew Brees', .192], ['Aaron Rodgers', .176], ['Tony Romo', .173], ['Philip Rivers', .172], ['Josh Allen', .171], ['Jordan Love', .162]];
  // Beste Saison je Top-QB (QB-Passing-Dashboard): Name, EPA/Play, Success %, QBR, Rating, Purdy
  const BEST = {"epa": [["P. Manning 2004", 0.406, 0], ["T. Brady 2007", 0.373, 0], ["D. Brees 2011", 0.306, 0], ["T. Romo 2014", 0.286, 0], ["P. Rivers 2009", 0.296, 0], ["A. Rodgers 2011", 0.392, 0], ["M. Ryan 2016", 0.27, 0], ["P. Mahomes 2018", 0.313, 0], ["J. Allen 2020", 0.247, 0], ["L. Jackson 2024", 0.304, 0], ["Purdy 2026", 0.322, 1]], "sr": [["P. Manning 2004", 57.1, 0], ["T. Brady 2007", 58.1, 0], ["D. Brees 2018", 56.7, 0], ["T. Romo 2006", 54.5, 0], ["P. Rivers 2013", 53.3, 0], ["A. Rodgers 2011", 54.4, 0], ["M. Ryan 2016", 53.4, 0], ["P. Mahomes 2020", 53.3, 0], ["J. Allen 2020", 55.7, 0], ["L. Jackson 2024", 51.9, 0], ["Purdy 2026", 56.8, 1]], "qbr": [["P. Manning 2006", 86.4, 0], ["D. Brees 2011", 82.3, 0], ["T. Romo 2014", 79.2, 0], ["P. Rivers 2009", 77.2, 0], ["T. Brady 2007", 87.0, 0], ["A. Rodgers 2011", 83.8, 0], ["M. Ryan 2016", 79.6, 0], ["P. Mahomes 2018", 80.3, 0], ["J. Allen 2020", 76.6, 0], ["L. Jackson 2019", 83.0, 0], ["Purdy 2026", 84.1, 1]], "rtg": [["P. Manning 2004", 121.1, 0], ["T. Brady 2007", 117.2, 0], ["D. Brees 2019", 116.3, 0], ["T. Romo 2014", 113.2, 0], ["P. Rivers 2008", 105.5, 0], ["A. Rodgers 2011", 122.5, 0], ["M. Ryan 2016", 117.1, 0], ["P. Mahomes 2018", 113.8, 0], ["J. Allen 2020", 107.2, 0], ["L. Jackson 2024", 119.6, 0], ["Purdy 2026", 120.4, 1]], "repa": [["Purdy 2026", 0.324, 1], ["P. Manning 2004", 0.412, 0], ["T. Brady 2007", 0.385, 0], ["A. Rodgers 2011", 0.385, 0], ["P. Mahomes 2018", 0.321, 0], ["D. Brees 2018", 0.316, 0], ["L. Jackson 2024", 0.26, 0], ["P. Rivers 2009", 0.311, 0], ["T. Romo 2014", 0.308, 0], ["M. Ryan 2016", 0.293, 0], ["J. Allen 2024", 0.267, 0]], "rsr": [["Purdy 2026", 59.4, 1], ["P. Manning 2004", 58.5, 0], ["T. Brady 2007", 58.8, 0], ["A. Rodgers 2020", 55.3, 0], ["P. Mahomes 2020", 55.3, 0], ["D. Brees 2018", 59.1, 0], ["L. Jackson 2024", 53.4, 0], ["P. Rivers 2009", 52.6, 0], ["T. Romo 2014", 53.7, 0], ["M. Ryan 2016", 54.6, 0], ["J. Allen 2020", 57.4, 0]]};
  const BM = [['epa', 'EPA/Play', 'EPA/play', 0, 3, false, 0], ['sr', 'Success Rate', 'Success rate', 0, 1, true, 45], ['qbr', 'QBR', 'QBR', 0, 1, false, 0], ['rtg', 'Passer Rating', 'Passer rating', 0, 1, false, 90], ['repa', 'EPA/Play (RBSDM)', 'EPA/play (RBSDM)', 0, 3, false, 0], ['rsr', 'Success Rate (RBSDM)', 'Success rate (RBSDM)', 0, 1, true, 45]];
  let bm = 0;
  function best() {
    const [, de, en, k, d, pct, min] = BM[bm];
    const data = BEST[BM[bm][0]].slice().sort((a, b) => b[1] - a[1]);
    bars(document.getElementById('best'), data, { rank: true, d, pct, min: min || undefined });
    const i = data.findIndex((r) => r[2]) + 1, n = data.length;
    document.getElementById('bestClaim').innerHTML = T(`${de}: Purdy 2026 liegt auf <b>Platz ${i} von ${n}</b> unter den besten Saisons der größten Quarterbacks seit 2000.`, `${en}: Purdy 2026 ranks <b>${ord(i)} of ${n}</b> among the best seasons of the greatest quarterbacks since 2000.`);
  }
  function hist() {
    const sr = hm === 'sr', k = sr ? 2 : 1, o = sr ? { d: 1, pct: true, min: 45 } : { d: 3 };
    bars(document.getElementById('mvp'), MVP.map((d) => [d[0], d[k], d[3]]).sort((a, b) => b[1] - a[1]), Object.assign({ rank: true }, o));
    bars(document.getElementById('own'), OWN.map((d) => [d[0], d[k], d[3]]), o);
    document.querySelector('.hnote').hidden = !sr;
  }
  function scatter() {
    const box = document.getElementById('scat'), tip = box.querySelector('.m-tip');
    const W = Math.max(280, Math.round(box.clientWidth || 520)), H = Math.round(W * .78), m = { l: 46, r: 10, t: 12, b: 40 };
    const x0 = -.32, x1 = .5, y0 = 26, y1 = 60;
    const X = (v) => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = (v) => m.t + (y1 - v) / (y1 - y0) * (H - m.t - m.b);
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${T('Success Rate gegen EPA/Play aller Saisons seit 2000', 'Success rate vs EPA/play for every season since 2000')}">`;
    [-.2, 0, .2, .4].forEach((t) => { s += `<line x1="${X(t)}" x2="${X(t)}" y1="${m.t}" y2="${H - m.b}" stroke="${t === 0 ? '#B9B4A8' : '#E4E1D9'}"/><text x="${X(t)}" y="${H - m.b + 16}" text-anchor="middle">${fmt(t, 1)}</text>`; });
    [30, 40, 50, 60].forEach((t) => { s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="#E4E1D9"/><text x="${m.l - 6}" y="${Y(t) + 4}" text-anchor="end">${t}${LANG === 'de' ? ' %' : '%'}</text>`; });
    s += `<text x="${(W + m.l) / 2}" y="${H - 4}" text-anchor="middle" style="fill:#111;font-weight:600">EPA/Play</text>`;
    ALL.forEach((p) => { s += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="2.3" fill="#B9B4A8" fill-opacity=".55"/>`; });
    MVP.forEach((d, i) => {
      const me = d[3] === 1, cx = X(d[1]), cy = Y(d[2]);
      s += `<circle data-i="${i}" cx="${cx}" cy="${cy}" r="${me ? 8 : 5}" fill="${me ? '#C8102E' : '#111'}" stroke="#F6F4EF" stroke-width="1.5" style="cursor:pointer"/>`;
      if (me) s += `<text x="${cx - 13}" y="${cy + 5}" text-anchor="end" style="fill:#C8102E;font-weight:700;font-size:14px">Purdy 2026</text>`;
    });
    s += '</svg>';
    box.innerHTML = s; box.appendChild(tip); box.dataset.w = W;
    const show = (e) => {
      const i = e.target.getAttribute && e.target.getAttribute('data-i'); if (i === null) { tip.style.display = 'none'; return; }
      const d = MVP[+i];
      tipAt(tip, box, `<b>${esc(d[0])}</b><br><span class="s">EPA/Play</span> ${fmt(d[1], 3)} · <span class="s">Success</span> ${fmt(d[2], 1, true)}`, e.clientX, e.clientY);
    };
    const svg = box.querySelector('svg'); svg.addEventListener('pointermove', show); svg.addEventListener('click', show); svg.addEventListener('pointerleave', () => { tip.style.display = 'none'; });
  }

  // ================= Abschnittsnavigation =================
  const tocLinks = [...document.querySelectorAll('.m-toc a')];
  const secIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) tocLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  tocLinks.forEach((a) => { const t = document.querySelector(a.getAttribute('href')); if (t) secIO.observe(t); });

  // ================= Aufbau =================
  function nums() { document.querySelectorAll('[data-n]').forEach((el) => { el.textContent = fmt(+el.dataset.n, +el.dataset.d, !!el.dataset.u); }); }
  function render() {
    root.lang = LANG; root.setAttribute('data-lang', LANG);
    document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.set === LANG));
    document.querySelectorAll('[data-href-en]').forEach((a) => { if (!a.dataset.hrefDe) a.dataset.hrefDe = a.getAttribute('href'); a.setAttribute('href', LANG === 'de' ? a.dataset.hrefDe : a.dataset.hrefEn); });
    nums();
    chips(document.getElementById('gapMetric'), GM.map((g, i) => [String(i), T(g[1], g[2])]), String(gm), (k) => { gm = +k; strip(); });
    chips(document.getElementById('rivalPick'), RIVALS.map((n) => [n, n]), rival, (k) => { rival = k; duel(true); });
    chips(document.getElementById('sitMetric'), [['epa', 'EPA/Play'], ['sr', 'Success Rate']], sm, (k) => { sm = k; tiles(); });
    chips(document.getElementById('schMetric'), SM.map((m, i) => [String(i), T(m[1], m[2])]), String(schm), (k) => { schm = +k; scheme(); });
    chips(document.getElementById('splPick'), SP.map((x, i) => [String(i), T(x[1], x[2])]), String(spk), (k) => { spk = +k; splits(); });
    chips(document.getElementById('splMetric'), [['epa', 'EPA/Play'], ['sr', 'Success Rate']], spm, (k) => { spm = k; splits(); });
    chips(document.getElementById('gameMetric'), [['epa', 'EPA/Play'], ['sr', 'Success Rate']], gmm, (k) => { gmm = k; games(); });
    chips(document.getElementById('bestMetric'), BM.map((m, i) => [String(i), T(m[1], m[2])]), String(bm), (k) => { bm = +k; best(); });
    chips(document.getElementById('histMetric'), [['epa', 'EPA/Play'], ['sr', 'Success Rate']], hm, (k) => { hm = k; hist(); });
    strip(); duel(false); rivalsTable(); tiles(); scheme(); splits(); profile(); games(); hist(); scatter(); bars(document.getElementById('career'), CAREER, { rank: true, d: 3 }); best();
  }
  document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => { LANG = b.dataset.set; try { localStorage.setItem('nfe-lang', LANG); } catch (e) {} render(); }));
  render();
  // Einstieg: Punkte fliegen einmal von links ein
  if (!RM) {
    const dots = document.querySelectorAll('#strip .m-dotq');
    const to = [...dots].map((d) => d.style.transform);
    dots.forEach((d) => { d.style.transition = 'none'; d.style.transform = d.style.transform.replace(/translate\([^,]+,/, 'translate(0px,'); });
    document.getElementById('strip').offsetWidth;
    requestAnimationFrame(() => dots.forEach((d, i) => { d.style.transition = `transform 1.1s ${i * 25}ms cubic-bezier(.16,1,.3,1)`; d.style.transform = to[i]; setTimeout(() => { d.style.transition = ''; }, 1300 + i * 25); }));
  }
  const ro = new ResizeObserver(() => {
    strip();
    const g = document.getElementById('games'), sc = document.getElementById('scat');
    if (Math.abs(g.clientWidth - (+g.dataset.w || 0)) > 4) games();
    if (Math.abs(sc.clientWidth - (+sc.dataset.w || 0)) > 4) scatter();
  });
  ro.observe(document.getElementById('strip')); ro.observe(document.getElementById('games')); ro.observe(document.getElementById('scat'));
}
