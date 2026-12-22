'use strict';
/*
 * Voces de Call of Duty: Advanced Warfare (PC).
 *
 * Las voces de cada idioma estan en <idioma>/<pre>_soundfileN.pak: archivos FLAC enteros, uno tras otro, alineados a
 * 2048 bytes. Los indices estan en <idioma>/<pre>_*.ff: cabecera de 0x38 bytes («S1ffu100», sin firma) y la zona en
 * bloques LZ4 de 64 KB [u32 comprimido][u32 original][datos], alineados a 4.
 *
 * Dentro de la zona, cada lista de alias es {-1, -1, 0, cantidad} + nombre, y cada audio en paquete:
 *   u8 idioma, u8 1, u16 paquete, u32 1, u64 posicion, u64 tamaño, u32 milisegundos
 * Los audios «preparados» (tipo 3) llevan ademas, dentro de la zona, sus datos y los primeros 32 KB del FLAC:
 *   ... {-1} u32 rate, u32 tamaño, u32 muestras, u8 canales, u8 bits, u16 bloque, u32, u32 32768, nombre, datos
 *
 * Los .ff del multijugador, supervivencia y zombis van firmados («S1ff0100»): no se tocan. Siguen valiendo, porque los
 * audios originales no se mueven de sitio.
 *
 * Nada cambia de tamaño dentro de la zona: el audio nuevo se añade al final del paquete y solo se corrigen los numeros.
 */
const fs = require('node:fs');
const path = require('node:path');
const lz4 = require('../lz4');
const flac = require('../flac');

const CAB = 0x38; const TROZO = 0x10000; const ALIN = 2048;
const PTR = Buffer.from('fffffffffffdfdfd', 'hex');

const firmado = (b) => b.toString('latin1', 0, 8) === 'S1ff0100';
function abrir(b) {
  if (b.toString('latin1', 0, 8) !== 'S1ffu100') throw Object.assign(new Error('Este .ff va firmado o no es de Advanced Warfare para PC'), { code: 'FORMATO' });
  if (b.readUInt32LE(8) !== 0x72e || b[0x37] !== 4) throw Object.assign(new Error('Versión de .ff desconocida'), { code: 'FORMATO' });
  const partes = []; const bloques = []; let q = CAB;
  while (q + 8 <= b.length) {
    const c = b.readUInt32LE(q); const d = b.readUInt32LE(q + 4);
    if (!c || !d) break;
    if (d > TROZO || q + 8 + c > b.length) throw new Error('El .ff está dañado');
    const s = b.subarray(q + 8, q + 8 + c); const x = lz4.descomprimir(s, d); partes.push(x); bloques.push({ s, x }); q = (q + 8 + c + 3) & ~3;
  }
  const zona = Buffer.concat(partes);
  if (zona.length !== b.readUInt32LE(0x2c)) throw new Error('El .ff está incompleto');
  return { cab: Buffer.from(b.subarray(0, CAB)), zona, bloques };
}

/** Vuelve a montar el .ff. Los bloques que no cambiaron se copian tal como estaban. */
function cerrar({ cab, zona, bloques }) {
  const out = [Buffer.from(cab)]; let n = CAB; let i = 0;
  for (let k = 0; i < zona.length; k++) {
    const o = bloques && bloques[k]; const s = zona.subarray(i, i + (o ? o.x.length : TROZO)); i += s.length; const c = o && o.x.equals(s) ? o.s : lz4.comprimir(s); const h = Buffer.alloc(8);
    h.writeUInt32LE(c.length, 0); h.writeUInt32LE(s.length, 4); const pad = -c.length & 3;
    out.push(h, c, Buffer.alloc(pad)); n += 8 + c.length + pad;
  }
  out[0].writeBigUInt64LE(BigInt(n), 0x1c); out[0].writeBigUInt64LE(BigInt(n), 0x24);
  return Buffer.concat(out, n);
}

const cadena = (z, q, max = 200) => { let e = q; while (e < z.length && e - q < max && z[e] >= 32 && z[e] < 127) e++; return e > q && z[e] === 0 ? z.toString('latin1', q, e) : null; };

