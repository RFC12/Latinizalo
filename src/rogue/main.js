'use strict';
/* Rogue Overhaul: el mismo motor de Latinízalo en una ventana hecha solo para Assassin's Creed Rogue. Trae los archivos dentro, asi que no necesita internet. */
const { app, BrowserWindow, ipcMain, dialog, shell, screen } = require('electron'); const path = require('node:path'); const fs = require('node:fs'); const { spawn, execFile } = require('node:child_process');
const steam = require('../core/steam'); const tiendas = require('../core/tiendas'); const mods = require('../core/mods'); const optimo = require('../core/optimo');
const APPID = 311560; const P = path.join(__dirname, '..', '..'); const NIVELES = ['fluidez', 'equilibrado', 'calidad', 'original'];
if (process.env.LATINIZALO_DATOS) app.setPath('userData', process.env.LATINIZALO_DATOS);
if (!process.env.LATINIZALO_PARTES) process.env.LATINIZALO_PARTES = app.isPackaged ? path.join(process.resourcesPath, 'partes') : path.join(P, 'partes');
if (!app.requestSingleInstanceLock()) app.quit();
let win; const datos = (...x) => path.join(app.getPath('userData'), ...x); const lee = (f) => JSON.parse(fs.readFileSync(f, 'utf8')); const err = (m) => Object.assign(new Error(m), { code: m });
const cat = (() => { const c = mods.validar(lee(path.join(P, 'parches', 'mods.json'))); return { ...c, mods: c.mods.filter((m) => m.id.startsWith('acr-')) }; })(); const tabla = optimo.validar(lee(path.join(P, 'parches', 'ajustes.json')));
let O = { idioma: null, carpeta: null, trainer: null, trainerSolo: true }; const abre = () => { try { O = { ...O, ...lee(datos('opciones.json')) }; } catch (_) { /* primera vez */ } }; const guarda = () => { fs.mkdirSync(datos(), { recursive: true }); fs.writeFileSync(datos('opciones.json'), JSON.stringify(O)); };

