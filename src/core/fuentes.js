'use strict';
/* De donde salen las voces: carpeta, RAR (en partes y con contraseña), ZIP, 7z, GOD o XEX de Xbox 360. */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path'); const { execFile } = require('node:child_process');
const rar = require('./archivo'); const god = require('./god');
const err = (m, code) => Object.assign(new Error(m), { code });

async function recorrer(dir, out = [], nivel = 0) {
  if (nivel > 10) return out; let l; try { l = await fsp.readdir(dir, { withFileTypes: true }); } catch (_) { return out; }
  for (const e of l) { const p = path.join(dir, e.name); if (e.isDirectory()) await recorrer(p, out, nivel + 1); else if (e.isFile()) out.push({ ruta: p, tam: (await fsp.stat(p)).size }); }
  return out;
}
const TAR = process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
const tar = (a) => new Promise((ok, no) => execFile(TAR, a, { windowsHide: true, maxBuffer: 67108864 }, (e, o, se) => (e ? no(/passphrase|password|encrypt/i.test(se) ? err('Ese ZIP o 7z tiene contraseña: extráelo tú y elige la carpeta.', 'EXTRAER') : err(`No se pudo abrir: ${String(se || e.message).split('\n')[0]}`, 'DAÑADO')) : ok(o))));

const conConsola = (archivos) => ({ archivos, consola: consolaEnLista(archivos) });
const hex = (n) => (n >>> 0).toString(16).toUpperCase().padStart(8, '0');
async function trozo(f, off, n) { const h = await fsp.open(f, 'r'); try { const b = Buffer.alloc(n); const r = await h.read(b, 0, n, off); return b.subarray(0, r.bytesRead); } finally { await h.close(); } }

const CLASES = { 0x7000: 'GOD', 0x4000: 'GOD', 0x5000: 'Xbox', 0xd0000: 'Arcade', 0x2: 'DLC', 0xb0000: 'TU' };
const texto = (c, o, n) => Buffer.from(c.subarray(o, o + n)).swap16().toString('utf16le').split('\0')[0].trim();
/** Que es un paquete de Xbox 360, leyendo solo su cabecera. null si no lo es. */
async function verPaquete(f) {
  let c; try { c = await trozo(f, 0, 0x1800); } catch (_) { return null; } if (c.length < 0x1800 || !/^(LIVE|PIRS|CON )$/.test(c.toString('latin1', 0, 4))) return null;
  const tipo = CLASES[c.readUInt32BE(0x344)] || (fs.existsSync(`${f}.data`) ? 'GOD' : null); if (!tipo) return null;
  const r = { tipo, titulo: hex(c.readUInt32BE(0x360)), nombre: texto(c, 0x1691, 0x80) || texto(c, 0x411, 0x80), archivo: f, completo: true };
  if (tipo === 'GOD' || tipo === 'Xbox') { const pide = c.readUInt32BE(0x39d); let hay = 0; try { hay = (await fsp.readdir(`${f}.data`)).filter((x) => /^Data\d{4}$/i.test(x)).length; } catch (_) { /* sin carpeta */ } r.partes = hay; r.completo = hay > 0 && (pide === 0 || pide > 9999 || hay >= pide); }
  return r;
}
/** Si se elige la carpeta .data o un DataNNNN de un GOD, se usa el GOD entero. */
function subirAlGod(p) { if (/^Data\d{4}$/i.test(path.basename(p)) && /\.data$/i.test(path.dirname(p))) p = path.dirname(p); if (/\.data$/i.test(p) && fs.existsSync(p.slice(0, -5))) p = p.slice(0, -5); return p; }
/** Cabecera LIVE/PIRS/CON con carpeta .data = GOD. */
async function verGod(f) {
  if (!fs.existsSync(`${f}.data`)) return null; const c = await trozo(f, 0, 0xb000); if (!/^(LIVE|PIRS|CON )$/.test(c.toString('latin1', 0, 4))) return null;
  const nombre = c.subarray(0x411, 0x511).swap16 ? Buffer.from(c.subarray(0x411, 0x511)).swap16().toString('utf16le').split('\0')[0] : '';
  return { cab: c, titulo: hex(c.readUInt32BE(0x360)), nombre, leer: (p, off, n) => trozo(path.join(`${f}.data`, `Data${String(p).padStart(4, '0')}`), off, n) };
}
async function tituloXex(f) {
  try {
    const b = await trozo(f, 0, 65536); if (b.toString('latin1', 0, 4) !== 'XEX2') return null; const n = b.readUInt32BE(0x14);
    for (let i = 0; i < n && 0x20 + i * 8 <= b.length; i++) if (b.readUInt32BE(0x18 + i * 8) === 0x40006) { const o = b.readUInt32BE(0x1c + i * 8); return o + 16 <= b.length ? hex(b.readUInt32BE(o + 12)) : null; }
  } catch (_) { /* no es */ } return null;
}