/** Todos los audios en paquete de una zona, con el nombre de su alias. */
function audios(z) {
  const listas = [];
  for (let q = z.indexOf(PTR); q >= 0; q = z.indexOf(PTR, q + 1)) {
    if (q + 33 > z.length || z.compare(PTR, 0, 8, q + 8, q + 16) || z.readBigUInt64LE(q + 16)) continue;
    const n = z.readUInt32LE(q + 24); if (!n || n > 512 || z.readUInt32LE(q + 28)) continue;
    const s = cadena(z, q + 32); if (s && /^[a-z0-9_$.-]{3,}$/i.test(s)) listas.push({ q, s });
  }
  const out = []; let l = -1; const veces = new Map();
  for (let q = 16; q + 48 <= z.length; q++) {
    if (z[q] !== 1 || z[q + 1] !== 1 || z[q + 3] !== 0 || z.readUInt32LE(q + 4) !== 1) continue;
    const off = Number(z.readBigUInt64LE(q + 8)); const tam = Number(z.readBigUInt64LE(q + 16));
    if (off % ALIN || tam < 64 || tam > 5e7 || off > 2 ** 33) continue;
    while (l + 1 < listas.length && listas[l + 1].q < q) l++;
    if (l < 0) continue;
    // tipo: 2 = solo paquete ({2,1,0...} justo antes); 3 = preparado ({3,1,0..., puntero})
    const prep = z[q - 16] === 3 && z[q - 15] === 1 && !z.compare(PTR, 0, 8, q - 8, q);
    if (!prep && !(z[q - 8] === 2 && z[q - 7] === 1)) continue;
    const alias = listas[l].s; const n = (veces.get(listas[l].q) || 0) + 1; veces.set(listas[l].q, n);
    const a = { q, alias, n, paquete: z.readUInt16LE(q + 2), off, tam, ms: z.readUInt32LE(q + 24), prep: null, voz: null };
    if (prep) {
      const lim = Math.min(z.length - 60, q + 160);
      for (let p = q + 32; p < lim; p++) {
        const rate = z.readUInt32LE(p);
        if ((rate === 48000 || rate === 44100) && z.readUInt32LE(p + 4) === tam && z[p + 13] === 16) {
          const largo = z.readUInt32LE(p + 20); const s = cadena(z, p + 24);
          const datos = s ? p + 24 + s.length + 1 : 0;
          if (s && z.toString('latin1', datos, datos + 4) === 'fLaC') { a.prep = { p, largo, datos }; a.voz = s; a.dur = Math.round((z.readUInt32LE(p + 8) / rate) * 1000); }
          break;
        }
      }
      if (!a.prep) continue; // sin entenderlo entero no se toca
    }
    out.push(a);
  }
  return out;
}

const clave = (a) => (a.n > 1 ? `${a.alias}#${a.n}` : a.alias).toLowerCase();

function archivos(dir, idioma, pre) {
  const d = path.join(dir, idioma);
  const n = fs.readdirSync(d);
  return { d, ffs: n.filter((x) => new RegExp(`^${pre}_.*\\.ff$`, 'i').test(x)), pak: (i) => `${pre}_soundfile${i}.pak` };
}

/** Lista de voces del juego: [{ clave, voz, paquete, off, tam, ms, ffs }]. Cada audio sale una vez. */
function inventario(dir, { idioma = 'spanish', pre = 'spa' } = {}) {
  const { d, ffs } = archivos(dir, idioma, pre); const m = new Map(); const fallos = []; let firmados = 0;
  for (const f of ffs) {
    const b = fs.readFileSync(path.join(d, f)); if (firmado(b)) { firmados++; continue; }
    let z; try { z = abrir(b).zona; } catch (e) { fallos.push(`${f}: ${e.message}`); continue; }
    for (const a of audios(z)) {
      const k = `${a.paquete}:${a.off}`; const v = m.get(k);
      if (v) { v.ffs.add(f); v.claves.add(clave(a)); if (a.voz) v.voz = a.voz; } else m.set(k, { claves: new Set([clave(a)]), voz: a.voz, paquete: a.paquete, off: a.off, tam: a.tam, ms: a.ms || a.dur || 0, ffs: new Set([f]) });
    }
  }
  return { voces: [...m.values()], fallos, firmados, archivos: ffs.length };
}

const nombreDe = (f) => path.basename(f).replace(/\.(wav|flac)$/i, '').toLowerCase();

