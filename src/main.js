'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell, screen } = require('electron'); const path = require('node:path'); const fs = require('node:fs'); const fsp = require('node:fs/promises'); const { Worker } = require('node:worker_threads'); const { spawn } = require('node:child_process');
const steam = require('./core/steam'); const tiendas = require('./core/tiendas'); const taller = require('./core/taller'); const fuentes = require('./core/fuentes'); const dlss5 = require('./core/dlss5'); const optimo = require('./core/optimo'); const reshade = require('./core/reshade'); const fluido = require('./core/fluido'); const mods = require('./core/mods'); const { Catalogo } = require('./core/catalogo');
if (process.env.LATINIZALO_DATOS) app.setPath('userData', process.env.LATINIZALO_DATOS);
if (!app.requestSingleInstanceLock()) app.quit();
let win; let cat; let nov = null; let appNov = null; const datos = (...x) => path.join(app.getPath('userData'), ...x);
const manda = (n, d) => { if (win && !win.isDestroyed()) win.webContents.send(n, d); };
let updater = null; try { if (app.isPackaged) { updater = require('electron-updater').autoUpdater; updater.autoDownload = false; updater.autoInstallOnAppQuit = false; } } catch (_) { /* sin actualizador */ }

/* ---------- Lo que se recuerda ---------- */
const PRE = { idioma: null, tema: 'noche', auto: true, reshade: false, carpetas: {}, manuales: [], vistos: null, noTocar: [] };
let O = null;
function op() { if (!O) { O = { ...PRE }; try { Object.assign(O, JSON.parse(fs.readFileSync(datos('opciones.json'), 'utf8'))); } catch (_) { try { O.carpetas = JSON.parse(fs.readFileSync(datos('carpetas.json'), 'utf8')); } catch (__) { /* primera vez */ } } } return O; }
function guarda() { fs.mkdirSync(datos(), { recursive: true }); fs.writeFileSync(datos('opciones.json.tmp'), JSON.stringify(O, null, 1)); fs.renameSync(datos('opciones.json.tmp'), datos('opciones.json')); }

