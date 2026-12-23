'use strict';
const $ = (s) => document.querySelector(s); let E = null; let ocupado = false; let idi = 'en'; let hoja = 'inicio'; let ver = 'acr-menu'; let antes = false; let vivo = false; let tru = null;
const t = (k, r = {}) => Object.entries(r).reduce((x, [a, b]) => x.replace(`{${a}}`, b), (T[k] || [k])[Math.max(0, IDIOMAS.findIndex(([x]) => x === idi))]);
const mete = (e, a, hijos) => { for (const [k, v] of Object.entries(a)) if (k.startsWith('on')) e[k] = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...hijos.flat().filter((x) => x != null && x !== false)); return e; };
const h = (n, a = {}, ...hijos) => mete(document.createElement(n), a, hijos); const s = (n, a = {}, ...hijos) => mete(document.createElementNS('http://www.w3.org/2000/svg', n), a, hijos);
const pide = async (n, ...a) => { const r = await rogue[n](...a); if (r.error) throw new Error(r.error); return r.ok; };
let reloj = null; function di(x, mal) { clearTimeout(reloj); $('#msg').textContent = x; $('#msg').className = mal ? 'mal' : ''; reloj = setTimeout(() => { $('#msg').textContent = ''; }, mal ? 9000 : 4000); }
async function haz(f, bien) { if (ocupado) return; ocupado = true; $('#msg').textContent = ''; pinta(); try { const r = await f(); if (r && r.mods) E = r; di(t(bien)); } catch (e) { di(T[e.message] ? t(e.message) : t('ERROR', { x: e.message }), true); try { E = await pide('estado'); } catch (_) { /* se queda como estaba */ } } ocupado = false; pinta(); }
const ORDEN = ['acr-menu', 'acr-pantalla', 'acr-texturas', 'acr-puntero', 'acr-intro']; const FOTO = { 'acr-menu': 'hud', 'acr-pantalla': 'ancha', 'acr-texturas': 'textura', 'acr-puntero': 'raton', 'acr-intro': 'intro' };
const partes = () => ORDEN.map((id) => E.mods.find((x) => x.id === id)).filter(Boolean); const puesta = (x) => !['falta', 'choca'].includes(x.estado); const listo = () => partes().length > 0 && partes().every((x) => ['puesto', 'choca'].includes(x.estado));
const bot = (k, f, c = 'bot', d) => h('button', { class: c, 'data-k': k, disabled: ocupado || !!d, onclick: f }, t(k)); const llave = (id, si, f, d) => h('button', { class: 'llave', role: 'switch', 'data-k': id, 'aria-checked': String(si), 'aria-labelledby': `n-${id}`, disabled: ocupado || !!d, onclick: f });
const DIBUJO = { inicio: 'M3 10.5 10 4l7 6.5M5 9v8h10V9', mejoras: 'M10 3l7 4-7 4-7-4zM3 11l7 4 7-4', graficos: 'M3 4h14v9H3zM7 17h6M10 13v4', mando: 'M6 6h8a4 4 0 0 1 4 5l-.7 3a2 2 0 0 1-3.6.6L12.500 13h-5l-1.200 1.600A2 2 0 0 1 2.700 14L2 11a4 4 0 0 1 4-5zM6 8.500v2.500M4.800 9.800h2.500M13.500 9.800h.01', trucos: 'M11 2 4 11h5l-1 7 8-10h-5z', ajustes: 'M3 6h8M15 6h2M13 4v4M3 14h2M9 14h8M7 12v4' };

