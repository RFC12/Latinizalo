'use strict';
/* Rogue Overhaul: el mismo motor de Latinízalo en una ventana hecha solo para Assassin's Creed Rogue. Trae los archivos dentro, asi que no necesita internet. */
const { app, BrowserWindow, ipcMain, dialog, shell, screen } = require('electron'); const path = require('node:path'); const fs = require('node:fs'); const net = require('node:net'); const { spawn, execFile } = require('node:child_process');
const steam = require('../core/steam'); const tiendas = require('../core/tiendas'); const mods = require('../core/mods'); const optimo = require('../core/optimo'); const busca = require('./busca'); const comunidad = require('./comunidad');
const APPID = 311560; const P = path.join(__dirname, '..', '..'); const NIVELES = ['fluidez', 'equilibrado', 'calidad', 'original'];
if (process.env.LATINIZALO_DATOS) app.setPath('userData', process.env.LATINIZALO_DATOS);
if (!process.env.LATINIZALO_PARTES) process.env.LATINIZALO_PARTES = app.isPackaged ? path.join(process.resourcesPath, 'partes') : path.join(P, 'partes');
if (!app.requestSingleInstanceLock()) app.quit();
let win; const datos = (...x) => path.join(app.getPath('userData'), ...x); const lee = (f) => JSON.parse(fs.readFileSync(f, 'utf8')); const err = (m) => Object.assign(new Error(m), { code: m });
const cat = (() => { const c = mods.validar({ mods: ['mods', 'rogue'].flatMap((n) => lee(path.join(P, 'parches', `${n}.json`)).mods) }); return { ...c, mods: c.mods.filter((m) => m.id.startsWith('acr-')) }; })(); const tabla = optimo.validar(lee(path.join(P, 'parches', 'ajustes.json')));
let O = { idioma: null, carpeta: null, hallada: null, trucos: {}, sesion: 0 }; const abre = () => { try { O = { ...O, ...lee(datos('opciones.json')) }; } catch (_) { /* primera vez */ } }; const guarda = () => { fs.mkdirSync(datos(), { recursive: true }); fs.writeFileSync(datos('opciones.json'), JSON.stringify(O)); };