/* ---------- Juegos ---------- */
const MANDO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" color="#8fb3cf" fill="currentColor"><path d="M26 34h44c12 0 18 12 18 24 0 9-10 12-15 4l-5-8H28l-5 8c-5 8-15 5-15-4 0-12 6-24 18-24z"/><path d="M26 42h5v5h5v5h-5v5h-5v-5h-5v-5h5z" fill="#fff"/></svg>';
const llano = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ''); const igual = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
async function lista() {
  const { raiz, juegos, sueltas } = await steam.juegos(); const fuera = await tiendas.todas().catch(() => []); const man = op().manuales.filter((m) => fs.existsSync(m.exe)); const out = [];
  const resto = [...juegos.map((j) => ({ ...j, id: `steam-${j.appid}`, tienda: 'Steam' })), ...fuera, ...man.map((m) => ({ id: m.id, name: m.nombre, dir: path.dirname(m.exe), exe: m.exe, tienda: null, manual: true }))];
  for (const p of cat.lista()) {
    let j = juegos.find((x) => p.appids.includes(x.appid)); if (j) j = { ...j, tienda: 'Steam' }; else j = [...fuera, ...man.map((m) => ({ name: m.nombre, dir: path.dirname(m.exe), exe: m.exe, id: m.id }))].find((x) => llano(x.name) === llano(p.nombre)) || null;
    const c = op().carpetas[p.id]; if (c && fs.existsSync(c)) j = { appid: j ? j.appid : p.appids[0], dir: c, idioma: j && igual(j.dir, c) ? j.idioma : '', listo: true, tienda: j && igual(j.dir, c) ? j.tienda : null, elegida: true };
    out.push({ ...p, svg: cat.emblema(p), juego: j && { otras: [], ...j, estado: taller.estado(p, j.dir), sugeridas: await taller.sugerir(p, j).catch(() => []) } });
  }
  const vistos = out.filter((x) => x.juego).map((x) => x.juego.dir);
  for (const j of resto.sort((a, b) => a.name.localeCompare(b.name))) {
    if (vistos.some((d) => igual(d, j.dir)) || /^(Steamworks Common|Proton|Steam Linux)/i.test(j.name)) continue; vistos.push(j.dir);
    out.push({ id: j.id, nombre: j.name, motor: 'ninguno', color: '#8fb3cf', svg: MANDO, juego: { otras: [], ...j, estado: {}, sugeridas: [] }, externo: j.appid === 220440 ? { puesto: fs.existsSync(path.join(j.dir, '_parche-dmc', 'originales')), enlace: 'https://github.com/RFC12/Blue360-Companion/releases/tag/parche-dmc-v1.0' } : null });
  }
  for (const j of sueltas) if (!vistos.some((d) => igual(d, j.dir))) out.push({ id: `suelta-${j.dir}`, nombre: j.name, motor: 'ninguno', suelta: true, color: '#8fb3cf', svg: MANDO, juego: { ...j, estado: {}, sugeridas: [] }, externo: null });
  // juegos que no estaban la ultima vez
  const ids = out.filter((x) => x.juego && !x.suelta).map((x) => x.id); const antes = op().vistos; const nuevos = antes ? out.filter((x) => x.juego && !x.suelta && !antes.includes(x.id)).map((x) => ({ id: x.id, nombre: x.nombre, parche: x.motor !== 'ninguno' })) : [];
  if (!antes || nuevos.length || antes.some((x) => !ids.includes(x))) { op().vistos = ids; guarda(); }
  return { juegos: out, nuevos, steam: !!raiz, version: app.getVersion(), herramientaDlss: !!dlss5.herramienta() };
}
async function buscar(id) { const j = (await lista()).juegos.find((x) => x.id === id); if (!j) throw new Error('Ese juego ya no está.'); if (!j.juego) throw new Error('Primero indica dónde está el juego.'); return j; }

