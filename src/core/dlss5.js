'use strict';
/*
 * DLSS 5 en los juegos: detectar, quitar, volver a poner y ajustar.
 *
 * Latinizalo no incluye ni descarga DLSS 5. Trabaja con lo que ya instalaste con otra herramienta (DLSS 5 Swapper deja en
 * _DLSS5_Backup/manifest.json la lista exacta de lo que añadio). Quitar = mover esos archivos a _latinizalo/dlss5; volver a
 * poner = devolverlos. El DLSS que trae el propio juego no se toca nunca.
 */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path');
const fluido = require('./fluido');
const err = (m, code) => Object.assign(new Error(m), { code });
const GUARDADO = path.join('_latinizalo', 'dlss5'); const FICHA = path.join(GUARDADO, 'ficha.json');
const MARCAS = /^(dlss5-feed\.addon(32|64)|renodx-dlss5\.addon64|dlss5-feed-host64\.exe|deep-fried-chicken\.addon64|standalone-dlssnr\.addon64)$/i;
const SUCIO = /^(dlss5-feed(-host)?(-crash)?\.(log|dmp)|ReShade\.log\d?)$/i;
const TRAMPAS = [[/^EasyAntiCheat/i, 'Easy Anti-Cheat'], [/^(BattlEye|BEService)/i, 'BattlEye'], [/^(GameGuard|EAAntiCheat|AntiCheatExpert)/i, 'antitrampas']];
const dentro = (d, r) => { const b = path.resolve(d); const p = path.resolve(b, String(r).replace(/\\/g, path.sep)); if (!p.startsWith(b + path.sep)) throw err('Ruta fuera del juego', 'RUTA'); return p; };
const leer = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { return null; } };
const hay = (d, r) => { try { return fs.existsSync(dentro(d, r)); } catch (_) { return false; } };

async function mirar(dir) {
  const v = { marcas: [], nr: [], dlss: [], sucios: [], trampas: new Set() }; let n = 0;
  const ver = async (d, nivel) => {
    let l; try { l = await fsp.readdir(d, { withFileTypes: true }); } catch (_) { return; }
    for (const e of l) {
      if (++n > 60000) return; const p = path.join(d, e.name); const r = path.relative(dir, p);
      for (const [re, t] of TRAMPAS) if (re.test(e.name)) v.trampas.add(t);
      if (e.isDirectory()) { if (nivel < 6 && !/^(_DLSS5_Backup|_latinizalo|_parche-dmc|_CommonRedist|reshade-shaders|Paks|Movies)$/i.test(e.name)) await ver(p, nivel + 1); } else if (MARCAS.test(e.name)) v.marcas.push(r); else if (/^nvngx_dlssnr\.dll$/i.test(e.name)) v.nr.push(r); else if (/^(nvngx_dlss|sl\.dlss)\.dll$/i.test(e.name)) v.dlss.push(r); else if (SUCIO.test(e.name)) v.sucios.push(r);
    }
  };
  await ver(dir, 0); v.trampas = [...v.trampas]; return v;
}
async function registro(dir) {
  const b = path.join(dir, '_DLSS5_Backup'); let l = []; try { l = await fsp.readdir(b); } catch (_) { return null; }
  const f = l.includes('manifest.json') ? 'manifest.json' : l.filter((x) => /^manifest\.json\.done-\d+$/.test(x)).sort().pop(); const m = f && leer(path.join(b, f)); if (!m || !Array.isArray(m.added)) return null;
  return { activo: f === 'manifest.json', m, puestos: m.added.filter((r) => typeof r === 'string' && hay(dir, r)) };
}
/** tipo: activo (mod puesto), guardado (se puede volver a poner), restos, juego (lo trae el juego), no */
async function estado(dir) {
  const v = await mirar(dir); const r = await registro(dir); const g = leer(path.join(dir, FICHA)); let tipo = 'no';
  const propios = new Set((r ? r.m.added : []).map((x) => path.normalize(x.replace(/\\/g, path.sep)).toLowerCase())); const nativo = v.dlss.some((x) => !propios.has(x.toLowerCase()));
  if (v.marcas.length) tipo = 'activo'; else if (g && g.archivos.length) tipo = 'guardado'; else if (v.nr.some((x) => !propios.has(x.toLowerCase()))) tipo = 'juego'; else if (v.sucios.some((x) => /dlss5/i.test(x)) || (r && r.puestos.length)) tipo = 'restos';
  const cfg = await configuracion(dir, v, r);
  return { tipo, nativo, trampas: v.trampas, bits: r && r.m.game ? r.m.game.bitness : null, conRegistro: !!(r && r.puestos.length), reemplazo: !!(r && r.activo && (r.m.replaced || []).length), sucios: v.sucios.length, ajuste: tipo === 'activo' ? cfg.actual : null, ajustable: tipo === 'activo' && cfg.archivos.length > 0, profundidad: tipo === 'activo' ? (await profundidad(dir)).estado : null };
}

