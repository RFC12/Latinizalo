'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron'); const path = require('node:path'); const fsp = require('node:fs/promises'); const { Worker } = require('node:worker_threads');
const steam = require('./core/steam'); const taller = require('./core/taller'); const fuentes = require('./core/fuentes'); const dlss5 = require('./core/dlss5'); const fs = require('node:fs'); const { Catalogo } = require('./core/catalogo');
if (process.env.LATINIZALO_DATOS) app.setPath('userData', process.env.LATINIZALO_DATOS);
if (!app.requestSingleInstanceLock()) app.quit();
let win; let cat; let nov = null; let appNov = null; const manuales = () => path.join(app.getPath('userData'), 'carpetas.json');
const leer = async () => { try { return JSON.parse(await fsp.readFile(manuales(), 'utf8')); } catch (_) { return {}; } };
const manda = (n, d) => { if (win && !win.isDestroyed()) win.webContents.send(n, d); };
let updater = null; try { if (app.isPackaged) { updater = require('electron-updater').autoUpdater; updater.autoDownload = false; updater.autoInstallOnAppQuit = false; } } catch (_) { /* sin actualizador */ }

async function lista() {
  const { raiz, juegos, sueltas } = await steam.juegos(); const man = await leer(); const out = [];
  for (const p of cat.lista()) {
    let j = juegos.find((x) => p.appids.includes(x.appid)) || null;
    if (man[p.id]) { try { await fsp.access(man[p.id]); j = { appid: j ? j.appid : p.appids[0], dir: man[p.id], idioma: j && j.dir === man[p.id] ? j.idioma : '', otras: [], manual: true }; } catch (_) { /* ya no esta */ } }
    out.push({ ...p, svg: cat.emblema(p), juego: j && { ...j, estado: taller.estado(p, j.dir), sugeridas: await taller.sugerir(p, j).catch(() => []) } });
  }
  // el resto de juegos de Steam: aqui solo se gestiona DLSS 5 (y el parche de DmC, que tiene su propio instalador)
  const ya = new Set(out.filter((x) => x.juego).map((x) => x.juego.dir.toLowerCase()));
  for (const j of juegos.sort((a, b) => a.name.localeCompare(b.name))) if (!ya.has(j.dir.toLowerCase()) && !/^(Steamworks Common|Proton|Steam Linux)/i.test(j.name)) out.push({ id: `steam-${j.appid}`, nombre: j.name, motor: 'ninguno', color: '#8fb3cf', svg: OTRO, juego: { ...j, estado: {}, sugeridas: [] }, externo: j.appid === 220440 ? { nombre: 'Español de España, 21:9 y botones de DualSense', puesto: fs.existsSync(path.join(j.dir, '_parche-dmc', 'originales')), enlace: 'https://github.com/RFC12/Blue360-Companion/releases/tag/parche-dmc-v1.0' } : null });
  sueltas.forEach((j) => out.push({ id: `suelta-${j.dir}`, nombre: j.name, motor: 'ninguno', color: '#8fb3cf', svg: OTRO, texto: 'Steam no tiene registrada esta carpeta. Puede ser una copia antigua.', juego: { ...j, estado: {}, sugeridas: [] }, externo: null }));
  return { juegos: out, steam: !!raiz, version: app.getVersion(), herramientaDlss: !!dlss5.herramienta() };
}
async function buscar(id) { const j = (await lista()).juegos.find((x) => x.id === id); if (!j) throw new Error('Ese parche no existe.'); if (!j.juego) throw new Error('Primero indica dónde está el juego.'); return j; }
async function novedades() {
  try { const n = await cat.buscar(); nov = n; } catch (_) { /* sin internet */ }
  if (updater) try { const r = await updater.checkForUpdates(); appNov = r && r.updateInfo && r.isUpdateAvailable !== false && r.updateInfo.version !== app.getVersion() ? r.updateInfo.version : null; } catch (_) { /* sin internet */ }
  const d = { parches: nov ? nov.cambios : [], app: appNov }; if (nov && !nov.cambios.length) { await cat.actualizar(nov).catch(() => {}); nov = null; }
  manda('novedades', d); return d;
}
const enHilo = (datos) => new Promise((ok, no) => { const w = new Worker(path.join(__dirname, 'core', 'hilo.js'), { workerData: datos }); w.on('message', (m) => { if (m.p) manda('avance', m.p); else if (m.ok !== undefined) ok(m.ok); else no(Object.assign(new Error(m.error), { code: m.code })); }); w.on('error', no); });
const OTRO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" color="#8fb3cf" fill="currentColor"><path d="M26 34h44c12 0 18 12 18 24 0 9-10 12-15 4l-5-8H28l-5 8c-5 8-15 5-15-4 0-12 6-24 18-24z"/><path d="M26 42h5v5h5v5h-5v5h-5v-5h-5v-5h5z" fill="#fff"/></svg>';
const H = {
  async dlss(id) { return dlss5.estado((await buscar(id)).juego.dir); },
  async dlssHacer(id, que, nivel) { const d = (await buscar(id)).juego.dir; const r = que === 'quitar' ? await dlss5.quitar(d) : que === 'poner' ? await dlss5.poner(d) : await dlss5.ajustar(d, nivel); return { ...r, estado: await dlss5.estado(d) }; },
  async abrirDlss() { const h = dlss5.herramienta(); if (!h) throw new Error('No encuentro DLSS 5 Swapper en este PC.'); const e = await shell.openPath(h); if (e) throw new Error(e); },
  lista,
  novedades,
  // los errores viajan como datos: asi la ventana conserva el codigo
  async aplicar(id, op = {}) { const j = await buscar(id); return enHilo({ que: 'aplicar', p: limpio(j), dir: j.juego.dir, op }); },
  async deshacer(id) { const j = await buscar(id); return enHilo({ que: 'deshacer', p: limpio(j), dir: j.juego.dir }); },
  async alDia(id, op = {}) { const j = await buscar(id); return enHilo({ que: 'alDia', p: limpio(j), dir: j.juego.dir, op }); },
  async abrir(id) { const j = await buscar(id); await taller.abrir(j, j.juego.appid); },
  async diagnostico(id) { const j = await buscar(id); return j.juego.appid ? steam.diagnostico(null, j.juego.appid) : []; },
  async propiedades(id) { const j = await buscar(id); await shell.openExternal(`steam://gameproperties/${Number(j.juego.appid)}`); },
  async carpeta(id, quitar) {
    const m = await leer(); if (quitar) delete m[id]; else { const r = await dialog.showOpenDialog(win, { title: 'Carpeta del juego', properties: ['openDirectory'] }); if (r.canceled) return false; const p = cat.lista().find((x) => x.id === id); const d = r.filePaths[0]; const sirve = !(p.reglas || p.codaw) || (await Promise.all((p.codaw ? [p.codaw.idioma] : p.reglas.map((x) => x.a)).map((a) => fsp.access(path.join(d, a)).then(() => true, () => false)))).some(Boolean); if (!sirve) throw new Error(`Esa no parece la carpeta de ${p.nombre}. Elige la que contiene «${p.codaw ? p.codaw.idioma : p.reglas[0].a}».`); m[id] = d; }
    await fsp.mkdir(app.getPath('userData'), { recursive: true }); await fsp.writeFile(manuales(), JSON.stringify(m)); return true;
  },
  async elegir(tipo) { const r = await dialog.showOpenDialog(win, tipo === 'carpeta' ? { title: 'Carpeta con las voces', properties: ['openDirectory'] } : { title: 'RAR, ZIP, 7z, GOD o default.xex', properties: ['openFile'] }); return r.canceled ? null : r.filePaths[0]; },
  async mirar(ruta, clave) { const i = await fuentes.inspeccionar(String(ruta), { clave }); return { tipo: i.tipo, partes: i.partes, archivos: i.archivos.length, consola: i.consola.map((c) => ({ ...c, id: (cat.lista().find((p) => (p.consola || []).includes(c.titulo)) || {}).id })) }; },
  async exportar(id) { const j = await buscar(id); const r = await dialog.showSaveDialog(win, { title: 'Guardar la lista de voces', defaultPath: `voces-${id}.csv` }); if (r.canceled) return null; const n = await enHilo({ que: 'exportar', p: limpio(j), dir: j.juego.dir, salida: r.filePath }); return { n, ruta: r.filePath }; },
  async actualizarParches() { const c = await cat.actualizar(nov); nov = null; const hechos = []; for (const j of (await lista()).juegos) if (j.juego && j.juego.estado.aplicado && j.juego.estado.vieja) { try { await enHilo({ que: 'alDia', p: limpio(j), dir: j.juego.dir, op: {} }); hechos.push({ nombre: j.nombre, ok: true }); } catch (e) { hechos.push({ nombre: j.nombre, ok: false, error: e.message }); } } return { cambios: c || [], hechos }; },
  async actualizarApp() { if (!updater) return; updater.on('download-progress', (p) => manda('avance', { paso: 'app', hecho: p.transferred, total: p.total })); await updater.downloadUpdate(); updater.quitAndInstall(true, true); },
  async enlace(u) { if (/^https:\/\/(github\.com|steamcommunity\.com|www\.pcgamingwiki\.com)\//.test(u)) await shell.openExternal(u); },
};
const limpio = ({ juego, svg, ...p }) => p;
app.whenReady().then(() => {
  cat = new Catalogo(path.join(app.getPath('userData'), 'parches'), process.env.LATINIZALO_URL ? { url: process.env.LATINIZALO_URL } : {});
  for (const [n, f] of Object.entries(H)) ipcMain.handle(n, async (_e, ...a) => { try { return { ok: await f(...a) }; } catch (e) { return { error: e.message, code: e.code }; } });
  win = new BrowserWindow({ width: 1120, height: 760, minWidth: 780, minHeight: 560, backgroundColor: '#102a43', autoHideMenuBar: true, title: 'Latinízalo', webPreferences: { preload: path.join(__dirname, 'preload.js') } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.loadFile(path.join(__dirname, 'ui', 'index.html')); win.webContents.once('did-finish-load', novedades); setInterval(novedades, 30 * 60000);
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit());
