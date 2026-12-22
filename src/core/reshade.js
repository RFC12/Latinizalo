'use strict';
/*
 * ReShade en los juegos: saber que version tiene cada uno y ponerla al dia.
 *
 * El instalador se baja siempre de reshade.me (su autor pide no repartir los binarios), se comprueba que lleve su firma y de
 * dentro se saca solo la DLL. La que habia se guarda en _latinizalo/reshade y se puede devolver. Los ajustes, los shaders y
 * los complementos no se tocan.
 */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path'); const zlib = require('node:zlib');
const { execFile } = require('node:child_process');

const err = (m, code) => Object.assign(new Error(m), { code });
const WEB = process.env.LATINIZALO_RESHADE || 'https://reshade.me/downloads/';
const ETIQUETAS = process.env.LATINIZALO_RESHADE_VER || 'https://api.github.com/repos/crosire/reshade/tags';
const FIRMA = '589690208A5E52FB96980C4A6698F50ACD47C49F'; // CN=ReShade
const NOMBRES = /^(dxgi|d3d9|d3d10|d3d11|d3d12|opengl32|ReShade(32|64)?)\.dll$/i;
const IGNORA = /^(_DLSS5_Backup|_latinizalo|_parche-dmc|_CommonRedist|reshade-shaders|Paks|Movies|Content|videos|sounddata)$/i;
const GUARDADO = path.join('_latinizalo', 'reshade');
const compara = (a, b) => { const x = a.split('.').map(Number); const y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };

/** Si la DLL es ReShade: { version, bits, complementos }. La edicion con complementos es la que va sin firmar. */
function identifica(b) {
  if (b.length < 1024 || b.toString('latin1', 0, 2) !== 'MZ') return null;
  const pe = b.readUInt32LE(0x3c); if (pe + 256 > b.length || b.readUInt32LE(pe) !== 0x4550) return null;
  const bits = b.readUInt16LE(pe + 4) === 0x8664 ? 64 : 32;
  const v = b.lastIndexOf(Buffer.from('bd04effe', 'hex'));
  if (v < 0 || b.indexOf(Buffer.from('ReShade', 'utf16le')) < 0 || b.indexOf('crosire') < 0) return null;
  const firma = b.readUInt32LE(pe + 24 + (bits === 64 ? 112 : 96) + 4 * 8 + 4);
  return { version: [b.readUInt16LE(v + 10), b.readUInt16LE(v + 8), b.readUInt16LE(v + 14)].join('.'), bits, complementos: !firma };
}

async function buscar(dir) {
  const out = []; let n = 0;
  const ver = async (d, nivel) => {
    let l; try { l = await fsp.readdir(d, { withFileTypes: true }); } catch (_) { return; }
    for (const e of l) {
      if (++n > 60000) return;
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (nivel < 5 && !IGNORA.test(e.name)) await ver(p, nivel + 1); } else if (NOMBRES.test(e.name)) {
        const t = await fsp.stat(p).catch(() => null); if (!t || t.size < 1e5 || t.size > 4e7) continue;
        const i = identifica(await fsp.readFile(p).catch(() => Buffer.alloc(0))); if (i) out.push({ archivo: path.relative(dir, p), ...i });
      }
    }
  };
  await ver(dir, 0); return out;
}

let cache = null;
async function ultima() {
  if (cache && Date.now() - cache.t < 3 * 3600e3) return cache.v;
  const r = await fetch(ETIQUETAS, { headers: { 'user-agent': 'Latinizalo' }, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw err('No pude consultar la versión de ReShade.', 'RED');
  const v = (await r.json()).map((x) => (/^v(\d+\.\d+\.\d+)$/.exec(x.name) || [])[1]).filter(Boolean).sort(compara).pop(); if (!v) throw err('No pude consultar la versión de ReShade.', 'RED');
  cache = { v, t: Date.now() }; return v;
}

/** Saca las DLL del instalador, que lleva un ZIP pegado al final del .exe. */
function abrir(b) {
  let e = b.length;
  while ((e = b.lastIndexOf(Buffer.from('504b0506', 'hex'), e - 1)) >= 0) {
    const n = b.readUInt16LE(e + 10); const cs = b.readUInt32LE(e + 12); const base = e - cs - b.readUInt32LE(e + 16); if (n < 2 || base < 0) { if (!e) break; continue; }
    const out = {}; let p = e - cs;
    for (let i = 0; i < n; i++) {
      if (b.readUInt32LE(p) !== 0x02014b50) throw err('El instalador de ReShade está dañado.', 'DAÑADO');
      const c = b.readUInt32LE(p + 20); const largo = b.readUInt32LE(p + 24); const nl = b.readUInt16LE(p + 28); const lo = b.readUInt32LE(p + 42) + base; const nombre = b.toString('utf8', p + 46, p + 46 + nl);
      if (/^ReShade(32|64)\.dll$/.test(nombre)) { const d = lo + 30 + b.readUInt16LE(lo + 26) + b.readUInt16LE(lo + 28); const s = b.subarray(d, d + c); const x = b.readUInt16LE(p + 10) === 8 ? zlib.inflateRawSync(s) : Buffer.from(s); if (x.length !== largo) throw err('El instalador de ReShade está dañado.', 'DAÑADO'); out[nombre.slice(7, 9)] = x; }
      p += 46 + nl + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
    }
    return out;
  }
  throw err('El instalador de ReShade está dañado.', 'DAÑADO');
}
/** Windows recalcula la firma: un solo byte cambiado da HashMismatch. */
const firmado = (f) => new Promise((ok) => {
  if (process.platform !== 'win32') { ok(process.env.LATINIZALO_RESHADE !== undefined); return; }
  execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '$s=Get-AuthenticodeSignature -LiteralPath $env:LAT_F; "$($s.Status)|$($s.SignerCertificate.Thumbprint)"'], { env: { ...process.env, LAT_F: f }, windowsHide: true, timeout: 60000 }, (e, o) => { const [estado, quien] = String(o || '').trim().split('|'); ok(!e && ['Valid', 'UnknownError'].includes(estado) && quien === FIRMA); });
});

