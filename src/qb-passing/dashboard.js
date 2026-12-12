/* QB Passing Dashboard: Berechnungen und Diagramme (DE/EN über das lang-Attribut der Seite) */

(function () {
  const LANG = (document.documentElement.lang || 'de').slice(0, 2);
  const TT = (de, en) => (LANG === 'de' ? de : en);
  const M = {
    RTG: { l: 'Passer Rating', a: 'RTG', p: 1, rate: true },
    QBR: { l: 'ESPN Total QBR', a: 'QBR', p: 1, rate: true },
    EPA_per_Play: { l: TT('EPA pro Play', 'EPA per play'), a: 'EPA/P', p: 3, sign: true, rate: true },
    Total_EPA: { l: 'Total EPA', a: 'TOT EPA', p: 1, sign: true },
    CPOE: { l: 'CPOE', a: 'CPOE', p: 1, sign: true, rate: true },
    Success_pct: { l: 'Success Rate', a: 'SUCC %', p: 1, s: ' %', ds: TT(' Pp.', ' pp'), rate: true },
    CMP_pct: { l: 'Completion %', a: 'CMP %', p: 1, s: ' %', ds: TT(' Pp.', ' pp'), rate: true },
    YDS: { l: 'Passing Yards', a: 'YDS', p: 0 },
    TD: { l: 'Touchdowns', a: 'TD', p: 0, dp: 1 },
    INT: { l: 'Interceptions', a: 'INT', p: 0, dp: 1, low: true },
    SK: { l: 'Sacks', a: 'SK', p: 0, dp: 1, low: true },
    ADOT: { l: 'aDOT', a: 'aDOT', p: 1, rate: true },
    FPTS: { l: TT('Fantasy-Punkte', 'Fantasy points'), a: 'FPTS', p: 1 },
    FP_per_G: { l: TT('Fantasy-Punkte pro Spiel', 'Fantasy points per game'), a: 'FP/G', p: 1, rate: true },
    Dropbacks: { l: 'Dropbacks', a: 'DB', p: 0, dp: 1 }
  };
  const C = { red: '#C8102E', gold: '#B8963E', muted: '#CFC9BC', ink: '#111111', grey: '#9A958A' };
  const loc = d3.formatLocale(LANG === 'de' ? { decimal: ',', thousands: '.', grouping: [3], currency: ['', ' €'], minus: '−' } : { decimal: '.', thousands: ',', grouping: [3], currency: ['$', ''], minus: '−' });
  const num = (v) => (v === '' || v == null ? NaN : +v);
  const fmt = (k, v, digits) => {
    if (v == null || isNaN(v)) return '–';
    const m = M[k] || { p: 0 };
    const p = digits == null ? m.p : digits;
    return loc.format((m.sign ? '+' : '') + ',.' + p + 'f')(v) + (m.s || '');
  };
  // difference to a season value: always signed, percentage metrics in points
  const fmtD = (k, v) => {
    if (v == null || isNaN(v)) return '–';
    const m = M[k];
    const p = m.dp != null ? m.dp : m.p;
    return loc.format('+,.' + p + 'f')(v) + (m.ds || '');
  };
  const good = (k, d) => (M[k].low ? d < 0 : d > 0);
  const enc = (v) => String(v).replace(/%/g, '%25').replace(/&/g, '%26').replace(/=/g, '%3D');
  const S = window.NFL = { metric: 'RTG', a: '2004', b: '2025', player: 'P.Manning', ts: '2026', sortKey: 'Rank', asc: true, rel: 'abs', diag: 'on', zoom: null, lbl: '40' };

  dash.calc('season_avg', {
    inputs: ['passing'],
    title: 'Schnitt, Median und Bestwerte pro Saison',
    description: 'Ungewichteter Mittelwert, Median, Höchst- und Tiefstwert jeder Kennzahl über alle qualifizierten QBs einer Saison (nachgetragene, nicht qualifizierte Saisons zählen nicht mit).',
    fn: (passing) => {
      passing = passing.filter((r) => r.Qualified !== 'nein');
      const keys = { Dropbacks: 0, RTG: 1, QBR: 1, YDS: 0, CMP_pct: 1, TD: 1, INT: 1, SK: 1, FPTS: 1, FP_per_G: 1, EPA_per_Play: 3, Total_EPA: 1, CPOE: 1, Success_pct: 1, ADOT: 1 };
      const bySeason = d3.group(passing, (r) => r.Season);
      return Array.from(bySeason, ([Season, rows]) => {
        const out = { Season, QBs: rows.length };
        for (const k of Object.keys(keys)) {
          const v = rows.map((r) => (r[k] === '' || r[k] == null ? NaN : +r[k])).filter((x) => !isNaN(x));
          const f = Math.pow(10, keys[k]);
          out['avg_' + k] = v.length ? Math.round(d3.mean(v) * f) / f : null;
          out['med_' + k] = v.length ? Math.round(d3.median(v) * f) / f : null;
          out['max_' + k] = v.length ? d3.max(v) : null;
          out['min_' + k] = v.length ? d3.min(v) : null;
        }
        return out;
      }).sort((a, b) => +a.Season - +b.Season);
    }
  });

  dash.calc('vergleich', {
    inputs: ['passing'],
    title: 'Abstand zu Schnitt und Median der Saison',
    description: 'Für jede QB-Saison die Differenz zum Schnitt und zum Median aller qualifizierten QBs derselben Saison sowie das Perzentil unter ihnen (100 = bester Wert; bei INT und Sacks ist weniger besser). Nachgetragene, nicht qualifizierte Saisons werden an den qualifizierten gemessen.',
    fn: (passing) => {
      const prec = { Dropbacks: 1, RTG: 1, QBR: 1, YDS: 0, CMP_pct: 1, TD: 1, INT: 1, SK: 1, FPTS: 1, FP_per_G: 1, EPA_per_Play: 3, Total_EPA: 1, CPOE: 1, Success_pct: 1, ADOT: 1 };
      const lowerIsBetter = { INT: true, SK: true };
      const out = [];
      for (const [Season, rows] of d3.group(passing, (r) => r.Season)) {
        const stats = {};
        const qualified = rows.filter((r) => r.Qualified !== 'nein');
        for (const k of Object.keys(prec)) {
          const v = qualified.map((r) => (r[k] === '' || r[k] == null ? NaN : +r[k])).filter((x) => !isNaN(x));
          stats[k] = { avg: d3.mean(v), med: d3.median(v), vals: v };
        }
        for (const r of rows) {
          const o = { Season, Rank: r.Rank, Player: r.Player, Team: r.Team };
          for (const k of Object.keys(prec)) {
            const x = r[k] === '' || r[k] == null ? NaN : +r[k];
            const st = stats[k];
            const f = Math.pow(10, prec[k]);
            if (isNaN(x) || !st.vals.length) { o['d_avg_' + k] = null; o['d_med_' + k] = null; o['pct_' + k] = null; continue; }
            o['d_avg_' + k] = Math.round((x - st.avg) * f) / f;
            o['d_med_' + k] = Math.round((x - st.med) * f) / f;
            const worse = st.vals.filter((v) => (lowerIsBetter[k] ? v > x : v < x)).length;
            const same = st.vals.filter((v) => v === x).length;
            const own = r.Qualified !== 'nein' ? 1 : 0;
            const others = st.vals.length - own;
            o['pct_' + k] = others > 0 ? Math.min(100, Math.round(((worse + Math.max(0, same - own) / 2) / others) * 100)) : 100;
          }
          out.push(o);
        }
      }
      return out;
    }
  });

  // shared aggregation over several QB seasons (used by the two calcs below)
  window.NFL_AGG = (Gruppe, Player, seasons, rel) => {
    const prec = { Dropbacks: 0, RTG: 1, QBR: 1, YDS: 0, CMP_pct: 1, TD: 1, INT: 1, SK: 1, FPTS: 1, FP_per_G: 1, EPA_per_Play: 3, Total_EPA: 1, CPOE: 1, Success_pct: 1, ADOT: 1 };
    const rates = { RTG: 1, QBR: 1, CMP_pct: 1, FP_per_G: 1, EPA_per_Play: 1, CPOE: 1, Success_pct: 1, ADOT: 1 };
    const o = { Gruppe, Player, Saisons: seasons.length, Von: d3.min(seasons, (r) => +r.Season), Bis: d3.max(seasons, (r) => +r.Season),
      Teams: [...new Set(seasons.map((r) => r.Team))].join('/'), DB_gesamt: d3.sum(seasons, (r) => +r.Dropbacks) };
    for (const k of Object.keys(prec)) {
      const pts = seasons.map((r) => ({ x: r[k] === '' || r[k] == null ? NaN : +r[k], d: rel.get(r.Season + '|' + r.Rank)?.['d_med_' + k], w: rates[k] ? +r.Dropbacks : 1 }))
        .filter((q) => !isNaN(q.x));
      const f = Math.pow(10, k === 'YDS' || k === 'Dropbacks' ? 0 : Math.max(1, prec[k]));
      if (!pts.length) { o['v_' + k] = null; o['d_' + k] = null; continue; }
      const W = d3.sum(pts, (q) => q.w);
      o['v_' + k] = Math.round((d3.sum(pts, (q) => q.x * q.w) / W) * f) / f;
      o['d_' + k] = Math.round((d3.sum(pts, (q) => (q.d ?? 0) * q.w) / W) * f) / f;
    }
    return o;
  };

  dash.calc('zeitraum', {
    inputs: ['passing', 'vergleich'],
    title: 'QBs in zwei Zeiträumen',
    description: 'Pro QB und Zeitraum: Raten (Rating, QBR, EPA/Play, CPOE, Success Rate, Completion %, aDOT, FP/G) nach Dropbacks gewichtet, Summen (Yards, TDs, INTs, Sacks, Fantasy-Punkte, Total EPA, Dropbacks) als Schnitt pro Saison, dazu der ebenso gemittelte Abstand zum Median der jeweiligen Saison. Nur QBs mit der eingestellten Mindestzahl an Saisons im Zeitraum.',
    fn: (passing, vergleich) => {
      const p = dash.params();
      const rel = new Map(vergleich.map((v) => [v.Season + '|' + v.Rank, v]));
      const minSeasons = Number(p.min_s) || 1;
      const out = [];
      for (const [g, a, b] of [['A', Number(p.a_from), Number(p.a_to)], ['B', Number(p.b_from), Number(p.b_to)]]) {
        const lo = Math.min(a, b), hi = Math.max(a, b);
        const rows = passing.filter((r) => +r.Season >= lo && +r.Season <= hi);
        for (const [Player, seasons] of d3.group(rows, (r) => r.Player)) {
          if (seasons.length >= minSeasons) out.push(window.NFL_AGG(g, Player, seasons, rel));
        }
      }
      return out;
    }
  });

  dash.calc('zeitraum_liga', {
    inputs: ['season_avg'],
    title: 'Liga-Schnitt in zwei Zeiträumen',
    description: 'Mittelwert der Saisonschnitte über die Saisons jedes Zeitraums und die Differenz B minus A.',
    fn: (season_avg) => {
      const p = dash.params();
      const keys = { Dropbacks: 0, RTG: 1, QBR: 1, YDS: 0, CMP_pct: 1, TD: 1, INT: 1, SK: 1, FPTS: 1, FP_per_G: 1, EPA_per_Play: 3, Total_EPA: 1, CPOE: 1, Success_pct: 1, ADOT: 1 };
      const make = (Gruppe, a, b) => {
        const lo = Math.min(a, b), hi = Math.max(a, b);
        const rows = season_avg.filter((r) => +r.Season >= lo && +r.Season <= hi);
        const o = { Gruppe, Von: lo, Bis: hi, Saisons: rows.length };
        for (const k of Object.keys(keys)) {
          const v = rows.map((r) => r['avg_' + k]).filter((x) => x != null);
          const f = Math.pow(10, keys[k]);
          o['avg_' + k] = v.length ? Math.round(d3.mean(v) * f) / f : null;
        }
        return o;
      };
      const A = make('A', Number(p.a_from), Number(p.a_to));
      const B = make('B', Number(p.b_from), Number(p.b_to));
      const D = { Gruppe: 'Diff', Von: null, Bis: null, Saisons: null };
      for (const k of Object.keys(keys)) {
        const f = Math.pow(10, keys[k]);
        D['avg_' + k] = A['avg_' + k] != null && B['avg_' + k] != null ? Math.round((B['avg_' + k] - A['avg_' + k]) * f) / f : null;
      }
      return [A, B, D];
    }
  });

  dash.calc('karriere_n', {
    inputs: ['passing', 'vergleich'],
    title: 'Die ersten Saisons der Karriere',
    description: 'Pro QB seine ersten N qualifizierten Saisons, gemittelt wie bei den Zeiträumen. QBs, die schon 2000 qualifiziert waren, fehlen, weil ihre Karriere vor Beginn der Daten startete.',
    fn: (passing, vergleich) => {
      const n = Number(dash.params().k_n) || 3;
      const rel = new Map(vergleich.map((v) => [v.Season + '|' + v.Rank, v]));
      const out = [];
      for (const [Player, seasons] of d3.group(passing, (r) => r.Player)) {
        const sorted = seasons.slice().sort((a, b) => +a.Season - +b.Season);
        if (+sorted[0].Season === 2000 || sorted.length < n) continue;
        out.push(window.NFL_AGG('Karriere', Player, sorted.slice(0, n), rel));
      }
      return out;
    }
  });

  dash.calc('streu', {
    inputs: ['passing', 'vergleich'],
    title: 'Punkte des eigenen Diagramms',
    description: 'Die gewählten Kennzahlen auf X und Y für jede QB-Saison im Zeitraum oder, zusammengefasst pro QB, wie bei den Zeiträumen gemittelt; wahlweise als Abstand zum Median der jeweiligen Saison.',
    fn: (passing, vergleich) => {
      const p = dash.params();
      const sx = p.sx || 'EPA_per_Play', sy = p.sy || 'CPOE';
      const lo = Math.min(Number(p.s_from), Number(p.s_to)), hi = Math.max(Number(p.s_from), Number(p.s_to));
      const relative = p.s_val === 'rel';
      const rel = new Map(vergleich.map((v) => [v.Season + '|' + v.Rank, v]));
      const rows = passing.filter((r) => +r.Season >= lo && +r.Season <= hi);
      const out = [];
      if (p.s_lvl === 'career') {
        for (const [Player, seasons] of d3.group(rows, (r) => r.Player)) {
          if (seasons.length < (Number(p.s_min) || 1)) continue;
          const a = window.NFL_AGG('Streu', Player, seasons, rel);
          const x = relative ? a['d_' + sx] : a['v_' + sx], y = relative ? a['d_' + sy] : a['v_' + sy];
          if (x == null || y == null) continue;
          out.push({ Player, Team: a.Teams, Zeitraum: a.Von + '–' + a.Bis, Saisons: a.Saisons, Dropbacks: a.DB_gesamt, x, y });
        }
      } else {
        for (const r of rows) {
          const v = rel.get(r.Season + '|' + r.Rank) || {};
          const x = relative ? v['d_med_' + sx] : (r[sx] === '' || r[sx] == null ? null : +r[sx]);
          const y = relative ? v['d_med_' + sy] : (r[sy] === '' || r[sy] == null ? null : +r[sy]);
          if (x == null || y == null || isNaN(x) || isNaN(y)) continue;
          out.push({ Player: r.Player, Team: r.Team, Zeitraum: r.Season, Saisons: 1, Dropbacks: +r.Dropbacks, x, y });
        }
      }
      return out;
    }
  });

  dash.calc('streu_stats', {
    inputs: ['streu'],
    title: 'Korrelation im eigenen Diagramm',
    description: 'Anzahl der Punkte, Pearson-Korrelation r zwischen X und Y, Mittelwerte und die lineare Trendlinie (kleinste Quadrate).',
    fn: (streu) => {
      const n = streu.length;
      if (n < 3) return [{ n, r: null, slope: null, intercept: null, mean_x: null, mean_y: null, sd_x: null, sd_y: null }];
      const mx = d3.mean(streu, (p) => p.x), my = d3.mean(streu, (p) => p.y);
      let sxy = 0, sxx = 0, syy = 0;
      for (const p of streu) { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; }
      const r = sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
      const slope = sxx ? sxy / sxx : null;
      return [{ n, r: r == null ? null : Math.round(r * 100) / 100, slope, intercept: slope == null ? null : my - slope * mx, mean_x: mx, mean_y: my, sd_x: Math.sqrt(sxx / (n - 1)), sd_y: Math.sqrt(syy / (n - 1)) }];
    }
  });

  dash.calc('rekord', {
    inputs: ['passing'],
    title: 'Bestes Saison-Rating',
    description: 'Die Zeile mit dem höchsten Passer Rating aller qualifizierten Saisons.',
    fn: (passing) => {
      const best = d3.greatest(passing.filter((r) => r.Qualified !== 'nein'), (r) => +r.RTG);
      return best ? [{ Season: best.Season, Player: best.Player, Team: best.Team, RTG: +best.RTG }] : [];
    }
  });

  const DRAWS = ['mname', 'trend-legend', 'trend', 'cmp-cards', 'cmp-strip', 'cmp-top', 'career-legend', 'career', 'z-liga', 'z-top', 'k-bars', 'th-d', 'th-p', 'tbody'];
  const redraw = () => DRAWS.forEach((n) => dash.draw(n));

  document.querySelectorAll('[data-nfl="metric"]').forEach((sel) => {
    sel.value = S.metric;
    sel.addEventListener('change', () => { S.metric = sel.value; redraw(); });
  });
  document.querySelectorAll('[data-nfl="rel"]').forEach((sel) => {
    sel.value = S.rel;
    sel.addEventListener('change', () => { S.rel = sel.value; dash.draw('career'); dash.draw('career-legend'); });
  });
  // controls bound to filters (used only by calculations on the page)
  document.querySelectorAll('[data-nfl-param]').forEach((sel) => {
    sel.addEventListener('change', () => {
      const name = sel.dataset.nflParam;
      dash.setParams({ [name]: sel.dataset.num ? Number(sel.value) : sel.value });
    });
  });
  dash.onData(() => {
    const p = dash.params();
    document.querySelectorAll('[data-nfl-param]').forEach((sel) => {
      if (document.activeElement !== sel && p[sel.dataset.nflParam] != null) sel.value = String(p[sel.dataset.nflParam]);
    });
    document.querySelectorAll('[data-nfl-mode]').forEach((el) => { el.hidden = el.dataset.nflMode !== (p.mode || 'range'); });
  });


  // tabs
  const TAB_IDS = ['trend-karte', 'vergleich', 'karriere', 'zeitraeume', 'eigenes-diagramm', 'tabelle-karte'];
  let currentTab = TAB_IDS[0];
  function openTab(id, keepLink) {
    if (!TAB_IDS.includes(id)) return;
    currentTab = id;
    TAB_IDS.forEach((t) => document.querySelectorAll('#' + t).forEach((sec) => { sec.hidden = t !== id; }));
    document.querySelectorAll('[data-tab]').forEach((b) => {
      const on = b.dataset.tab === id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll('[data-nfl="metric-box"]').forEach((el) => { el.hidden = id === 'eigenes-diagramm'; });
    if (!keepLink) dash.setLink(id);
  }
  document.querySelectorAll('[data-tab]').forEach((b) => {
    b.addEventListener('click', () => openTab(b.dataset.tab));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const i = TAB_IDS.indexOf(currentTab) + (e.key === 'ArrowRight' ? 1 : -1);
      const next = TAB_IDS[(i + TAB_IDS.length) % TAB_IDS.length];
      openTab(next);
      document.querySelectorAll('#tab-' + next).forEach((t) => t.focus());
      e.preventDefault();
    });
  });
  (function fromLink() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!h) return;
    const target = TAB_IDS.includes(h) ? h : TAB_IDS.find((t) => { const sec = document.getElementById(t); return sec && sec.querySelector('#' + CSS.escape(h)); });
    if (target) openTab(target, true);
  })();
  window.addEventListener('beforeprint', () => { TAB_IDS.forEach((t) => document.querySelectorAll('#' + t).forEach((sec) => { sec.hidden = false; })); });
  window.addEventListener('afterprint', () => openTab(currentTab, true));

  function ready(el, ...ids) {
    const st = ids.map((id) => dash.data(id).status);
    if (st.includes('loading')) return false;
    el.classList.remove('dash-skeleton');
    if (st.includes('error') || st.includes('missing')) {
      const p = document.createElement('p'); p.className = 'qbp-empty'; p.textContent = TT('Die Daten konnten nicht geladen werden.', 'The data could not be loaded.');
      el.replaceChildren(p); return false;
    }
    if (st.some((s) => s !== 'ok')) { el.textContent = '–'; return false; }
    return true;
  }
  const avgRow = (season) => (dash.data('season_avg').data || []).find((r) => r.Season === season);
  const relMap = () => new Map((dash.data('vergleich').data || []).map((v) => [v.Season + '|' + v.Rank, v]));
  const better = (k) => (M[k].low ? 'min_' : 'max_');
  function mk(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function mark(el, source, field, where) { el.dataset.source = source; el.dataset.field = field; if (where) el.dataset.where = where; return el; }
  const yearOptions = () => d3.range(2000, 2027).map(String);

  function textDraw(name, get) {
    dash.draw(name, (el) => {
      const ok = ['season_avg', 'rekord'].every((id) => dash.data(id).status === 'ok');
      el.textContent = ok ? get() : '–';
    });
  }
  textDraw('lede-start', () => fmt('RTG', avgRow('2000')?.avg_RTG));
  textDraw('lede-end', () => fmt('RTG', avgRow('2026')?.avg_RTG));
  textDraw('rek-name', () => dash.data('rekord').data[0]?.Player ?? '–');
  textDraw('rek-season', () => dash.data('rekord').data[0]?.Season ?? '–');
  textDraw('rek-val', () => fmt('RTG', dash.data('rekord').data[0]?.RTG));
  dash.draw('mname', (el) => { el.textContent = M[S.metric].l; });

  function legend(el, items) {
    el.replaceChildren(...items.map((it) => {
      const s = document.createElement('span');
      const i = document.createElement('i');
      if (it.dot) i.className = 'dot';
      i.style.background = it.color;
      if (it.dashed) { i.style.background = 'none'; i.style.borderTop = '2px dashed ' + it.color; i.style.height = '0'; }
      s.append(i, document.createTextNode(it.label));
      return s;
    }));
  }

  dash.draw('trend-legend', (el) => legend(el, [
    { label: TT('Einzelne QBs', 'Individual QBs'), color: C.muted, dot: true },
    { label: TT('Schnitt der Saison', 'Season average'), color: C.red },
    { label: TT('Median der Saison', 'Season median'), color: C.ink, dashed: true },
    { label: M[S.metric].low ? TT('Bester (niedrigster) Wert', 'Best (lowest) value') : TT('Bester Wert', 'Best value'), color: C.gold }
  ]));

  function seasonChart(el, { pts, lines, xDomain, k, h, label, fmtY, zero }) {
    const fy = fmtY || ((v) => fmt(k, v));
    const W = Math.max(260, el.clientWidth);
    const H = h || 300;
    el.replaceChildren();
    const all = pts.map((p) => p.v).concat(lines.flatMap((l) => l.data.map((p) => p.v))).filter((v) => !isNaN(v));
    if (zero) all.push(0);
    if (!all.length) { el.append(mk('p', 'qbp-empty', TT('Für diese Kennzahl gibt es hier keine Werte.', 'No values for this metric here.'))); return; }
    const y = d3.scaleLinear().domain(d3.extent(all)).nice();
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', label);
    const mt = 10, mb = 28, mr = 14;
    y.range([H - mb, mt]);
    const yAx = svg.append('g').attr('class', 'ax').call(d3.axisLeft(y).ticks(5).tickFormat(fy).tickSize(0));
    const ml = Math.ceil(yAx.node().getBBox().width) + 12;
    yAx.attr('transform', `translate(${ml},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(fy).tickSize(-(W - ml - mr)).tickPadding(8));
    const x = d3.scaleLinear().domain(xDomain).range([ml + 8, W - mr - 8]);
    const span = xDomain[1] - xDomain[0];
    const nt = Math.max(2, Math.min(span + 1, Math.floor((W - ml) / 52)));
    const xt = span < 1 ? [xDomain[0]] : d3.range(nt).map((i) => Math.round(xDomain[0] + (span * i) / (nt - 1)));
    svg.append('g').attr('class', 'ax').attr('transform', `translate(0,${H - mb})`).call(d3.axisBottom(x).tickValues([...new Set(xt)]).tickFormat(d3.format('d')).tickSize(0).tickPadding(10));
    if (zero) svg.append('line').attr('x1', ml).attr('x2', W - mr).attr('y1', y(0)).attr('y2', y(0)).style('stroke', C.ink).attr('stroke-width', 1.4).attr('stroke-dasharray', '5 4');
    svg.append('g').selectAll('circle').data(pts.filter((p) => !isNaN(p.v))).join('circle')
      .attr('cx', (p) => x(p.x)).attr('cy', (p) => y(p.v)).attr('r', 2.6).style('fill', C.muted).style('opacity', 0.85);
    const hover = pts.filter((p) => !isNaN(p.v));
    for (const l of lines) {
      const d = l.data.filter((p) => !isNaN(p.v));
      svg.append('path').datum(d).attr('fill', 'none').style('stroke', l.color).attr('stroke-width', l.dashed ? 1.6 : 2.4)
        .attr('stroke-dasharray', l.dashed ? '5 4' : null).attr('d', d3.line().x((p) => x(p.x)).y((p) => y(p.v)));
      if (!l.dashed) svg.append('g').selectAll('circle').data(d).join('circle').attr('cx', (p) => x(p.x)).attr('cy', (p) => y(p.v)).attr('r', 3.6).style('fill', l.color);
      hover.push(...d);
    }
    const tip = mk('div', 'tip'); el.append(tip);
    svg.append('rect').attr('x', ml).attr('y', 0).attr('width', W - ml).attr('height', H).style('fill', 'transparent')
      .on('pointermove', (e) => {
        const [mx, my] = d3.pointer(e);
        const n = d3.least(hover, (p) => (x(p.x) - mx) ** 2 + (y(p.v) - my) ** 2);
        if (!n || (x(n.x) - mx) ** 2 + (y(n.v) - my) ** 2 > 900) { tip.style.display = 'none'; return; }
        tip.replaceChildren(mk('div', null, n.title), mk('div', 's', n.sub));
        tip.style.display = 'block';
        tip.style.left = Math.min(Math.max(0, x(n.x) + 12), W - tip.offsetWidth) + 'px';
        tip.style.top = Math.max(0, y(n.v) - 50) + 'px';
      })
      .on('pointerleave', () => { tip.style.display = 'none'; });
  }

  dash.draw('trend', (el) => {
    if (!ready(el, 'passing', 'season_avg', 'vergleich')) return;
    const k = S.metric;
    const rel = relMap();
    const rows = dash.data('passing').data;
    const avg = dash.data('season_avg').data;
    const pts = rows.map((r) => {
      const v = rel.get(r.Season + '|' + r.Rank);
      return { x: +r.Season, v: num(r[k]), title: TT(`${r.Player} (${r.Team}), ${r.Season}${r.Qualified === 'nein' ? ', nicht qualifiziert' : ''}`, `${r.Player} (${r.Team}), ${r.Season}${r.Qualified === 'nein' ? ', not qualified' : ''}`), sub: TT(`${M[k].l}: ${fmt(k, num(r[k]))} · ${fmtD(k, v?.['d_med_' + k])} zum Median · Perzentil ${v?.['pct_' + k] ?? '–'}`, `${M[k].l}: ${fmt(k, num(r[k]))} · ${fmtD(k, v?.['d_med_' + k])} vs. median · percentile ${v?.['pct_' + k] ?? '–'}`) };
    });
    const line = (pre, name) => avg.map((r) => ({ x: +r.Season, v: r[pre + k] ?? NaN, title: `${name} ${r.Season}`, sub: `${M[k].l}: ${fmt(k, r[pre + k])}` }));
    seasonChart(el, { pts, k, xDomain: [2000, 2026], h: 340, label: TT(`${M[k].l} aller qualifizierten Quarterbacks 2000 bis 2026 mit Saisonschnitt, Median und Bestwert`, `${M[k].l} of every qualified quarterback 2000 to 2026 with season average, median and best value`),
      lines: [{ data: line('med_', 'Median'), color: C.ink, dashed: true }, { data: line('avg_', TT('Schnitt', 'Average')), color: C.red }, { data: line(better(k), TT('Bester Wert', 'Best value')), color: C.gold }] });
  });

  function seasonSelect(name, key) {
    dash.draw(name, (sel) => {
      const g = dash.data('season_avg');
      const seasons = g.status === 'ok' ? g.data.map((r) => r.Season).slice().reverse() : [];
      const opts = seasons.map((s) => new Option(s, s));
      if (key === 'ts') opts.unshift(new Option(TT('Alle Saisons', 'All seasons'), ''));
      sel.replaceChildren(...opts);
      sel.value = S[key];
      sel.onchange = () => {
        S[key] = sel.value;
        if (key === 'ts') dash.draw('tbody'); else ['cmp-cards', 'cmp-strip', 'cmp-top'].forEach((n) => dash.draw(n));
      };
    });
  }
  seasonSelect('sel-a', 'a');
  seasonSelect('sel-b', 'b');
  seasonSelect('sel-table', 'ts');

  // year pickers for the period filters
  ['a_from', 'a_to', 'b_from', 'b_to', 's_from', 's_to'].forEach((name) => {
    dash.draw('y-' + name, (sel) => {
      sel.replaceChildren(...yearOptions().map((y) => new Option(y, y)));
      sel.value = String(dash.params()[name] ?? '');
      sel.onchange = () => dash.setParams({ [name]: Number(sel.value) });
    });
  });

  function sortedSeason(season, k) {
    return dash.data('passing').data.filter((r) => r.Season === season && !isNaN(num(r[k])))
      .sort((a, b) => (M[k].low ? num(a[k]) - num(b[k]) : num(b[k]) - num(a[k])));
  }

  dash.draw('cmp-cards', (el) => {
    if (!ready(el, 'passing', 'season_avg')) return;
    const k = S.metric;
    el.replaceChildren(...[S.a, S.b].map((season) => {
      const box = mk('div', 'kpi');
      box.append(mk('div', 'yr', season));
      const ar = avgRow(season);
      box.append(mark(mk('div', 'qbp-big', fmt(k, ar?.['avg_' + k])), 'season_avg', 'avg_' + k, 'Season=' + season));
      box.append(mk('div', 'lbl', TT(`Schnitt ${M[k].l} · ${ar ? ar.QBs : '–'} qualifizierte QBs`, `Average ${M[k].l} · ${ar ? ar.QBs : '–'} qualified QBs`)));
      const med = mk('div', 'lbl');
      med.append('Median: ', mark(mk('b', null, fmt(k, ar?.['med_' + k])), 'season_avg', 'med_' + k, 'Season=' + season));
      box.append(med);
      const top = sortedSeason(season, k).filter((r) => r.Qualified !== 'nein')[0];
      const line = mk('div', 'lbl');
      if (top) {
        const w = `Season=${season}&Rank=${top.Rank}`;
        line.append(TT('Bester: ', 'Best: '), mark(mk('b', null, top.Player), 'passing', 'Player', w), TT(` (${top.Team}) mit `, ` (${top.Team}) with `), mark(mk('b', null, fmt(k, num(top[k]))), 'passing', k, w));
      } else line.textContent = TT('Für diese Kennzahl gibt es in dieser Saison keine Werte.', 'No values for this metric in this season.');
      box.append(line);
      return box;
    }));
  });

  dash.draw('cmp-strip', (el) => {
    if (!ready(el, 'passing', 'season_avg')) return;
    const k = S.metric;
    const seasons = [S.a, S.b];
    const rows = dash.data('passing').data.filter((r) => seasons.includes(r.Season) && !isNaN(num(r[k])));
    el.replaceChildren();
    if (!rows.length) { el.append(mk('p', 'qbp-empty', TT('Für diese Kennzahl gibt es in diesen Saisons keine Werte.', 'No values for this metric in these seasons.'))); return; }
    const W = Math.max(260, el.clientWidth), H = 190, mt = 8, mb = 28, mr = 14;
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img')
      .attr('aria-label', TT(`${M[k].l} jedes qualifizierten QBs in ${S.a} und ${S.b}`, `${M[k].l} of every qualified QB in ${S.a} and ${S.b}`));
    const yb = d3.scaleBand().domain(seasons.map((s, i) => i)).paddingInner(0.3);
    const lab = svg.append('g').attr('class', 'ax');
    lab.selectAll('text').data(seasons).join('text').text((s) => s);
    const ml = Math.ceil(lab.node().getBBox().width) + 14;
    yb.range([mt, H - mb]);
    lab.selectAll('text').attr('x', ml - 10).attr('y', (s, i) => yb(i) + yb.bandwidth() / 2).attr('text-anchor', 'end').attr('dominant-baseline', 'middle');
    const x = d3.scaleLinear().domain(d3.extent(rows, (r) => num(r[k]))).nice().range([ml + 6, W - mr]);
    svg.append('g').attr('class', 'ax').attr('transform', `translate(0,${H - mb})`)
      .call(d3.axisBottom(x).ticks(Math.max(2, Math.floor((W - ml) / 80))).tickFormat((v) => fmt(k, v)).tickSize(-(H - mb - mt)).tickPadding(8));
    const hover = [];
    seasons.forEach((s, i) => {
      const color = [C.red, C.gold][i];
      const cy = yb(i) + yb.bandwidth() / 2;
      const rs = rows.filter((r) => r.Season === s);
      const mine = rs.map((r, j) => ({ cx: x(num(r[k])), cy: cy + ((j % 5) - 2) * 4, r }));
      hover.push(...mine);
      svg.append('g').selectAll('circle').data(mine).join('circle')
        .attr('cx', (h) => h.cx).attr('cy', (h) => h.cy).attr('r', 4).style('fill', color).style('opacity', 0.75);
      const md = avgRow(s)?.['med_' + k];
      if (md != null) {
        svg.append('line').attr('x1', x(md)).attr('x2', x(md)).attr('y1', yb(i) - 2).attr('y2', yb(i) + yb.bandwidth() + 2)
          .style('stroke', C.ink).attr('stroke-width', 2.5);
      }
    });
    const tip = mk('div', 'tip'); el.append(tip);
    svg.append('rect').attr('x', ml).attr('width', W - ml).attr('height', H).style('fill', 'transparent')
      .on('pointermove', (e) => {
        const [mx, my] = d3.pointer(e);
        const n = d3.least(hover, (h) => (h.cx - mx) ** 2 + (h.cy - my) ** 2);
        if (!n || (n.cx - mx) ** 2 + (n.cy - my) ** 2 > 400) { tip.style.display = 'none'; return; }
        tip.replaceChildren(mk('div', null, `${n.r.Player} (${n.r.Team}), ${n.r.Season}`), mk('div', 's', `${M[k].l}: ${fmt(k, num(n.r[k]))}`));
        tip.style.display = 'block';
        tip.style.left = Math.min(Math.max(0, n.cx + 10), W - tip.offsetWidth) + 'px';
        tip.style.top = Math.max(0, n.cy - 50) + 'px';
      })
      .on('pointerleave', () => { tip.style.display = 'none'; });
  });

  function deltaSpan(k, d, source, field, where) {
    const s = mark(mk('span', 'dl', fmtD(k, d)), source, field, where);
    if (d != null && d !== 0) s.classList.add(good(k, d) ? 'up' : 'down');
    return s;
  }

  dash.draw('cmp-top', (el) => {
    if (!ready(el, 'passing', 'vergleich')) return;
    const k = S.metric;
    const rel = relMap();
    el.replaceChildren(...[S.a, S.b].map((season) => {
      const wrap = mk('div');
      wrap.append(mk('div', 'toph', season));
      const ol = mk('ol', 'qbp-top four');
      const top = sortedSeason(season, k).slice(0, 10);
      if (!top.length) ol.append(mk('li', 'qbp-empty', TT('Keine Werte', 'No values')));
      top.forEach((r, i) => {
        const w = `Season=${season}&Rank=${r.Rank}`;
        const li = mk('li');
        const nm = mk('span'); nm.append(mk('span', null, r.Player), mk('span', 'qbp-t', r.Team + (r.Qualified === 'nein' ? TT(' · nicht qualifiziert', ' · not qualified') : '')));
        li.append(mk('span', 'r', String(i + 1)), nm, mark(mk('span', 'v', fmt(k, num(r[k]))), 'passing', k, w),
          deltaSpan(k, rel.get(season + '|' + r.Rank)?.['d_med_' + k], 'vergleich', 'd_med_' + k, w));
        ol.append(li);
      });
      wrap.append(ol);
      return wrap;
    }));
  });

  dash.draw('sel-player', (sel) => {
    const g = dash.data('passing');
    const counts = g.status === 'ok' ? d3.rollups(g.data, (v) => v.length, (r) => r.Player).sort((a, b) => a[0].localeCompare(b[0])) : [];
    sel.replaceChildren(...counts.map(([p, n]) => new Option(TT(`${p} (${n} ${n === 1 ? 'Saison' : 'Saisons'})`, `${p} (${n} ${n === 1 ? 'season' : 'seasons'})`), p)));
    sel.value = S.player;
    sel.onchange = () => { S.player = sel.value; dash.draw('career'); dash.draw('career-legend'); };
  });

  dash.draw('career-legend', (el) => legend(el, S.rel === 'rel'
    ? [{ label: TT(`${S.player}: Abstand zum Saisonmedian`, `${S.player}: distance to season median`), color: C.red }, { label: TT('Saisonmedian = 0', 'Season median = 0'), color: C.ink, dashed: true }]
    : [{ label: S.player, color: C.red }, { label: 'Liga-Schnitt', color: C.ink, dashed: true }]));

  dash.draw('career', (el) => {
    if (!ready(el, 'passing', 'season_avg', 'vergleich')) return;
    const k = S.metric;
    const rel = relMap();
    const rows = dash.data('passing').data.filter((r) => r.Player === S.player).sort((a, b) => +a.Season - +b.Season);
    if (!rows.length) { el.replaceChildren(mk('p', 'qbp-empty', TT('Kein Spieler gewählt.', 'No player selected.'))); return; }
    const ext = d3.extent(rows, (r) => +r.Season);
    const xDomain = ext[0] === ext[1] ? [ext[0] - 1, ext[1] + 1] : ext;
    if (S.rel === 'rel') {
      const own = rows.map((r) => { const v = rel.get(r.Season + '|' + r.Rank) || {};
        return { x: +r.Season, v: v['d_med_' + k] ?? NaN, title: `${r.Player} (${r.Team}), ${r.Season}`, sub: TT(`${fmtD(k, v['d_med_' + k])} zum Median · ${fmtD(k, v['d_avg_' + k])} zum Schnitt · Perzentil ${v['pct_' + k] ?? '–'}`, `${fmtD(k, v['d_med_' + k])} vs. median · ${fmtD(k, v['d_avg_' + k])} vs. average · percentile ${v['pct_' + k] ?? '–'}`) }; });
      seasonChart(el, { pts: [], k, xDomain, h: 300, zero: true, fmtY: (v) => fmtD(k, v), label: TT(`${M[k].l} von ${S.player} als Abstand zum Median jeder Saison`, `${M[k].l} of ${S.player} as distance to each season's median`), lines: [{ data: own, color: C.red }] });
      return;
    }
    const own = rows.map((r) => { const v = rel.get(r.Season + '|' + r.Rank) || {};
      return { x: +r.Season, v: num(r[k]), title: `${r.Player} (${r.Team}), ${r.Season}`, sub: TT(`${M[k].l}: ${fmt(k, num(r[k]))} · ${fmtD(k, v['d_med_' + k])} zum Median`, `${M[k].l}: ${fmt(k, num(r[k]))} · ${fmtD(k, v['d_med_' + k])} vs. median`) }; });
    const lg = dash.data('season_avg').data.filter((r) => +r.Season >= ext[0] && +r.Season <= ext[1])
      .map((r) => ({ x: +r.Season, v: r['avg_' + k] ?? NaN, title: TT(`Liga-Schnitt ${r.Season}`, `League average ${r.Season}`), sub: `${M[k].l}: ${fmt(k, r['avg_' + k])}` }));
    seasonChart(el, { pts: [], k, xDomain, h: 300, label: TT(`${M[k].l} von ${S.player} pro Saison im Vergleich zum Liga-Schnitt`, `${M[k].l} of ${S.player} per season compared with the league average`),
      lines: [{ data: lg, color: C.ink, dashed: true }, { data: own, color: C.red }] });
  });

  const unit = (k) => (M[k].rate ? '' : TT(' pro Saison', ' per season'));

  dash.draw('z-liga', (el) => {
    if (!ready(el, 'zeitraum_liga')) return;
    const k = S.metric;
    const rows = dash.data('zeitraum_liga').data;
    el.replaceChildren(...rows.map((r) => {
      const box = mk('div', 'kpi');
      if (r.Gruppe === 'Diff') {
        box.append(mk('div', 'yr', TT('B gegenüber A', 'B compared with A')));
        const big = deltaSpan(k, r['avg_' + k], 'zeitraum_liga', 'avg_' + k, 'Gruppe=Diff');
        big.classList.add('qbp-big');
        box.append(big, mk('div', 'lbl', TT(`Veränderung des Liga-Schnitts${unit(k)}`, `Change in the league average${unit(k)}`)));
      } else {
        box.append(mk('div', 'yr', `${r.Gruppe}: ${r.Von}–${r.Bis}`));
        box.append(mark(mk('div', 'qbp-big', fmt(k, r['avg_' + k])), 'zeitraum_liga', 'avg_' + k, 'Gruppe=' + r.Gruppe));
        box.append(mk('div', 'lbl', TT(`Liga-Schnitt ${M[k].l}${unit(k)} · ${r.Saisons} Saisons`, `League average ${M[k].l}${unit(k)} · ${r.Saisons} seasons`)));
      }
      return box;
    }));
  });

  function rankedList(rows, k, source, key) {
    const ol = mk('ol', 'qbp-top four');
    if (!rows.length) { ol.append(mk('li', 'qbp-empty', TT('Kein QB erfüllt die Auswahl.', 'No QB matches the selection.'))); return ol; }
    rows.forEach((r, i) => {
      const w = `${key}=${enc(r[key])}&Player=${enc(r.Player)}`;
      const li = mk('li');
      const nm = mk('span'); nm.append(mk('span', null, r.Player), mk('span', 'qbp-t', TT(`${r.Von}–${r.Bis} · ${r.Saisons} S.`, `${r.Von}–${r.Bis} · ${r.Saisons} szn`)));
      li.append(mk('span', 'r', String(i + 1)), nm, mark(mk('span', 'v', fmt(k, r['v_' + k])), source, 'v_' + k, w), deltaSpan(k, r['d_' + k], source, 'd_' + k, w));
      ol.append(li);
    });
    return ol;
  }
  const byDelta = (k) => (a, b) => (M[k].low ? a['d_' + k] - b['d_' + k] : b['d_' + k] - a['d_' + k]);

  dash.draw('z-top', (el) => {
    if (!ready(el, 'zeitraum')) return;
    const k = S.metric;
    const p = dash.params();
    const all = dash.data('zeitraum').data.filter((r) => r['d_' + k] != null);
    el.replaceChildren(...['A', 'B'].map((g) => {
      const wrap = mk('div');
      const lo = Math.min(Number(p[g.toLowerCase() + '_from']), Number(p[g.toLowerCase() + '_to']));
      const hi = Math.max(Number(p[g.toLowerCase() + '_from']), Number(p[g.toLowerCase() + '_to']));
      wrap.append(mk('div', 'toph', `${g}: ${lo}–${hi}`));
      wrap.append(rankedList(all.filter((r) => r.Gruppe === g).sort(byDelta(k)).slice(0, 15), k, 'zeitraum', 'Gruppe'));
      return wrap;
    }));
  });

  dash.draw('k-bars', (el) => {
    if (!ready(el, 'karriere_n')) return;
    const k = S.metric;
    const n = Number(dash.params().k_n) || 3;
    const top = dash.data('karriere_n').data.filter((r) => r['d_' + k] != null).sort(byDelta(k)).slice(0, 20);
    el.replaceChildren();
    if (!top.length) { el.append(mk('p', 'qbp-empty', TT('Kein QB hat so viele qualifizierte Saisons mit Werten für diese Kennzahl.', 'No QB has that many qualified seasons with values for this metric.'))); return; }
    const W = Math.max(260, el.clientWidth), rowH = 26, mt = 4, mb = 26, mr = 64;
    const H = top.length * rowH + mt + mb;
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img')
      .attr('aria-label', TT(`Die 20 QBs mit dem größten Abstand zum Saisonmedian bei ${M[k].l} in ihren ersten ${n} qualifizierten Saisons`, `The 20 QBs furthest above the season median in ${M[k].l} over their first ${n} qualified seasons`));
    const lab = svg.append('g').attr('class', 'ax');
    lab.selectAll('text').data(top).join('text').text((r) => `${r.Player} (${r.Von})`);
    const ml = Math.min(W * 0.45, Math.ceil(lab.node().getBBox().width) + 14);
    const yb = d3.scaleBand().domain(top.map((r, i) => i)).range([mt, H - mb]).paddingInner(0.25);
    lab.selectAll('text').attr('x', ml - 10).attr('y', (r, i) => yb(i) + yb.bandwidth() / 2).attr('text-anchor', 'end').attr('dominant-baseline', 'middle');
    const ds = top.map((r) => r['d_' + k]).concat(0);
    const x = d3.scaleLinear().domain(d3.extent(ds)).nice().range([ml, W - mr]);
    svg.append('g').attr('class', 'ax').attr('transform', `translate(0,${H - mb})`)
      .call(d3.axisBottom(x).ticks(Math.max(2, Math.floor((W - ml) / 90))).tickFormat((v) => fmtD(k, v)).tickSize(-(H - mb - mt)).tickPadding(8));
    svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', mt).attr('y2', H - mb).style('stroke', C.ink).attr('stroke-width', 1.4);
    svg.append('g').selectAll('rect').data(top).join('rect')
      .attr('x', (r) => Math.min(x(0), x(r['d_' + k]))).attr('width', (r) => Math.max(1, Math.abs(x(r['d_' + k]) - x(0))))
      .attr('y', (r, i) => yb(i)).attr('height', yb.bandwidth()).attr('rx', 3)
      .style('fill', (r) => (good(k, r['d_' + k]) ? C.red : C.grey));
    svg.append('g').selectAll('text').data(top).join('text')
      .attr('x', (r) => Math.max(x(0), x(r['d_' + k])) + 6).attr('y', (r, i) => yb(i) + yb.bandwidth() / 2)
      .attr('dominant-baseline', 'middle').style('font-size', '12px').style('font-weight', '700').style('fill', C.ink).style('font-family', 'var(--sans)')
      .text((r) => fmtD(k, r['d_' + k]));
    const tip = mk('div', 'tip'); el.append(tip);
    svg.append('rect').attr('x', 0).attr('width', W).attr('height', H).style('fill', 'transparent')
      .on('pointermove', (e) => {
        const [, my] = d3.pointer(e);
        const i = Math.floor((my - mt) / ((H - mb - mt) / top.length));
        const r = top[i];
        if (!r) { tip.style.display = 'none'; return; }
        tip.replaceChildren(mk('div', null, `${r.Player}, ${r.Von}–${r.Bis} (${r.Teams})`),
          mk('div', 's', TT(`${M[k].l}${unit(k)}: ${fmt(k, r['v_' + k])} · ${fmtD(k, r['d_' + k])} zum Saisonmedian · ${loc.format(',')(r.DB_gesamt)} Dropbacks`, `${M[k].l}${unit(k)}: ${fmt(k, r['v_' + k])} · ${fmtD(k, r['d_' + k])} vs. season median · ${loc.format(',')(r.DB_gesamt)} dropbacks`)));
        tip.style.display = 'block';
        tip.style.left = Math.min(ml, W - tip.offsetWidth) + 'px';
        tip.style.top = Math.max(0, yb(i) - 52) + 'px';
      })
      .on('pointerleave', () => { tip.style.display = 'none'; });
  });

  // own chart: X against Y
  document.querySelectorAll('[data-nfl="diag"]').forEach((sel) => {
    sel.value = S.diag;
    sel.addEventListener('change', () => { S.diag = sel.value; dash.draw('scatter'); });
  });
  document.querySelectorAll('[data-nfl="lbl"]').forEach((sel) => {
    sel.value = S.lbl;
    sel.addEventListener('change', () => { S.lbl = sel.value; dash.draw('scatter'); });
  });
  document.querySelectorAll('[data-nfl="zoom-reset"]').forEach((b) => b.addEventListener('click', () => { S.zoom = null; dash.draw('scatter'); }));
  document.querySelectorAll('[data-nfl="swap"]').forEach((b) => b.addEventListener('click', () => {
    const p = dash.params();
    dash.setParams({ sx: p.sy, sy: p.sx });
  }));

  dash.draw('sc-player', (sel) => {
    const g = dash.data('passing');
    const names = g.status === 'ok' ? [...new Set(g.data.map((r) => r.Player))].sort((a, b) => a.localeCompare(b)) : [];
    sel.replaceChildren(new Option(TT('Keinen', 'None'), ''), ...names.map((p) => new Option(p, p)));
    sel.value = S.hl || '';
    sel.onchange = () => { S.hl = sel.value; dash.draw('scatter'); };
  });

  dash.draw('sc-r', (el) => {
    const st = dash.data('streu_stats');
    el.textContent = st.status === 'ok' && st.data[0]?.r != null ? loc.format('.2f')(st.data[0].r) : '–';
  });
  dash.draw('sc-n', (el) => {
    const st = dash.data('streu_stats');
    el.textContent = st.status === 'ok' ? loc.format(',')(st.data[0]?.n ?? 0) : '–';
  });
  dash.draw('sc-word', (el) => {
    const st = dash.data('streu_stats');
    const r = st.status === 'ok' ? st.data[0]?.r : null;
    const a = r == null ? null : Math.abs(r);
    el.textContent = r == null ? TT('nicht berechenbar', 'not computable') : a >= 0.7 ? TT('stark', 'strong') : a >= 0.4 ? TT('mittel', 'moderate') : a >= 0.2 ? TT('schwach', 'weak') : TT('kaum vorhanden', 'barely any');
  });

  dash.draw('scatter', (el) => {
    if (!ready(el, 'streu', 'streu_stats')) return;
    const p = dash.params();
    const sx = p.sx || 'EPA_per_Play', sy = p.sy || 'CPOE';
    const relative = p.s_val === 'rel';
    // a zoom belongs to one choice of axes and points; any other choice shows everything again
    const zkey = [sx, sy, p.s_val, p.s_lvl, p.s_from, p.s_to, p.s_min].join('|');
    if (S.zoom && S.zoom.key !== zkey) S.zoom = null;
    const pts = dash.data('streu').data;
    const st = dash.data('streu_stats').data[0] || {};
    el.replaceChildren();
    document.querySelectorAll('[data-nfl="zoom-reset"]').forEach((b) => { b.disabled = !S.zoom; });
    if (!pts.length) { el.append(mk('p', 'qbp-empty', TT('Für diese Auswahl gibt es keine Punkte. CPOE, aDOT und QBR gibt es erst ab 2006.', 'No points for this selection. CPOE, aDOT and QBR start in 2006.'))); return; }
    const fx = (v) => (relative ? fmtD(sx, v) : fmt(sx, v)), fy = (v) => (relative ? fmtD(sy, v) : fmt(sy, v));
    const W = Math.max(260, el.clientWidth);
    const H = Math.max(320, Math.min(560, Math.round(W * 0.62)));
    const mt = 12, mr = 16, mb = 52;
    const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img')
      .attr('aria-label', TT(`Streudiagramm: ${M[sx].l} auf der X-Achse gegen ${M[sy].l} auf der Y-Achse, ${pts.length} Punkte`, `Scatter plot: ${M[sx].l} on the x-axis against ${M[sy].l} on the y-axis, ${pts.length} points`));
    let xd, yd;
    if (S.zoom) { xd = S.zoom.x; yd = S.zoom.y; } else {
      xd = d3.extent(pts, (q) => q.x); yd = d3.extent(pts, (q) => q.y);
      if (relative) { xd = d3.extent(xd.concat(0)); yd = d3.extent(yd.concat(0)); }
    }
    const y = d3.scaleLinear().domain(yd).range([H - mb, mt]);
    if (!S.zoom) y.nice();
    const yAx = svg.append('g').attr('class', 'ax').call(d3.axisLeft(y).ticks(6).tickFormat(fy).tickSize(0));
    const ml = Math.ceil(yAx.node().getBBox().width) + 34;
    const x = d3.scaleLinear().domain(xd).range([ml, W - mr]);
    if (!S.zoom) x.nice();
    yAx.attr('transform', `translate(${ml},0)`).call(d3.axisLeft(y).ticks(6).tickFormat(fy).tickSize(-(W - ml - mr)).tickPadding(8));
    svg.append('g').attr('class', 'ax').attr('transform', `translate(0,${H - mb})`)
      .call(d3.axisBottom(x).ticks(Math.max(2, Math.floor((W - ml) / 80))).tickFormat(fx).tickSize(-(H - mb - mt)).tickPadding(8));
    const axl = svg.append('g').attr('class', 'ax');
    axl.append('text').attr('x', (ml + W - mr) / 2).attr('y', H - 8).attr('text-anchor', 'middle').style('font-weight', '700')
      .text(M[sx].l + (relative ? TT(' (± Saisonmedian)', ' (± season median)') : '') + (S.zoom ? TT(' · gezoomt', ' · zoomed') : ''));
    axl.append('text').attr('transform', `translate(12,${(mt + H - mb) / 2}) rotate(-90)`).attr('text-anchor', 'middle').style('font-weight', '700')
      .text(M[sy].l + (relative ? TT(' (± Saisonmedian)', ' (± season median)') : ''));
    // everything inside the plot is clipped to it, so a zoom cuts lines and dots at the edge
    const clipId = 'sc-clip-' + Math.random().toString(36).slice(2, 8);
    svg.append('clipPath').attr('id', clipId).append('rect').attr('x', ml).attr('y', mt).attr('width', W - mr - ml).attr('height', H - mb - mt);
    const plot = svg.append('g').attr('clip-path', `url(#${clipId})`);
    const [x0, x1] = x.domain(), [y0, y1] = y.domain();
    // reference lines: median 0 when relative, else mean of all points
    const rx = relative ? 0 : st.mean_x, ry = relative ? 0 : st.mean_y;
    if (rx != null) plot.append('line').attr('x1', x(rx)).attr('x2', x(rx)).attr('y1', mt).attr('y2', H - mb).style('stroke', C.grey).attr('stroke-dasharray', '3 4');
    if (ry != null) plot.append('line').attr('x1', ml).attr('x2', W - mr).attr('y1', y(ry)).attr('y2', y(ry)).style('stroke', C.grey).attr('stroke-dasharray', '3 4');
    // diagonals: equal combined level, in standard deviations from the mean of all dots (lower is better for INT and sacks)
    if (S.diag !== 'off' && st.sd_x && st.sd_y) {
      const dx = M[sx].low ? -1 : 1, dy = M[sy].low ? -1 : 1;
      const level = (xv, yv) => (dx * (xv - st.mean_x)) / st.sd_x + (dy * (yv - st.mean_y)) / st.sd_y;
      const corners = [level(x0, y0), level(x0, y1), level(x1, y0), level(x1, y1)];
      const span = d3.max(corners) - d3.min(corners);
      const step = span > 16 ? 2 : span > 6 ? 1 : span > 3 ? 0.5 : 0.25;
      const kLo = Math.ceil(d3.min(corners) / step) * step, kHi = Math.floor(d3.max(corners) / step) * step;
      const yAt = (k, xv) => st.mean_y + ((k - (dx * (xv - st.mean_x)) / st.sd_x) * st.sd_y) / dy;
      const xAt = (k, yv) => st.mean_x + ((k - (dy * (yv - st.mean_y)) / st.sd_y) * st.sd_x) / dx;
      const yLo = Math.min(y0, y1), yHi = Math.max(y0, y1), xLo = Math.min(x0, x1), xHi = Math.max(x0, x1);
      const lab = (k) => (k > 0 ? '+' : k < 0 ? '−' : '±') + loc.format(step < 1 ? '.2~f' : 'd')(Math.abs(k)) + ' σ';
      for (let i = 0; kLo + i * step <= kHi + 1e-9; i++) {
        const k = Math.round((kLo + i * step) * 100) / 100;
        plot.append('line').attr('x1', x(x0)).attr('y1', y(yAt(k, x0))).attr('x2', x(x1)).attr('y2', y(yAt(k, x1)))
          .style('stroke', k === 0 ? C.grey : C.muted).attr('stroke-width', k === 0 ? 1.4 : 1).attr('stroke-dasharray', k === 0 ? null : '2 4');
        // label at the end of the line on the "better" side of the x axis, kept inside the plot
        let lx = dx > 0 ? xHi : xLo, ly = yAt(k, lx);
        if (ly < yLo || ly > yHi) { ly = ly > yHi ? yHi : yLo; lx = xAt(k, ly); }
        if (lx >= xLo && lx <= xHi) {
          const atTop = Math.abs(y(ly) - y(yHi)) < 2;
          plot.append('text').attr('x', x(lx) + (dx > 0 ? -4 : 4)).attr('y', y(ly) + (atTop ? 12 : -5)).attr('text-anchor', dx > 0 ? 'end' : 'start')
            .style('font-size', '10px').style('fill', C.grey).style('font-family', 'var(--sans)').text(lab(k));
        }
      }
    }
    const hl = S.hl || '';
    const inView = (q) => q.x >= Math.min(x0, x1) && q.x <= Math.max(x0, x1) && q.y >= Math.min(y0, y1) && q.y <= Math.max(y0, y1);
    const base = pts.filter((q) => q.Player !== hl), mine = pts.filter((q) => q.Player === hl);
    const zr = S.zoom ? 5 : 4;
    plot.append('g').selectAll('circle').data(base).join('circle').attr('cx', (q) => x(q.x)).attr('cy', (q) => y(q.y)).attr('r', zr)
      .style('fill', C.gold).style('opacity', S.zoom ? 0.7 : 0.55);
    if (st.slope != null) {
      plot.append('line').attr('x1', x(x0)).attr('y1', y(st.intercept + st.slope * x0)).attr('x2', x(x1)).attr('y2', y(st.intercept + st.slope * x1))
        .style('stroke', C.ink).attr('stroke-width', 1.8).attr('stroke-dasharray', '6 4');
    }
    plot.append('g').selectAll('circle').data(mine).join('circle').attr('cx', (q) => x(q.x)).attr('cy', (q) => y(q.y)).attr('r', 6)
      .style('fill', C.red).style('stroke', '#fff').attr('stroke-width', 1.5);
    plot.append('g').selectAll('text').data(mine).join('text').attr('x', (q) => x(q.x) + 9).attr('y', (q) => y(q.y) + 4)
      .style('font-size', '11px').style('font-weight', '700').style('fill', C.red).style('font-family', 'var(--sans)')
      .text((q) => q.Zeitraum);
    // name the dots once few enough are in view (threshold chosen by the reader); overlapping names are skipped
    {
      const shown = base.filter(inView);
      const limit = S.lbl === 'all' ? Infinity : Number(S.lbl || 0);
      if (limit > 0 && shown.length <= limit) {
        const placed = [];
        const free = (bx) => placed.every((o) => bx.x1 < o.x0 || bx.x0 > o.x1 || bx.y1 < o.y0 || bx.y0 > o.y1);
        const lg = plot.append('g');
        for (const q of shown.slice().sort((a, b) => b.y - a.y)) {
          const t = `${q.Player} ${q.Zeitraum}`;
          const w = t.length * 5.6, py = y(q.y) + 3;
          const left = x(q.x) + 7 + w > W - mr;
          const px = left ? x(q.x) - 7 : x(q.x) + 7;
          const box = left ? { x0: px - w, x1: px, y0: py - 9, y1: py + 2 } : { x0: px, x1: px + w, y0: py - 9, y1: py + 2 };
          if (!free(box)) continue;
          placed.push(box);
          lg.append('text').attr('x', px).attr('y', py).attr('text-anchor', left ? 'end' : 'start').style('font-size', '10px').style('fill', C.ink).style('font-family', 'var(--sans)').text(t);
        }
      }
    }
    const tip = mk('div', 'tip'); el.append(tip);
    const showTip = (e) => {
      const [mx, my] = d3.pointer(e, svg.node());
      const n = d3.least(pts.filter(inView), (q) => (x(q.x) - mx) ** 2 + (y(q.y) - my) ** 2);
      if (!n || (x(n.x) - mx) ** 2 + (y(n.y) - my) ** 2 > 400) { tip.style.display = 'none'; return; }
      tip.replaceChildren(mk('div', null, `${n.Player} (${n.Team}), ${n.Zeitraum}`),
        mk('div', 's', `${M[sx].a}: ${fx(n.x)} · ${M[sy].a}: ${fy(n.y)}`),
        mk('div', 's', TT(`${loc.format(',')(n.Dropbacks)} Dropbacks${n.Saisons > 1 ? ' · ' + n.Saisons + ' Saisons' : ''}`, `${loc.format(',')(n.Dropbacks)} dropbacks${n.Saisons > 1 ? ' · ' + n.Saisons + ' seasons' : ''}`)));
      tip.style.display = 'block';
      tip.style.left = Math.min(Math.max(0, x(n.x) + 12), W - tip.offsetWidth) + 'px';
      tip.style.top = Math.max(0, y(n.y) - 64) + 'px';
    };
    // drag a rectangle to zoom in, double-click to show everything again
    const brush = d3.brush().extent([[ml, mt], [W - mr, H - mb]])
      .on('start', () => { tip.style.display = 'none'; })
      .on('end', (e) => {
        if (!e.selection) return;
        const [[bx0, by0], [bx1, by1]] = e.selection;
        if (Math.abs(bx1 - bx0) < 8 || Math.abs(by1 - by0) < 8) { bg.call(brush.move, null); return; }
        S.zoom = { key: zkey, x: [x.invert(bx0), x.invert(bx1)], y: [y.invert(by1), y.invert(by0)] };
        dash.draw('scatter');
      });
    const bg = svg.append('g').attr('class', 'brush').call(brush);
    bg.selectAll('.selection').style('fill', C.red).style('fill-opacity', 0.08).style('stroke', C.red);
    bg.on('pointermove.tip', showTip).on('pointerleave.tip', () => { tip.style.display = 'none'; })
      .on('dblclick.zoom', () => { if (S.zoom) { S.zoom = null; dash.draw('scatter'); } });
  });

  // table: two columns that follow the chosen metric
  dash.draw('th-d', (th) => { th.textContent = TT(`${M[S.metric].a} ± Median`, `${M[S.metric].a} ± median`); th.dataset.field = 'd_med_' + S.metric; });
  dash.draw('th-p', (th) => { th.textContent = TT(`${M[S.metric].a} Perz.`, `${M[S.metric].a} pct.`); th.dataset.field = 'pct_' + S.metric; });

  const COLS = ['Season', 'Rank', 'Player', 'Team', 'Dropbacks', 'RTG', 'QBR', 'YDS', 'CMP_pct', 'TD', 'INT', 'SK', 'FPTS', 'FP_per_G', 'EPA_per_Play', 'Total_EPA', 'CPOE', 'Success_pct', 'ADOT'];
  const TXT = new Set(['Player', 'Team']);
  document.querySelectorAll('#tabelle thead th').forEach((th) => {
    th.addEventListener('click', () => {
      const key = th.dataset.rel ? 'REL_' + th.dataset.rel : th.dataset.field;
      if (!key) return;
      if (S.sortKey === key) S.asc = !S.asc;
      else { S.sortKey = key; S.asc = TXT.has(key) || key === 'Rank' || key === 'Season' || !!(M[key] && M[key].low); }
      document.querySelectorAll('#tabelle thead th').forEach((h) => h.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', S.asc ? 'ascending' : 'descending');
      dash.draw('tbody');
    });
    if (th.dataset.field === S.sortKey) th.setAttribute('aria-sort', 'ascending');
  });

  dash.draw('tbody', (tb) => {
    const d = dash.data('passing'), v = dash.data('vergleich');
    if (d.status !== 'ok' || v.status !== 'ok') {
      const tr = mk('tr');
      const td = mk('td', 'l qbp-empty', d.status === 'loading' || v.status === 'loading' ? TT('Lädt …', 'Loading …') : TT('Die Daten konnten nicht geladen werden.', 'The data could not be loaded.'));
      td.colSpan = COLS.length + 2; tr.append(td); tb.replaceChildren(tr); return;
    }
    const k = S.metric;
    const rel = relMap();
    const val = (r, key) => {
      if (key === 'REL_d') return rel.get(r.Season + '|' + r.Rank)?.['d_med_' + k] ?? NaN;
      if (key === 'REL_p') return rel.get(r.Season + '|' + r.Rank)?.['pct_' + k] ?? NaN;
      return num(r[key]);
    };
    const key = S.sortKey, dir = S.asc ? 1 : -1;
    const rows = (S.ts ? d.data.filter((r) => r.Season === S.ts) : d.data.slice()).sort((a, b) => {
      let c;
      if (TXT.has(key)) c = String(a[key]).localeCompare(String(b[key]));
      else {
        const va = val(a, key), vb = val(b, key);
        if (isNaN(va) && isNaN(vb)) c = 0; else if (isNaN(va)) return 1; else if (isNaN(vb)) return -1; else c = va - vb;
      }
      return c * dir || (+a.Season - +b.Season) || (+a.Rank - +b.Rank);
    });
    tb.replaceChildren(...rows.map((r) => {
      const tr = mk('tr');
      for (const c of COLS.slice(0, 4)) tr.append(mk('td', TXT.has(c) ? 'l' : null, r[c] ?? ''));
      const rv = rel.get(r.Season + '|' + r.Rank) || {};
      const dd = rv['d_med_' + k];
      const dtd = mk('td', 'hl' + (dd != null && dd !== 0 ? (good(k, dd) ? ' up' : ' down') : ''), fmtD(k, dd));
      tr.append(dtd, mk('td', 'hl', rv['pct_' + k] == null ? '–' : String(rv['pct_' + k])));
      for (const c of COLS.slice(4)) tr.append(mk('td', null, fmt(c, num(r[c]))));
      return tr;
    }));
  });
})();
