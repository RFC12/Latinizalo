'use strict';
const $ = (s) => document.querySelector(s); const h = (t, a = {}, ...hijos) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) if (k.startsWith('on')) e[k] = v; else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...hijos.flat().filter((x) => x != null && x !== false)); return e; };
const svg = (t) => { const d = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement; if (d.nodeName !== 'svg' || d.querySelector('script,foreignObject,image,use')) return document.createElement('span'); d.setAttribute('aria-hidden', 'true'); return document.importNode(d, true); };
let D = { juegos: [] }; let sel = null; let trabajo = null; let msg = null; let diag = {}; let dl = {};
const pide = async (n, ...a) => { const r = await lat[n](...a); if (r.error) throw Object.assign(new Error(r.error), { code: r.code }); return r.ok; };
const boton = (t, f, c = '') => h('button', { class: `b ${c}`, onclick: f, disabled: !!trabajo }, t);
const gb = (n) => `${(n / 1073741824).toFixed(1).replace('.', ',')} GB`;
const estado = (j) => { if (!j.juego) return ['No lo encuentro en este PC', '']; const e = j.juego.estado; if (e.aMedias) return ['Quedó a medias', 'mal']; if (e.aplicado && e.rotos) return ['Steam cambió archivos: hay que repararlo', 'mal']; if (e.aplicado && e.vieja) return ['Hay una versión nueva del parche', 'mal']; if (e.aplicado) return ['En latino', 'bien']; if (j.motor === 'ninguno') return [dl[j.id] ? DT[dl[j.id].tipo][0] : 'Buscando DLSS 5', dl[j.id] && dl[j.id].tipo === 'activo' ? 'bien' : '']; if (j.motor === 'menu') return ['Se elige en el juego', '']; return ['Sin aplicar', '']; };

const DT = { activo: ['DLSS 5 puesto', 'El mod está puesto en este juego.'], guardado: ['DLSS 5 quitado', 'Lo tienes guardado. Puedes volver a ponerlo cuando quieras.'], restos: ['Restos de DLSS 5', 'El mod ya no está, pero dejó archivos sueltos.'], juego: ['DLSS 5 incluido en el juego', 'Lo trae el propio juego. Se activa en sus opciones de vídeo.'], no: ['Sin DLSS 5', 'Este juego no lo tiene puesto.'] };
const NIV = [['calidad', 'Calidad'], ['equilibrado', 'Equilibrado'], ['rendimiento', 'Rendimiento'], ['original', 'Como estaba']];
function hazDlss(j, que, nivel, bien) { return correr(que === 'ajustar' ? 'Ajustando DLSS 5' : que === 'poner' ? 'Poniendo DLSS 5' : 'Quitando DLSS 5', async () => { const r = await pide('dlssHacer', j.id, que, nivel); dl[j.id] = r.estado; return r; }, bien).catch(() => {}); }
function cajaDlss(j) {
  const d = dl[j.id]; if (!d) return h('div', { class: 'caja' }, h('h3', {}, 'DLSS 5'), h('p', {}, 'Revisando la carpeta del juego…'));
  const [t, x] = DT[d.tipo]; const A = [];
  if (d.tipo === 'activo') A.push(boton('Quitar DLSS 5', () => hazDlss(j, 'quitar', null, 'DLSS 5 quitado. Lo guardé por si quieres volver a ponerlo.')));
  if (d.tipo === 'guardado') A.push(boton('Volver a poner DLSS 5', () => hazDlss(j, 'poner', null, 'DLSS 5 está puesto otra vez.'), 'p'));
  if (d.tipo === 'restos') A.push(boton('Limpiar restos', () => hazDlss(j, 'quitar', null, 'Restos eliminados.')));
  if (['no', 'restos'].includes(d.tipo) && D.herramientaDlss && !d.trampas.length) A.push(boton('Instalar con DLSS 5 Swapper', () => pide('abrirDlss').catch(falla)));
  return h('div', { class: 'caja' }, h('h3', {}, t), h('p', {}, x + (d.nativo && d.tipo !== 'juego' ? ' El juego trae DLSS normal, que no se toca.' : '')),
    d.trampas.length && d.tipo !== 'juego' ? h('p', { class: 'error' }, `Usa ${d.trampas.join(' y ')}: con el mod te pueden bloquear la cuenta.`) : null,
    d.ajustable ? h('div', { class: 'niveles', role: 'group', 'aria-label': 'Rendimiento de DLSS 5' }, h('span', {}, 'Rendimiento'), NIV.map(([k, n]) => h('button', { class: 'b', 'aria-pressed': String(d.ajuste === k), disabled: !!trabajo || (k === 'original' && !d.ajuste), onclick: () => hazDlss(j, 'ajustar', k, (r) => (r.cambios.length ? `${r.cambios.join('. ')}.` : 'Ajuste guardado.')) }, n))) : null,
    A.length ? h('div', { class: 'acc' }, A) : null);
}
async function verDlss(id) { if (dl[id] || !D.juegos.some((x) => x.id === id && x.juego)) return; try { dl[id] = await pide('dlss', id); if (!trabajo) pinta(); } catch (_) { /* carpeta sin permiso */ } }
async function todosDlss() { for (const j of D.juegos) if (j.juego) await verDlss(j.id); }

