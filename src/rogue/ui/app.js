'use strict';
const $ = (s) => document.querySelector(s); let E = null; let ocupado = false; let idi = 'en'; let hoja = 'inicio'; let ver = 'acr-menu'; let vivo = false; let tru = null; let otros = null;
const t = (k, r = {}) => Object.entries(r).reduce((x, [a, b]) => x.replace(`{${a}}`, b), (T[k] || [k])[Math.max(0, IDIOMAS.findIndex(([x]) => x === idi))]);
const mete = (e, a, hijos) => { for (const [k, v] of Object.entries(a)) if (k.startsWith('on')) e[k] = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...hijos.flat().filter((x) => x != null && x !== false)); return e; };
const h = (n, a = {}, ...hijos) => mete(document.createElement(n), a, hijos); const s = (n, a = {}, ...hijos) => mete(document.createElementNS('http://www.w3.org/2000/svg', n), a, hijos);
const pide = async (n, ...a) => { const r = await rogue[n](...a); if (r.error) throw new Error(r.error); return r.ok; };
let reloj = null; function di(x, mal) { clearTimeout(reloj); $('#msg').textContent = x; $('#msg').className = mal ? 'mal' : ''; reloj = setTimeout(() => { $('#msg').textContent = ''; }, mal ? 9000 : 4000); }
async function haz(f, bien) { if (ocupado) return; ocupado = true; $('#msg').textContent = ''; pinta(); try { const r = await f(); if (r && r.mods) E = r; di(t(bien)); } catch (e) { di(T[e.message] ? t(e.message) : t('ERROR', { x: e.message }), true); try { E = await pide('estado'); } catch (_) { /* se queda como estaba */ } } ocupado = false; pinta(); }
const ORDEN = ['acr-menu', 'acr-trucos', 'acr-traje', 'acr-pantalla', 'acr-texturas', 'acr-puntero', 'acr-mando', 'acr-intro'];
const partes = () => ORDEN.map((id) => E.mods.find((x) => x.id === id)).filter(Boolean); const puesta = (x) => !['falta', 'choca'].includes(x.estado); const listo = () => partes().length > 0 && partes().every((x) => ['puesto', 'choca'].includes(x.estado));
const bot = (k, f, c = 'bot', d) => h('button', { class: c, 'data-k': k, disabled: ocupado || !!d, onclick: f }, t(k)); const llave = (id, si, f, d) => h('button', { class: 'llave', role: 'switch', 'data-k': id, 'aria-checked': String(si), 'aria-labelledby': `n-${id}`, disabled: ocupado || !!d, onclick: f });
const DIBUJO = { inicio: 'M3 10.5 10 4l7 6.5M5 9v8h10V9', mejoras: 'M10 3l7 4-7 4-7-4zM3 11l7 4 7-4', graficos: 'M3 4h14v9H3zM7 17h6M10 13v4', mando: 'M6 6h8a4 4 0 0 1 4 5l-.7 3a2 2 0 0 1-3.6.6L12.500 13h-5l-1.200 1.600A2 2 0 0 1 2.700 14L2 11a4 4 0 0 1 4-5zM6 8.500v2.500M4.800 9.800h2.500M13.500 9.800h.01', comunidad: 'M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 17a5 5 0 0 1 10 0M13 3.500a3 3 0 0 1 0 5M14.500 12.500A5 5 0 0 1 18 17', trucos: 'M11 2 4 11h5l-1 7 8-10h-5z', ajustes: 'M3 6h8M15 6h2M13 4v4M3 14h2M9 14h8M7 12v4' };

