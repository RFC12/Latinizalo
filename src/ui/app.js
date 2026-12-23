'use strict';
const $ = (s) => document.querySelector(s);
/* Todo texto pasa por tr(): idiomas.js lo traduce. Lo que no se traduce (nombres, rutas) va con lit(). */
const lit = (s) => document.createTextNode(String(s));
const h = (t, a = {}, ...hijos) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) if (k.startsWith('on')) e[k] = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, /^(aria-label|title)$/.test(k) ? tr(v) : v); e.append(...hijos.flat(2).filter((x) => x != null && x !== false).map((x) => (typeof x === 'string' ? tr(x) : x))); return e; };
const svg = (t) => { const d = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement; if (d.nodeName !== 'svg' || d.querySelector('script,foreignObject,image,use')) return document.createElement('span'); d.setAttribute('aria-hidden', 'true'); return document.importNode(d, true); };
let D = { juegos: [] }; let sel = null; let trabajo = null; let msg = null; let diag = {}; let dl = {}; let opt = {}; let rsh = {}; let rat = {}; let mds = {}; let todos = null; const img = {}; const hallado = {}; let O = { idioma: 'es', tema: 'noche', auto: true, reshade: false }; let PC = null;
const pide = async (n, ...a) => { const r = await lat[n](...a); if (r.error) throw Object.assign(new Error(r.error), { code: r.code }); return r.ok; };
const boton = (t, f, c = '') => h('button', { class: `b ${c}`, onclick: f, disabled: !!trabajo }, t);
const frases = (l) => [].concat(l).filter(Boolean).flatMap((x, i) => (i ? [lit(' '), x] : [x]));
const gb = (n) => `${(n / 1073741824).toLocaleString(O.idioma, { maximumFractionDigits: 1 })} GB`;
const DT = { activo: ['DLSS 5 puesto', 'El mod está puesto en este juego.'], guardado: ['DLSS 5 quitado', 'Lo tienes guardado. Puedes volver a ponerlo cuando quieras.'], restos: ['Restos de DLSS 5', 'El mod ya no está, pero dejó archivos sueltos.'], juego: ['DLSS 5 incluido en el juego', 'Lo trae el propio juego. Se activa en sus opciones de vídeo.'], no: ['Sin DLSS 5', 'Este juego no lo tiene puesto.'] };
const dibujo = (j) => (img[j.id] && j.motor === 'ninguno' ? h('img', { src: img[j.id], alt: '' }) : svg(j.svg));
function estado(j) {
  if (!j.juego) return ['No lo encuentro en este PC', '']; const e = j.juego.estado; if (j.juego.listo === false) return ['Descargándose', '']; if (e.aMedias) return ['Quedó a medias', 'mal']; if (e.aplicado && e.rotos) return ['Hay que repararlo', 'mal']; if (e.aplicado && e.vieja) return ['Hay una versión nueva del parche', 'mal']; if (e.aplicado) return ['En latino', 'bien'];
  if (j.motor === 'ninguno') { const d = dl[j.id]; return d && d.tipo !== 'no' ? [DT[d.tipo][0], d.tipo === 'activo' ? 'bien' : ''] : j.juego.tienda ? [lit(j.juego.tienda), ''] : [j.suelta ? 'Carpeta suelta' : 'Agregado a mano', '']; }
  return [j.motor === 'menu' ? 'Se elige en el juego' : 'Sin aplicar', ''];
}

function pintaLista() {
  const f = (j) => { const [t, c] = estado(j); return h('button', { 'data-id': j.id, class: `j${j.juego ? '' : ' no'}`, 'aria-current': String(j.id === sel), onclick: () => elige(j.id) }, dibujo(j), h('span', {}, h('b', {}, lit(j.nombre)), h('small', { class: c }, t))); };
  const a = document.activeElement; const foco = a && a.closest && a.closest('#lista') ? a.dataset.id : null; const alto = $('#lista').scrollTop; const g = (t, l) => (l.length ? [h('h2', {}, t), ...l.map(f)] : []);
  $('#lista').replaceChildren(...g('Con parche de idioma', D.juegos.filter((j) => j.juego && j.motor !== 'ninguno')), ...g('Tus otros juegos', D.juegos.filter((j) => j.motor === 'ninguno')), ...g('Con latino, no instalados', D.juegos.filter((j) => !j.juego)));
  $('#lista').scrollTop = alto; if (foco) { const b = [...document.querySelectorAll('.j')].find((x) => x.dataset.id === foco); if (b) b.focus({ preventScroll: true }); }
  $('#pie').replaceChildren(...(nove && $('#nov').hidden && (nove.app || nove.parches.length) ? [h('button', { class: 'b p', disabled: !!trabajo, onclick: () => pintaNov(true) }, 'Actualización disponible')] : []), h('button', { class: 'b', 'aria-current': String(sel === '#'), onclick: () => elige('#') }, 'Parches de juegos'), boton('Agregar un juego', agregar), h('button', { class: 'b', 'aria-current': String(sel === '*'), onclick: () => elige('*') }, bandera(O.idioma), 'Idioma, tema y opciones'));
}
function elige(id) { sel = id; msg = null; if (id === '#') { todos = null; verTodos(); } pinta(); $('#ficha').scrollTop = 0; if (id !== '*' && id !== '#') { verDlss(id); verReshade(id); verRaton(id); verMods(id); verDiag(); verOpt(id); } }
const mensaje = () => (msg ? h('div', { class: 'caja', role: 'status' }, h('p', { class: msg.mal ? 'error' : '' }, frases(msg.t))) : null);
const enCurso = () => (trabajo ? h('div', { class: 'caja' }, h('h3', {}, trabajo), h('div', { class: 'barra' }, h('i')), h('p', { id: 'ta' }, 'No cierres el programa ni abras el juego.')) : null);