async function traer(version, complementos, dir) {
  const f = path.join(dir, `ReShade_Setup_${version}${complementos ? '_Addon' : ''}.exe`); await fsp.mkdir(dir, { recursive: true });
  if (!fs.existsSync(f)) {
    const r = await fetch(WEB + path.basename(f), { headers: { 'user-agent': 'Mozilla/5.0 Latinizalo' }, signal: AbortSignal.timeout(180000) }); if (!r.ok) throw err(`reshade.me no tiene esa versión (${r.status}).`, 'RED');
    await fsp.writeFile(`${f}.parte.exe`, Buffer.from(await r.arrayBuffer()));
    if (!(await firmado(`${f}.parte.exe`))) { await fsp.rm(`${f}.parte.exe`, { force: true }); throw err('La descarga de ReShade no lleva la firma de su autor. No la usé.', 'FIRMA'); }
    await fsp.rename(`${f}.parte.exe`, f); for (const x of await fsp.readdir(dir)) if (/^ReShade_Setup_/.test(x) && !x.includes(`_${version}`)) await fsp.rm(path.join(dir, x), { force: true });
  }
  return abrir(await fsp.readFile(f));
}

const ficha = (dir) => path.join(dir, GUARDADO, 'ficha.json');
const leer = (dir) => { try { return JSON.parse(fs.readFileSync(ficha(dir), 'utf8')); } catch (_) { return null; } };
async function estado(dir) {
  const l = await buscar(dir); const g = leer(dir); if (!l.length) return { hay: false };
  const nueva = await ultima().catch(() => null); const version = l.map((x) => x.version).sort(compara)[0];
  return { hay: true, version, nueva, vieja: !!nueva && compara(nueva, version) > 0, anterior: g ? g.version : null };
}
const libre = async (f) => { try { const h = await fsp.open(f, 'r+'); await h.close(); return true; } catch (e) { if (['EBUSY', 'EPERM', 'EACCES'].includes(e.code)) return false; throw e; } };

async function actualizar(dir, dondeBajar) {
  const nueva = await ultima(); const l = (await buscar(dir)).filter((x) => compara(nueva, x.version) > 0); if (!l.length) return { cambiadas: 0, version: nueva };
  for (const x of l) if (!(await libre(path.join(dir, x.archivo)))) throw err('Cierra el juego para actualizar ReShade.', 'OCUPADO');
  const listas = []; for (const x of l) { const d = (await traer(nueva, x.complementos, dondeBajar))[String(x.bits)]; const i = d && identifica(d); if (!i || i.version !== nueva || i.bits !== x.bits) throw err('El instalador de ReShade está dañado.', 'DAÑADO'); listas.push({ ...x, d }); }
  const g = leer(dir) || { version: l[0].version, archivos: [] };
  for (const x of listas) {
    const f = path.join(dir, x.archivo); const c = path.join(dir, GUARDADO, 'archivos', x.archivo);
    await fsp.mkdir(path.dirname(c), { recursive: true }); await fsp.copyFile(f, c); if (!g.archivos.includes(x.archivo)) g.archivos.push(x.archivo); g.version = x.version; await fsp.writeFile(ficha(dir), JSON.stringify(g));
    await fsp.writeFile(`${f}.nueva`, x.d); await fsp.rename(`${f}.nueva`, f);
  }
  return { cambiadas: listas.length, version: nueva };
}
async function volver(dir) {
  const g = leer(dir); if (!g) throw err('No hay una versión anterior guardada.', 'NADA'); for (const a of g.archivos) if (!(await libre(path.join(dir, a)).catch(() => true))) throw err('Cierra el juego para cambiar ReShade.', 'OCUPADO');
  for (const a of g.archivos) await fsp.copyFile(path.join(dir, GUARDADO, 'archivos', a), path.join(dir, a)); await fsp.rm(path.join(dir, GUARDADO), { recursive: true, force: true }); await fsp.rmdir(path.join(dir, '_latinizalo')).catch(() => {}); return { version: g.version };
}
module.exports = { estado, actualizar, volver, buscar, identifica, abrir, ultima, compara };