/** Juegos de Xbox 360 dentro de un RAR, ZIP o 7z, solo con la lista de nombres (sin extraer nada). */
function consolaEnLista(archivos) {
  const nombres = archivos.map((a) => String(a.ruta).replace(/\\/g, '/')); const partes = new Map(); const out = [];
  for (const n of nombres) { const m = /^(.*)\.data\/Data(\d{4})$/i.exec(n); if (m) { const k = m[1].toLowerCase(); if (!partes.has(k)) partes.set(k, []); partes.get(k).push(Number(m[2])); } }
  for (const n of nombres) {
    const p = partes.get(n.toLowerCase()); const id = /(?:^|\/)([0-9A-F]{8})\/0000[0-9A-F]000\/[^/]+$/i.exec(n);
    if (p) out.push({ tipo: 'GOD', titulo: id ? id[1].toUpperCase() : null, nombre: '', archivo: n, partes: p.length, completo: Math.max(...p) + 1 === new Set(p).size });
    else if (id && !/\.data\//i.test(n) && /\/(000D0000|00000002|000B0000)\//i.test(n)) out.push({ tipo: /\/000D0000\//i.test(n) ? 'Arcade' : /\/00000002\//.test(n) ? 'DLC' : 'TU', titulo: id[1].toUpperCase(), nombre: '', archivo: n, completo: true });
    else if (/(^|\/)default\.xex$/i.test(n)) out.push({ tipo: 'XEX', titulo: null, nombre: n.split('/').slice(-2, -1)[0] || '', archivo: n, completo: true });
  }
  const orden = ['GOD', 'XEX', 'Arcade', 'TU', 'DLC']; return out.sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo));
}

/**
 * Mira que es lo elegido sin extraer nada. { tipo, archivos: [{ ruta, tam }], consola: [{ tipo, titulo, nombre, archivo }], partes }
 * Con RAR cifrado pide la contraseña (codigo NEEDS_PASSWORD).
 */