/* ---------- Vigilar instalaciones ---------- */
let reloj = null; const ojos = new Map();
async function vigilar() {
  const r = await steam.raiz(); const dirs = r ? (await steam.bibliotecas(r)).map((l) => path.join(l, 'steamapps')) : []; if (process.platform === 'win32') dirs.push(path.join(process.env.PROGRAMDATA || 'C:\\ProgramData', 'Epic', 'EpicGamesLauncher', 'Data', 'Manifests'));
  for (const d of dirs) if (!ojos.has(d) && fs.existsSync(d)) try { const w = fs.watch(d, (_e, f) => { if (f && !/\.(acf|vdf|item)/i.test(f) && !/^common$/i.test(f)) return; clearTimeout(reloj); reloj = setTimeout(() => { manda('cambio'); vigilar().catch(() => {}); }, 2500); }); w.on('error', () => { ojos.delete(d); w.close(); }); ojos.set(d, w); } catch (_) { /* disco sin avisos */ }
}
const fallidos = new Set();
/** Hace solo lo que no necesita decisiones: activar ajustes escondidos, reparar y poner al dia lo ya aplicado. */
async function automatico() {
  if (!op().auto) return []; const hechos = [];
  for (const j of (await lista()).juegos) {
    if (!j.juego || j.juego.listo === false || op().noTocar.includes(j.id) || fallidos.has(j.id)) continue; const e = j.juego.estado; let que = null;
    if (j.motor === 'ini' && !e.aplicado && !e.aMedias) que = 'aplicar'; else if (e.aplicado && (e.rotos || e.vieja)) que = 'alDia'; if (!que) continue;
    try { await enHilo({ que, p: limpio(j), dir: j.juego.dir, op: {} }, true); hechos.push({ id: j.id, nombre: j.nombre, que }); } catch (_) { fallidos.add(j.id); }
  }
  for (const h of await modsSolos().catch(() => [])) hechos.push(h);
  for (const h of await afinar().catch(() => [])) hechos.push(h);
  return hechos;
}
const gus = async (j) => { const [dir, appid, tabla, base] = await argsOpt(j); return (await optimo.archivo(dir, appid, tabla, base)).f; };
/** Modo automatico: raton directo en Unreal y DLSS 5 segun los FPS medidos. No pisa lo que elegiste a mano. */
async function afinar() {
  const hechos = []; const { hz, ...pc } = await elPc(); const huella = [pc.nombre, pc.vram, pc.ram, pc.nucleos, pc.ancho, pc.alto, hz].join('|'); const miPcNuevo = op().pc !== undefined && op().pc !== huella; if (op().pc !== huella) { op().pc = huella; guarda(); }
  for (const j of (await lista()).juegos) {
    if (!j.juego || j.juego.listo === false) continue; const d = j.juego.dir;
    if (!op().noTocar.includes(`raton:${j.id}`)) try { if ((await fluido.ratonPoner(await gus(j), j.id, datos('ajustes'))).hecho) hechos.push({ id: j.id, nombre: j.nombre, que: 'raton' }); } catch (_) { /* protegido o abierto */ }
    // juegos con perfil propio: calidad segun tu PC, y se repasa si cambias de grafica o de monitor
    if (!op().noTocar.includes(`graficos:${j.id}`)) try { const a = await argsOpt(j); const e = await optimo.estado(...a); if (e.propio && e.cambios && (e.nivel === null || miPcNuevo)) { await optimo.aplicar(...a, e.nivel || 'equilibrado'); hechos.push({ id: j.id, nombre: j.nombre, que: 'graficos' }); } } catch (_) { /* protegido o abierto */ }
    try { const e = await dlss5.estado(d); if (e.tipo === 'activo' && !e.trampas.length && [null, 'auto'].includes(e.ajuste)) { const m = await dlss5.medido(d, hz); if (m && m.resolucion !== m.actual) { await dlss5.ajustar(d, 'auto', hz); hechos.push({ id: j.id, nombre: j.nombre, que: 'dlss' }); } } } catch (_) { /* abierto */ }
  }
  return hechos;
}
/** Parches marcados como automaticos (pantalla ancha): solo si tu monitor no es 16:9 y no lo quitaste antes. Los que ya estan puestos se reparan y actualizan. */
async function modsSolos() {
  const hechos = []; const c = cat.mods(); if (!c) return hechos; const p = await elPc(); const r = p.ancho / p.alto; const ancha = r > 1.85 || r < 1.7;
  for (const j of (await lista()).juegos) {
    if (!j.juego || j.juego.listo === false) continue; let l = []; try { l = await mods.estado(c, j.juego.dir, bases().documentos, p); } catch (_) { continue; }
    for (const m of l) { const k = `mod:${j.id}:${m.id}`; if (op().noTocar.includes(k) || fallidos.has(k)) continue; if (!((m.auto && ancha && m.estado === 'falta') || ['actualizar', 'reparar'].includes(m.estado))) continue; try { await mods.poner(c, j.juego.dir, bases().documentos, p, m.id); hechos.push({ id: j.id, nombre: j.nombre, que: 'mod' }); } catch (e) { if (e.code !== 'OCUPADO') fallidos.add(k); } }
  } return hechos;
}
/** ReShade viejo en los juegos. Con la opcion puesta lo actualiza solo; los juegos abiertos y los que usan antitrampas se saltan. */
async function reshades(hacer) {
  const viejos = []; const hechos = []; let nueva = null;
  for (const j of (await lista()).juegos) {
    if (!j.juego || op().noTocar.includes(`reshade:${j.id}`)) continue; const e = await reshade.estado(j.juego.dir).catch(() => null); if (!e || !e.vieja) continue; const ds = await dlss5.estado(j.juego.dir); if (ds.trampas.length || ds.tipo === 'activo') continue; nueva = e.nueva;
    if (!hacer) { viejos.push({ id: j.id, nombre: j.nombre, version: e.version }); continue; }
    try { await reshade.actualizar(j.juego.dir, datos('reshade')); hechos.push({ id: j.id, nombre: j.nombre }); } catch (x) { viejos.push({ id: j.id, nombre: j.nombre, version: e.version, error: x.message }); }
  }
  return { nueva, viejos, hechos };
}
async function novedades() {
  try { nov = await cat.buscar(); } catch (_) { /* sin internet */ }
  if (updater) try { const r = await updater.checkForUpdates(); appNov = r && r.updateInfo && r.isUpdateAvailable !== false && r.updateInfo.version !== app.getVersion() ? r.updateInfo.version : null; } catch (_) { /* sin internet */ }
  const d = { parches: nov ? nov.cambios : [], app: appNov }; if (nov && !nov.cambios.length) { await cat.actualizar(nov).catch(() => {}); nov = null; }
  manda('novedades', d); return d;
}
/* Vigia: cada minuto mira dos cosas muy pequeñas (el numero de revision de los parches y a que version apunta «latest»).
   Solo si algo cambio hace la comprobacion completa. No usa la API de GitHub, que tiene limite de consultas. */