/* Hojas */
const HOJA = {
  inicio() {
    const m = partes(); const n = m.filter((x) => x.estado === 'puesto').length; const p = E.pc; const g = E.graficos; const ancha = m.find((x) => x.id === 'acr-pantalla'); const roto = m.some((x) => ['reparar', 'actualizar'].includes(x.estado));
    const dato = (k, v, bien, b) => h('li', { class: `dato${bien ? '' : ' falta'}` }, h('span', {}, t(k)), h('b', {}, v), b);
    if (!E.juego) return [h('h2', {}, t('d.falta')), h('p', { class: 'suave' }, t('sin')), bot('elegir', () => haz(() => pide('elegir'), 'guardado'), 'bot oro')];
    const pend = !listo() || !!(g && g.soporte === 'si' && !g.nivel);
    return [h('h2', {}, t(pend ? 'd.casi' : 'd.listo')), h('p', { class: 'suave' }, t(pend ? 'd.casi.t' : 'd.listo.t')), h('ul', { class: 'filas' },
      dato('d.juego', E.juego.tienda || E.juego.dir, true),
      dato('partes', t('d.n', { a: n, b: m.length }), listo(), !listo() && bot(roto ? 'actualizar' : 'd.poner', () => haz(() => pide('todo'), 'hecho'), 'bot', vivo)),
      dato('pantalla', `${p.ancho} × ${p.alto}, ${p.hz} Hz`, !ancha || puesta(ancha)),
      dato('grafica', p.vram ? `${p.nombre}, ${p.vram} GB` : p.nombre || '—', true),
      g && g.soporte !== 'no' && dato('n.graficos', g.soporte !== 'si' ? t('graficos.no') : g.nivel ? t(g.nivel) : `${t('recomendado')}: ${t(E.recomendado)}`, !!g.nivel, g.soporte === 'si' && !g.nivel && bot('aplicar', () => haz(() => pide('graficos', E.recomendado), 'guardado'), 'bot', vivo))
    )];
  },
  mejoras() {
    return [h('h2', {}, t('partes')), h('p', { class: 'suave' }, t(vivo ? 'cerrar' : 'partes.t')), h('ul', { class: 'filas' }, partes().map((x) => { const si = puesta(x); const mira = () => { if (ver !== x.id) { ver = x.id; antes = false; pinta(); } }; return h('li', {}, h('div', { class: `parte${ver === x.id ? ' ver' : ''}`, onmouseenter: mira, onfocusin: mira }, h('div', {}, h('b', { id: `n-${x.id}` }, t(x.id)), h('p', {}, t(`${x.id}.t`))), llave(x.id, si, () => { ver = x.id; haz(() => pide(si ? 'quitar' : 'poner', x.id), si ? 'quitado' : 'hecho'); }, x.estado === 'choca' || vivo),
      x.estado === 'choca' && h('p', { class: 'aviso' }, `${t('choca')} ${String(x.otro || '').split('/').pop()}`), ['reparar', 'actualizar'].includes(x.estado) && h('p', { class: 'aviso' }, `${t('danado')} `, bot('actualizar', () => haz(() => pide('poner', x.id), 'hecho'), 'lisa', vivo)))); })),
    partes().some(puesta) && h('div', { class: 'grupo' }, bot('quitarTodo', () => haz(() => pide('nada'), 'quitado'), 'lisa', vivo))];
  },
  graficos() {
    const g = E.graficos; if (!g || g.soporte !== 'si') return [h('h2', {}, t('graficos')), h('p', { class: 'suave' }, t('graficos.no'))];
    return [h('h2', {}, t('graficos')), h('p', { class: 'suave' }, t(vivo ? 'cerrar' : 'graficos.t')), h('ul', { class: 'filas' }, ['calidad', 'equilibrado', 'fluidez', 'original'].map((k) => h('li', {}, h('button', { class: 'nivel', 'data-k': k, 'aria-pressed': String(g.nivel === k || (k === 'original' && !g.nivel)), 'aria-label': t(k), disabled: ocupado || vivo || (k === 'original' && !g.nivel), onclick: () => haz(() => pide('graficos', k), 'guardado') }, h('b', {}, t(k)), h('span', { class: 'marca' }, k === E.recomendado ? t('recomendado') : ''), h('small', {}, t(`${k}.t`))))),
      typeof g.libre === 'boolean' && h('li', { class: 'parte' }, h('div', {}, h('b', { id: 'n-libre' }, t('libre')), h('p', {}, t('libre.t'))), llave('libre', g.libre, () => haz(() => pide('graficos', g.nivel || E.recomendado, !g.libre), 'guardado'), vivo)))];
  },
  mando() {
    if (E.botones === null) return [h('h2', {}, t('botones')), h('p', { class: 'suave' }, t('botones.no'))];
    return [h('h2', {}, t('botones')), h('p', { class: 'suave' }, t('botones.t')), h('ul', { class: 'filas' }, [1, 2, 0].map((k) => h('li', {}, h('button', { class: 'nivel', 'data-k': `b${k}`, 'aria-pressed': String(E.botones === k), disabled: ocupado, onclick: () => haz(() => pide('botones', k), 'guardado') }, h('b', {}, t(`b${k}`))))))];
  },
  trucos() {
    const TECLA = { vida: 1, municion: 2, invisible: 3, aire: 4, barcoinvisible: 5, viento: 6, obj1: 7, curar: 8, equipo: 9 };
    const m = E.mods.find((x) => x.id === 'acr-trucos'); const cab = (x) => [h('h2', {}, t('n.trucos')), h('p', { class: 'suave' }, x)]; if (!m) return cab(t('danado'));
    if (!puesta(m) || m.estado !== 'puesto') return [...cab(t(vivo ? 'tr.cierra' : 'tr.t')), h('ul', { class: 'filas' }, ['vida', 'municion', 'invisible', 'obj1'].map((k) => h('li', { class: 'parte' }, h('b', {}, t(`tr.${k}`))))), h('div', { class: 'grupo' }, bot('tr.poner', () => haz(() => pide('poner', 'acr-trucos'), 'hecho'), 'bot oro', vivo || m.estado === 'choca'))];
    const si = !!(tru && tru.partida); const manda = async (...a) => { try { tru = await pide('trucos', ...a); di(t('tr.ok')); } catch (e) { di(T[e.message] ? t(e.message) : t('ERROR', { x: e.message }), true); } pinta(); };
    const uno = (k) => h('li', { class: 'parte' }, h('b', { id: `n-${k}` }, t(`tr.${k}`)), h('kbd', {}, TECLA[k]), llave(k, si && tru[k] === 1, () => manda('pon', k, tru[k] === 1 ? 0 : 1), !si)); const ya = (k, n) => h('button', { class: 'bot', 'data-k': `tr-${k}`, disabled: !si, onclick: () => manda('haz', k, n) }, k.startsWith('obj') ? `${t(`tr.${k}`)} +${n.toLocaleString(idi)}` : t(`tr.${k}`), TECLA[k] && h('kbd', {}, TECLA[k]));
    return [...cab(si ? '' : t('tr.abre')).filter((x) => x.textContent), si && h('p', { class: 'enlazado' }, t('tr.vivo')), h('p', { class: 'suave' }, t('tr.teclas')), h('ul', { class: 'filas junto' }, ['vida', 'municion', 'invisible', 'aire', 'barcoinvisible', 'viento'].map(uno)), h('h3', {}, t('tr.dar')), si && h('p', { class: 'tengo' }, ['obj1', 'obj50', 'obj51', 'obj52', 'obj53', 'obj54'].filter((k) => Number.isInteger(tru[`n${k.slice(3)}`])).map((k) => h('span', {}, `${t(`tr.${k}`)} `, h('b', {}, tru[`n${k.slice(3)}`].toLocaleString(idi))))), h('div', { class: 'grupo' }, ya('obj1', 10000), ['obj50', 'obj51', 'obj52', 'obj53', 'obj54'].map((k) => ya(k, 500))), h('h3', {}, t('tr.haz')), h('div', { class: 'grupo' }, ['curar', 'equipo', 'calma', 'busca'].map((k) => ya(k, 1))),
      !vivo && bot('tr.quitar', () => haz(() => pide('quitar', 'acr-trucos'), 'quitado'), 'lisa')];
  },
  ajustes() {
    const p = E.pc; const c = (k, v, b) => h('li', { class: 'campo' }, h('span', {}, t(k)), v && h('b', {}, v), b);
    return [h('h2', {}, t('n.ajustes')), h('ul', { class: 'filas' }, h('li', {}, h('label', { class: 'campo' }, h('span', {}, t('idioma')), h('select', { 'data-k': 'idioma', onchange: async (e) => { try { E = await pide('idioma', e.target.value); idi = E.idioma; } catch (_) { /* sigue igual */ } pinta(); } }, h('option', { value: 'auto', selected: E.auto }, t('auto')), IDIOMAS.map(([k, x]) => h('option', { value: k, selected: !E.auto && k === idi }, x))))),
      E.juego && c('d.carpeta', E.juego.dir, bot('otra', () => haz(() => pide('elegir'), 'guardado'), 'lisa')), c('cpu', p.cpu), c('ram', `${p.ram} GB`), c('d.version', `Rogue Overhaul ${E.version}`, bot('nexus', () => pide('enlace', 'https://www.nexusmods.com/assassinscreedrogue/mods/502').catch(() => {}), 'lisa')))];
  },
};