/* Hojas */
const HOJA = {
  inicio() {
    const m = partes(); const n = m.filter((x) => x.estado === 'puesto').length; const p = E.pc; const g = E.graficos; const ancha = m.find((x) => x.id === 'acr-pantalla'); const roto = m.some((x) => ['reparar', 'actualizar'].includes(x.estado));
    const dato = (k, v, bien, b) => h('li', { class: `dato${bien ? '' : ' falta'}` }, h('p', {}, h('span', {}, t(k)), h('b', {}, v)), b);
    if (!E.juego) return [h('h2', {}, t('d.falta')), h('p', { class: 'suave' }, t('sin')), h('div', { class: 'lanza' }, bot('elegir', () => haz(() => pide('elegir'), 'guardado'), 'gran'))];
    const falta = !listo(); const pend = falta || !!(g && g.soporte === 'si' && !g.nivel); const b = vivo ? h('button', { class: 'gran', disabled: true }, t('jugando')) : falta ? bot('instalar', () => haz(() => pide('todo'), 'hecho'), 'gran') : bot('jugar', () => haz(() => pide('jugar'), 'abriendo'), 'gran');
    return [h('h2', {}, t(vivo ? 'd.vivo' : pend ? 'd.casi' : 'd.listo')), h('p', { class: 'suave' }, t(vivo ? 'd.vivo.t' : pend ? 'd.casi.t' : 'd.listo.t')), h('div', { class: 'lanza' }, b, !vivo && falta && h('p', { class: 'suave' }, t('instalar.t')), !vivo && falta && n > 0 && bot('jugar', () => haz(() => pide('jugar'), 'abriendo'))), h('ul', { class: 'filas' },
      dato('d.juego', E.juego.tienda || E.juego.dir, true),
      dato('partes', t('d.n', { a: n, b: m.length }), listo(), roto && bot('actualizar', () => haz(() => pide('todo'), 'hecho'), 'bot', vivo)),
      dato('pantalla', `${p.ancho} × ${p.alto}, ${p.hz} Hz`, !ancha || puesta(ancha)),
      dato('grafica', p.vram ? `${p.nombre}, ${p.vram} GB` : p.nombre || '—', true),
      g && g.soporte !== 'no' && dato('n.graficos', g.soporte !== 'si' ? t('graficos.no') : g.nivel ? t(g.nivel) : `${t('recomendado')}: ${t(E.recomendado)}`, !!g.nivel, g.soporte === 'si' && !g.nivel && bot('aplicar', () => haz(() => pide('graficos', E.recomendado), 'guardado'), 'bot', vivo))
    )];
  },
  mejoras() {
    return [h('h2', {}, t('partes')), h('p', { class: 'suave' }, t(vivo ? 'cerrar' : 'partes.t')), h('ul', { class: 'filas' }, partes().map((x) => { const si = puesta(x); const mira = () => { if (ver !== x.id) { ver = x.id; pinta(); } }; return h('li', {}, h('div', { class: `parte${ver === x.id ? ' ver' : ''}`, onmouseenter: mira, onfocusin: mira }, h('div', {}, h('b', { id: `n-${x.id}` }, t(x.id)), h('p', {}, t(`${x.id}.t`))), llave(x.id, si, () => { ver = x.id; haz(() => pide(si ? 'quitar' : 'poner', x.id), si ? 'quitado' : 'hecho'); }, x.estado === 'choca' || vivo),
      x.estado === 'choca' && h('p', { class: 'aviso' }, `${t('choca')} ${String(x.otro || '').split('/').pop()}`), ['reparar', 'actualizar'].includes(x.estado) && h('p', { class: 'aviso' }, `${t('danado')} `, bot('actualizar', () => haz(() => pide('poner', x.id), 'hecho'), 'lisa', vivo)))); })),
    partes().some(puesta) && h('div', { class: 'grupo' }, bot('quitarTodo', () => haz(() => pide('nada'), 'quitado'), 'lisa', vivo))];
  },
  graficos() {
    const g = E.graficos; if (!g || g.soporte !== 'si') return [h('h2', {}, t('graficos')), h('p', { class: 'suave' }, t('graficos.no'))];
    return [h('h2', {}, t('graficos')), h('p', { class: 'suave' }, t(vivo ? 'cerrar' : 'graficos.t')), h('ul', { class: 'filas' }, ['calidad', 'equilibrado', 'fluidez', 'original'].map((k) => h('li', {}, h('button', { class: 'nivel', 'data-k': k, 'aria-pressed': String(g.nivel === k || (k === 'original' && !g.nivel)), 'aria-label': t(k), disabled: ocupado || vivo || (k === 'original' && !g.nivel), onclick: () => haz(() => pide('graficos', k), 'guardado') }, h('b', {}, t(k)), h('span', { class: 'marca' }, k === E.recomendado ? t('recomendado') : ''), h('small', {}, t(`${k}.t`))))),
      typeof g.libre === 'boolean' && h('li', { class: 'parte' }, h('div', {}, h('b', { id: 'n-libre' }, t('libre')), h('p', {}, t('libre.t'))), llave('libre', g.libre, () => haz(() => pide('graficos', g.nivel || E.recomendado, !g.libre), 'guardado'), vivo)),
      E.fps !== null && h('li', { class: 'parte' }, h('div', {}, h('b', { id: 'n-fps60' }, t('fps60')), h('p', {}, t('fps60.t'))), llave('fps60', E.fps === 60, () => haz(() => pide('fps', E.fps === 60 ? 0 : 60), 'guardado'))))];
  },
  mando() {
    if (E.botones === null) return [h('h2', {}, t('botones')), h('p', { class: 'suave' }, t('botones.no'))];
    return [h('h2', {}, t('botones')), h('p', { class: 'suave' }, t('botones.t')), h('ul', { class: 'filas' }, [1, 2, 0, 3].map((k) => h('li', {}, h('button', { class: 'nivel', 'data-k': `b${k}`, 'aria-pressed': String(E.botones === k), disabled: ocupado, onclick: () => haz(() => pide('botones', k), 'guardado') }, h('b', {}, t(`b${k}`))))))];
  },
  trucos() {
    const TECLA = { vida: 1, municion: 2, invisible: 3, aire: 4, barcoinvisible: 5, viento: 6, obj1: 7, curar: 8, equipo: 9 };
    const m = E.mods.find((x) => x.id === 'acr-trucos'); const cab = (x) => [h('h2', {}, t('n.trucos')), h('p', { class: 'suave' }, x)]; if (!m) return cab(t('danado'));
    if (!puesta(m) || m.estado !== 'puesto') return [...cab(t(vivo ? 'tr.cierra' : 'tr.t')), h('ul', { class: 'filas' }, ['vida', 'municion', 'invisible', 'obj1'].map((k) => h('li', { class: 'parte' }, h('b', {}, t(`tr.${k}`))))), h('div', { class: 'grupo' }, bot('tr.poner', () => haz(() => pide('poner', 'acr-trucos'), 'hecho'), 'bot oro', vivo || m.estado === 'choca'))];
    // los interruptores valen siempre: con el juego cerrado se guardan y al abrirlo se activan solos
    const x = tru || {}; const ab = !!x.abierto; const como = !ab ? ['', 'tr.s0', 'tr.s0.t'] : x.espera ? ['', 'tr.s1', 'tr.s1.t'] : x.partida ? ['viva', 'tr.s3', 'tr.teclas'] : ['lista', 'tr.s2', 'tr.s2.t'];
    const manda = async (...a) => { try { tru = await pide('trucos', ...a); if (a[0] === 'haz') di(t(tru.partida ? 'tr.ok' : 'tr.luego')); } catch (e) { di(T[e.message] ? t(e.message) : t('ERROR', { x: e.message }), true); } pinta(); };
    const uno = (k) => h('li', { class: 'parte' }, h('b', { id: `n-${k}` }, t(`tr.${k}`)), TECLA[k] ? h('kbd', {}, TECLA[k]) : h('span', {}), llave(k, x[k] === 1, () => manda('pon', k, x[k] === 1 ? 0 : 1))); const ya = (k, n) => h('button', { class: 'bot', 'data-k': `tr-${k}`, disabled: !ab || x.espera, onclick: () => manda('haz', k, n) }, k.startsWith('obj') ? `${t(`tr.${k}`)} +${n.toLocaleString(idi)}` : t(`tr.${k}`), TECLA[k] && h('kbd', {}, TECLA[k]));
    const cosas = ['obj1', 'obj50', 'obj51', 'obj52', 'obj53', 'obj54'].filter((k) => ab && Number.isInteger(x[`n${k.slice(3)}`]));
    return [h('h2', {}, t('n.trucos')), h('div', { class: `senal ${como[0]}` }, h('span', {}, t(como[1])), h('small', {}, t(como[2]))), h('ul', { class: 'filas junto' }, ['vida', 'municion', 'invisible', 'aire', 'barcovida', 'barcoinvisible', 'viento', 'cinematicas'].map(uno)), h('h3', {}, t('tr.dar')), cosas.length > 0 && h('p', { class: 'tengo' }, cosas.map((k) => h('span', {}, `${t(`tr.${k}`)} `, h('b', {}, x[`n${k.slice(3)}`].toLocaleString(idi))))), h('div', { class: 'grupo' }, ya('obj1', 10000), ['obj50', 'obj51', 'obj52', 'obj53', 'obj54'].map((k) => ya(k, 500))), h('h3', {}, t('tr.haz')), h('div', { class: 'grupo' }, ['curar', 'equipo', 'calma', 'busca'].map((k) => ya(k, 1))),
      !vivo && bot('tr.quitar', () => haz(() => pide('quitar', 'acr-trucos'), 'quitado'), 'lisa')];
  },
  comunidad() {
    const web = (m) => pide('enlace', `https://www.nexusmods.com/assassinscreedrogue/mods/${m.id}?tab=files`).catch(() => {}); const cambia = (n, m, bien) => haz(async () => { otros = await pide(n, m.id); }, bien);
    const fila = (m) => h('li', { class: 'parte otro' }, h('div', {}, h('b', { id: `n-c${m.id}` }, m.nombre), h('p', {}, t('co.de', { a: m.autor }), ' ', h('button', { class: 'lisa', 'data-k': `w${m.id}`, 'aria-label': `Nexus Mods: ${m.nombre}`, onclick: () => web(m) }, 'Nexus Mods')), h('p', {}, t(`co.${m.id}`))),
      m.puesto || m.bajado ? llave(`c${m.id}`, m.puesto, () => cambia(m.puesto ? 'quitarOtro' : 'ponerOtro', m, m.puesto ? 'co.fuera' : 'hecho'), vivo) : h('button', { class: 'bot', 'data-k': `d${m.id}`, 'aria-label': `${t('co.baja')}: ${m.nombre}`, onclick: () => web(m) }, t('co.baja')), m.pisa.length > 0 && h('p', { class: 'aviso' }, t('co.pisa', { x: m.pisa.join(', ') })));
    return [h('h2', {}, t('n.comunidad')), h('p', { class: 'suave' }, t(vivo ? 'cerrar' : 'co.t')), ...['pelea', 'trajes', 'imagen', 'sonido'].flatMap((g) => [h('h3', {}, t(`co.${g}`)), h('ul', { class: 'filas' }, (otros || []).filter((m) => m.grupo === g).map(fila))])];
  },
  ajustes() {
    const p = E.pc; const c = (k, v, b) => h('li', { class: 'campo' }, h('span', {}, t(k)), v && h('b', {}, v), b);
    return [h('h2', {}, t('n.ajustes')), h('ul', { class: 'filas' }, h('li', {}, h('label', { class: 'campo' }, h('span', {}, t('idioma')), h('select', { 'data-k': 'idioma', onchange: async (e) => { try { E = await pide('idioma', e.target.value); idi = E.idioma; } catch (_) { /* sigue igual */ } pinta(); } }, h('option', { value: 'auto', selected: E.auto }, t('auto')), IDIOMAS.map(([k, x]) => h('option', { value: k, selected: !E.auto && k === idi }, x))))),
      E.juego && c('d.carpeta', E.juego.dir, bot('otra', () => haz(() => pide('elegir'), 'guardado'), 'lisa')), c('cpu', p.cpu), c('ram', `${p.ram} GB`), c('d.version', `Rogue Overhaul ${E.version}`, bot('nexus', () => pide('enlace', 'https://www.nexusmods.com/assassinscreedrogue/mods/502').catch(() => {}), 'lisa')))];
  },
};