const CADA = Number(process.env.LATINIZALO_CADA) || 60000; const ULTIMA = process.env.LATINIZALO_ULTIMA || 'https://github.com/RFC12/Latinizalo/releases/latest'; let visto = null; let mirando = false;
async function vigia() {
  if (mirando) return; mirando = true;
  try {
    const [r, v] = await Promise.all([cat.get(`indice.json?t=${Date.now()}`).then((b) => JSON.parse(b).revision, () => null), fetch(ULTIMA, { method: 'HEAD', redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(15000) }).then((x) => (/\/tag\/v([\d.]+)$/.exec(x.headers.get('location') || '') || [])[1] || null, () => null)]);
    const ahora = `${r === null ? (visto || '|').split('|')[0] : r}|${v === null ? (visto || '|').split('|')[1] : v}`; if (visto !== null && ahora !== visto) await novedades(); visto = ahora;
  } finally { mirando = false; }
}
const enHilo = (d, callado) => new Promise((ok, no) => { const w = new Worker(path.join(__dirname, 'core', 'hilo.js'), { workerData: d }); w.on('message', (m) => { if (m.p) { if (!callado) manda('avance', m.p); } else if (m.ok !== undefined) ok(m.ok); else no(Object.assign(new Error(m.error), { code: m.code })); }); w.on('error', no); });
const limpio = ({ juego, svg, ...p }) => p;

/* ---------- PC y ajustes graficos ---------- */
let miPc = null;
async function elPc() { if (!miPc) { const d = screen.getPrimaryDisplay(); miPc = await optimo.pc({ ancho: Math.round(d.size.width * d.scaleFactor), alto: Math.round(d.size.height * d.scaleFactor), hz: Math.round(d.displayFrequency) || 60 }); } return miPc; }
const bases = () => ({ local: process.env.LATINIZALO_LOCAL || process.env.LOCALAPPDATA || app.getPath('appData'), documentos: process.env.LATINIZALO_LOCAL || app.getPath('documents') });
const argsOpt = async (j) => [j.juego.dir, j.juego.appid, cat.ajustes(), bases(), await elPc(), j.id, datos('ajustes')];

