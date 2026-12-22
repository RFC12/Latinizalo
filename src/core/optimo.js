'use strict';
/*
 * Ajustes graficos segun el PC. La tabla esta en parches/ajustes.json y se actualiza con los parches.
 *
 * Funciona con los juegos de Unreal Engine 4 y 5: guardan resolucion, limite de FPS y niveles 0-3 en GameUserSettings.ini
 * (documentado por Epic: Scalability Reference). Solo cambia opciones que el juego ya tiene escritas, y recuerda cada valor
 * anterior para devolverlo. Los juegos con archivo propio van en «juegos», con sus claves exactas y los valores maximos que
 * acepta cada uno (leidos del menu del propio juego). Tambien se miran la RAM y los nucleos. Es una recomendacion calculada, no una medicion: por eso hay tres niveles.
 */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path'); const { execFile } = require('node:child_process'); const os = require('node:os');
const err = (m, code) => Object.assign(new Error(m), { code });
const OBJ = { fluidez: -1, equilibrado: 0, calidad: 1 };

function validar(t) {
  if (!t || !Array.isArray(t.niveles) || !t.niveles.length) throw err('Tabla de ajustes mal formada', 'CATALOGO');
  for (const n of t.niveles) { if (!Number.isFinite(n.vram)) throw err('Tabla de ajustes mal formada', 'CATALOGO'); for (const [k, v] of Object.entries(n.sg)) if (!/^sg\.\w+$/.test(k) || !Number.isInteger(v) || v < 0 || v > 4) throw err('Ajuste no permitido', 'CATALOGO'); }
  for (const g of t.juegos || []) {
    if (!/^[\w .-]+\.exe$/i.test(g.exe) || (g.marca && !/^[\w .-]+$/.test(g.marca)) || !['LOCAL', 'DOCUMENTOS'].includes(g.en) || !/^[\w .'/-]+\.ini$/i.test(g.r) || g.r.split('/').some((x) => !x || x === '..') || (g.vsync && !/^\w+$/.test(g.vsync)) || !Array.isArray(g.niveles) || !g.niveles.length) throw err('Perfil de juego mal formado', 'CATALOGO');
    if (!Object.entries(g.pantalla || {}).every(([k, v]) => /^\w+$/.test(k) && /^\{(ancho|alto|hz)\}$/.test(v)) || !g.niveles.every((n) => Number.isFinite(n.vram) && Object.entries(n.claves).every(([k, v]) => /^\w+$/.test(k) && Number.isInteger(v) && v >= 0 && v <= 9))) throw err('Ajuste no permitido', 'CATALOGO');
  }
  for (const c of Object.values(t.carpetas || {})) if (!/^(LOCAL|DOCUMENTOS)\/[^:]+$/.test(c) || c.split(/[\\/]/).includes('..')) throw err('Ruta no permitida', 'CATALOGO');
  return t;
}
/** Memoria y nombre de la grafica con mas VRAM. */
function grafica() {
  if (process.env.LATINIZALO_VRAM) return Promise.resolve({ nombre: 'GPU de prueba', vram: Number(process.env.LATINIZALO_VRAM) });
  if (process.platform !== 'win32') return Promise.resolve({ nombre: '', vram: 0 });
  const K = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}'; const q = (v) => new Promise((ok) => execFile('reg', ['query', K, '/s', '/v', v], { windowsHide: true }, (e, o) => ok(o || '')));
  return Promise.all([q('HardwareInformation.qwMemorySize'), q('DriverDesc')]).then(([m, d]) => { const L = (t) => { const r = {}; let k; for (const l of t.split(/\r?\n/)) { if (/^HKEY/i.test(l)) k = l.trim(); else { const x = /REG_\w+\s+(.+)$/.exec(l); if (x && k) r[k] = x[1].trim(); } } return r; }; const M = L(m); const N = L(d); let b = { nombre: '', vram: 0 }; for (const [k, v] of Object.entries(M)) { const g = Number(v) / 1073741824; if (g > b.vram) b = { nombre: N[k] || '', vram: Math.round(g) }; } return b; });
}
async function pc(pantalla) { return { ...(await grafica()), ram: Math.round(os.totalmem() / 1073741824), nucleos: os.cpus().length, cpu: (os.cpus()[0] || { model: '' }).model.trim(), ...pantalla }; }

/** Nombre interno del proyecto Unreal: la carpeta que tiene Binaries/Win64 o Content/Paks. */
async function proyectos(dir) { const out = []; let l = []; try { l = await fsp.readdir(dir, { withFileTypes: true }); } catch (_) { return out; } for (const e of l) if (e.isDirectory() && e.name !== 'Engine' && (fs.existsSync(path.join(dir, e.name, 'Content', 'Paks')) || (fs.existsSync(path.join(dir, 'Engine')) && fs.existsSync(path.join(dir, e.name, 'Binaries'))))) out.push(e.name); return out; }
async function archivo(dir, appid, tabla, base) {
  const g = (tabla.juegos || []).find((x) => fs.existsSync(path.join(dir, x.exe)) && (!x.marca || fs.existsSync(path.join(dir, x.marca)))); if (g) { const f = path.join(g.en === 'LOCAL' ? base.local : base.documentos, ...g.r.split('/')); return { unreal: true, f: fs.existsSync(f) ? f : null, perfil: g }; }
  const raices = { LOCAL: base.local, DOCUMENTOS: base.documentos }; const c = []; const f = (tabla.carpetas || {})[appid]; if (f) { const [r, ...x] = f.split('/'); c.push(path.join(raices[r], ...x)); }
  const p = await proyectos(dir); for (const n of p) c.push(path.join(base.local, n, 'Saved', 'Config'), path.join(dir, n, 'Saved', 'Config'));
  let mejor = null;
  for (const d of c) { let l = []; try { l = await fsp.readdir(d); } catch (_) { continue; } for (const s of l) { const g = path.join(d, s, 'GameUserSettings.ini'); try { const st = await fsp.stat(g); if (!/^WindowsEditor$/i.test(s) && (!mejor || st.mtimeMs > mejor.t)) mejor = { f: g, t: st.mtimeMs }; } catch (_) { /* no */ } } }
  return { unreal: p.length > 0 || !!f, f: mejor && mejor.f };
}
const lee = async (f) => { const b = await fsp.readFile(f); return b[0] === 0xff && b[1] === 0xfe ? { t: b.subarray(2).toString('utf16le'), e: 'utf16' } : { t: b.toString('latin1'), e: 'latin1' }; };
/** Si el archivo es de solo lectura (algunos juegos lo necesitan asi) se cambia y se deja igual. */
async function escribe(f, x) { const b = x.e === 'utf16' ? Buffer.concat([Buffer.from([255, 254]), Buffer.from(x.t, 'utf16le')]) : Buffer.from(x.t, 'latin1'); const modo = (await fsp.stat(f)).mode; const fijo = !(modo & 0o200); if (fijo) await fsp.chmod(f, 0o666); try { await fsp.writeFile(f, b); } finally { if (fijo) await fsp.chmod(f, modo); } }
const RE = (k) => new RegExp(`^(${k.replace('.', '\\.')}=)([^\\r\\n]*)`, 'm');
const val = (t, k) => { const m = RE(k).exec(t); return m ? m[2] : null; };

/** Lo que cambiaria, sin tocar nada: [{ clave, antes, despues }] */
function plan(t, tabla, p, objetivo) {
  const orden = [...tabla.niveles].sort((a, b) => b.vram - a.vram); let i = orden.findIndex((n) => p.vram >= n.vram); if (i < 0) i = orden.length - 1;
  // pantallas muy exigentes (mas de ~350 millones de pixeles por segundo): un nivel menos
  if ((p.ancho * p.alto * p.hz) / 1e6 > (tabla.pixeles || 350)) i++;
  i = Math.max(0, Math.min(orden.length - 1, i - OBJ[objetivo])); const q = { ...orden[i].sg };
  if (p.ancho && p.alto) for (const [a, b] of [['ResolutionSizeX', p.ancho], ['ResolutionSizeY', p.alto], ['LastUserConfirmedResolutionSizeX', p.ancho], ['LastUserConfirmedResolutionSizeY', p.alto]]) q[a] = b;
  if (p.hz) q.FrameRateLimit = `${p.hz}.000000`;
  const out = []; for (const [k, v] of Object.entries(q)) { const a = val(t, k); if (a === null || !/^-?[\d.]+$/.test(a)) continue; if (k.startsWith('sg.') && Number(a) > 4) continue; if (Number(a) !== Number(v)) out.push({ clave: k, antes: a, despues: String(v) }); }
  return out;
}
/** Juegos con archivo propio: escalon segun la VRAM, y uno menos si la pantalla, la RAM o el procesador se quedan cortos. */
function planPropio(t, g, p, objetivo, libre) {
  const orden = [...g.niveles].sort((a, b) => b.vram - a.vram); let i = orden.findIndex((n) => p.vram >= n.vram); if (i < 0) i = orden.length - 1;
  if ((p.ancho * p.alto * p.hz) / 1e6 > (g.pixeles || 350)) i++; if ((p.nucleos && p.nucleos <= (g.nucleos || 0)) || (p.ram && p.ram < (g.ram || 0))) i++;
  i = Math.max(0, Math.min(orden.length - 1, i - OBJ[objetivo])); const q = { ...orden[i].claves };
  for (const [k, v] of Object.entries(g.pantalla || {})) { const x = p[v.slice(1, -1)]; if (x) q[k] = x; } if (g.vsync && typeof libre === 'boolean') q[g.vsync] = libre ? 0 : 1; // sin elegirlo a mano, el VSync se queda como esta
  const out = []; for (const [k, v] of Object.entries(q)) { const a = val(t, k); if (a !== null && /^\d+$/.test(a) && Number(a) !== Number(v)) out.push({ clave: k, antes: a, despues: String(v) }); } return out;
}
const ficha = (d, id) => path.join(d, `${String(id).replace(/[^\w-]/g, '_')}.json`); const leeFicha = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { return null; } };
async function estado(dir, appid, tabla, base, p, id, guarda) {
  const a = await archivo(dir, appid, tabla, base); if (!a.unreal) return { soporte: 'no' }; if (!a.f) return { soporte: 'abrir' };
  const { t } = await lee(a.f); if (a.perfil) { const g = leeFicha(ficha(guarda, id)); const mio = g && g.archivo === a.f; return { soporte: 'si', propio: true, nivel: mio ? g.objetivo : null, libre: a.perfil.vsync ? val(t, a.perfil.vsync) === '0' : null, cambios: planPropio(t, a.perfil, p, (mio && g.objetivo) || 'equilibrado', mio ? g.libre : undefined).length }; }
  if (!/^(sg\.\w+|ResolutionSizeX|FrameRateLimit)=/m.test(t)) return { soporte: 'no' }; // el juego guarda sus graficos en otro sitio
  const g = leeFicha(ficha(guarda, id)); return { soporte: 'si', nivel: g && g.archivo === a.f ? g.objetivo : null, cambios: plan(t, tabla, p, 'equilibrado').length };
}
async function aplicar(dir, appid, tabla, base, p, id, guarda, objetivo, libre) {
  const a = await archivo(dir, appid, tabla, base); if (!a.f) throw err('Abre el juego una vez para que cree sus ajustes.', 'SIN_AJUSTES'); const fi = ficha(guarda, id); const x = await lee(a.f); let g = leeFicha(fi); if (!g || g.archivo !== a.f) g = { archivo: a.f, antes: {} };
  if (objetivo !== 'original' && OBJ[objetivo] === undefined) throw err('Ajuste desconocido', 'AJUSTE');
  const c = objetivo === 'original' ? Object.entries(g.antes).map(([clave, despues]) => ({ clave, antes: val(x.t, clave), despues })).filter((y) => y.antes !== null) : a.perfil ? planPropio(x.t, a.perfil, p, objetivo, libre === undefined ? g.libre : libre) : plan(x.t, tabla, p, objetivo);
  for (const y of c) { if (objetivo !== 'original' && g.antes[y.clave] === undefined) g.antes[y.clave] = y.antes; x.t = x.t.replace(RE(y.clave), (_, k) => k + y.despues); }
  try { if (c.length) await escribe(a.f, x); } catch (e) { if (['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw err('El archivo de ajustes está protegido. Cierra el juego y vuelve a intentarlo.', 'OCUPADO'); throw e; }
  if (objetivo === 'original') await fsp.rm(fi, { force: true }); else { g.objetivo = objetivo; if (libre !== undefined) g.libre = !!libre; await fsp.mkdir(guarda, { recursive: true }); await fsp.writeFile(fi, JSON.stringify(g)); }
  return { cambios: c };
}
module.exports = { archivo, validar, pc, plan, planPropio, estado, aplicar };