/** El primer idioma de Windows que tengamos; si no hay ninguno, ingles. */
const TENGO = ['en', 'es', 'pt', 'fr', 'it', 'de', 'pl', 'ru', 'zh']; const deWindows = () => (process.env.ROGUE_IDIOMAS ? process.env.ROGUE_IDIOMAS.split(',') : app.getPreferredSystemLanguages()).map((x) => x.slice(0, 2).toLowerCase()).find((x) => TENGO.includes(x)) || 'en';
const bueno = (d) => !!d && fs.existsSync(path.join(d, 'ACC.exe')) && fs.existsSync(path.join(d, 'DataPC_NorthAtlantic.forge'));
async function juego() {
  if (bueno(O.carpeta)) return { dir: O.carpeta, exe: path.join(O.carpeta, 'ACC.exe'), tienda: null }; const { juegos } = await steam.juegos(); const s = juegos.find((j) => j.appid === APPID && bueno(j.dir)); if (s) return { dir: s.dir, tienda: 'Steam' };
  const f = (await tiendas.todas().catch(() => [])).find((j) => bueno(j.dir)); return f ? { dir: f.dir, exe: f.exe || path.join(f.dir, 'ACC.exe'), url: f.url, tienda: f.tienda } : null;
}
const hay = async () => { const j = await juego(); if (!j) throw err('SIN_JUEGO'); return j; };
/** El nivel de graficos que mejor le va a este PC (el juego es de 2015: con 6 GB de video sobra). */
const recomendado = (p) => (p.vram >= 6 && p.ram >= 8 ? 'calidad' : p.vram >= 3 ? 'equilibrado' : 'fluidez');
let pc = null; async function elPc() { if (!pc) { const d = screen.getPrimaryDisplay(); pc = await optimo.pc({ ancho: Math.round(d.size.width * d.scaleFactor), alto: Math.round(d.size.height * d.scaleFactor), hz: Math.round(d.displayFrequency) || 60 }); } return pc; }
const docs = () => process.env.LATINIZALO_LOCAL || app.getPath('documents'); const opt = async (j) => [j.dir, APPID, tabla, { local: process.env.LATINIZALO_LOCAL || process.env.LOCALAPPDATA || app.getPath('appData'), documentos: docs() }, await elPc(), 'rogue', datos('ajustes')];
/** Botones en pantalla: se cambian en el ini del HUD, que el juego relee en marcha. */
const ini = (j) => path.join(j.dir, 'plugins', 'AC-Rogue-Menu-Background.ini'); const RE = /^(Buttons[ \t]*=[ \t]*)(\d)/m;
async function estado() {
  const j = await juego(); const r = { idioma: O.idioma || deWindows(), auto: !O.idioma, trainer: { nombre: trainer() && path.basename(trainer()), solo: O.trainerSolo }, version: app.getVersion(), pc: await elPc(), recomendado: recomendado(await elPc()), juego: j && { dir: j.dir, tienda: j.tienda, elegida: !!O.carpeta }, mods: [], graficos: null, botones: null }; if (!j) return r;
  r.mods = (await mods.estado(cat, j.dir, docs(), r.pc)).map(({ id, estado: e, otro, sinAjustes }) => ({ id, estado: e, otro, sinAjustes })); const g = await optimo.estado(...await opt(j)).catch(() => null); if (g) r.graficos = { soporte: g.soporte, nivel: g.nivel, libre: g.libre };
  try { r.botones = Number(RE.exec(fs.readFileSync(ini(j), 'latin1'))[2]); } catch (_) { /* sin el HUD */ } return r;
}
/** Trainer de otro autor (hex, Nexus 324): no se incluye ni se toca. Solo se recuerda donde lo guardaste y se abre cuando el juego ya esta en marcha. */
const enMarcha = () => new Promise((ok) => { if (process.env.ROGUE_EN_MARCHA || process.platform !== 'win32') { ok(!!process.env.ROGUE_EN_MARCHA && fs.existsSync(process.env.ROGUE_EN_MARCHA)); return; } execFile('tasklist', ['/FI', 'IMAGENAME eq ACC.exe', '/NH', '/FO', 'CSV'], { windowsHide: true }, (e, o) => ok(!e && /ACC\.exe/i.test(o))); });
const trainer = () => (O.trainer && fs.existsSync(O.trainer) ? O.trainer : null); const abreTrainer = async () => { const e = process.env.ROGUE_ABRIR ? fs.writeFileSync(process.env.ROGUE_ABRIR, trainer()) : await shell.openPath(trainer()); if (e) throw err('ABRIR'); };
/** El .zip tal como se baja de Nexus: se saca a la carpeta de datos, sin tocar nada de dentro. */
async function sacaTrainer(zip) {
  const d = datos('trainer'); const n = `${d}.nuevo`; fs.rmSync(n, { recursive: true, force: true }); fs.mkdirSync(n, { recursive: true });
  const [c, a] = process.platform === 'win32' ? [path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', zip, '-C', n]] : ['unzip', ['-qo', zip, '-d', n]];
  const bien = await new Promise((ok) => execFile(c, a, { windowsHide: true }, (e) => ok(!e))); const e = bien ? fs.readdirSync(n, { recursive: true }).map(String).filter((x) => /\.exe$/i.test(x)) : [];
  if (e.length !== 1 || /^ACC\.exe$/i.test(path.basename(e[0]))) { fs.rmSync(n, { recursive: true, force: true }); throw err('NO_TRAINER'); }
  try { fs.rmSync(d, { recursive: true, force: true }); fs.renameSync(n, d); } catch (_) { throw err('ABIERTO'); } return path.join(d, e[0]);
}
let espera = null; function acompana() { clearInterval(espera); if (!trainer() || !O.trainerSolo) return; const fin = Date.now() + 5 * 60000; espera = setInterval(async () => { if (Date.now() > fin) { clearInterval(espera); return; } if (await enMarcha()) { clearInterval(espera); setTimeout(() => abreTrainer().catch(() => {}), process.env.ROGUE_ABRIR ? 0 : 8000); } }, 2500); }
const H = {
  estado, vivo: enMarcha,
  async poner(id) { const j = await hay(); await mods.poner(cat, j.dir, docs(), await elPc(), id); return estado(); },
  async quitar(id) { const j = await hay(); await mods.quitar(cat, j.dir, docs(), id); return estado(); },
  async todo() {
    const j = await hay(); const p = await elPc(); for (const m of await mods.estado(cat, j.dir, docs(), p)) if (['falta', 'reparar', 'actualizar'].includes(m.estado)) await mods.poner(cat, j.dir, docs(), p, m.id);
    const a = await opt(j); const g = await optimo.estado(...a).catch(() => null); if (g && g.propio && g.nivel === null) await optimo.aplicar(...a, recomendado(p)); return estado();
  },
  async nada() { const j = await hay(); const a = await opt(j); const g = await optimo.estado(...a).catch(() => null); for (const m of await mods.estado(cat, j.dir, docs(), await elPc())) if (!['falta', 'choca'].includes(m.estado)) await mods.quitar(cat, j.dir, docs(), m.id); if (g && g.nivel) await optimo.aplicar(...a, 'original'); return estado(); },
  async graficos(n, libre) { if (!NIVELES.includes(n)) throw err('?'); await optimo.aplicar(...await opt(await hay()), n, typeof libre === 'boolean' ? libre : undefined); return estado(); },
  async botones(n) { if (![0, 1, 2].includes(n)) throw err('?'); const f = ini(await hay()); const t = fs.readFileSync(f, 'latin1'); fs.writeFileSync(f, t.replace(RE, `$1${n}`), 'latin1'); return estado(); },
  async jugar() {
    const j = await hay(); acompana(); if (j.tienda === 'Steam') { const r = await steam.raiz(); const c = spawn(path.join(r, 'steam.exe'), ['-applaunch', String(APPID)], { detached: true, stdio: 'ignore' }); c.on('error', () => {}); c.unref(); return true; }
    if (j.url && /^(com\.epicgames\.launcher|uplay):\/\//.test(j.url)) { await shell.openExternal(j.url); return true; } const e = await shell.openPath(j.exe); if (e) throw err('ABRIR'); return true;
  },
  async elegir() { const r = await dialog.showOpenDialog(win, { title: 'ACC.exe', properties: ['openFile'], filters: [{ name: 'ACC.exe', extensions: process.platform === 'win32' ? ['exe'] : ['*'] }] }); if (r.canceled) return estado(); const d = path.dirname(r.filePaths[0]); if (!bueno(d)) throw err('OTRA_CARPETA'); O.carpeta = d; guarda(); return estado(); },
  async trainer(que, v) {
    if (que === 'elegir') { const x = await dialog.showOpenDialog(win, { title: 'Trainer (.zip, .exe)', properties: ['openFile'], filters: [{ name: 'Trainer', extensions: process.platform === 'win32' ? ['zip', 'exe'] : ['*'] }] }); if (x.canceled) return estado(); let f = x.filePaths[0]; if (/\.zip$/i.test(f)) f = await sacaTrainer(f); if (/^ACC\.exe$/i.test(path.basename(f))) throw err('NO_TRAINER'); O.trainer = f; } else if (que === 'quitar') O.trainer = null; else if (que === 'solo') O.trainerSolo = v === true; else if (que === 'abrir') { if (!trainer()) throw err('NO_TRAINER'); await abreTrainer(); } else throw err('?');
    guarda(); return estado();
  },
  async idioma(k) { if (k !== 'auto' && !TENGO.includes(k)) throw err('?'); O.idioma = k === 'auto' ? null : k; guarda(); return estado(); },
  async enlace(u) { if (/^https:\/\/(github\.com\/RFC12\/Latinizalo|www\.nexusmods\.com\/assassinscreedrogue\/mods\/(502|324))/.test(u)) await shell.openExternal(u); },
};
app.whenReady().then(() => {
  abre(); for (const [n, f] of Object.entries(H)) ipcMain.handle(n, async (_e, ...a) => { try { return { ok: await f(...a) }; } catch (e) { return { error: e.code || e.message }; } });
  win = new BrowserWindow({ width: 1320, height: 780, minWidth: 1000, minHeight: 640, backgroundColor: '#0e151b', titleBarStyle: 'hidden', titleBarOverlay: { color: '#00000000', symbolColor: '#ffffff', height: 40 }, autoHideMenuBar: true, title: 'Rogue Overhaul', webPreferences: { preload: path.join(__dirname, 'preload.js') } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e) => e.preventDefault()); win.loadFile(path.join(__dirname, 'ui', 'index.html')); win.on('focus', () => win.webContents.send('foco'));
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit());
