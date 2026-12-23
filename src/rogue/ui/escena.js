'use strict';
/* El lado derecho: fotos de fondo, nieve y el comparador con grabaciones reales del juego, sin la mejora y con ella. */
const MEDIOS = {
  'acr-menu': { modo: 'corte', f: 'hud' }, 'acr-trucos': { modo: 'pila', f: 'debug', p: 2.37 }, 'acr-traje': { modo: 'corte', f: 'traje' }, 'acr-pantalla': { modo: 'pila', f: 'ancha', p: 2.37 }, 'acr-texturas': { modo: 'corte', f: 'textura' }, 'acr-puntero': { modo: 'pila', f: 'raton', p: 2 },
  'acr-mando': { modo: 'pila', f: 'mando', p: 2 }, 'acr-intro': { modo: 'pila', f: 'intro', p: 2.37 }, graficos: { modo: 'corte', f: 'graficos' },
};
const Escena = (() => {
  const caja = document.querySelector('#compara'); let cual = null; let anim = 0; let foto = null; const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoja = (n, c, ...x) => { const e = document.createElement(n); if (c) e.className = c; e.append(...x); return e; };
  const video = (f) => { const v = document.createElement('video'); v.src = f; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; return v; };
  /* Los dos videos van a la par: el de «con» sigue al de «sin» */
  function junta(a, b) { const da = () => { if (!a.isConnected) return; Promise.all([a.play(), b.play()]).catch(() => {}); }; let n = 0; const ya = () => { n += 1; if (n === 2) da(); }; a.addEventListener('canplaythrough', ya, { once: true }); b.addEventListener('canplaythrough', ya, { once: true }); a.addEventListener('timeupdate', () => { if (Math.abs(a.currentTime - b.currentTime) > 0.12 && b.readyState > 1 && !b.seeking) b.currentTime = a.currentTime; }); if (calma) { a.addEventListener('canplaythrough', () => { a.pause(); b.pause(); }); } }
  function quita() { cancelAnimationFrame(anim); caja.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); }); caja.replaceChildren(); caja.className = ''; }
  function compara(id, t) {
    const m = MEDIOS[id]; document.body.classList.toggle('comparando', !!m); if (!m) { if (cual) { quita(); cual = null; } return; }
    const marca = `${id} ${t('sin1')}`; if (cual === marca) return; quita(); cual = marca; caja.className = m.modo; const a = video(`v-${m.f}-sin.mp4`); const b = video(`v-${m.f}-con.mp4`); junta(a, b);
    if (m.modo === 'pila') { caja.style.setProperty('--p', m.p); caja.append(hoja('figure', '', a, hoja('span', 'rotulo', t('sin1'))), hoja('figure', 'si', b, hoja('span', 'rotulo', t('con1')))); return; }
    const pon = (x) => caja.style.setProperty('--x', `${x}%`); const r = document.createElement('input'); r.type = 'range'; r.min = 2; r.max = 98; r.step = 0.5; r.setAttribute('aria-label', `${t('sin1')} / ${t('con1')}`); r.dataset.k = 'corte'; let suyo = false; r.oninput = () => { suyo = true; pon(r.value); };
    caja.append(hoja('div', 'capa', a), hoja('div', 'capa con', b), hoja('div', 'asa'), hoja('span', 'rotulo', t('sin1')), hoja('span', 'rotulo si', t('con1')), r); const fin = 50; r.value = fin; if (calma) { pon(fin); return; }
    // una pasada al llegar, para que se vea que se puede mover
    const t0 = performance.now(); const paso = (n) => { if (suyo) return; const k = Math.min(1, (n - t0) / 1500); const e = 1 - (1 - k) ** 3; pon(96 - (96 - fin) * e); if (k < 1) anim = requestAnimationFrame(paso); }; pon(96); anim = requestAnimationFrame(paso);
  }
  function fondo(f) { if (f === foto) return; foto = f; const [x, y] = [document.querySelector('#e1'), document.querySelector('#e2')]; const [a, b] = x.classList.contains('va') ? [y, x] : [x, y]; a.src = f; a.decode().catch(() => {}).then(() => { if (foto === f) { a.classList.add('va'); b.classList.remove('va'); } }); }
  /* Nieve como la de los menus del juego. Se para con el juego abierto o con la ventana en segundo plano, para no gastar nada */
  const c = document.querySelector('#nieve'); const g = c.getContext('2d'); let copos = []; let quieta = false; let ult = 0;
  function mide() { const r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height; copos = Array.from({ length: Math.round(r.width * r.height / 11000) }, () => { const z = Math.random(); return { x: Math.random() * r.width, y: Math.random() * r.height, r: 0.8 + z * z * 5.5, v: 14 + z * 46, d: 8 + z * 26, a: z > 0.8 ? 0.13 : 0.24 + z * 0.4, f: Math.random() * 7 }; }); }
  function nieva(n) { requestAnimationFrame(nieva); if (quieta || document.hidden || document.body.classList.contains('comparando') || n - ult < 32) return; const s = Math.min(0.1, (n - ult) / 1000); ult = n; g.clearRect(0, 0, c.width, c.height); for (const k of copos) { k.y += k.v * s; k.x += (k.d + Math.sin(n / 1400 + k.f) * 12) * s; if (k.y > c.height + 8) { k.y = -8; k.x = Math.random() * c.width; } if (k.x > c.width + 8) k.x = -8; g.beginPath(); g.fillStyle = `rgba(255,${k.r > 4 ? 190 : 240},${k.r > 4 ? 188 : 238},${k.a})`; g.ellipse(k.x, k.y, k.r * 0.8, k.r, 0.5, 0, 7); g.fill(); } }
  new ResizeObserver(mide).observe(c); if (!calma) requestAnimationFrame(nieva);
  return { compara, fondo, para(x) { quieta = x; if (x) g.clearRect(0, 0, c.width, c.height); caja.querySelectorAll('video').forEach((v) => { if (x && document.hidden) v.pause(); }); } };
})();
