'use strict';
/* Pone y quita recursos dentro de los .forge de Assassin's Creed Rogue («scimitar» v27), sin programas externos y siempre reversible.
 * El paquete cambiado se escribe al final del .forge y el indice pasa a apuntarle: para deshacer basta devolver el indice y cortar el final. Los datos originales no se tocan.
 * indice: posicion u64, id u64, tamano u32. paquete .data: dos bloques comprimidos (lista de recursos y datos) en trozos de 32 KB con suma Adler. */
const fs = require('node:fs'); const path = require('node:path');
const MAGIA = Buffer.from('33aafb5799fa0410', 'hex'); const TROZO = 0x8000; const err = (m) => Object.assign(new Error(m), { code: m });
const adler0 = (b) => { let x = 0; let y = 0; for (let i = 0; i < b.length;) { const f = Math.min(i + 3800, b.length); for (; i < f; i++) { x += b[i]; y += x; } x %= 65521; y %= 65521; } return ((y << 16) | x) >>> 0; };
/** LZO1X: solo descomprimir. Lo que se escribe va sin comprimir, que el formato tambien admite. */
function lzo(s, largo) {
  const o = Buffer.allocUnsafe(largo); let i = 0; let p = 0; let t; const masLargo = (b) => { let n = 0; while (s[i] === 0) { n += 255; i += 1; } n += b + s[i]; i += 1; return n; }; const copia = (d, n) => { let q = p - d; if (q < 0) throw err('FORGE'); for (; n > 0; n--) o[p++] = o[q++]; }; const lit = (n) => { s.copy(o, p, i, i + n); p += n; i += n; };
  let est = 0; if (s[0] > 17) { t = s[0] - 17; i = 1; lit(t); est = t < 4 ? t : 4; }
  for (;;) {
    t = s[i++]; let n; let d;
    if (t < 16) {
      if (est === 0) { if (t === 0) t = masLargo(15); lit(t + 3); est = 4; continue; }
      if (est < 4) { d = 1 + (t >> 2) + (s[i++] << 2); n = 2; } else { d = 2049 + (t >> 2) + (s[i++] << 2); n = 3; }
      copia(d, n); est = t & 3; lit(est); continue;
    }
    if (t >= 64) { d = 1 + ((t >> 2) & 7) + (s[i++] << 3); n = (t >> 5) + 1; copia(d, n); est = t & 3; lit(est); continue; }
    if (t >= 32) { n = t & 31; if (n === 0) n = masLargo(31); const e = s.readUInt16LE(i); i += 2; copia(1 + (e >> 2), n + 2); est = e & 3; lit(est); continue; }
    n = t & 7; if (n === 0) n = masLargo(7); const e = s.readUInt16LE(i); i += 2; d = ((t & 8) << 11) + (e >> 2); if (d === 0) break; copia(d + 16384, n + 2); est = e & 3; lit(est);
  }
  if (p !== largo) throw err('FORGE'); return o;
}
const lee = (fd, pos, n) => { const b = Buffer.alloc(n); if (fs.readSync(fd, b, 0, n, pos) !== n) throw err('FORGE'); return b; };
function indice(fd) {
  const c = lee(fd, 0, 0x500); if (c.toString('latin1', 0, 8) !== 'scimitar' || c.readUInt32LE(9) !== 27) throw err('FORGE'); const o = Number(c.readBigUInt64LE(13)); const n = c.readUInt32LE(o); const s = o + 0x2c; const k = c.readUInt32LE(s); const tab = Number(c.readBigUInt64LE(s + 8)); const b = lee(fd, tab, k * 20); const nom = nombres(fd, c, s);
  if (n !== k) throw err('FORGE'); return { tab, nom, L: Array.from({ length: k }, (_, i) => ({ pos: Number(b.readBigUInt64LE(i * 20)), id: b.readBigUInt64LE(i * 20 + 8), n: b.readUInt32LE(i * 20 + 16) })) };
}
const nombres = (fd, c, s) => Number(c.readBigUInt64LE(s + 0x20)); const FILA = 0xc0;
/** Un bloque comprimido, sin descomprimirlo todavia */
function bloque(b, p) { if (b.compare(MAGIA, 0, 8, p, p + 8)) throw err('FORGE'); const n = b.readUInt16LE(p + 15); const T = []; let q = p + 17 + n * 4; for (let i = 0; i < n; i++) { const u = b.readUInt16LE(p + 17 + i * 4); const c = b.readUInt16LE(p + 19 + i * 4); T.push({ u, c, q }); q += 4 + c; } return { p, T, fin: q, cab: b.subarray(p, p + 15) }; }
const suelta = (b, t) => { const r = b.subarray(t.q + 4, t.q + 4 + t.c); if (adler0(r) !== b.readUInt32LE(t.q)) throw err('FORGE'); return t.c === t.u ? r : lzo(r, t.u); };
const rama = (b, B, de, n) => { const o = []; let x = 0; for (const t of B.T) { if (x + t.u > de && x < de + n) { const s = suelta(b, t); o.push(s.subarray(Math.max(0, de - x), Math.min(t.u, de + n - x))); } x += t.u; } return Buffer.concat(o); };
/** Vuelve a montar un bloque: los trozos que no cambian se copian tal cual */
function monta(b, B, cambios) { // cambios: Map(numero de trozo, contenido)
  const cab = Buffer.alloc(17 + B.T.length * 4); B.cab.copy(cab); cab.writeUInt16LE(B.T.length, 15); const o = [cab];
  B.T.forEach((t, i) => { const n = cambios.get(i); cab.writeUInt16LE(t.u, 17 + i * 4); if (n) { cab.writeUInt16LE(n.length, 19 + i * 4); const s = Buffer.alloc(4); s.writeUInt32LE(adler0(n)); o.push(s, n); } else { cab.writeUInt16LE(t.c, 19 + i * 4); o.push(b.subarray(t.q, t.q + 4 + t.c)); } }); return Buffer.concat(o);
}
/** Un bloque nuevo a partir de su contenido: conserva los trozos del principio que no cambian y escribe el resto tal cual, de 32 en 32 KB */
function rehace(b, B, datos, desde) {
  const k = Math.floor(desde / TROZO); const o = []; const F = []; for (let i = 0; i < k; i++) { const t = B.T[i]; F.push([t.u, t.c]); o.push(b.subarray(t.q, t.q + 4 + t.c)); } const n = Math.ceil(datos.length / TROZO); if (n > 65535) throw err('FORGE');
  for (let i = k; i < n; i++) { const r = datos.subarray(i * TROZO, (i + 1) * TROZO); const c = Buffer.alloc(4); c.writeUInt32LE(adler0(r)); F.push([r.length, r.length]); o.push(c, r); } const cab = Buffer.alloc(17 + F.length * 4); B.cab.copy(cab); cab.writeUInt16LE(F.length, 15); F.forEach(([u, c], i) => { cab.writeUInt16LE(u, 17 + i * 4); cab.writeUInt16LE(c, 19 + i * 4); }); return Buffer.concat([cab, ...o]);
}
function paquete(b) { const p = b.indexOf(MAGIA); if (p < 0 || p > 64) throw err('FORGE'); const A = bloque(b, p); const D = bloque(b, A.fin); const l = Buffer.concat(A.T.map((t) => suelta(b, t))); const n = l.readUInt16LE(0); const R = []; let x = 0; for (let i = 0; i < n; i++) { const s = l.readUInt32LE(2 + i * 14 + 8); R.push({ id: l.readBigUInt64LE(2 + i * 14), pos: x, n: s }); x += s; } if (x !== D.T.reduce((a, t) => a + t.u, 0)) throw err('FORGE'); return { A, D, R, l }; }
const nombre = (r) => { const n = r.readUInt32LE(8); return { n, t: r.toString('latin1', 12, 12 + n) }; };
/** El paquete con unos recursos cambiados. nuevos: [{ indice, nombre, datos }]. Si alguno mide distinto se vuelve a montar desde ahi. */
function cambia(b, nuevos) {
  const { A, D, R, l } = paquete(b); const m = new Map(); const L = []; let igual = true;
  for (const v of nuevos) {
    const cabe = (q) => q && nombre(rama(b, D, q.pos, Math.min(q.n, 12 + 200))).t === v.nombre; let k = v.indice; if (!cabe(R[k])) { k = -1; for (let d = 1; d < 400 && k < 0; d++) k = [v.indice - d, v.indice + d].find((x) => cabe(R[x])) ?? -1; } if (k < 0) throw err('OTRA_VERSION');
    const r = R[k]; const viejo = rama(b, D, r.pos, r.n); const h = 12 + nombre(viejo).n; if (viejo.compare(v.datos, 1, 11, h + 1, h + 11)) throw err('OTRA_VERSION'); const nuevo = Buffer.concat([viejo.subarray(0, h), v.datos]); nuevo.writeUInt32LE(v.datos.length - 1, 4); if (nuevo.length !== r.n) igual = false; const ya = L.findIndex((x) => x.k === k); if (ya >= 0) L.splice(ya, 1); L.push({ k, r, nuevo });
  }
  if (igual) {
    for (const { r, nuevo } of L) { let x = 0; const de = r.pos; const a = de + nuevo.length; D.T.forEach((t, i) => { if (x + t.u > de && x < a) { const s = m.get(i) || Buffer.from(suelta(b, t)); const i0 = Math.max(de, x); const i1 = Math.min(a, x + t.u); nuevo.copy(s, i0 - x, i0 - de, i1 - de); m.set(i, s); } x += t.u; }); }
    return Buffer.concat([b.subarray(0, D.p), monta(b, D, m), b.subarray(D.fin)]);
  }
  L.sort((x, y) => x.k - y.k); const todo = rama(b, D, 0, Infinity); const o = []; let x = 0; const t = Buffer.from(l); for (const { k, r, nuevo } of L) { o.push(todo.subarray(x, r.pos), nuevo); x = r.pos + r.n; t.writeUInt32LE(nuevo.length, 2 + k * 14 + 8); } o.push(todo.subarray(x));
  return Buffer.concat([b.subarray(0, A.p), rehace(b, A, t, 0), rehace(b, D, Buffer.concat(o), L[0].r.pos), b.subarray(D.fin)]);
}
/** Lista de cambios de una carpeta con la forma X.forge/49_-_Nombre.data/123_-_Recurso.Tipo */
function deCarpeta(dir) {
  const o = {}; for (const f of fs.readdirSync(dir, { recursive: true }).map(String)) { const m = /(?:^|[\\/])([\w-]+\.forge)[\\/](\d+)_-_([^\\/]+)\.data[\\/](\d+)_-_([^\\/]+)\.\w+$/i.exec(f); if (!m) continue; const k = `${m[1]}|${m[2]}|${m[3]}`; (o[k] = o[k] || { forge: m[1], entrada: Number(m[2]), paquete: m[3], recursos: [] }).recursos.push({ indice: Number(m[4]), nombre: m[5], datos: fs.readFileSync(path.join(dir, f)) }); } return Object.values(o);
}
/** Aplica y devuelve lo necesario para deshacer: { largo, filas: [[posicion, bytes en hexadecimal]] } */
function aplica(archivo, lista) {
  const fd = fs.openSync(archivo, 'r+'); const largo = fs.fstatSync(fd).size; const filas = [];
  try {
    const I = indice(fd); const listo = lista.map((c) => { const e = I.L[c.entrada]; if (!e) throw err('OTRA_VERSION'); const fila = I.nom + c.entrada * FILA; if (lee(fd, fila, 4).readUInt32LE() !== e.n || !lee(fd, fila + 0x2c, 128).toString('latin1').startsWith(`${c.paquete}\0`)) throw err('OTRA_VERSION'); return { c, fila, b: cambia(lee(fd, e.pos, e.n), c.recursos) }; });
    let fin = Math.ceil(largo / 16) * 16;
    for (const { c, fila, b } of listo) { const t = I.tab + c.entrada * 20; filas.push([t, lee(fd, t, 20).toString('hex')], [fila, lee(fd, fila, 4).toString('hex')]); fs.writeSync(fd, b, 0, b.length, fin); c.a = { fin, n: b.length, t, fila }; fin += b.length; }
    fs.fsyncSync(fd); for (const { c } of listo) { const x = Buffer.alloc(8); x.writeBigUInt64LE(BigInt(c.a.fin)); const n = Buffer.alloc(4); n.writeUInt32LE(c.a.n); fs.writeSync(fd, x, 0, 8, c.a.t); fs.writeSync(fd, n, 0, 4, c.a.t + 16); fs.writeSync(fd, n, 0, 4, c.a.fila); } return { largo, filas };
  } catch (e) { for (const [p, h] of filas) { const x = Buffer.from(h, 'hex'); fs.writeSync(fd, x, 0, x.length, p); } fs.ftruncateSync(fd, largo); throw e; } finally { fs.closeSync(fd); }
}
function deshace(archivo, { largo, filas }) { const fd = fs.openSync(archivo, 'r+'); try { for (const [p, h] of filas) { const x = Buffer.from(h, 'hex'); fs.writeSync(fd, x, 0, x.length, p); } fs.fsyncSync(fd); fs.ftruncateSync(fd, largo); } finally { fs.closeSync(fd); } }
module.exports = { aplica, deshace, deCarpeta, paquete, indice, lzo, adler0, rama, nombre };
