/* Niners Faithful Europe: kleine Laufzeit für das QB-Passing-Dashboard (Ersatz für die Claude-Dashboard-Umgebung).
   Daten kommen aus window.NFL_DATA, Berechnungen laufen im Browser. */
(function () {
  const calcs = [];
  const draws = new Map();
  const onDatas = [];
  const values = { passing: window.NFL_DATA || [] };
  const params = Object.assign({}, window.NFL_PARAMS || {});
  let observer = null;
  let rendering = false;

  function compute() {
    for (const c of calcs) values[c.id] = c.fn(...c.inputs.map((i) => values[i] || []));
  }
  function visible(el) { return !el.closest('[hidden]'); }
  function runDraw(name) {
    const fn = draws.get(name);
    if (!fn) return;
    document.querySelectorAll(`[data-draw="${name}"]`).forEach((el) => { if (visible(el)) fn(el); });
  }
  function render() {
    if (rendering) return;
    rendering = true;
    if (observer) observer.disconnect();
    try {
      onDatas.forEach((f) => f());
      for (const name of draws.keys()) runDraw(name);
    } finally {
      if (observer) observer.observe(document.querySelector('.nfl') || document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
      rendering = false;
    }
  }
  let queued = false;
  const schedule = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; render(); }); };

  window.dash = {
    data: (id) => ({ status: 'ok', data: values[id] ?? [], columns: [], refreshing: false, truncated: false }),
    calc: (id, def) => { calcs.push({ id, inputs: def.inputs, fn: def.fn }); },
    loader: () => {},
    draw: (name, fn) => { if (fn) draws.set(name, fn); else runDraw(name); },
    onData: (fn) => { onDatas.push(fn); },
    params: () => Object.assign({}, params),
    setParams: (p) => { Object.assign(params, p); compute(); schedule(); },
    resetParams: () => { Object.keys(params).forEach((k) => delete params[k]); Object.assign(params, window.NFL_PARAMS || {}); compute(); schedule(); },
    setLink: (id) => { try { history.replaceState(null, '', '#' + id); } catch (e) { /* ignore */ } },
    refresh: () => {},
    colors: ['#C8102E', '#B8963E', '#111111']
  };
  window.NFL_START = function () {
    compute();
    observer = new MutationObserver(schedule);
    render();
    let w = window.innerWidth;
    window.addEventListener('resize', () => { if (Math.abs(window.innerWidth - w) > 8) { w = window.innerWidth; schedule(); } });
  };
})();