/** El primer idioma de Windows que tengamos; si no hay ninguno, ingles. */
const TENGO = ['en', 'es', 'pt', 'fr', 'it', 'de', 'pl', 'ru', 'zh']; const deWindows = () => (process.env.ROGUE_IDIOMAS ? process.env.ROGUE_IDIOMAS.split(',') : app.getPreferredSystemLanguages()).map((x) => x.slice(0, 2).toLowerCase()).find((x) => TENGO.includes(x)) || 'en';
const { bueno } = busca; let discos = null;
async function juego() {
  if (bueno(O.carpeta)) return { dir: O.carpeta, exe: path.join(O.carpeta, 'ACC.exe'), tienda: null }; const { juegos } = await steam.juegos(); const s = juegos.find((j) => j.appid === APPID && bueno(j.dir)); if (s) return { dir: s.dir, tienda: 'Steam' };
  const f = (await tiendas.todas().catch(() => [])).find((j) => bueno(j.dir)); if (f) return { dir: f.dir, exe: f.exe || path.join(f.dir, 'ACC.exe'), url: f.url, tienda: f.tienda };
  // sin tienda: donde estaba la ultima vez, el juego abierto o las carpetas de juegos de cada disco
  let d = bueno(O.hallada) ? O.hallada : await busca.abierto(); if (!bueno(d)) { discos = discos || busca.discos(process.env.ROGUE_DISCOS ? process.env.ROGUE_DISCOS.split('|') : null); d = await discos; discos = null; }
  if (!bueno(d)) return null; if (O.hallada !== d) { O.hallada = d; guarda(); } return { dir: d, exe: path.join(d, 'ACC.exe'), tienda: null };
}
const hay = async () => { const j = await juego(); if (!j) throw err('SIN_JUEGO'); return j; };
/** El nivel de graficos que mejor le va a este PC (el juego es de 2015: con 6 GB de video sobra). */
const recomendado = (p) => (p.vram >= 6 && p.ram >= 8 ? 'calidad' : p.vram >= 3 ? 'equilibrado' : 'fluidez');
let pc = null; async function elPc() { if (!pc) { const d = screen.getPrimaryDisplay(); pc = await optimo.pc({ ancho: Math.round(d.size.width * d.scaleFactor), alto: Math.round(d.size.height * d.scaleFactor), hz: Math.round(d.displayFrequency) || 60 }); } return pc; }
const docs = () => process.env.LATINIZALO_LOCAL || app.getPath('documents'); const opt = async (j) => [j.dir, APPID, tabla, { local: process.env.LATINIZALO_LOCAL || process.env.LOCALAPPDATA || app.getPath('appData'), documentos: docs() }, await elPc(), 'rogue', datos('ajustes')];
/** Botones en pantalla: se cambian en el ini del HUD, que el juego relee en marcha. */
const ini = (j) => path.join(j.dir, 'plugins', 'AC-Rogue-Menu-Background.ini'); const RE = /^(Buttons[ \t]*=[ \t]*)(\d)/m;
const iniFps = (j) => path.join(j.dir, 'plugins', 'AC.Rogue.PatchFix.ini'); const REF = /^(Target[ \t]*=[ \t]*)(\d+)/m; const FPS = [0, 60];
async function estado() {
  const j = await juego(); const r = { idioma: O.idioma || deWindows(), auto: !O.idioma, version: app.getVersion(), pc: await elPc(), recomendado: recomendado(await elPc()), juego: j && { dir: j.dir, tienda: j.tienda, elegida: !!O.carpeta }, mods: [], graficos: null, botones: null, fps: null }; if (!j) return r;
  r.mods = (await mods.estado(cat, j.dir, docs(), r.pc)).map(({ id, estado: e, otro, sinAjustes }) => ({ id, estado: e, otro, sinAjustes })); if (comunidad.puedeTraje(j.dir)) r.mods.push({ id: 'acr-traje', estado: comunidad.hayTraje(j.dir) ? 'puesto' : 'falta' }); const g = await optimo.estado(...await opt(j)).catch(() => null); if (g) r.graficos = { soporte: g.soporte, nivel: g.nivel, libre: g.libre };
  try { r.botones = Number(RE.exec(fs.readFileSync(ini(j), 'latin1'))[2]); } catch (_) { /* sin el HUD */ } try { r.fps = Number(REF.exec(fs.readFileSync(iniFps(j), 'latin1'))[2]); } catch (_) { /* sin la pantalla ancha */ } return r;
}
/** Trucos propios (complemento acr-trucos): se le habla por una tuberia local mientras el juego esta abierto. */
const enMarcha = async () => (await busca.proceso()) > 0;
const TUBO = process.env.ROGUE_TUBO || '\\\\.\\pipe\\RogueOverhaul'; const PON = ['vida', 'aire', 'invisible', 'municion', 'barcoinvisible', 'viento', 'barcovida', 'cinematicas']; const HAZ = ['curar', 'equipo', 'calma', 'busca', 'obj1', 'obj50', 'obj51', 'obj52', 'obj53', 'obj54'];
const habla = (linea) => new Promise((ok) => { let b = ''; const c = net.connect(TUBO); const fin = (x) => { clearTimeout(rel); c.destroy(); ok(x); }; const rel = setTimeout(() => fin(null), 1500); c.on('connect', () => c.write(`${linea}\n`)); c.on('error', () => fin(null)); c.on('close', () => fin(null)); c.on('data', (d) => { b += d; if (b.includes('\n')) { try { fin(JSON.parse(b.split('\n')[0])); } catch (_) { fin(null); } } }); });
/** Lo que quieres activo se recuerda: con el juego cerrado se guarda, y al abrirlo se manda en cuanto contesta, sin esperar a la partida. */
let ultimo = null; let mudo = 0;
const desea = (x) => { const n = Object.fromEntries(PON.map((k) => [k, x[k] ? 1 : 0])); if (JSON.stringify(n) !== JSON.stringify(O.trucos)) { O.trucos = n; guarda(); } };
async function trucosAhora() {
  const pid = await busca.proceso(); if (!pid) { ultimo = null; mudo = 0; return { abierto: false, partida: false, ...O.trucos }; }
  let x = await habla('estado'); if (!x) { mudo += 1; return ultimo && mudo < 4 ? ultimo : { abierto: true, espera: true, partida: false, ...O.trucos }; } mudo = 0;
  if (O.sesion !== pid) { for (const k of PON) if (O.trucos[k] && !x[k]) x = await habla(`pon ${k} 1`) || x; O.sesion = pid; guarda(); } desea(x);
  // en el inventario y los menus el juego no da los materiales: se quedan los ultimos
  ultimo = { ...(ultimo || {}), ...x, abierto: true, espera: false }; return ultimo;
}
const descargas = () => process.env.ROGUE_DESCARGAS || app.getPath('downloads'); const CARGADOR = (cat.mods.flatMap((m) => m.archivos || []).find((a) => a.cargador) || {}).a || '';
const H = {
  estado, vivo: enMarcha,
  async poner(id) { const j = await hay(); if (id === 'acr-traje') await comunidad.ponerTraje(j.dir); else await mods.poner(cat, j.dir, docs(), await elPc(), id); return estado(); },
  async quitar(id) { const j = await hay(); if (id === 'acr-traje') await comunidad.quitar(j.dir, comunidad.TRAJE); else await mods.quitar(cat, j.dir, docs(), id); return estado(); },
  async todo() {
    const j = await hay(); const p = await elPc(); for (const m of await mods.estado(cat, j.dir, docs(), p)) if (['falta', 'reparar', 'actualizar'].includes(m.estado)) await mods.poner(cat, j.dir, docs(), p, m.id);
    if (comunidad.puedeTraje(j.dir) && !comunidad.hayTraje(j.dir)) await comunidad.ponerTraje(j.dir);
    const a = await opt(j); const g = await optimo.estado(...a).catch(() => null); if (g && g.propio && g.nivel === null) await optimo.aplicar(...a, recomendado(p)); return estado();
  },
  /** Mods de otros autores: se ponen desde el archivo que el jugador bajo de Nexus */
  async comunidad() { const j = await hay(); return comunidad.estado(j.dir, descargas()); },
  async ponerOtro(id) { const j = await hay(); await comunidad.poner(j.dir, descargas(), id, path.join(process.env.LATINIZALO_PARTES, CARGADOR)); return comunidad.estado(j.dir, descargas()); },
  async quitarOtro(id) { const j = await hay(); await comunidad.quitar(j.dir, id); return comunidad.estado(j.dir, descargas()); },
  async nada() { const j = await hay(); if (comunidad.hayTraje(j.dir)) await comunidad.quitar(j.dir, comunidad.TRAJE); const a = await opt(j); const g = await optimo.estado(...a).catch(() => null); for (const m of await mods.estado(cat, j.dir, docs(), await elPc())) if (!['falta', 'choca'].includes(m.estado)) await mods.quitar(cat, j.dir, docs(), m.id); if (g && g.nivel) await optimo.aplicar(...a, 'original'); return estado(); },
  async graficos(n, libre) { if (!NIVELES.includes(n)) throw err('?'); await optimo.aplicar(...await opt(await hay()), n, typeof libre === 'boolean' ? libre : undefined); return estado(); },
  async botones(n) { if (![0, 1, 2, 3].includes(n)) throw err('?'); const f = ini(await hay()); const t = fs.readFileSync(f, 'latin1'); fs.writeFileSync(f, t.replace(RE, `$1${n}`), 'latin1'); return estado(); },
  /** Limite de FPS: el complemento relee su ini con el juego abierto. */
  async fps(n) { if (!FPS.includes(n)) throw err('?'); const f = iniFps(await hay()); const t = fs.readFileSync(f, 'latin1'); if (!REF.test(t)) throw err('?'); fs.writeFileSync(f, t.replace(REF, `$1${n}`), 'latin1'); return estado(); },
  async jugar() {
    const j = await hay(); if (j.tienda === 'Steam') { const r = await steam.raiz(); const c = spawn(path.join(r, 'steam.exe'), ['-applaunch', String(APPID)], { detached: true, stdio: 'ignore' }); c.on('error', () => {}); c.unref(); return true; }
    if (j.url && /^(com\.epicgames\.launcher|uplay):\/\//.test(j.url)) { await shell.openExternal(j.url); return true; } const e = await shell.openPath(j.exe); if (e) throw err('ABRIR'); return true;
  },
  async elegir() { const r = await dialog.showOpenDialog(win, { title: 'ACC.exe', properties: ['openFile'], filters: [{ name: 'ACC.exe', extensions: process.platform === 'win32' ? ['exe'] : ['*'] }] }); if (r.canceled) return estado(); const d = path.dirname(r.filePaths[0]); if (!bueno(d)) throw err('OTRA_CARPETA'); O.carpeta = d; guarda(); return estado(); },
  /** trucos() = como estan; trucos('pon', cual, si) y trucos('haz', cual, cuanto) los usan */
  async trucos(que, cual, n) {
    if (que === undefined) return trucosAhora(); if (!(que === 'pon' ? PON : que === 'haz' ? HAZ : []).includes(cual) || !Number.isInteger(n) || n < 0 || n > 100000) throw err('?');
    if (que === 'pon' && !await enMarcha()) { O.trucos = { ...O.trucos, [cual]: n ? 1 : 0 }; guarda(); return trucosAhora(); }
    await trucosAhora(); const x = await habla(`${que} ${cual} ${n}`); if (!x) throw err('SIN_TRUCOS'); desea(x); ultimo = { ...(ultimo || {}), ...x, abierto: true, espera: false }; return ultimo;
  },
  async idioma(k) { if (k !== 'auto' && !TENGO.includes(k)) throw err('?'); O.idioma = k === 'auto' ? null : k; guarda(); return estado(); },
  async enlace(u) { if (/^https:\/\/(github\.com\/RFC12\/Latinizalo|www\.nexusmods\.com\/assassinscreedrogue\/mods\/(502|365|467|125|177|156|104|92|434|58|290)(\?tab=files)?$)/.test(u)) await shell.openExternal(u); },
};
app.whenReady().then(() => {
  abre(); for (const [n, f] of Object.entries(H)) ipcMain.handle(n, async (_e, ...a) => { try { return { ok: await f(...a) }; } catch (e) { return { error: e.code || e.message }; } });
  win = new BrowserWindow({ width: 1360, height: 800, minWidth: 1060, minHeight: 660, backgroundColor: '#080506', titleBarStyle: 'hidden', titleBarOverlay: { color: '#00000000', symbolColor: '#ffffff', height: 40 }, autoHideMenuBar: true, title: 'Rogue Overhaul', webPreferences: { preload: path.join(__dirname, 'preload.js') } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e) => e.preventDefault()); win.loadFile(path.join(__dirname, 'ui', 'index.html')); win.on('focus', () => win.webContents.send('foco'));
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit());