function pinta() {
  const f = (j) => { const [t, c] = estado(j); return h('button', { 'data-id': j.id, class: `j${j.juego ? '' : ' no'}`, 'aria-current': String(j.id === sel), onclick: () => { sel = j.id; msg = null; pinta(); verDlss(j.id); verDiag(); } }, svg(j.svg), h('span', {}, h('b', {}, j.nombre), h('small', { class: c }, t))); };
  const foco = document.activeElement && document.activeElement.closest && document.activeElement.closest('#lista') ? document.activeElement.dataset.id : null; const alto = $('nav').scrollTop;
  const si = D.juegos.filter((j) => j.juego && j.motor !== 'ninguno'); const ot = D.juegos.filter((j) => j.motor === 'ninguno'); const no = D.juegos.filter((j) => !j.juego);
  $('#lista').replaceChildren(...(si.length ? [h('h2', {}, 'Con parche de idioma'), ...si.map(f)] : []), ...(ot.length ? [h('h2', {}, 'Tus otros juegos'), ...ot.map(f)] : []), ...(no.length ? [h('h2', {}, 'Con latino, no instalados'), ...no.map(f)] : [])); $('nav').scrollTop = alto; if (foco) { const b = [...document.querySelectorAll('.j')].find((x) => x.dataset.id === foco); if (b) b.focus({ preventScroll: true }); } $('#pie').textContent = `Versión ${D.version || ''}`;
  const j = D.juegos.find((x) => x.id === sel); if (!j) { $('#ficha').replaceChildren(); return; } document.documentElement.style.setProperty('--c', /^#[0-9a-f]{6}$/.test(j.color) ? j.color : '#ffb81c');
  const e = j.juego && j.juego.estado; const [t] = estado(j); const C = [];
  if (j.texto) C.push(h('p', {}, j.texto));
  if (trabajo) C.push(h('div', { class: 'caja' }, h('h3', { id: 'tp' }, trabajo), h('div', { class: 'barra' }, h('i')), h('p', { id: 'ta' }, 'No cierres el programa ni abras el juego.')));
  if (msg) C.push(h('div', { class: 'caja' }, h('p', { class: msg.mal ? 'error' : '' }, msg.t)));
  if (!j.juego) C.push(h('div', { class: 'caja' }, h('h3', {}, '¿Dónde está el juego?'), h('p', {}, D.steam ? 'No aparece en tus bibliotecas de Steam. Si lo tienes en otro sitio, elige su carpeta.' : 'No encuentro Steam. Elige la carpeta del juego.'), h('div', { class: 'acc' }, boton('Elegir carpeta del juego', () => carpeta(j), 'p'))));
  else {
    C.push(h('p', { class: 'ruta' }, j.juego.dir));
    if (j.idiomaSteam && j.juego.idioma && j.juego.idioma !== j.idiomaSteam && !j.juego.manual) C.push(h('div', { class: 'caja' }, h('h3', {}, 'Primero cambia el idioma en Steam'), h('p', {}, 'Elige Español - España y espera a que termine la descarga. Las voces latinas van encima de esas.'), h('div', { class: 'acc' }, boton('Abrir propiedades en Steam', () => pide('propiedades', j.id)))));
    const A = []; const listo = e.aplicado && !e.rotos;
    if (e.aplicado && (e.rotos || e.vieja)) A.push(boton(e.rotos ? 'Reparar' : 'Actualizar parche', () => correr(e.rotos ? 'Reparando' : 'Actualizando', () => pide('alDia', j.id), 'Listo, el parche está al día.'), 'p'));
    if (j.motor === 'ini' && !e.aplicado) A.push(boton('Activar latino', () => aplicar(j, {}), 'p'));
    if (listo || j.motor === 'menu' || j.motor === 'parametros') A.push(boton(j.parametros ? 'Abrir en latino' : 'Abrir juego', () => pide('abrir', j.id).catch(falla), e.vieja ? '' : 'p'));
    if (e.aplicado || e.aMedias) A.push(boton('Volver al original', () => correr('Devolviendo los originales', () => pide('deshacer', j.id), 'Los archivos originales están de vuelta.')));
    if (A.length) C.push(h('div', { class: 'acc' }, A));
    if (e.aplicado) C.push(h('p', { class: 'ruta' }, `Parche ${e.version}, ${e.archivos} archivos cambiados. Los originales están guardados.`));
    if (!listo) for (const s of j.juego.sugeridas) C.push(h('div', { class: 'caja' }, h('h3', {}, 'Encontré otras voces en tu PC'), h('p', {}, `Tienes otra copia de este juego con ${s.distintos} archivos de voz distintos (${gb(s.bytes)}). Úsala si esa copia es la que está en latino.`), h('p', { class: 'ruta' }, s.dir), h('div', { class: 'acc' }, boton('Usar estas voces', () => aplicar(j, { origen: s.dir }), 'p'))));
    if (['archivos', 'codaw'].includes(j.motor) && !listo) {
      const c = h('div', { class: 'caja suelta', ondragover: (x) => { x.preventDefault(); c.classList.add('sobre'); }, ondragleave: () => c.classList.remove('sobre'), ondrop: (x) => { x.preventDefault(); c.classList.remove('sobre'); const f = x.dataTransfer.files[0]; if (f && !trabajo) fuente(j, lat.ruta(f)); } }, h('h3', {}, 'Elige tus voces'), h('p', {}, j.motor === 'codaw' ? 'Arrastra aquí la carpeta con tus WAV o FLAC.' : 'Arrastra aquí la carpeta o el archivo. Sirven RAR en partes, ZIP y 7z, y reconoce juegos GOD y XEX de Xbox 360, sueltos o dentro del RAR. Si tiene contraseña, te la pediré.'), h('div', { class: 'acc' }, boton('Elegir carpeta', async () => fuente(j, await pide('elegir', 'carpeta')), j.juego.sugeridas.length ? '' : 'p'), boton('Elegir archivo', async () => fuente(j, await pide('elegir', 'archivo'))), j.motor === 'codaw' && boton('Exportar lista de voces', () => correr('Leyendo las voces del juego', () => pide('exportar', j.id), (r) => r && `${r.n} voces guardadas en ${r.ruta}`)))); C.push(c);
    }
    if (j.externo) C.push(h('div', { class: 'caja' }, h('h3', {}, j.externo.nombre), h('p', {}, j.externo.puesto ? 'Está puesto. Para cambiarlo o quitarlo, abre ParcheDmC.exe.' : 'No está puesto. Tiene su propio instalador.'), h('div', { class: 'acc' }, boton(j.externo.puesto ? 'Ver el instalador' : 'Descargar el instalador', () => pide('enlace', j.externo.enlace)))));
    C.push(cajaDlss(j));
    const dg = diag[j.id]; if (dg && dg.length) C.push(h('div', { class: 'caja' }, h('h3', {}, 'Problemas al abrirlo'), h('ul', { class: 'avisos' }, dg.map((x) => h('li', { class: x.nivel }, h('b', {}, x.titulo), x.texto))), h('div', { class: 'acc', style: 'margin-top:14px' }, boton('Abrir propiedades en Steam', () => pide('propiedades', j.id).catch(falla)))));
    C.push(h('div', { class: 'acc' }, j.motor !== 'ninguno' && boton('Cambiar carpeta del juego', () => carpeta(j), 't'), j.juego.manual && boton('Usar la de Steam', async () => { await pide('carpeta', j.id, true); await carga(); }, 't'), j.fuente && boton('Ver de dónde sale el método', () => pide('enlace', j.fuente), 't')));
  }
  $('#ficha').replaceChildren(h('header', { class: 'cab' }, svg(j.svg), h('div', {}, h('h2', {}, j.nombre), h('p', {}, t + (j.estado === 'beta' ? '. Parche experimental' : '')))), h('div', { class: 'cuerpo' }, C));
}
const falla = (e) => { msg = { t: e.message, mal: true }; pinta(); };
async function carga() { D = await pide('lista'); if (!D.juegos.some((j) => j.id === sel)) sel = (D.juegos.find((j) => j.juego) || D.juegos[0] || {}).id; pinta(); }
async function verDiag() { const id = sel; const j = D.juegos.find((x) => x.id === id); if (!j || !j.juego || diag[id]) return; try { diag[id] = await pide('diagnostico', id); if (sel === id && diag[id].length && !trabajo) pinta(); } catch (_) { /* sin registros */ } }
async function correr(t, f, bien) { trabajo = t; msg = null; pinta(); try { const r = await f(); const m = typeof bien === 'function' ? bien(r) : bien; msg = m ? { t: m } : null; return r; } catch (e) { msg = { t: e.message, mal: true }; throw e; } finally { trabajo = null; await carga(); } }
async function aplicar(j, op) { try { await correr('Poniendo el latino', () => pide('aplicar', j.id, op), (r) => (r.puestas ? `${r.puestas} voces cambiadas.` : 'Listo. El juego ya está en latino.') + (r.omitidos.length ? ` No usé ${r.omitidos.length} archivos porque este juego no los tiene.` : '')); } catch (_) { /* ya se muestra */ } }
async function carpeta(j) { try { if (await pide('carpeta', j.id)) { diag = {}; delete dl[j.id]; msg = null; await carga(); } } catch (e) { falla(e); } }
function pregunta(titulo, texto) { return new Promise((ok) => { const i = h('input', { type: 'password', 'aria-label': 'Contraseña', autocomplete: 'off' }); const d = $('#dlg'); const fin = (v) => { d.onclose = null; d.close(); ok(v); }; d.onclose = () => ok(null); d.replaceChildren(h('form', { onsubmit: (e) => { e.preventDefault(); fin(i.value); } }, h('h3', {}, titulo), h('p', {}, texto), i, h('div', { class: 'acc' }, h('button', { class: 'b p' }, 'Continuar'), h('button', { class: 'b', type: 'button', onclick: () => fin(null) }, 'Cancelar')))); d.showModal(); i.focus(); }); }
async function fuente(j, ruta) {
  if (!ruta) return; let clave; let texto = 'Escribe la contraseña para abrirlo. No se guarda.';
  for (;;) {
    try { const i = await pide('mirar', ruta, clave); const c = i.consola[0]; if (c && c.id && c.id !== j.id) { const o = D.juegos.find((x) => x.id === c.id); return falla(new Error(`Eso es ${o.nombre} de Xbox 360, no ${j.nombre}.`)); } break; } catch (e) { if (!['NEEDS_PASSWORD', 'BAD_PASSWORD'].includes(e.code)) return falla(e); if (e.code === 'BAD_PASSWORD') texto = 'Esa contraseña no es correcta. Inténtalo otra vez.'; clave = await pregunta('Este archivo tiene contraseña', texto); if (!clave) return undefined; }
  }
  return aplicar(j, { origen: ruta, clave });
}
lat.al('avance', (p) => { const b = $('.barra i'); if (!b) return; b.style.width = p.total ? `${Math.min(100, (p.hecho / p.total) * 100)}%` : '30%'; const n = { extraer: 'Extrayendo', copiar: 'Copiando', construir: 'Preparando voces', app: 'Descargando Latinízalo' }[p.paso]; $('#ta').textContent = `${n || ''} ${p.archivo ? p.archivo.split(/[\\/]/).pop() : ''}`; });
lat.al('novedades', (n) => {
  const a = $('#nov'); if (!n.app && !n.parches.length) { a.hidden = true; return; } const cierra = () => { a.hidden = true; };
  a.replaceChildren(h('h3', {}, n.app ? `Latinízalo ${n.app} está disponible` : 'Hay parches nuevos'), n.app ? h('p', {}, 'Se descarga aquí mismo y el programa se vuelve a abrir.') : h('ul', {}, n.parches.map((p) => h('li', {}, `${p.nombre} ${p.version}${p.novedad ? `: ${p.novedad}` : ''}`))), h('div', { class: 'acc' }, h('button', { class: 'b', onclick: async () => { cierra(); if (n.app) await correr('Actualizando Latinízalo', () => pide('actualizarApp')).catch(() => {}); else await correr('Actualizando parches', () => pide('actualizarParches'), (r) => { const m = r.hechos.filter((x) => !x.ok); return m.length ? m.map((x) => `${x.nombre}: ${x.error}`).join(' ') : `Parches al día${r.hechos.length ? `. También en ${r.hechos.map((x) => x.nombre).join(', ')}` : ''}.`; }).catch(() => {}); } }, 'Actualizar ahora'), h('button', { class: 'b t', onclick: cierra }, 'Después'))); a.hidden = false;
});
document.addEventListener('dragover', (e) => e.preventDefault()); document.addEventListener('drop', (e) => e.preventDefault());
carga().then(() => { verDiag(); verDlss(sel); return todosDlss(); }, falla);