/* El lado derecho segun la hoja */
function escena() {
  const id = hoja === 'mejoras' ? ver : hoja === 'graficos' && E.graficos && E.graficos.soporte === 'si' ? 'graficos' : null; document.body.classList.toggle('portada', hoja === 'inicio'); Escena.para(vivo);
  Escena.compara(id, t); if (!id) Escena.fondo(hoja === 'mando' ? (E.botones === null ? 'p-graficos.jpg' : `b-${E.botones}.jpg`) : `p-${hoja === 'comunidad' ? 'inicio' : hoja}.jpg`);
  $('#sobre').replaceChildren(...(hoja === 'mejoras' ? [h('b', {}, t(ver)), h('p', {}, t(`${ver}.d`))] : id ? [h('p', {}, t('graficos.d'))] : hoja === 'mando' && E.botones !== null ? [h('b', {}, t(`b${E.botones}`)), h('p', {}, t('botones.d'))] : []));
}
function pinta() {
  const foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null; document.documentElement.lang = idi; document.body.classList.toggle('ocupado', ocupado); const sube = $('#hoja').scrollTop;
  const pend = E.juego && !listo(); $('#menu').replaceChildren(...['inicio', 'mejoras', 'graficos', 'mando', 'comunidad', 'trucos', 'ajustes'].filter((k) => E.juego || ['inicio', 'ajustes'].includes(k)).map((k) => h('button', { 'data-k': `h-${k}`, 'aria-current': hoja === k ? 'page' : null, onclick: () => { hoja = k; $('#hoja').scrollTop = 0; pinta(); if (k === 'comunidad') mirOtros(); } }, s('svg', { viewBox: '0 0 20 20', 'aria-hidden': 'true' }, s('path', { d: DIBUJO[k] })), h('span', {}, t(`n.${k}`)), k === 'mejoras' && pend && h('i'))));
  $('#jugar').replaceChildren(...(!E.juego ? [] : vivo ? [h('button', { class: 'gran', disabled: true }, t('jugando')), h('p', {}, t('jugando.t'))] : pend ? [bot('instalar', () => haz(() => pide('todo'), 'hecho'), 'gran'), h('p', {}, t('instalar.t')), partes().some(puesta) ? bot('jugar', () => haz(() => pide('jugar'), 'abriendo')) : ''] : [bot('jugar', () => haz(() => pide('jugar'), 'abriendo'), 'gran')]));
  $('#hoja').replaceChildren(...HOJA[hoja]().filter(Boolean)); $('#hoja').scrollTop = sube; escena(); if (foco) { const b = [...document.querySelectorAll('[data-k]')].find((x) => x.dataset.k === foco); if (b) b.focus({ preventScroll: true }); }
}
const mirOtros = async () => { try { const x = await pide('comunidad'); if (JSON.stringify(x) !== JSON.stringify(otros)) { otros = x; if (hoja === 'comunidad' && !ocupado) pinta(); } } catch (_) { /* luego */ } };
const mira = async () => { if (document.hidden || ocupado) return; try { const v = await pide('vivo'); const x = await pide('trucos'); const cam = JSON.stringify(x) !== JSON.stringify(tru); tru = x; if (hoja === 'comunidad') mirOtros(); if (v === vivo && cam && hoja === 'trucos' && !document.querySelector('#hoja button:active')) pinta(); if (v !== vivo) { vivo = v; E = await pide('estado'); pinta(); } } catch (_) { /* luego */ } }; setInterval(mira, 2500);
let ult = Date.now(); rogue.foco(async () => { if (hoja === 'comunidad') mirOtros(); if (ocupado || Date.now() - ult < 5000) return; ult = Date.now(); try { E = await pide('estado'); pinta(); } catch (_) { /* luego */ } });
(async () => { [E, vivo, tru] = await Promise.all([pide('estado'), pide('vivo'), pide('trucos')]); idi = IDIOMAS.some(([k]) => k === E.idioma) ? E.idioma : 'en'; pinta(); })().catch((e) => { document.body.textContent = e.message; });
