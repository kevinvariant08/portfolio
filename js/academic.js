(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* phone menu */
  const nav = $('#nav'), btn = $('#menuBtn');
  if (btn) {
    btn.addEventListener('click', () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', String(o)); });
    $$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }));
  }

  /* current section in the top bar */
  const links = $$('#nav a[href^="#"]');
  const secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)));
    }), { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(s => io.observe(s));
  }

  /* full-size images */
  const viewer = $('#viewer');
  if (viewer) {
    const img = $('img', viewer);
    $$('[data-zoom]').forEach(b => b.addEventListener('click', () => {
      const src = b.querySelector('img'); img.src = b.dataset.zoom || src.currentSrc || src.src; img.alt = src.alt; viewer.showModal();
    }));
    $('button', viewer).addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  }

  /* one recording at a time */
  document.addEventListener('play', e => { $$('audio, video').forEach(m => { if (m !== e.target) m.pause(); }); }, true);

  /* Gibbs phenomenon figure */
  const cvs = $('#gibbs');
  if (cvs) {
    const g = cvs.getContext('2d'), nIn = $('#gN'), nOut = $('#gNo'); let win = 'rect';
    const weight = (j, N) => { const x = j / (N + 1); if (win === 'rect') return 1; if (win === 'hann') return .5 * (1 + Math.cos(Math.PI * x)); return Math.sin(Math.PI * x) / (Math.PI * x); };
    const S = (x, N) => { let s = 0; for (let j = 1; j <= N; j++) { const k = 2 * j - 1; s += weight(j, N) * Math.sin(k * x) / k; } return 4 / Math.PI * s; };
    const render = () => {
      const N = +nIn.value; nOut.textContent = N;
      const d = Math.min(devicePixelRatio || 1, 2), w = cvs.clientWidth || 640, h = w * 9 / 16;
      cvs.width = Math.round(w * d); cvs.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0);
      const padX = 26, padY = h * .14, X = x => padX + (x + Math.PI) / (2 * Math.PI) * (w - padX - 10), Y = y => h / 2 - y * (h / 2 - padY) / 1.25;
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#D9D6CF'; g.lineWidth = 1;
      [-1, 0, 1].forEach(v => { g.beginPath(); g.moveTo(padX, Y(v)); g.lineTo(w - 10, Y(v)); g.stroke(); });
      g.strokeStyle = '#8A8F99'; g.lineWidth = 1.4; g.setLineDash([5, 5]); g.beginPath();
      g.moveTo(X(-Math.PI), Y(-1)); g.lineTo(X(0), Y(-1)); g.lineTo(X(0), Y(1)); g.lineTo(X(Math.PI), Y(1)); g.stroke(); g.setLineDash([]);
      g.strokeStyle = '#1D3A66'; g.lineWidth = 2.2; g.beginPath();
      for (let p = 0; p <= 600; p++) { const x = -Math.PI + p / 600 * 2 * Math.PI, y = S(x, N); p ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); }
      g.stroke();
      g.fillStyle = '#767C88'; g.font = 'italic 13px "Source Serif 4", Georgia, serif'; g.fillText('1', 8, Y(1) + 4); g.fillText('\u22121', 4, Y(-1) + 4);
      let mx = -9, lo = null, hi = null;
      for (let p = 1; p <= 4000; p++) { const x = p / 4000 * Math.PI / 2, y = S(x, N); if (y > mx) mx = y; if (hi === null && y >= .8) hi = x; }
      for (let p = 1; p <= 4000; p++) { const x = -p / 4000 * Math.PI / 2; if (S(x, N) <= -.8) { lo = x; break; } }
      const over = Math.max(0, (mx - 1) / 2 * 100);
      $('#gOver').textContent = over.toFixed(over < .1 ? 2 : 1) + '%';
      $('#gRise').textContent = (hi !== null && lo !== null) ? ((hi - lo) / Math.PI).toFixed(3) + '\u03c0' : 'not reached';
    };
    nIn.addEventListener('input', render);
    $$('.gibbs .seg button').forEach(b => b.addEventListener('click', () => { win = b.dataset.w; $$('.gibbs .seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); render(); }));
    if ('ResizeObserver' in window) new ResizeObserver(render).observe(cvs); else render();
  }
})();
