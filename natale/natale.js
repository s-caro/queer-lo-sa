/* =========================================================
   QUEER LO SA? — TEMA NATALIZIO 🎄🏳️‍🌈
   Si attiva da index.html (window.TEMA_NATALE = true) o con ?tema=natale
   ========================================================= */
(function () {
  const LESBO = ['#D52D00', '#FF9A56', '#FFFFFF', '#D362A4', '#A30262'];

  // ---------- colori e icone usati dal gioco ----------
  let actx = null;
  function bell(freq, when, dur, vol) {
    const c = actx, t = c.currentTime + when;
    [[1, vol], [2.76, vol * .35], [5.4, vol * .12]].forEach(([mul, v]) => {   // timbro "campanella"
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = freq * mul;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
    });
  }
  window.TEMA = {
    // niente «Coatta vegana» a Natale; solo la Musica ha una posizione fissa
    fisse: { 'Musica': 7 },
    preparaDati(raw) {
      const out = { ...raw };
      delete out['Coatta vegana'];
      for (const [cat, qs] of Object.entries(window.QUIZ_NATALE || {}))
        out[cat] = (out[cat] || []).concat(qs);
      if (Array.isArray(window.MUSIC_NATALE))
        out['Musica'] = (out['Musica'] || []).concat(window.MUSIC_NATALE);
      return out;
    },
    // spicchi: arancio-rosso, verde abete, magenta, oro, verde scuro, rosa
    colori: ['#C62A0E', '#1E6B3C', '#A30262', '#C98A1E', '#0F5132', '#C24D8F'],
    iconePausa: ['🎄', '❄️', '🎁', '⭐', '💖', '🧡', '🤍', '💗', '🔔', '🍪'],
    // "Jingle Bells" (melodia tradizionale, 1857)
    fanfara() {
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume();
        const E = 659.3, G = 784, C = 523.3, D = 587.3;
        const notes = [[E, .16], [E, .16], [E, .34], [E, .16], [E, .16], [E, .34], [E, .16], [G, .16], [C, .22], [D, .1], [E, .5]];
        let t = 0;
        notes.forEach(([f, d]) => { bell(f, t, Math.max(.35, d * 2.2), .16); t += d; });
      } catch (e) {}
    },
  };
  // sblocca l'audio al primo tocco (telefoni)
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => {
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) {}
  }, { capture: true, passive: true }));

  const $ = id => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

  // ---------- neve ----------
  function snow() {
    const cv = el('canvas'); cv.id = 'snow-canvas'; document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W, H, dpr, flakes = [];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      const n = Math.round(Math.min(140, (innerWidth * innerHeight) / 9000));
      while (flakes.length < n) flakes.push(newFlake(true));
      flakes.length = n;
    }
    function newFlake(anywhere) {
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -10, r: (Math.random() * 2.6 + 1) * dpr,
               vy: (Math.random() * .6 + .35) * dpr, ph: Math.random() * 6.28, a: Math.random() * .5 + .45 };
    }
    resize(); addEventListener('resize', resize);
    (function loop(t) {
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.vy * (1 + f.r / (4 * dpr)); f.x += Math.sin(t * .0006 + f.ph) * .4 * dpr;
        if (f.y > H + 10) Object.assign(f, newFlake(false));
        ctx.globalAlpha = f.a; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill();
      }
      requestAnimationFrame(loop);
    })(0);
  }

  // ---------- festone di lucine in alto ----------
  function garland() {
    const g = el('div'); g.id = 'xmas-garland'; document.body.appendChild(g);
    function build() {
      const W = innerWidth, swag = W < 600 ? 130 : 220, sag = W < 600 ? 16 : 24, top = 4;
      const y = x => top + sag * Math.sin(Math.PI * ((x % swag) / swag));
      let d = `M0 ${top}`;
      for (let x = 4; x <= W; x += 4) d += ` L${x} ${y(x).toFixed(1)}`;
      const step = W < 600 ? 32 : 44;
      let bulbs = '';
      for (let i = 0, x = step / 2; x < W; x += step, i++) {
        const c = LESBO[i % LESBO.length];
        bulbs += `<span class="bulb" style="left:${x}px;top:${y(x) + 1}px;--b:${c};animation-delay:${(-Math.random() * 2).toFixed(2)}s"></span>`;
      }
      g.innerHTML = `<svg width="${W}" height="${top + sag + 6}"><path d="${d}" fill="none" stroke="#1b3d2a" stroke-width="2.5"/></svg>${bulbs}`;
    }
    build(); addEventListener('resize', build);
  }

  // ---------- alberi decorati e neve per terra ----------
  function tree(flip) {
    let lights = '';
    const pts = [[50,30],[40,48],[60,52],[35,70],[52,74],[68,70],[30,92],[46,96],[62,96],[76,90],[42,118],[25,116],[58,120],[78,116]];
    pts.forEach(([x, y], i) => { lights += `<circle class="tl" cx="${x}" cy="${y}" r="3.2" fill="${LESBO[i % LESBO.length]}" style="animation-delay:${(i * .23).toFixed(2)}s"/>`; });
    return `<svg class="xmas-tree${flip ? ' flip' : ''}" viewBox="0 0 100 150" aria-hidden="true">
      <rect x="44" y="124" width="12" height="20" rx="2" fill="#5a3825"/>
      <polygon points="50,14 80,56 20,56" fill="#1E6B3C"/>
      <polygon points="50,34 88,92 12,92" fill="#18603A"/>
      <polygon points="50,62 96,130 4,130" fill="#124F30"/>
      <path d="M26 56 Q50 66 74 50 M18 92 Q50 104 82 86 M10 128 Q50 140 92 122" stroke="#fff" stroke-width="2" fill="none" opacity=".55" stroke-dasharray="3 4"/>
      ${lights}
      <polygon class="tstar" points="50,2 53.5,10.5 62,10.8 55.5,16 57.8,24.5 50,19.6 42.2,24.5 44.5,16 38,10.8 46.5,10.5" fill="#FFD36B"/>
    </svg>`;
  }
  const GROUND = `<svg class="xmas-ground" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 55 Q120 20 260 48 T520 42 T780 50 T1000 30 V100 H0Z" fill="#e9eff9"/>
      <path d="M0 72 Q180 45 360 66 T720 62 T1000 58 V100 H0Z" fill="#ffffff"/></svg>`;

  function decorate(screenId) {
    const s = $(screenId); if (!s) return;
    const d = el('div', 'xmas-deco', `<div class="xmas-trees">${tree(false)}${tree(true)}</div>${GROUND}`);
    s.insertBefore(d, s.querySelector('.content'));
  }

  // ---------- cappello di Babbo Natale sul logo ----------
  const HAT = `<svg viewBox="0 0 120 100" aria-hidden="true">
      <path d="M14 78 C 26 30, 64 6, 96 22 C 108 28, 112 44, 104 58 C 96 40, 78 34, 66 44 C 58 52, 56 66, 58 78 Z" fill="#C62A0E"/>
      <path d="M58 78 C 56 66, 58 52, 66 44 C 70 41, 76 40, 80 41 C 70 48, 66 62, 68 78 Z" fill="#8e1a06" opacity=".55"/>
      <rect x="6" y="70" width="64" height="20" rx="10" fill="#fff"/>
      <circle cx="106" cy="62" r="11" fill="#fff"/></svg>`;

  function hats() {
    // telefono in verticale: sul logo vero e proprio
    document.querySelectorAll('.portrait-logo').forEach(img => {
      const w = el('span', 'logo-wrap'); img.parentNode.insertBefore(w, img); w.appendChild(img);
      w.appendChild(el('span', 'santa-hat portrait', HAT));
    });
    // schermi orizzontali: il logo è disegnato nello sfondo → calcolo dove cade la "Q"
    ['screen-wheel', 'screen-break'].forEach(id => {
      const h = el('span', 'santa-hat landscape', HAT); $(id).appendChild(h);
    });
    const IMG_W = 1376, IMG_H = 768;
    function place() {
      const W = innerWidth, H = innerHeight, sc = Math.max(W / IMG_W, H / IMG_H);
      const ox = (W - IMG_W * sc) / 2, oy = (H - IMG_H * sc) / 2;
      document.querySelectorAll('.santa-hat.landscape').forEach(h => {
        h.style.width = `${140 * sc}px`;
        h.style.left = `${ox + 300 * sc}px`;
        h.style.top = `${oy + 58 * sc}px`;
      });
    }
    place(); addEventListener('resize', place);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('tema-natale');
    document.title = 'Queer lo sa? · Edizione di Natale 🎄';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#0F5132');
    snow(); garland(); decorate('screen-wheel'); decorate('screen-break'); hats();
    const fin = document.querySelector('.finish-title');
    if (fin) fin.textContent = 'Buone feste e grazie per aver giocato! 🎄🏳️‍🌈';
    const bc = document.querySelector('.break-content');
    if (bc) {
      const t = el('div', 'xmas-break-title', '🎄 Pausa natalizia 🎄');
      const timer = $('break-timer'); bc.insertBefore(t, timer);
    }
  });
})();