const mover = async (a, b) => { await fsp.mkdir(path.dirname(b), { recursive: true }); await fsp.rename(a, b); };
const claro = (e) => (['EBUSY', 'EPERM', 'EACCES'].includes(e.code) ? err('Windows no deja mover los archivos. Cierra el juego y vuelve a intentarlo.', 'OCUPADO') : e);
async function vacias(dir, rels) { const d = new Set(); for (const r of rels) for (let p = path.dirname(r); p && p !== '.'; p = path.dirname(p)) d.add(p); for (const p of [...d].sort((a, b) => b.length - a.length)) await fsp.rmdir(path.join(dir, p)).catch(() => {}); }

async function quitar(dir) {
  const r = await registro(dir); const v = await mirar(dir);
  if (r && r.activo && (r.m.replaced || []).length) throw err('Esa instalación cambió archivos del juego. Quítala con DLSS 5 Swapper para que los devuelva.', 'REEMPLAZO');
  if (!r || !r.puestos.length) { if (v.marcas.length) throw err('No sé qué archivos puso la herramienta que lo instaló, así que no toco nada. Quítalo con esa misma herramienta.', 'SIN_REGISTRO'); for (const s of v.sucios) await fsp.rm(dentro(dir, s), { force: true }); await vacias(dir, v.sucios); return { limpiados: v.sucios.length }; }
  const ficha = { fecha: new Date().toISOString(), archivos: [] }; await fsp.rm(path.join(dir, GUARDADO), { recursive: true, force: true }); const hechos = [];
  try { for (const x of r.puestos) { const n = path.normalize(x.replace(/\\/g, path.sep)); await mover(dentro(dir, n), path.join(dir, GUARDADO, 'archivos', n)); hechos.push(n); } } catch (e) { for (const n of hechos.reverse()) await mover(path.join(dir, GUARDADO, 'archivos', n), dentro(dir, n)).catch(() => {}); throw claro(e); }
  ficha.archivos = hechos; await fsp.writeFile(path.join(dir, FICHA), JSON.stringify(ficha)); for (const s of v.sucios) await fsp.rm(dentro(dir, s), { force: true }).catch(() => {}); await vacias(dir, [...hechos, ...v.sucios]);
  return { quitados: hechos.length };
}
async function poner(dir) {
  const g = leer(path.join(dir, FICHA)); if (!g || !g.archivos.length) throw err('No hay un DLSS 5 guardado para este juego.', 'NADA');
  const v = await mirar(dir); if (v.trampas.length) throw err(`Este juego usa ${v.trampas.join(' y ')}. Con el mod puesto te pueden bloquear la cuenta, así que no lo pongo.`, 'TRAMPAS');
  const choca = g.archivos.filter((x) => hay(dir, x)); if (choca.length) throw err(`Ya hay otros archivos en su sitio (${path.basename(choca[0])}). No los piso.`, 'CHOQUE');
  const hechos = []; try { for (const n of g.archivos) { await mover(path.join(dir, GUARDADO, 'archivos', n), dentro(dir, n)); hechos.push(n); } } catch (e) { for (const n of hechos) await mover(dentro(dir, n), path.join(dir, GUARDADO, 'archivos', n)).catch(() => {}); throw claro(e); }
  await fsp.rm(path.join(dir, GUARDADO), { recursive: true, force: true }); await fsp.rmdir(path.join(dir, '_latinizalo')).catch(() => {}); return { puestos: hechos.length };
}