/* Los cuatro botones del mando, dibujados: cambian con lo que elijas */
const BOTON = [[['Y', '#f2c230'], ['B', '#e5473d'], ['A', '#63b857'], ['X', '#4a8fe0']], [['tri', '#eff4f6'], ['cir', '#eff4f6'], ['equis', '#eff4f6'], ['cua', '#eff4f6']], [['tri', '#4cc3a5'], ['cir', '#ef5f63'], ['equis', '#7fa7ea'], ['cua', '#e48fc0']]]; const TRAZO = { tri: 'M0-26 25 17H-25z', cir: 'M0-23a23 23 0 1 0 .01 0z', equis: 'M-19-19 19 19M19-19-19 19', cua: 'M-20-20h40v40h-40z' };
const mando = (n) => s('svg', { class: 'mando', viewBox: '0 0 600 640', 'aria-hidden': 'true' }, BOTON[n].map(([f, c], i) => { const [x, y] = [[300, 165], [430, 295], [300, 425], [170, 295]][i]; return s('g', { transform: `translate(${x} ${y})` }, s('circle', { r: 62, fill: '#1b2730', stroke: '#354755', 'stroke-width': 3 }), TRAZO[f] ? s('path', { d: TRAZO[f], fill: 'none', stroke: c, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }) : s('text', { y: 21, 'text-anchor': 'middle', 'font-size': 60, 'font-weight': 700, 'font-family': 'Texto', fill: c }, f)); }));
let cara = null; function escena() {
  const m = hoja === 'mejoras'; const n = m ? `${FOTO[ver]}${ver === 'acr-menu' && antes ? '-antes' : ''}` : hoja; const conMando = hoja === 'mando' && E.botones !== null; $('#escena').classList.toggle('ancha', n === 'ancha'); $('#escena').classList.toggle('conmando', conMando); const v = $('.mando'); if (v) v.remove(); if (conMando) $('#sobre').before(mando(E.botones));
  if (!conMando) { const f = `e-${n === 'mando' ? 'graficos' : n}.jpg`; if (f !== cara) { cara = f; const [a, b] = $('#e1').classList.contains('va') ? [$('#e2'), $('#e1')] : [$('#e1'), $('#e2')]; a.src = f; a.decode().catch(() => {}).then(() => { if (cara === f) { a.classList.add('va'); b.classList.remove('va'); } }); } }
  $('#sobre').replaceChildren(...(m ? [ver === 'acr-menu' ? h('div', { class: 'dos', role: 'group' }, [['antes', true], ['ahora', false]].map(([k, x]) => h('button', { 'data-k': k, 'aria-pressed': String(antes === x), onclick: () => { antes = x; pinta(); } }, t(k)))) : '', h('b', {}, t(ver)), h('p', {}, t(`${ver}.t`))] : []));
}
function pinta() {
  const foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null; document.documentElement.lang = idi; document.body.classList.toggle('ocupado', ocupado); const sube = $('#hoja').scrollTop;
  const pend = E.juego && !listo(); $('#menu').replaceChildren(...['inicio', 'mejoras', 'graficos', 'mando', 'trucos', 'ajustes'].filter((k) => E.juego || ['inicio', 'ajustes'].includes(k)).map((k) => h('button', { 'data-k': `h-${k}`, 'aria-current': hoja === k ? 'page' : null, onclick: () => { hoja = k; antes = false; $('#hoja').scrollTop = 0; pinta(); } }, s('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' }, s('path', { d: DIBUJO[k] })), h('span', {}, t(`n.${k}`)), k === 'mejoras' && pend && h('i'))));
  $('#jugar').replaceChildren(...(!E.juego ? [] : vivo ? [h('button', { class: 'gran', disabled: true }, t('jugando')), h('p', {}, t('jugando.t'))] : pend ? [bot('instalar', () => haz(() => pide('todo'), 'hecho'), 'gran'), h('p', {}, t('instalar.t')), partes().some(puesta) ? bot('jugar', () => haz(() => pide('jugar'), 'abriendo')) : ''] : [bot('jugar', () => haz(() => pide('jugar'), 'abriendo'), 'gran')]));
  $('#hoja').replaceChildren(...HOJA[hoja]().filter(Boolean)); $('#hoja').scrollTop = sube; escena(); if (foco) { const b = [...document.querySelectorAll('[data-k]')].find((x) => x.dataset.k === foco); if (b) b.focus({ preventScroll: true }); }
}
const mira = async () => { if (document.hidden || ocupado) return; try { const v = await pide('vivo'); const x = v ? await pide('trucos') : null; const cam = JSON.stringify(x) !== JSON.stringify(tru); tru = x; if (v === vivo && cam && hoja === 'trucos') pinta(); if (v !== vivo) { vivo = v; E = await pide('estado'); pinta(); } } catch (_) { /* luego */ } }; setInterval(mira, 2500);
let ult = Date.now(); rogue.foco(async () => { if (ocupado || Date.now() - ult < 5000) return; ult = Date.now(); try { E = await pide('estado'); pinta(); } catch (_) { /* luego */ } });
(async () => { [E, vivo] = await Promise.all([pide('estado'), pide('vivo')]); idi = IDIOMAS.some(([k]) => k === E.idioma) ? E.idioma : 'en'; pinta(); })().catch((e) => { document.body.textContent = e.message; });