async function inspeccionar(origen, { clave } = {}) {
  origen = subirAlGod(origen);
  const st = await fsp.stat(origen).catch(() => { throw err('Ya no existe esa carpeta o archivo.', 'NO_ESTA'); });
  if (!st.isDirectory()) {
    if (/\.(rar|r\d\d)$/i.test(origen)) {
      const g = rar.groupVolumes([origen]).archives[0]; if (g.missingFirst) throw err('Falta la primera parte del RAR (part1). Pon todas las partes en la misma carpeta.', 'MISSING_VOLUME');
      const l = await rar.list(g.file, { password: clave }); if (l.encrypted) { if (!clave) throw err('Este archivo tiene contraseña. Escríbela para continuar.', 'NEEDS_PASSWORD'); await rar.checkPassword(g.file, clave); }
      return { tipo: 'rar', origen: g.file, partes: g.volumes.length, ...conConsola(l.entries.filter((e) => !e.dir).map((e) => ({ ruta: e.name, tam: e.size }))) };
    }
    if (/\.(zip|7z)$/i.test(origen)) return { tipo: 'zip', origen, partes: 1, ...conConsola((await tar(['-tf', origen])).split(/\r?\n/).filter((x) => x && !/\/$/.test(x)).map((ruta) => ({ ruta, tam: 0 }))) };
    const g = await verPaquete(origen); if (g) return { tipo: g.tipo === 'GOD' && g.partes ? 'god' : 'paquete', origen, partes: 1, archivos: [], consola: [g] };
    if (/\.xex$/i.test(origen)) return inspeccionar(path.dirname(origen));
    throw err('Elige una carpeta, un RAR, ZIP o 7z, un GOD o un default.xex.', 'TIPO');
  }
  const archivos = await recorrer(origen); const consola = [];
  for (const a of archivos) {
    if (/default\.xex$/i.test(a.ruta)) { const t = await tituloXex(a.ruta); if (t) consola.push({ tipo: 'XEX', titulo: t, nombre: path.basename(path.dirname(a.ruta)), archivo: a.ruta }); } else if (!path.extname(a.ruta) && a.tam >= 0x1800 && !/\.data$/i.test(path.dirname(a.ruta))) { const g = await verPaquete(a.ruta); if (g) consola.push(g); }
  }
  const orden = ['GOD', 'XEX', 'Xbox', 'Arcade', 'TU', 'DLC']; consola.sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo));
  return { tipo: 'carpeta', origen, partes: 1, archivos, consola };
}

/** Saca de un GOD los archivos que pasen el filtro. */
async function extraerGod(f, salida, filtro, alAvanzar = () => {}) {
  const g = await verGod(f); if (!g) throw err('Ese archivo no es un GOD completo (falta su carpeta .data).', 'TIPO');
  const d = await god.listarDisco(g.cab, g.leer); const l = d.archivos.filter((a) => filtro(a.ruta)); const total = l.reduce((s, a) => s + a.tam, 0); let hecho = 0; const out = [];
  for (const a of l) {
    const t = path.resolve(salida, a.ruta); if (!t.startsWith(path.resolve(salida) + path.sep)) throw err('Ruta no válida dentro del GOD', 'DAÑADO');
    await fsp.mkdir(path.dirname(t), { recursive: true }); const h = await fsp.open(t, 'w');
    try { for (let o = 0; o < a.tam; o += 4194304) { const b = await god.readImage(g.leer, a.sector * 2048 + o, Math.min(4194304, a.tam - o), d.base); if (b.length !== Math.min(4194304, a.tam - o)) throw err('Al GOD le faltan datos.', 'DAÑADO'); await h.write(b); hecho += b.length; alAvanzar({ paso: 'extraer', hecho, total, archivo: a.ruta }); } } finally { await h.close(); }
    out.push({ ruta: t, tam: a.tam });
  }
  return out;
}
async function extraer(ins, salida, { clave, alAvanzar = () => {} } = {}) {
  await fsp.mkdir(salida, { recursive: true });
  if (ins.tipo === 'rar') { const total = ins.archivos.reduce((s, a) => s + a.tam, 0); await rar.extract(ins.origen, salida, { password: clave, total, onProgress: (p) => alAvanzar({ paso: 'extraer', hecho: p.done, total, archivo: p.file }) }); } else { alAvanzar({ paso: 'extraer', hecho: 0, total: 0 }); await tar(['-xf', ins.origen, '-C', salida]); }
  return recorrer(salida);
}
/** Los GOD que haya en una lista de archivos ya extraidos: saca de dentro los que pasen el filtro. */
async function abrirGods(archivos, salida, filtro, alAvanzar) {
  const out = []; let n = 0;
  for (const a of archivos) if (fs.existsSync(`${a.ruta}.data`) && await verGod(a.ruta).catch(() => null)) out.push(...await extraerGod(a.ruta, path.join(salida, `god${n++}`), filtro, alAvanzar));
  return out;
}
module.exports = { consolaEnLista, abrirGods, inspeccionar, extraer, extraerGod, recorrer, trozo };