/* ---------- Rendimiento ---------- */
const NIVEL = { calidad: 100, equilibrado: 75, rendimiento: 60 };
const valor = (t, k) => { const m = new RegExp(`^${k}[ \\t]*=[ \\t]*([^\\r\\n]*)`, 'im').exec(t); return m ? m[1].trim() : null; };
const pon = (t, k, v) => (valor(t, k) === null ? `${t.replace(/\s*$/, '')}\r\n${k}=${v}\r\n` : t.replace(new RegExp(`^(${k}[ \\t]*=[ \\t]*)[^\\r\\n]*`, 'im'), (_, a) => a + v));
function ponEn(t, sec, k, v) { const i = t.search(new RegExp(`^\\[${sec.replace('.', '\\.')}\\]`, 'im')); if (i < 0) return `${t.replace(/\s*$/, '')}\r\n\r\n[${sec}]\r\n${k}=${v}\r\n`; const c = t.indexOf(']', i) + 1; const s = t.slice(c).search(/^\[/m); const fin = s < 0 ? t.length : c + s; const cuerpo = t.slice(c, fin); return t.slice(0, c) + (valor(cuerpo, k) === null ? `\r\n${k}=${v}${cuerpo}` : pon(cuerpo, k, v)) + t.slice(fin); }
async function configuracion(dir, v, r) {
  const bases = [...new Set(v.marcas.map((x) => path.dirname(x)))]; const archivos = []; let actual = null;
  for (const b of bases) for (const n of ['dlss5-feed.cfg', 'ReShade.ini', 'ReShadePreset.ini']) { const f = path.join(b, n); if (hay(dir, f) && !/host64/i.test(b)) archivos.push(f); }
  const c = archivos.find((x) => /dlss5-feed\.cfg$/i.test(x)); const g = leer(path.join(dir, '_latinizalo', 'dlss5-ajuste.json')); if (g) actual = g.nivel; else if (c) actual = null;
  return { archivos, cfg: c, actual, bits32: v.marcas.some((x) => /addon32$/i.test(x)) || !!(r && r.m.game && r.m.game.bitness === 32) };
}
/**
 * nivel: calidad | equilibrado | rendimiento | original.
 * - Resolucion de trabajo del Feeder (64 bits; en 32 bits el Feeder la fija en 100 %).
 * - En juegos con DLSS propio: engancha antes del escalado (NRHookPoint=1) y una sola pasada.
 * - Apaga los efectos extra de ReShade que DLSS 5 no necesita (bloom, sombras...) y activa su modo rendimiento.
 */
/** Lo medido en las ultimas partidas y lo que elegiria el modo automatico; null sin datos o en 32 bits. */
async function medido(dir, hz) {
  const v = await mirar(dir); const c = await configuracion(dir, v, await registro(dir)); if (!c.cfg || c.bits32) return null; const log = path.join(path.dirname(c.cfg), 'dlss5-feed.log'); if (!hay(dir, log)) return null;
  const t = await fsp.readFile(dentro(dir, log), 'latin1'); const m = fluido.medir(t); if (!m) return null; const cfg = await fsp.readFile(dentro(dir, c.cfg), 'latin1'); if (valor(cfg, 'enabled') === '0') return null;
  // las medidas valen para la resolucion con la que se jugo, que el propio registro anota
  const r = [...t.matchAll(/work_resolution=(\d+)%/g)].pop(); const actual = Number(r ? r[1] : valor(cfg, 'work_resolution')) || 100; return { ...fluido.decidir(m, actual, hz), actual };
}
async function ajustar(dir, nivel, hz) {
  let auto = null; if (nivel === 'auto') { auto = await medido(dir, hz); if (!auto) throw err('Juega unos minutos con DLSS 5 puesto y vuelve: el modo automático usa los FPS reales.', 'SIN_DATOS'); }
  const v = await mirar(dir); const c = await configuracion(dir, v, await registro(dir)); if (!c.archivos.length) throw err('Abre el juego una vez con DLSS 5 puesto para que cree sus ajustes.', 'SIN_AJUSTES');
  const ficha = path.join(dir, '_latinizalo', 'dlss5-ajuste.json'); const g = leer(ficha) || { nivel: null, antes: {} }; const cambios = [];
  if (nivel === 'original') { for (const [f, t] of Object.entries(g.antes)) await fsp.writeFile(dentro(dir, f), t, 'latin1'); await fsp.rm(ficha, { force: true }); await fsp.rmdir(path.dirname(ficha)).catch(() => {}); return { cambios: ['Ajustes originales.'] }; }
  const RES = auto ? auto.resolucion : NIVEL[nivel]; if (!RES) throw err('Ajuste desconocido', 'AJUSTE');
  for (const f of c.archivos) {
    const p = dentro(dir, f); const t = g.antes[f] !== undefined ? g.antes[f] : await fsp.readFile(p, 'latin1'); if (g.antes[f] === undefined) g.antes[f] = t; let s = t; // siempre desde el original
    if (/feed\.cfg$/i.test(f)) { if (!c.bits32) { s = pon(pon(s, 'work_resolution', RES), 'work_upscale', RES < 100 ? 1 : 0); cambios.push(`DLSS 5 trabaja al ${RES} % de la resolución.`); if (auto) cambios.push(`Ibas a ${auto.fps} FPS. Calculo unos ${auto.espera}.`); if (auto && auto.corto) cambios.push('Aun así irá justo. Para más fluidez, quita DLSS 5 en este juego.'); } } else if (/ReShade\.ini$/i.test(f)) {
      if (nivel !== 'calidad') { s = ponEn(s, 'GENERAL', 'PerformanceMode', 1); s = ponEn(s, 'GENERAL', 'SkipLoadingDisabledEffects', 1); cambios.push('ReShade en modo rendimiento.'); }
      if (!c.cfg) { s = ponEn(s, 'RenoDX.DLSS5', 'NRPasses', 1); if (nivel !== 'calidad') { s = ponEn(s, 'RenoDX.DLSS5', 'NRHookPoint', 1); s = ponEn(s, 'RenoDX.DLSS5', 'NRDetailStability', 2); cambios.push('DLSS 5 actúa antes del escalado, con una pasada.'); } }
    } else if (nivel !== 'calidad') { const q = valor(s, 'Techniques'); if (q) { const x = q.split(',').filter((y) => /^(DLSS5_Feed|Lumenite_(Kernel|QuantMotion)|MartysMods_Launchpad|vort_MotionEffects)@/i.test(y)); if (x.length && x.length < q.split(',').length) { s = pon(s, 'Techniques', x.join(',')); cambios.push(`${q.split(',').length - x.length} efectos extra apagados.`); } } }
    if (s !== await fsp.readFile(p, 'latin1')) await fsp.writeFile(p, s, 'latin1').catch((e) => { throw claro(e); });
  }
  g.nivel = nivel; await fsp.mkdir(path.dirname(ficha), { recursive: true }); await fsp.writeFile(ficha, JSON.stringify(g)); return { cambios };
}
/**
 * El Feeder anota si la profundidad le llega vacia. Suele pasar cuando el motor la borra antes de que ReShade la lea: se
 * arregla copiandola antes de cada borrado. Devuelve 'vacia', 'bien' o null si todavia no hay datos.
 */
async function profundidad(dir) {
  const v = await mirar(dir); const b = v.marcas.map((x) => path.dirname(x)).find((x) => hay(dir, path.join(x, 'dlss5-feed.log')) && hay(dir, path.join(x, 'ReShade.ini'))); if (b === undefined) return { estado: null };
  const t = await fsp.readFile(dentro(dir, path.join(b, 'dlss5-feed.log')), 'latin1'); const ini = path.join(b, 'ReShade.ini'); const l = t.split(/\r?\n/).filter((x) => /Depth probe/.test(x)); if (l.length < 3) return { estado: null, ini };
  // en los menus es normal que venga vacia: solo cuenta si la imagen se mueve y ninguna muestra trajo datos
  const movida = /MV probe.*mean \|mv\| (0\.[1-9]|[1-9])/.test(t); const con = l.some((x) => !/variance 0,/.test(x)); return { estado: con ? 'bien' : movida ? 'vacia' : null, ini };
}
async function arreglarProfundidad(dir) {
  const { estado: e, ini } = await profundidad(dir); if (e !== 'vacia') return { hecho: false }; const p = dentro(dir, ini); const t = await fsp.readFile(p, 'latin1'); const i = t.search(/^\[DEPTH\]/im); if (i >= 0 && /^DepthCopyBeforeClears[ \t]*=[ \t]*1/im.test(t.slice(i))) return { hecho: false, ya: true };
  const s = ponEn(t, 'DEPTH', 'DepthCopyBeforeClears', 1); await fsp.writeFile(p, s, 'latin1').catch((x) => { throw claro(x); });
  const f = path.join(dir, '_latinizalo', 'dlss5-ajuste.json'); const g = leer(f); if (g && g.antes[ini] !== undefined) { g.antes[ini] = ponEn(g.antes[ini], 'DEPTH', 'DepthCopyBeforeClears', 1); await fsp.writeFile(f, JSON.stringify(g)); }
  return { hecho: true };
}
const HERRAMIENTA = ['C:\\Program Files\\DLSS 5 Swapper\\DLSS 5 Swapper.exe', path.join(process.env.LOCALAPPDATA || '', 'Programs', 'DLSS 5 Swapper', 'DLSS 5 Swapper.exe')];
const herramienta = () => (process.platform === 'win32' ? HERRAMIENTA.find((f) => fs.existsSync(f)) || null : null);
module.exports = { medido, profundidad, arreglarProfundidad, estado, quitar, poner, ajustar, herramienta };