const H = {
  lista, novedades, automatico,
  pc: elPc,
  async opciones() { const { idioma, tema, auto, reshade: rs } = op(); return { idioma: idioma || app.getLocale().slice(0, 2), tema, auto, reshade: rs }; },
  async ponerOpcion(k, v) { if (!((k === 'idioma' || k === 'tema') && /^[a-z]{2,12}$/.test(v)) && !((k === 'auto' || k === 'reshade') && typeof v === 'boolean')) throw new Error('Opción desconocida'); op()[k] = v; guarda(); },
  async optimo(id) { const j = await buscar(id); return optimo.estado(...await argsOpt(j)); },
  async optimizar(id, objetivo, libre) { const j = await buscar(id); const r = await optimo.aplicar(...await argsOpt(j), objetivo, typeof libre === 'boolean' ? libre : undefined); const k = `graficos:${id}`; op().noTocar = op().noTocar.filter((x) => x !== k); if (objetivo === 'original') op().noTocar.push(k); guarda(); return r; },
  async aplicar(id, o = {}) { const j = await buscar(id); const r = await enHilo({ que: 'aplicar', p: limpio(j), dir: j.juego.dir, op: o }); op().noTocar = op().noTocar.filter((x) => x !== id); guarda(); return r; },
  async deshacer(id) { const j = await buscar(id); if (!op().noTocar.includes(id)) { op().noTocar.push(id); guarda(); } return enHilo({ que: 'deshacer', p: limpio(j), dir: j.juego.dir }); },
  async alDia(id, o = {}) { const j = await buscar(id); return enHilo({ que: 'alDia', p: limpio(j), dir: j.juego.dir, op: o }); },
  async abrir(id) {
    const j = await buscar(id); const g = j.juego;
    if (g.tienda === 'Steam' || (g.elegida && !g.exe)) { await taller.abrir(j, g.appid); return; }
    if (g.url && /^(com\.epicgames\.launcher|uplay):\/\//.test(g.url)) { await shell.openExternal(g.url); return; }
    if (!g.exe) throw new Error('No sé cómo abrir este juego. Agrégalo a mano eligiendo su .exe.');
    await new Promise((ok, no) => { const c = spawn(g.exe, j.parametros || [], { cwd: path.dirname(g.exe), detached: true, stdio: 'ignore' }); c.once('spawn', () => { c.unref(); ok(); }); c.once('error', async () => { const e = await shell.openPath(g.exe); if (e) no(new Error('Windows no pudo abrir el juego.')); else ok(); }); });
  },
  async agregar() {
    const r = await dialog.showOpenDialog(win, { title: 'Elige el .exe del juego', properties: ['openFile'], filters: [{ name: 'Juego', extensions: process.platform === 'win32' ? ['exe'] : ['*'] }] }); if (r.canceled) return null; const exe = r.filePaths[0]; const ya = (await lista()).juegos.find((x) => x.juego && (x.juego.exe ? igual(x.juego.exe, exe) : `${path.resolve(exe).toLowerCase()}`.startsWith(`${path.resolve(x.juego.dir).toLowerCase()}${path.sep}`))); if (ya) return { id: ya.id, ya: true };
    // el nombre: la carpeta del juego, no «Win64» ni «bin»
    let d = path.dirname(exe); while (/^(bin(aries)?|win(32|64)|x(64|86)|release|game|system)$/i.test(path.basename(d)) && path.dirname(d) !== d) d = path.dirname(d); const nombre = path.basename(d) || path.basename(exe, path.extname(exe)); const m = { id: `manual-${Date.now().toString(36)}`, nombre, exe }; op().manuales.push(m); guarda(); return { id: m.id, ya: false };
  },
  async olvidar(id) { op().manuales = op().manuales.filter((m) => m.id !== id); guarda(); },
  /** Icono del juego: el que Steam guarda en este PC o el del .exe. */
  async imagen(id) {
    const j = await buscar(id); const g = j.juego; const r = await steam.raiz();
    if (g.appid && r) { const b = path.join(r, 'appcache', 'librarycache', String(g.appid)); try { const l = await fsp.readdir(b, { withFileTypes: true }); let f = l.find((x) => x.isFile() && x.name === 'library_600x900.jpg'); let d = b; if (!f) for (const x of l) if (x.isDirectory() && fs.existsSync(path.join(b, x.name, 'library_600x900.jpg'))) { f = { name: 'library_600x900.jpg' }; d = path.join(b, x.name); break; } if (f) { const p = path.join(d, f.name); if ((await fsp.stat(p)).size < 3e6) return `data:image/jpeg;base64,${(await fsp.readFile(p)).toString('base64')}`; } } catch (_) { /* sin cache */ } }
    if (g.exe) { const n = await app.getFileIcon(g.exe, { size: 'large' }).catch(() => null); if (n && !n.isEmpty()) return n.toDataURL(); } return null;
  },
  /** Con DLSS 5 puesto no se cambia: ReShade 6.9.1 dejo un juego colgado al arrancar (DLSS5_Feed.fx no terminaba de compilar). */
  async reshade(id) { const d = (await buscar(id)).juego.dir; const e = await reshade.estado(d); return { ...e, fijo: !!e.vieja && (await dlss5.estado(d)).tipo === 'activo' }; },
  async reshadeHacer(id, que) { const d = (await buscar(id)).juego.dir; const k = `reshade:${id}`; if (que !== 'volver' && (await dlss5.estado(d)).tipo === 'activo') throw new Error('Con DLSS 5 puesto no cambio ReShade: el juego puede quedarse colgado al abrir.'); op().noTocar = op().noTocar.filter((x) => x !== k); if (que === 'volver') op().noTocar.push(k); const r = que === 'volver' ? await reshade.volver(d) : await reshade.actualizar(d, datos('reshade')); guarda(); return { ...r, estado: await H.reshade(id) }; },
  async reshades(hacer) { return reshades(hacer === true || op().reshade); },
  async mods(id) { const j = await buscar(id); return mods.estado(cat.mods(), j.juego.dir, bases().documentos, await elPc()); },
  /** Todos los juegos con parches de este tipo, para la vista general. */
  async modsTodos() { const r = []; for (const j of (await lista()).juegos) if (j.juego) { const l = await mods.estado(cat.mods(), j.juego.dir, bases().documentos, await elPc()).catch(() => []); if (l.length) r.push({ id: j.id, nombre: j.nombre, mods: l }); } return r; },
  async modHacer(id, m, que) { const j = await buscar(id); const k = `mod:${id}:${m}`; const d = j.juego.dir; if (que === 'quitar') await mods.quitar(cat.mods(), d, bases().documentos, m); else await mods.poner(cat.mods(), d, bases().documentos, await elPc(), m); op().noTocar = op().noTocar.filter((x) => x !== k); if (que === 'quitar') op().noTocar.push(k); guarda(); fallidos.delete(k); return { estado: await H.mods(id) }; },
  async raton(id) { const j = await buscar(id); return fluido.raton(await gus(j), j.id, datos('ajustes')); },
  async ratonHacer(id, que) { const j = await buscar(id); const k = `raton:${id}`; op().noTocar = op().noTocar.filter((x) => x !== k); if (que === 'volver') op().noTocar.push(k); guarda(); const r = que === 'volver' ? await fluido.ratonVolver(j.id, datos('ajustes')) : await fluido.ratonPoner(await gus(j), j.id, datos('ajustes')); return { ...r, estado: await H.raton(id) }; },
  async dlss(id) { return dlss5.estado((await buscar(id)).juego.dir); },
  async dlssHacer(id, que, nivel) { const d = (await buscar(id)).juego.dir; const r = que === 'profundidad' ? await dlss5.arreglarProfundidad(d) : que === 'quitar' ? await dlss5.quitar(d) : que === 'poner' ? await dlss5.poner(d) : await dlss5.ajustar(d, nivel, (await elPc()).hz); return { ...r, estado: await dlss5.estado(d) }; },
  async abrirDlss() { const h = dlss5.herramienta(); if (!h) throw new Error('No encuentro DLSS 5 Swapper en este PC.'); const e = await shell.openPath(h); if (e) throw new Error(e); },
  async diagnostico(id) { const j = await buscar(id); return j.juego.appid && j.juego.tienda === 'Steam' ? steam.diagnostico(null, j.juego.appid) : []; },
  async propiedades(id) { const j = await buscar(id); await shell.openExternal(`steam://gameproperties/${Number(j.juego.appid)}`); },
  async carpeta(id, quitar) {
    if (quitar) delete op().carpetas[id]; else { const r = await dialog.showOpenDialog(win, { title: 'Carpeta del juego', properties: ['openDirectory'] }); if (r.canceled) return false; const p = cat.lista().find((x) => x.id === id); const d = r.filePaths[0]; const sitios = p.codaw ? [p.codaw.idioma] : (p.reglas || []).map((x) => x.a); if (sitios.length && !sitios.some((a) => fs.existsSync(path.join(d, a)))) throw new Error(`Esa no parece la carpeta de ${p.nombre}. Elige la que contiene «${sitios[0]}».`); op().carpetas[id] = d; }
    guarda(); return true;
  },
  async elegir(tipo) { const r = await dialog.showOpenDialog(win, tipo === 'carpeta' ? { title: 'Carpeta con las voces', properties: ['openDirectory'] } : { title: 'RAR, ZIP, 7z, GOD o default.xex', properties: ['openFile'] }); return r.canceled ? null : r.filePaths[0]; },
  async mirar(id, ruta, clave) { const p = cat.lista().find((x) => x.id === id); const i = await fuentes.inspeccionar(String(ruta), { clave }); return { tipo: i.tipo, partes: i.partes, convierte: !!p.desdeConsola, util: taller.sirve(p, i.archivos).length > 0, consola: i.consola.map((c) => ({ tipo: c.tipo, titulo: c.titulo, nombre: c.nombre, completo: c.completo, partes: c.partes, id: (cat.lista().find((p) => (p.consola || []).includes(c.titulo)) || {}).id })) }; },
  async exportar(id) { const j = await buscar(id); const r = await dialog.showSaveDialog(win, { title: 'Guardar la lista de voces', defaultPath: `voces-${id}.csv` }); if (r.canceled) return null; const n = await enHilo({ que: 'exportar', p: limpio(j), dir: j.juego.dir, salida: r.filePath }); return { n, ruta: r.filePath }; },
  async actualizarParches() { const c = await cat.actualizar(nov); nov = null; const hechos = []; for (const j of (await lista()).juegos) if (j.juego && j.juego.estado.aplicado && j.juego.estado.vieja) { try { await enHilo({ que: 'alDia', p: limpio(j), dir: j.juego.dir, op: {} }); hechos.push({ nombre: j.nombre, ok: true }); } catch (e) { hechos.push({ nombre: j.nombre, ok: false, error: e.message }); } } return { cambios: c || [], hechos }; },
  async actualizarApp() { if (!updater) return; updater.on('download-progress', (p) => manda('avance', { paso: 'app', hecho: p.transferred, total: p.total })); await updater.downloadUpdate(); updater.quitAndInstall(true, true); },
  async enlace(u) { if (/^https:\/\/(github\.com|steamcommunity\.com|www\.pcgamingwiki\.com|dev\.epicgames\.com)\//.test(u)) await shell.openExternal(u); },
};
app.whenReady().then(() => {
  cat = new Catalogo(datos('parches'), process.env.LATINIZALO_URL ? { url: process.env.LATINIZALO_URL } : {});
  // los errores viajan como datos: asi la ventana conserva el codigo
  for (const [n, f] of Object.entries(H)) ipcMain.handle(n, async (_e, ...a) => { try { return { ok: await f(...a) }; } catch (e) { return { error: e.message, code: e.code }; } });
  win = new BrowserWindow({ width: 1180, height: 800, minWidth: 780, minHeight: 560, backgroundColor: '#102a43', autoHideMenuBar: true, title: 'Latinízalo', webPreferences: { preload: path.join(__dirname, 'preload.js') } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.loadFile(path.join(__dirname, 'ui', 'index.html')); win.webContents.once('did-finish-load', () => { novedades(); vigia().catch(() => {}); vigilar().catch(() => {}); }); setInterval(() => vigia().catch(() => {}), CADA); setInterval(novedades, 60 * 60000);
  let ult = Date.now(); win.on('focus', () => { if (Date.now() - ult > 20000) { ult = Date.now(); manda('cambio'); vigia().catch(() => {}); } }); // GOG, Ubisoft y discos sin avisos
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit());