/**
 * Prepara en `salida` los archivos cambiados. fuentes: rutas .wav/.flac con el nombre del alias (nombre, nombre#2) o de la voz.
 * Devuelve { cambios: [{ rel, desde }], puestas, sinPareja }.
 */
function construir(dir, fuentes, salida, { idioma = 'spanish', pre = 'spa', alAvanzar = () => {} } = {}) {
  const { d, ffs, pak } = archivos(dir, idioma, pre); const por = new Map(fuentes.map((f) => [nombreDe(f), f])); const usados = new Set();
  const nuevos = new Map(); const paks = new Map(); const cambios = [];
  fs.mkdirSync(path.join(salida, idioma), { recursive: true });
  const meter = (a) => {
    const k = `${a.paquete}:${a.off}`; if (nuevos.has(k)) return nuevos.get(k);
    const id = [clave(a), a.voz && a.voz.split('/').pop().toLowerCase()].find((x) => x && por.has(x)); if (!id) return null;
    let P = paks.get(a.paquete);
    if (!P) {
      const rel = path.join(idioma, pak(a.paquete)); const t = path.join(salida, rel); fs.copyFileSync(path.join(d, pak(a.paquete)), t);
      P = { fd: fs.openSync(t, 'r+'), fin: fs.statSync(t).size }; paks.set(a.paquete, P); cambios.push({ rel, desde: t });
    }
    const cab = Buffer.alloc(64); fs.readSync(P.fd, cab, 0, 64, a.off); const orig = flac.info(cab);
    if (!orig) throw new Error(`No encuentro el audio original de ${id}`);
    let b = fs.readFileSync(por.get(id));
    if (/\.wav$/i.test(por.get(id))) {
      const w = flac.leerWav(b);
      if (w.canales.length !== orig.canales) w.canales = orig.canales === 1 ? [w.canales[0].map((_, i) => Math.round(w.canales.reduce((s, c) => s + c[i], 0) / w.canales.length))] : Array.from({ length: orig.canales }, (_, i) => w.canales[i % w.canales.length]);
      b = flac.codificar(w, { minimo: 32768 });
    } else b = flac.rellenar(b, 32768);
    const i = flac.info(b);
    if (!i || i.bits !== 16 || i.canales !== orig.canales || ![44100, 48000].includes(i.rate) || !i.muestras) throw Object.assign(new Error(`${path.basename(por.get(id))}: hace falta audio de 16 bits, 44100 o 48000 Hz y ${orig.canales} canal(es)`), { code: 'AUDIO' });
    const off = Math.ceil(P.fin / ALIN) * ALIN; fs.writeSync(P.fd, b, 0, b.length, off); P.fin = off + b.length;
    usados.add(id); const r = { off, tam: b.length, ms: Math.round((i.muestras / i.rate) * 1000), i, ini: Buffer.from(b.subarray(0, 32768)) }; nuevos.set(k, r); return r;
  };
  try {
    ffs.forEach((f, idx) => {
      alAvanzar({ hecho: idx, total: ffs.length, archivo: f });
      const b = fs.readFileSync(path.join(d, f)); if (firmado(b)) return; const ff = abrir(b); let tocado = false;
      for (const a of audios(ff.zona)) {
        const r = meter(a); if (!r) continue; const z = ff.zona;
        if (a.prep && a.prep.largo > r.ini.length) throw new Error(`${a.alias}: inicio más largo de lo previsto`);
        z.writeBigUInt64LE(BigInt(r.off), a.q + 8); z.writeBigUInt64LE(BigInt(r.tam), a.q + 16); if (a.ms) z.writeUInt32LE(r.ms, a.q + 24);
        if (a.prep) { const { p, datos, largo } = a.prep; z.writeUInt32LE(r.i.rate, p); z.writeUInt32LE(r.tam, p + 4); z.writeUInt32LE(r.i.muestras, p + 8); r.ini.copy(z, datos, 0, largo); }
        tocado = true;
      }
      if (tocado) { const rel = path.join(idioma, f); const t = path.join(salida, rel); fs.writeFileSync(t, cerrar(ff)); cambios.push({ rel, desde: t }); }
    });
  } finally { for (const P of paks.values()) fs.closeSync(P.fd); }
  return { cambios, puestas: usados.size, sinPareja: [...por.keys()].filter((k) => !usados.has(k)) };
}
module.exports = { abrir, cerrar, audios, inventario, construir, clave };
