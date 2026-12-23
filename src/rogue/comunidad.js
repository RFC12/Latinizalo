'use strict';
/* Mods de otros autores. El launcher no los trae ni los reparte: enlaza a su pagina, encuentra en Descargas el archivo que bajaste de alli y lo pone en el juego sin cambiarlo. Todo se puede quitar. */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path'); const { execFile } = require('node:child_process'); const forja = require('./forja'); const traje = require('./traje');
const err = (m) => Object.assign(new Error(m), { code: m }); const EN = { forge: 'DataPC.forge', entrada: 49, paquete: 'Game Bootstrap Settings' };
const LISTA = [
  { id: 58, nombre: 'Improved Fencing', autor: 'Miwton', grupo: 'pelea' }, { id: 290, nombre: 'Single Swords', autor: 'JinACModder', grupo: 'pelea' }, { id: 365, nombre: 'No slow motion', autor: 'ForkNuke', grupo: 'pelea' },
  { id: 92, nombre: 'Templar Pack', autor: 'Rider28', grupo: 'trajes' }, { id: 125, nombre: 'Legacy Outfits', autor: 'Rider28', grupo: 'trajes' },
  { id: 177, nombre: 'SSAA', autor: 'LionAG', grupo: 'imagen' }, { id: 104, nombre: 'No Grey Effect Overlay When Hidden', autor: 'Kamzik123', grupo: 'imagen' }, { id: 156, nombre: 'ACC_Tweaker', autor: 'LionAG123', grupo: 'imagen' }, { id: 434, nombre: 'Processor Optimizer', autor: 'DevourerPi, Princeton73', grupo: 'imagen' },
  { id: 467, nombre: 'Black Flag Legendary Ships Soundtrack', autor: 'JinACModder', grupo: 'sonido' },
];
const raiz = (dir) => path.join(dir, '_latinizalo'); const ficha = (dir) => path.join(raiz(dir), 'comunidad.json'); const casa = (dir, id) => path.join(raiz(dir), 'comunidad', String(id));
const lee = (dir) => { try { return JSON.parse(fs.readFileSync(ficha(dir), 'utf8')); } catch (_) { return { base: {}, puestos: [] }; } };
async function guarda(dir, s) { if (!s.puestos.length) { await fsp.rm(path.join(raiz(dir), 'comunidad'), { recursive: true, force: true }); await fsp.rm(ficha(dir), { force: true }); await fsp.rmdir(raiz(dir)).catch(() => {}); return; } await fsp.mkdir(raiz(dir), { recursive: true }); await fsp.writeFile(ficha(dir), JSON.stringify(s)); }
/** El archivo mas nuevo de Descargas que sea de ese mod. Nexus pone el numero del mod en el nombre: «Titulo-365-1-0-...» o «Titulo 365 1.0 2026-...» */
function bajado(carpeta, id) { let l; try { l = fs.readdirSync(carpeta); } catch (_) { return null; } const re = new RegExp(`(-${id}-\\d[\\w-]*-\\d{9,11}| ${id} \\S+ \\d{4}-\\d\\d-\\d\\dT\\S+ \\w+)(?: ?\\(\\d+\\))?\\.(zip|7z|rar)$`, 'i'); return l.filter((n) => re.test(n)).map((n) => { const f = path.join(carpeta, n); return { f, t: fs.statSync(f).mtimeMs }; }).sort((a, b) => b.t - a.t).map((x) => x.f)[0] || null; }
const abre = (f, d) => new Promise((ok, no) => { const win = process.platform === 'win32'; const [c, a] = win ? [path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', f, '-C', d]] : ['unzip', ['-qo', f, '-d', d]]; execFile(c, a, { windowsHide: true, timeout: 600000 }, (e) => (e ? no(err('NO_ABRE')) : ok())); });
/** Que hay dentro y a donde va. Solo se aceptan recursos del juego, complementos .asi con sus ajustes y sonidos que ya existan. */
function mira(d, dir) {
  const T = fs.readdirSync(d, { recursive: true }).map(String).filter((f) => fs.statSync(path.join(d, f)).isFile()); const o = { recursos: forja.deCarpeta(d), copias: [], cambios: [] };
  if (!o.recursos.length) { const r = T.map((f) => /(?:^|[\\/])(\d+)_-_([^\\/]+)\.\w+$/.exec(f) && { f, m: /(\d+)_-_([^\\/]+)\.\w+$/.exec(path.basename(f)) }).filter((x) => x && x.m && !/\.data$/i.test(x.f)); if (r.length) o.recursos.push({ ...EN, recursos: r.map(({ f, m }) => ({ indice: Number(m[1]), nombre: m[2], datos: fs.readFileSync(path.join(d, f)) })) }); }
  for (const f of T) { const n = path.basename(f); if (/\.(asi|toml|ini)$/i.test(n)) { const s = /(?:^|[\\/])(scripts|plugins)[\\/][^\\/]+$/i.exec(f); o.copias.push([f, s ? `${s[1].toLowerCase()}/${n}` : n]); } else if (/\.(pck|bnk|wem|sab|sbao|forge|bin|pak)$/i.test(n) && !/\.forge$/i.test(n) && fs.existsSync(path.join(dir, 'sounddata', 'PC_DX11', n))) o.cambios.push([f, `sounddata/PC_DX11/${n}`]); }
  if (!T.some((f) => /\.asi$/i.test(f))) o.copias = []; if (!o.recursos.length && !o.copias.length && !o.cambios.length) throw err('NO_SIRVE'); return o;
}
/** Vuelve a los .forge originales y pone encima todos los mods, en orden: si dos tocan lo mismo gana el ultimo */
function monta(dir, s) {
  for (const [f, b] of Object.entries(s.base)) { const a = path.join(dir, f); if (fs.existsSync(a) && fs.statSync(a).size === b.final) forja.deshace(a, b); } s.base = {}; const junto = {};
  for (const p of s.puestos) for (const c of p.forge ? forja.deCarpeta(casa(dir, p.id)) : []) { const k = `${c.forge}|${c.entrada}`; const j = junto[k] = junto[k] || { ...c, recursos: [] }; for (const r of c.recursos) { j.recursos = j.recursos.filter((x) => x.nombre !== r.nombre); j.recursos.push(r); } }
  for (const f of new Set(Object.values(junto).map((c) => c.forge))) { const a = path.join(dir, f); if (!fs.existsSync(a)) throw err('OTRA_VERSION'); const b = forja.aplica(a, Object.values(junto).filter((c) => c.forge === f)); s.base[f] = { ...b, final: fs.statSync(a).size }; }
}
const libre = (dir) => { try { fs.closeSync(fs.openSync(path.join(dir, 'ACC.exe'), 'r+')); } catch (e) { if (['EBUSY', 'EPERM', 'EACCES'].includes(e.code)) throw err('OCUPADO'); throw e; } };
async function estado(dir, desc) { const s = lee(dir); return LISTA.map((m) => { const p = s.puestos.find((x) => x.id === m.id); return { ...m, puesto: !!p, bajado: !!p || !!bajado(desc, m.id), pisa: p ? s.puestos.filter((q) => q.id !== p.id && q.toca.some((t) => p.toca.includes(t))).map((q) => (LISTA.find((x) => x.id === q.id) || { nombre: 'Rogue Overhaul' }).nombre) : [] }; }); }
async function quitar(dir, id) {
  libre(dir); const s = lee(dir); const p = s.puestos.find((x) => x.id === id); if (!p) return; s.puestos = s.puestos.filter((x) => x !== p); if (p.forge) monta(dir, s); for (const f of p.copias) await fsp.rm(path.join(dir, f), { force: true }); for (const f of p.cambios) { const a = path.join(dir, f); if (fs.existsSync(`${a}.original`)) { await fsp.rm(a, { force: true }); await fsp.rename(`${a}.original`, a); } }
  const asi = ['', 'plugins', 'scripts'].some((c) => { try { return fs.readdirSync(path.join(dir, c)).some((n) => /\.asi$/i.test(n)); } catch (_) { return false; } }); if (p.cargador && !asi) await fsp.rm(path.join(dir, 'dinput8.dll'), { force: true }); else if (p.cargador) { const q = s.puestos.find((x) => x.copias.length); if (q) q.cargador = true; }
  await fsp.rmdir(path.join(dir, 'scripts')).catch(() => {}); await fsp.rm(casa(dir, id), { recursive: true, force: true }); await guarda(dir, s);
}
async function poner(dir, desc, id, cargador) {
  const m = LISTA.find((x) => x.id === id); if (!m) throw err('?'); libre(dir); const z = bajado(desc, id); if (!z) throw err('SIN_BAJAR'); await quitar(dir, id); const c = casa(dir, id); const t = `${c}.tmp`; await fsp.rm(t, { recursive: true, force: true }); await fsp.mkdir(t, { recursive: true });
  try {
    await abre(z, t); const q = mira(t, dir); const s = lee(dir); const p = { id, forge: q.recursos.length > 0, copias: [], cambios: [], toca: q.recursos.flatMap((r) => r.recursos.map((x) => `${r.forge}:${x.nombre}`)) };
    for (const [, r] of q.copias) if (fs.existsSync(path.join(dir, r))) throw err('OTRO');
    if (p.forge) { for (const r of q.recursos) { const d = path.join(c, r.forge, `${r.entrada}_-_${r.paquete}.data`); await fsp.mkdir(d, { recursive: true }); for (const x of r.recursos) await fsp.writeFile(path.join(d, `${x.indice}_-_${x.nombre}.r`), x.datos); } s.puestos.push(p); try { monta(dir, s); } catch (e) { s.puestos.pop(); monta(dir, s); await guarda(dir, s); await fsp.rm(c, { recursive: true, force: true }); throw e; } await guarda(dir, s); } else s.puestos.push(p);
    for (const [f, r] of q.copias) { const a = path.join(dir, r); await fsp.mkdir(path.dirname(a), { recursive: true }); await fsp.copyFile(path.join(t, f), a); p.copias.push(r); await guarda(dir, s); }
    if (q.copias.length && cargador && !fs.existsSync(path.join(dir, 'dinput8.dll'))) { await fsp.copyFile(cargador, path.join(dir, 'dinput8.dll')); p.cargador = true; }
    for (const [f, r] of q.cambios) { const a = path.join(dir, r); if (!fs.existsSync(`${a}.original`)) await fsp.rename(a, `${a}.original`); p.cambios.push(r); p.toca.push(r); await guarda(dir, s); await fsp.rename(path.join(t, f), a).catch(() => fsp.copyFile(path.join(t, f), a)); } await guarda(dir, s);
  } finally { await fsp.rm(t, { recursive: true, force: true }); if (!lee(dir).puestos.length) await guarda(dir, { base: {}, puestos: [] }); }
}
/** El traje templario: es nuestro, asi que no se descarga; se dibuja con las telas del juego que ya tiene el jugador */
const TRAJE = 1; const hayTraje = (dir) => lee(dir).puestos.some((p) => p.id === TRAJE); const puedeTraje = (dir) => fs.existsSync(path.join(dir, traje.FORGE));
async function ponerTraje(dir) {
  libre(dir); await quitar(dir, TRAJE); const lista = await traje.aparte(path.join(dir, traje.FORGE)); const s = lee(dir); const c = casa(dir, TRAJE); const p = { id: TRAJE, forge: true, copias: [], cambios: [], toca: lista.flatMap((r) => r.recursos.map((x) => `${r.forge}:${x.nombre}`)) };
  for (const r of lista) { const d = path.join(c, r.forge, `${r.entrada}_-_${r.paquete}.data`); await fsp.mkdir(d, { recursive: true }); for (const x of r.recursos) await fsp.writeFile(path.join(d, `${x.indice}_-_${x.nombre}.r`), x.datos); }
  s.puestos.push(p); try { monta(dir, s); } catch (e) { s.puestos.pop(); monta(dir, s); await guarda(dir, s); await fsp.rm(c, { recursive: true, force: true }); throw e; } await guarda(dir, s);
}
module.exports = { LISTA, TRAJE, estado, poner, quitar, bajado, mira, hayTraje, puedeTraje, ponerTraje };