function pinta() {
  pintaLista(); if (sel === '*') { pintaOpciones(); return; } if (sel === '#') { pintaTodos(); return; }
  const j = D.juegos.find((x) => x.id === sel); if (!j) { $('#ficha').replaceChildren(h('div', { class: 'cuerpo' }, h('p', {}, 'Aquí aparecerán tus juegos.'))); return; }
  document.documentElement.style.setProperty('--c', /^#[0-9a-f]{6}$/.test(j.color) ? j.color : '#ffb81c'); const e = j.juego && j.juego.estado; const [t] = estado(j); const C = [j.texto && h('p', {}, j.texto), j.suelta && h('p', {}, 'Steam no tiene registrada esta carpeta. Puede ser una copia antigua.'), enCurso(), mensaje()];
  if (!j.juego) C.push(h('div', { class: 'caja' }, h('h3', {}, '¿Dónde está el juego?'), h('p', {}, 'No aparece en tus bibliotecas. Si lo tienes en otro sitio, elige su carpeta.'), h('div', { class: 'acc' }, boton('Elegir carpeta del juego', () => carpeta(j), 'p'))));
  else {
    const A = []; const listo = e.aplicado && !e.rotos; const parche = j.motor !== 'ninguno'; const bajando = j.juego.listo === false;
    if (e.aplicado && (e.rotos || e.vieja)) A.push(boton(e.rotos ? 'Reparar' : 'Actualizar parche', () => correr(e.rotos ? 'Reparando' : 'Actualizando', () => pide('alDia', j.id), 'Listo, el parche está al día.').catch(() => {}), 'p'));
    if (j.motor === 'ini' && !e.aplicado && !bajando) A.push(boton('Activar latino', () => aplicar(j, {}), 'p'));
    if (!j.suelta && !bajando) A.push(boton(j.parametros ? 'Abrir en latino' : 'Abrir juego', () => pide('abrir', j.id).catch(falla), A.length ? '' : 'p'));
    if (e.aplicado || e.aMedias) A.push(boton('Volver al original', () => correr('Devolviendo los originales', () => pide('deshacer', j.id), 'Los archivos originales están de vuelta.').catch(() => {})));
    if (A.length) C.push(h('div', { class: 'acc' }, A)); if (parche && j.motor !== 'menu') C.push(pasos(j));
    if (!listo && !bajando) for (const s of j.juego.sugeridas) C.push(h('div', { class: 'caja' }, h('h3', {}, 'Encontré otras voces en tu PC'), h('p', {}, frases([`Tienes otra copia de este juego con ${s.distintos} archivos de voz distintos (${gb(s.bytes)}).`, 'Úsala si esa copia es la que está en latino.'])), h('p', { class: 'ruta' }, lit(s.dir)), h('div', { class: 'acc' }, boton('Usar estas voces', () => aplicar(j, { origen: s.dir }), 'p'))));
    if (['archivos', 'codaw'].includes(j.motor) && !listo && !bajando) C.push(cajaVoces(j));
    if (hallado[j.id] && !listo) C.push(cajaHallado(j));
    if (j.externo) C.push(h('div', { class: 'caja' }, h('h3', {}, 'Español de España, 21:9 y botones de DualSense'), h('p', {}, j.externo.puesto ? 'Está puesto. Para cambiarlo o quitarlo, abre ParcheDmC.exe.' : 'No está puesto. Tiene su propio instalador.'), h('div', { class: 'acc' }, boton(j.externo.puesto ? 'Ver el instalador' : 'Descargar el instalador', () => pide('enlace', j.externo.enlace)))));
    C.push(cajaMods(j), cajaOpt(j), cajaRaton(j), cajaDlss(j), cajaReshade(j)); const dg = diag[j.id];
    if (dg && dg.length) C.push(h('div', { class: 'caja' }, h('h3', {}, 'Problemas al abrirlo'), h('ul', { class: 'avisos' }, dg.map((x) => h('li', { class: x.nivel }, h('b', {}, x.titulo), x.texto))), h('div', { class: 'acc', style: 'margin-top:14px' }, boton('Abrir propiedades en Steam', () => pide('propiedades', j.id).catch(falla)))));
    C.push(h('p', { class: 'ruta' }, lit(j.juego.dir)), h('div', { class: 'acc' }, parche && boton('Cambiar carpeta del juego', () => carpeta(j), 't'), j.juego.elegida && boton('Usar la detectada', async () => { await pide('carpeta', j.id, true); await carga(); }, 't'), j.juego.manual && boton('Quitar de la lista', async () => { await pide('olvidar', j.id); await carga(); }, 't'), j.fuente && boton('Ver de dónde sale el método', () => pide('enlace', j.fuente), 't')));
  }
  $('#ficha').replaceChildren(h('header', { class: 'cab' }, dibujo(j), h('div', {}, h('h2', {}, lit(j.nombre)), h('p', {}, t, j.estado === 'beta' ? [lit(' · '), 'Parche experimental'] : null))), h('div', { class: 'cuerpo' }, C.filter(Boolean)));
}
/** Que tiene y que le falta, de un vistazo. */
function pasos(j) {
  const e = j.juego.estado; const L = [[j.juego.listo !== false, 'Juego instalado', 'El juego se está descargando. Sigo solo cuando termine.']];
  if (j.idiomaSteam && j.juego.idioma) L.push([j.juego.idioma === j.idiomaSteam, 'Idioma de Steam: Español - España', 'Falta cambiar el idioma en Steam a Español - España. Las voces latinas van encima de esas.', () => pide('propiedades', j.id)]);
  if (j.motor !== 'parametros') L.push([e.aplicado && !e.rotos, 'Latino puesto', e.rotos ? 'Una actualización del juego cambió archivos. Falta repararlo.' : j.motor === 'ini' ? 'Falta activar el latino.' : 'Faltan las voces latinas.']);
  if (e.aplicado) L.push([true, `Originales guardados: ${e.archivos} archivos`]); const f = L.find((x) => !x[0] && x[3]);
  return h('div', { class: 'caja' }, h('h3', {}, L.every((x) => x[0]) ? 'Todo listo' : 'Qué le falta'), h('ul', { class: 'pasos' }, L.map(([si, a, b]) => h('li', { class: si ? 'si' : '' }, h('i', { 'aria-hidden': 'true' }, lit(si ? '✓' : '!')), h('span', {}, si ? a : b)))), f ? h('div', { class: 'acc', style: 'margin-top:14px' }, boton('Abrir propiedades en Steam', () => f[3]().catch(falla), 'p')) : null);
}
function cajaVoces(j) {
  const c = h('div', { class: 'caja suelta', ondragover: (x) => { x.preventDefault(); c.classList.add('sobre'); }, ondragleave: () => c.classList.remove('sobre'), ondrop: (x) => { x.preventDefault(); c.classList.remove('sobre'); const f = x.dataTransfer.files[0]; if (f && !trabajo) fuente(j, lat.ruta(f)); } }, h('h3', {}, 'Elige tus voces'),
    h('p', {}, frases(j.motor === 'codaw' ? ['Arrastra aquí la carpeta con tus WAV o FLAC.', 'También reconoce juegos GOD y XEX de Xbox 360, sueltos o comprimidos.'] : ['Arrastra aquí la carpeta o el archivo. Sirven RAR en partes, ZIP y 7z. Si tiene contraseña, te la pediré.', 'También reconoce juegos GOD y XEX de Xbox 360, sueltos o comprimidos.'])),
    h('div', { class: 'acc' }, boton('Elegir carpeta', async () => fuente(j, await pide('elegir', 'carpeta')), j.juego.sugeridas.length ? '' : 'p'), boton('Elegir archivo', async () => fuente(j, await pide('elegir', 'archivo'))), j.motor === 'codaw' && boton('Exportar lista de voces', () => correr('Leyendo las voces del juego', () => pide('exportar', j.id), (r) => r && `${r.n} voces guardadas en ${r.ruta}`).catch(() => {})))); return c;
}

/** Lo que hay en la carpeta o archivo elegido, cuando es de Xbox 360. */
const CLASE = { GOD: 'Juego en formato GOD', XEX: 'Juego en formato XEX', Xbox: 'Juego de la Xbox original', Arcade: 'Juego Arcade', DLC: 'DLC', TU: 'Actualización del juego' };
function cajaHallado(j) {
  const l = hallado[j.id]; const juego = l.find((c) => ['GOD', 'XEX'].includes(c.tipo)); const otro = juego && juego.id && juego.id !== j.id; const mio = juego && juego.id === j.id; const nombre = (c) => c.nombre || (D.juegos.find((x) => x.id === c.id) || {}).nombre || c.titulo || '';
  return h('div', { class: 'caja' }, h('h3', {}, 'Esto es de Xbox 360'), h('ul', { class: 'pasos' }, l.slice(0, 12).map((c) => h('li', { class: c.completo === false ? '' : 'si' }, h('i', { 'aria-hidden': 'true' }, lit(c.completo === false ? '!' : '✓')), h('span', {}, CLASE[c.tipo], lit(`: ${nombre(c)}${c.titulo && nombre(c) !== c.titulo ? ` (${c.titulo})` : ''}`), c.completo === false ? [lit('. '), 'Le faltan partes.'] : null)))),
    h('p', { style: 'margin-top:12px' }, otro ? 'Es otro juego, no el que tienes abierto aquí.' : mio ? 'Es el juego correcto, pero sus voces todavía no se pueden pasar a PC: usan otro formato de audio. No cambié nada.' : 'Sus voces todavía no se pueden pasar a PC: usan otro formato de audio. No cambié nada.'), h('div', { class: 'acc' }, boton('Cerrar', () => { delete hallado[j.id]; pinta(); })));
}

/* ---------- Ajustes graficos ---------- */
const NOPT = [['fluidez', 'Más fluido'], ['equilibrado', 'Equilibrado'], ['calidad', 'Más calidad'], ['original', 'Como estaba']];
const SG = { 'sg.ViewDistanceQuality': 'Distancia de dibujado', 'sg.AntiAliasingQuality': 'Suavizado de bordes', 'sg.ShadowQuality': 'Sombras', 'sg.GlobalIlluminationQuality': 'Iluminación global', 'sg.ReflectionQuality': 'Reflejos', 'sg.PostProcessQuality': 'Efectos de imagen', 'sg.TextureQuality': 'Texturas', 'sg.EffectsQuality': 'Efectos', 'sg.FoliageQuality': 'Vegetación', 'sg.ShadingQuality': 'Materiales', FrameRateLimit: 'Límite de FPS', ResolutionSizeX: 'Ancho de pantalla', ResolutionSizeY: 'Alto de pantalla' };
const NIVEL = ['Bajo', 'Medio', 'Alto', 'Épico', 'Cinemático'];
const PROPIO = { ShadowQuality: 'Sombras', TextureQuality: 'Texturas', ReflectionQuality: 'Reflejos', EnvironmentQuality: 'Distancia de visión', SSAO: 'Oclusión ambiental', OceanQuality: 'Océano', AntiAliasingMode: 'Antialiasing', VSync: 'VSync' };
function cajaOpt(j) {
  const o = opt[j.id]; if (!o || o.soporte === 'no') return null; if (o.soporte === 'abrir') return h('div', { class: 'caja' }, h('h3', {}, 'Gráficos para tu PC'), h('p', {}, 'Abre el juego una vez para que cree sus ajustes. Después podré adaptarlos.'));
  const N = o.propio ? PROPIO : SG; const v = (k, x) => (o.propio ? (/^(AntiAliasingMode|VSync)$/.test(k) ? (Number(x) ? 'Sí' : 'No') : lit(x)) : k.startsWith('sg.') ? (NIVEL[Math.round(Number(x))] || lit(x)) : Number(x) ? lit(Math.round(Number(x))) : 'Sin límite');
  const haz = async (k, libre) => { try { const r = await pide('optimizar', j.id, k, libre); opt[j.id] = { ...await pide('optimo', j.id), ult: r.cambios.filter((c) => N[c.clave]) }; msg = null; pinta(); } catch (e) { falla(e); } };
  return h('div', { class: 'caja' }, h('h3', {}, 'Gráficos para tu PC'), h('p', {}, o.propio ? 'Ajusta la calidad del juego a tu gráfica, tu procesador, tu memoria y tu pantalla. Es un cálculo, no una prueba: si va lento, elige Más fluido.' : 'Adapta resolución, límite de FPS y calidad a tu tarjeta gráfica y tu pantalla. Es un cálculo, no una prueba: si va lento, elige Más fluido.'),
    h('div', { class: 'niveles', role: 'group', 'aria-label': 'Gráficos para tu PC' }, NOPT.map(([k, n]) => h('button', { class: 'b', 'aria-pressed': String(o.nivel === k), disabled: !!trabajo || (k === 'original' && !o.nivel), onclick: () => haz(k) }, n))),
    typeof o.libre === 'boolean' ? h('label', { class: 'inter', style: 'margin-top:14px' }, h('input', { type: 'checkbox', checked: o.libre, disabled: !!trabajo, onchange: (e) => haz(o.nivel || 'equilibrado', e.target.checked) }), h('span', {}, h('b', {}, 'FPS sin límite'), 'Apaga VSync. Responde más rápido, pero la imagen puede partirse si tu monitor no tiene G-SYNC o FreeSync.')) : null,
    o.ult ? (o.ult.length ? h('table', {}, h('tbody', {}, o.ult.map((c) => h('tr', {}, h('td', {}, N[c.clave]), h('td', {}, v(c.clave, c.antes), lit(' → '), v(c.clave, c.despues)))))) : h('p', {}, 'Ya estaba así.')) : null);
}
async function verOpt(id) { if ((opt[id] && opt[id].soporte !== 'abrir') || !D.juegos.some((x) => x.id === id && x.juego)) return; try { const antes = opt[id] && opt[id].soporte; opt[id] = await pide('optimo', id); if (sel === id && !trabajo && opt[id].soporte !== antes) pinta(); } catch (_) { /* sin acceso */ } }

/* ---------- DLSS 5 ---------- */
const NIV = [['auto', 'Automático'], ['calidad', 'Calidad'], ['equilibrado', 'Equilibrado'], ['rendimiento', 'Rendimiento'], ['original', 'Como estaba']];
function hazDlss(j, que, nivel, bien) { return correr(que === 'ajustar' ? 'Ajustando DLSS 5' : que === 'poner' ? 'Poniendo DLSS 5' : 'Quitando DLSS 5', async () => { const r = await pide('dlssHacer', j.id, que, nivel); dl[j.id] = r.estado; return r; }, bien).catch(() => {}); }
/* ---------- Parches del juego: que esta puesto, que falta, poner y quitar ---------- */
const EM = { puesto: ['Instalado', 'bien'], falta: ['No instalado', ''], reparar: ['Le faltan archivos', 'mal'], actualizar: ['Hay una versión nueva', ''], choca: ['No es compatible con otro mod que tienes', 'mal'] };
const enMi = (t) => lit(t[Math.max(0, IDIOMAS.findIndex(([k]) => k === O.idioma))]);
function filaMod(id, m) {
  const haz = (que, t, bien) => correr(t, async () => { const r = await pide('modHacer', id, m.id, que); mds[id] = r.estado; if (todos) { const x = todos.find((y) => y.id === id); if (x) x.mods = r.estado; } return r; }, bien).catch(() => {}); const [t, c] = EM[m.estado]; const B = [];
  if (['falta', 'reparar', 'actualizar'].includes(m.estado) && !m.sinAjustes) B.push(boton(m.estado === 'falta' ? 'Instalar' : m.estado === 'reparar' ? 'Reparar' : 'Actualizar', () => haz('poner', 'Instalando el parche', 'Listo. Se activa al abrir el juego.'), 'p'));
  if (m.estado === 'puesto' && m.cambiado) B.push(boton('Volver a ajustar', () => haz('poner', 'Instalando el parche', 'Listo. Se activa al abrir el juego.'))); if (!['falta', 'choca'].includes(m.estado)) B.push(boton('Desinstalar', () => haz('quitar', 'Quitando el parche', 'Parche quitado. El juego quedó como estaba.')));
  return h('li', {}, h('div', {}, h('b', {}, enMi(m.nombre)), h('small', { class: c }, t, m.estado === 'choca' && m.otro ? lit(`: ${m.otro.split('/').pop()}`) : m.estado === 'puesto' && m.cambiado ? [lit('. '), 'Cambiaste algún ajuste en el juego.'] : m.sinAjustes ? [lit('. '), 'Abre el juego una vez para que cree sus ajustes.'] : null), h('p', {}, enMi(m.texto))), h('div', { class: 'acc' }, B));
}
const listaMods = (id, l) => h('ul', { class: 'mods' }, l.map((m) => filaMod(id, m)));
function ponTodos(id, l) { const f = l.filter((m) => m.estado === 'falta' && !m.sinAjustes); return f.length > 1 ? h('div', { class: 'acc', style: 'margin-top:14px' }, boton('Instalar todos', () => correr('Instalando el parche', async () => { for (const m of f) mds[id] = (await pide('modHacer', id, m.id, 'poner')).estado; if (todos) todos = await pide('modsTodos'); }, 'Listo. Se activa al abrir el juego.').catch(() => {}), 'p')) : null; }
function cajaMods(j) { const l = mds[j.id]; return l && l.length ? h('div', { class: 'caja' }, h('h3', {}, 'Parches de este juego'), listaMods(j.id, l), ponTodos(j.id, l)) : null; }
async function verMods(id) { if (!D.juegos.some((x) => x.id === id && x.juego)) return; try { mds[id] = await pide('mods', id); if (sel === id && !trabajo && mds[id].length) pinta(); } catch (_) { /* sin acceso */ } }
async function verTodos() { try { todos = await pide('modsTodos'); } catch (_) { todos = []; } if (sel === '#' && !trabajo) pinta(); }
function pintaTodos() {
  document.documentElement.style.setProperty('--c', 'var(--sol)'); const n = (todos || []).flatMap((x) => x.mods); const si = n.filter((m) => m.estado === 'puesto').length;
  $('#ficha').replaceChildren(h('header', { class: 'cab', style: 'color:var(--sobre)' }, h('div', {}, h('h2', {}, 'Parches de juegos'), h('p', {}, todos ? `${si} de ${n.length} instalados` : 'Buscando…'))), h('div', { class: 'cuerpo' }, [enCurso(), mensaje(), ...(todos || []).map((x) => h('div', { class: 'caja' }, h('h3', {}, lit(x.nombre)), listaMods(x.id, x.mods), ponTodos(x.id, x.mods))), todos && !todos.length && h('div', { class: 'caja' }, h('p', {}, 'Todavía no hay parches de este tipo para tus juegos. Los nuevos llegan solos.'))].filter(Boolean)));
}
function cajaRaton(j) {
  const r = rat[j.id]; if (!r || !r.soporte || (r.directo && !r.nuestro)) return null; const haz = (que, bien) => correr('Ajustando el ratón', async () => { const x = await pide('ratonHacer', j.id, que); rat[j.id] = x.estado; return x; }, bien).catch(() => {});
  return h('div', { class: 'caja' }, h('h3', {}, 'Ratón'), h('p', {}, r.directo ? 'Sin suavizado ni aceleración: la cámara sigue tu mano.' : 'Este juego puede suavizar o acelerar el ratón, y la cámara parece flotar.'), h('div', { class: 'acc' }, r.directo ? boton('Como estaba', () => haz('volver', 'El ratón quedó como estaba.')) : boton('Ratón directo', () => haz('poner', 'Listo. Se aplica al abrir el juego. Algunos juegos lo ignoran.'), 'p')));
}
async function verRaton(id) { if (rat[id] || !D.juegos.some((x) => x.id === id && x.juego)) return; try { rat[id] = await pide('raton', id); if (sel === id && !trabajo && rat[id].soporte) pinta(); } catch (_) { /* sin acceso */ } }
function cajaReshade(j) {
  const r = rsh[j.id]; if (!r || !r.hay) return null; const haz = (que, t, bien) => correr(t, async () => { const x = await pide('reshadeHacer', j.id, que); rsh[j.id] = x.estado; return x; }, bien).catch(() => {});
  return h('div', { class: 'caja' }, h('h3', {}, 'ReShade'), h('p', {}, r.fijo ? `Tiene la versión ${r.version}. No la cambio porque DLSS 5 puede fallar con la ${r.nueva}.` : r.vieja ? `Tiene la versión ${r.version}. Ya salió la ${r.nueva}.` : r.nueva ? `Tiene la última versión (${r.version}).` : `Tiene la versión ${r.version}.`), h('div', { class: 'acc' }, r.vieja && !r.fijo && boton('Actualizar ReShade', () => haz('actualizar', 'Actualizando ReShade', (x) => `ReShade ${x.version} está puesto. Tus ajustes siguen igual.`), 'p'), r.anterior && boton('Volver a la anterior', () => haz('volver', 'Actualizando ReShade', (x) => `Volví a ReShade ${x.version}.`))));
}
async function verReshade(id) { if (rsh[id] || !D.juegos.some((x) => x.id === id && x.juego)) return; try { rsh[id] = await pide('reshade', id); if (sel === id && !trabajo && rsh[id].hay) pinta(); } catch (_) { /* carpeta sin permiso */ } }
/** Al abrir y cada seis horas: actualiza ReShade en todos los juegos, o avisa si no esta en automatico. */
async function repasaReshade(hacer) {
  const r = await pide('reshades', hacer === true).catch(() => null); if (!r) return; for (const x of [...r.hechos, ...r.viejos]) delete rsh[x.id]; if (!['*', '#'].includes(sel)) verReshade(sel);
  if (r.hechos.length) aviso(`ReShade ${r.nueva} está puesto`, lit(r.hechos.map((x) => x.nombre).join(', ')), r.hechos[0].id); else if (r.viejos.length && !hacer && !O.reshade) avisoReshade(r); else if (hacer && r.viejos.length) falla(new Error(r.viejos[0].error || ''));
}
function cajaDlss(j) {
  const d = dl[j.id]; if (!d) return h('div', { class: 'caja' }, h('h3', {}, 'DLSS 5'), h('p', {}, 'Revisando la carpeta del juego…')); const [t, x] = DT[d.tipo]; const A = [];
  if (d.profundidad === 'vacia') A.push(boton('Arreglar la profundidad', () => hazDlss(j, 'profundidad', null, (r) => (r.hecho ? 'Listo. Abre el juego otra vez y juega un minuto para comprobarlo.' : 'El arreglo ya estaba puesto. Este juego necesita ajustarlo a mano en ReShade.')), 'p'));
  if (d.tipo === 'activo') A.push(boton('Quitar DLSS 5', () => hazDlss(j, 'quitar', null, 'DLSS 5 quitado. Lo guardé por si quieres volver a ponerlo.')));
  if (d.tipo === 'guardado') A.push(boton('Volver a poner DLSS 5', () => hazDlss(j, 'poner', null, 'DLSS 5 está puesto otra vez.'), 'p'));
  if (d.tipo === 'restos') A.push(boton('Limpiar restos', () => hazDlss(j, 'quitar', null, 'Restos eliminados.')));
  if (['no', 'restos'].includes(d.tipo) && D.herramientaDlss && !d.trampas.length) A.push(boton('Instalar con DLSS 5 Swapper', () => pide('abrirDlss').catch(falla)));
  return h('div', { class: 'caja' }, h('h3', {}, t), h('p', {}, frases([x, d.nativo && d.tipo !== 'juego' && 'El juego trae DLSS normal, que no se toca.'])),
    d.trampas.length && d.tipo !== 'juego' ? h('p', { class: 'error' }, `Usa ${d.trampas.join(' + ')}: con el mod te pueden bloquear la cuenta.`) : null,
    d.profundidad === 'vacia' ? h('p', { class: 'error' }, 'DLSS 5 no recibe la profundidad de la escena y la imagen puede verse rara.') : null,
    d.ajustable ? h('div', { class: 'niveles', role: 'group', 'aria-label': 'Rendimiento de DLSS 5' }, NIV.map(([k, n]) => h('button', { class: 'b', 'aria-pressed': String(d.ajuste === k), disabled: !!trabajo || (k === 'original' && !d.ajuste), onclick: () => hazDlss(j, 'ajustar', k, (r) => (r.cambios.length ? r.cambios : 'Ajuste guardado.')) }, n))) : null, A.length ? h('div', { class: 'acc' }, A) : null);
}
async function verDlss(id) { if (dl[id] || !D.juegos.some((x) => x.id === id && x.juego)) return; try { dl[id] = await pide('dlss', id); if (!trabajo) { if (sel === id) pinta(); else pintaLista(); } } catch (_) { /* carpeta sin permiso */ } }
async function fondo() { for (const j of D.juegos) if (j.juego) { if (img[j.id] === undefined && j.motor === 'ninguno') { img[j.id] = await pide('imagen', j.id).catch(() => null); if (img[j.id] && !trabajo) { if (sel === j.id) pinta(); else pintaLista(); } } await verDlss(j.id); } }

/* ---------- Opciones ---------- */
const TEMAS = [['noche', 'Noche'], ['grafito', 'Grafito'], ['selva', 'Selva'], ['vino', 'Vino'], ['papel', 'Claro'], ['contraste', 'Contraste']];
const pon = async (k, v) => { O[k] = v; $('#aviso').hidden = true; viste(); pinta(); await pide('ponerOpcion', k, v).catch(falla); };
function viste() { document.documentElement.dataset.tema = O.tema; document.documentElement.lang = O.idioma; IDIOMA(O.idioma); }
function pintaOpciones() {
  document.documentElement.style.setProperty('--c', 'var(--sol)');
  $('#ficha').replaceChildren(h('header', { class: 'cab', style: 'color:var(--sobre)' }, h('div', {}, h('h2', {}, 'Idioma, tema y opciones'), h('p', {}, `Versión ${D.version || ''}`))), h('div', { class: 'cuerpo' }, [mensaje(),
    h('div', { class: 'caja' }, h('h3', {}, 'Idioma'), h('div', { class: 'ops' }, IDIOMAS.map(([k, n]) => h('button', { class: 'op', lang: k, 'aria-pressed': String(O.idioma === k), onclick: () => pon('idioma', k) }, bandera(k), lit(n))))),
    h('div', { class: 'caja' }, h('h3', {}, 'Tema'), h('div', { class: 'ops' }, TEMAS.map(([k, n]) => h('button', { class: 'op', 'aria-pressed': String(O.tema === k), onclick: () => pon('tema', k) }, h('span', { class: 'muestra', 'data-tema': k, 'aria-hidden': 'true' }, h('i'), h('i')), n)))),
    h('div', { class: 'caja' }, h('label', { class: 'inter' }, h('input', { type: 'checkbox', checked: O.auto, onchange: (e) => pon('auto', e.target.checked) }), h('span', {}, h('b', {}, 'Configurar los juegos automáticamente'), 'Al instalar o actualizar un juego, activa el latino si ya viene escondido y repara los parches que tenías puestos, quita el suavizado del ratón en juegos de Unreal, ajusta DLSS 5 con los FPS que mide y pone la pantalla ancha si tu monitor la necesita. Si deshaces algo, no lo vuelve a poner.')), h('label', { class: 'inter' }, h('input', { type: 'checkbox', checked: O.reshade, onchange: (e) => { const si = e.target.checked; pon('reshade', si).then(() => si && repasaReshade()); } }), h('span', {}, h('b', {}, 'Actualizar ReShade automáticamente'), 'En los juegos donde ya lo tienes. Se descarga de reshade.me y guarda la versión anterior.'))),
    PC && h('div', { class: 'caja' }, h('h3', {}, 'Tu PC'), h('table', {}, h('tbody', {}, [['Gráfica', PC.vram ? `${PC.nombre}, ${PC.vram} GB` : PC.nombre || '—'], ['Pantalla', `${PC.ancho} × ${PC.alto}, ${PC.hz} Hz`], ['Procesador', PC.cpu], ['Memoria', `${PC.ram} GB`]].map(([a, b]) => h('tr', {}, h('td', {}, a), h('td', {}, lit(b))))))),
    h('div', { class: 'acc' }, boton('Buscar juegos otra vez', async () => { dl = {}; opt = {}; diag = {}; rsh = {}; rat = {}; mds = {}; await carga(); msg = { t: `${D.juegos.filter((j) => j.juego).length} juegos encontrados.` }; pinta(); fondo(); }), boton('Buscar actualizaciones', async () => { const n = await pide('novedades').catch(() => null); if (n && !n.app && !n.parches.length) { msg = { t: 'Tienes la última versión.' }; pinta(); } }))].filter(Boolean)));
}

/* ---------- Acciones ---------- */
const falla = (e) => { msg = { t: e.message, mal: true }; pinta(); };
async function carga() { D = await pide('lista'); if (!['*', '#'].includes(sel) && !D.juegos.some((j) => j.id === sel)) sel = (D.juegos.find((j) => j.juego) || D.juegos[0] || {}).id; pinta(); return D; }
async function verDiag() { const id = sel; const j = D.juegos.find((x) => x.id === id); if (!j || !j.juego || diag[id]) return; try { diag[id] = await pide('diagnostico', id); if (sel === id && diag[id].length && !trabajo) pinta(); } catch (_) { /* sin registros */ } }
async function correr(t, f, bien) { trabajo = t; msg = null; pinta(); try { const r = await f(); const m = typeof bien === 'function' ? bien(r) : bien; msg = m ? { t: m } : null; return r; } catch (e) { msg = { t: e.message, mal: true }; throw e; } finally { trabajo = null; await carga(); } }
async function aplicar(j, op) { try { await correr('Poniendo el latino', () => pide('aplicar', j.id, op), (r) => [r.puestas ? `${r.puestas} voces cambiadas.` : 'Listo. El juego ya está en latino.', r.omitidos.length ? `No usé ${r.omitidos.length} archivos porque este juego no los tiene.` : null]); } catch (_) { /* ya se muestra */ } }
async function carpeta(j) { try { if (await pide('carpeta', j.id)) { diag = {}; delete dl[j.id]; delete opt[j.id]; msg = null; await carga(); elige(j.id); } } catch (e) { falla(e); } }
async function agregar() { try { const r = await pide('agregar'); if (!r) return; await carga(); const j = D.juegos.find((x) => x.id === r.id) || D.juegos.find((x) => x.juego && x.juego.id === r.id); if (j) elige(j.id); msg = { t: r.ya ? 'Ese juego ya estaba en la lista.' : 'Juego agregado.' }; pinta(); fondo(); } catch (e) { falla(e); } }
function pregunta(titulo, texto) { return new Promise((ok) => { const i = h('input', { type: 'password', 'aria-label': 'Contraseña', autocomplete: 'off' }); const d = $('#dlg'); const fin = (v) => { d.onclose = null; d.close(); ok(v); }; d.onclose = () => ok(null); d.replaceChildren(h('form', { onsubmit: (e) => { e.preventDefault(); fin(i.value); } }, h('h3', {}, titulo), h('p', {}, texto), i, h('div', { class: 'acc' }, h('button', { class: 'b p' }, 'Continuar'), h('button', { class: 'b', type: 'button', onclick: () => fin(null) }, 'Cancelar')))); d.showModal(); i.focus(); }); }
async function fuente(j, ruta) {
  if (!ruta) return undefined; delete hallado[j.id]; msg = null; let clave; let texto = 'Escribe la contraseña para abrirlo. No se guarda.';
  for (;;) {
    try { const i = await pide('mirar', j.id, ruta, clave); if (i.consola.length && !i.util && !i.convierte) { hallado[j.id] = i.consola; pinta(); const c = [...document.querySelectorAll('.caja h3')].find((x) => x.textContent === tr('Esto es de Xbox 360')); if (c) c.scrollIntoView({ block: 'center' }); return undefined; } break; } catch (e) { if (!['NEEDS_PASSWORD', 'BAD_PASSWORD'].includes(e.code)) return falla(e); if (e.code === 'BAD_PASSWORD') texto = 'Esa contraseña no es correcta. Inténtalo otra vez.'; clave = await pregunta('Este archivo tiene contraseña', texto); if (!clave) return undefined; }
  }
  return aplicar(j, { origen: ruta, clave });
}

/* ---------- Avisos ---------- */
let tAviso;
function avisoReshade(r) { const a = $('#aviso'); if (!a.hidden) return; clearTimeout(tAviso); const c = () => { a.hidden = true; }; a.replaceChildren(h('h3', {}, `Hay ReShade ${r.nueva}`), h('p', {}, lit(r.viejos.map((x) => x.nombre).join(', '))), h('div', { class: 'acc' }, h('button', { class: 'b p', onclick: () => { c(); repasaReshade(true); } }, 'Actualizar ReShade'), h('button', { class: 'b t', onclick: c }, 'Después'))); a.hidden = false; }
function aviso(titulo, texto, id) { const a = $('#aviso'); clearTimeout(tAviso); const c = () => { a.hidden = true; }; a.replaceChildren(h('h3', {}, titulo), h('p', {}, texto), h('div', { class: 'acc' }, id && h('button', { class: 'b', onclick: () => { c(); elige(id); } }, 'Ver juego'), h('button', { class: 'b t', onclick: c }, 'Cerrar'))); a.hidden = false; tAviso = setTimeout(c, 15000); }
async function repasa() {
  const d = await carga(); const n = d.nuevos[0]; if (n) aviso(n.parche ? 'Juego nuevo con latino disponible' : 'Juego nuevo', lit(d.nuevos.map((x) => x.nombre).join(', ')), n.id);
  const r = await pide('automatico').catch(() => []); if (r.length) { mds = {}; await carga(); if (sel === '#') verTodos(); else if (sel !== '*') verMods(sel); aviso('Configurado automáticamente', lit(r.map((x) => x.nombre).join(', ')), r[0].id); }
}
let espera = false; lat.al('cambio', async () => { if (trabajo) { espera = true; return; } for (const x of [diag, opt, dl, rsh, rat]) if (sel) delete x[sel]; await repasa().catch(() => {}); if (sel === '#') verTodos(); else if (sel !== '*') { verMods(sel); verDlss(sel); verReshade(sel); verRaton(sel); verDiag(); verOpt(sel); } fondo(); });
setInterval(() => { if (espera && !trabajo) { espera = false; repasa().catch(() => {}); } }, 3000);
lat.al('avance', (p) => { const b = $('.barra i'); if (!b) return; b.style.width = p.total ? `${Math.min(100, (p.hecho / p.total) * 100)}%` : '30%'; const n = { extraer: 'Extrayendo', copiar: 'Copiando', construir: 'Preparando voces', app: 'Descargando Latinízalo' }[p.paso]; $('#ta').textContent = `${tr(n || '')} ${p.archivo ? p.archivo.split(/[\\/]/).pop() : ''}`; });
let nove = null; let luego = null; const firma = (n) => JSON.stringify([n.app, n.parches.map((p) => p.id + p.version)]);
/** Aviso de actualizacion. «Despues» lo cierra, pero queda el boton en el menu; si sale algo mas nuevo vuelve a aparecer. */
function pintaNov(abrir) {
  const a = $('#nov'); const n = nove; if (!n || (!n.app && !n.parches.length)) { nove = null; a.hidden = true; pintaLista(); return; } if (!abrir && luego === firma(n)) return; luego = null; const cierra = () => { a.hidden = true; };
  a.replaceChildren(h('h3', {}, n.app ? `Latinízalo ${n.app} está disponible` : 'Hay parches nuevos'), n.app ? h('p', {}, 'Se descarga aquí mismo y el programa se vuelve a abrir.') : h('ul', {}, n.parches.map((p) => h('li', {}, lit(`${p.nombre} ${p.version}${p.novedad ? `: ${p.novedad}` : ''}`)))),
    h('div', { class: 'acc' }, h('button', { class: 'b', onclick: async () => { if (trabajo) return; cierra(); if (sel === '*' || sel === '#') sel = (D.juegos.find((x) => x.juego) || D.juegos[0]).id; if (n.app) await correr('Actualizando Latinízalo', () => pide('actualizarApp')).catch(() => {}); else await correr('Actualizando parches', async () => { const r = await pide('actualizarParches'); nove = null; return r; }, (r) => { const m = r.hechos.filter((x) => !x.ok); return m.length ? m.map((x) => lit(`${x.nombre}: ${tr(x.error)}`)) : 'Parches al día.'; }).catch(() => {}); } }, 'Actualizar ahora'), h('button', { class: 'b t', onclick: () => { luego = firma(n); cierra(); pintaLista(); } }, 'Después'))); a.hidden = false; pintaLista();
}
lat.al('novedades', (n) => { nove = n; pintaNov(); });
document.addEventListener('dragover', (e) => e.preventDefault()); document.addEventListener('drop', (e) => e.preventDefault());
(async () => { O = { ...O, ...await pide('opciones') }; if (!IDIOMAS.some(([k]) => k === O.idioma)) O.idioma = 'en'; viste(); await repasa(); elige(sel); PC = await pide('pc').catch(() => null); if (sel === '*') pinta(); await fondo(); await repasaReshade(); setInterval(() => { if (!trabajo) repasaReshade(); }, 6 * 3600e3); })().catch(falla);
