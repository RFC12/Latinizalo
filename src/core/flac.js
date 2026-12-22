'use strict';
/* WAV a FLAC (sin perdida, 16 bits, bloques de 1024 como los del juego) y lectura de la cabecera FLAC. */
const BLOQUE = 1024;
const crc8 = (b) => { let c = 0; for (const x of b) { c ^= x; for (let i = 0; i < 8; i++) c = c & 128 ? ((c << 1) ^ 7) & 255 : (c << 1) & 255; } return c; };
const T16 = Array.from({ length: 256 }, (_, i) => { let c = i << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x8005) & 0xffff : (c << 1) & 0xffff; return c; });
const crc16 = (b) => { let c = 0; for (const x of b) c = ((c << 8) & 0xffff) ^ T16[(c >> 8) ^ x]; return c; };

class Bits {
  constructor() { this.b = []; this.a = 0; this.n = 0; }
  put(v, n) { for (let i = n - 1; i >= 0; i--) { this.a = (this.a << 1) | (Math.floor(v / 2 ** i) & 1); if (++this.n === 8) { this.b.push(this.a); this.a = 0; this.n = 0; } } }
  uno(q) { while (q-- > 0) this.put(0, 1); this.put(1, 1); }
  fin() { while (this.n) this.put(0, 1); }
}

function info(b) {
  if (b.length < 42 || b.toString('latin1', 0, 4) !== 'fLaC' || (b[4] & 127) !== 0) return null;
  const v = b.readBigUInt64BE(18);
  const rate = Number(v >> 44n);
  return { rate, canales: Number((v >> 41n) & 7n) + 1, bits: Number((v >> 36n) & 31n) + 1, muestras: Number(v & 0xfffffffffn), bloque: b.readUInt16BE(10) };
}

function leerWav(b) {
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WAVE') throw new Error('No es un WAV');
  let f = null;
  for (let q = 12; q + 8 <= b.length;) {
    const id = b.toString('latin1', q, q + 4); const n = b.readUInt32LE(q + 4); const p = q + 8;
    if (id === 'fmt ') f = { tipo: b.readUInt16LE(p), canales: b.readUInt16LE(p + 2), rate: b.readUInt32LE(p + 4), bits: b.readUInt16LE(p + 14) };
    else if (id === 'data') {
      if (!f || ![1, 0xfffe].includes(f.tipo) || f.bits !== 16) throw new Error('El WAV debe ser PCM de 16 bits');
      const m = Math.floor(Math.min(n, b.length - p) / 2 / f.canales); const c = Array.from({ length: f.canales }, () => new Int32Array(m));
      for (let i = 0; i < m; i++) for (let k = 0; k < f.canales; k++) c[k][i] = b.readInt16LE(p + (i * f.canales + k) * 2);
      return { rate: f.rate, canales: c };
    }
    q = p + n + (n & 1);
  }
  throw new Error('El WAV no tiene audio');
}

function subtrama(w, x) {
  if (x.every((v) => v === x[0])) { w.put(0, 8); w.put(x[0] & 0xffff, 16); return; }
  let mejor = null;
  for (let ord = 0; ord <= 3 && ord < x.length; ord++) {
    const r = new Array(x.length - ord); let s = 0;
    for (let i = ord; i < x.length; i++) {
      const v = ord === 0 ? x[i] : ord === 1 ? x[i] - x[i - 1] : ord === 2 ? x[i] - 2 * x[i - 1] + x[i - 2] : x[i] - 3 * x[i - 1] + 3 * x[i - 2] - x[i - 3];
      const z = v < 0 ? -2 * v - 1 : 2 * v; r[i - ord] = z; s += z;
    }
    if (!mejor || s < mejor.s) mejor = { ord, r, s };
  }
  const { ord, r } = mejor; let k = 0; let costo = Infinity;
  for (let j = 0; j < 15; j++) { let c = r.length * (j + 1); for (const z of r) c += Math.floor(z / 2 ** j); if (c < costo) { costo = c; k = j; } }
  if (costo >= x.length * 16) { w.put(2, 8); for (const v of x) w.put(v & 0xffff, 16); return; } // tal cual
  w.put((8 | ord) << 1, 8); for (let i = 0; i < ord; i++) w.put(x[i] & 0xffff, 16);
  w.put(0, 6); w.put(k, 4);
  for (const z of r) { w.uno(Math.floor(z / 2 ** k)); if (k) w.put(z % 2 ** k, k); }
}

/** { rate, canales: [Int32Array...] } -> Buffer FLAC de al menos `minimo` bytes (se rellena en los metadatos). */
function codificar({ rate, canales }, { minimo = 0 } = {}) {
  const total = canales[0].length; const tramas = [];
  for (let n = 0, i = 0; i < total; n++, i += BLOQUE) {
    const m = Math.min(BLOQUE, total - i); const w = new Bits();
    w.put(0xfff8, 16); w.put(m === 1024 ? 10 : 7, 4); w.put(0, 4); w.put(canales.length - 1, 4); w.put(4, 3); w.put(0, 1);
    if (n < 0x80) w.put(n, 8); else { const p = []; let v = n; while (v >= 2 ** (6 - p.length)) { p.unshift(0x80 | (v & 63)); v = Math.floor(v / 64); } const k = p.length + 1; w.put(((0xff << (8 - k)) & 0xff) | v, 8); for (const x of p) w.put(x, 8); }
    if (m !== 1024) w.put(m - 1, 16);
    w.put(crc8(w.b), 8);
    for (const c of canales) subtrama(w, Array.from(c.subarray(i, i + m)));
    w.fin(); w.put(crc16(w.b), 16); tramas.push(Buffer.from(w.b));
  }
  const cuerpo = Buffer.concat(tramas); const h = Buffer.alloc(42); h.write('fLaC', 0, 'latin1'); h.writeUIntBE(34, 5, 3);
  h.writeUInt16BE(BLOQUE, 8); h.writeUInt16BE(BLOQUE, 10);
  h.writeUIntBE(tramas.length ? Math.min(...tramas.map((t) => t.length)) : 0, 12, 3); h.writeUIntBE(tramas.reduce((a, t) => Math.max(a, t.length), 0), 15, 3);
  h.writeBigUInt64BE((BigInt(rate) << 44n) | (BigInt(canales.length - 1) << 41n) | (15n << 36n) | BigInt(total), 18);
  const pad = Buffer.alloc(4 + Math.max(0, minimo - 46 - cuerpo.length)); pad[0] = 0x81; pad.writeUIntBE(pad.length - 4, 1, 3);
  return Buffer.concat([h, pad, cuerpo]);
}

/** Alarga un FLAC ya hecho metiendo un bloque de relleno tras la cabecera. */
function rellenar(b, minimo) {
  if (b.length >= minimo) return b;
  const n = Math.max(4, minimo - b.length); const pad = Buffer.alloc(n); pad[0] = (b[4] & 128) | 1; pad.writeUIntBE(n - 4, 1, 3);
  const h = Buffer.from(b.subarray(0, 42)); h[4] &= 127;
  return Buffer.concat([h, pad, b.subarray(42)]);
}
module.exports = { info, leerWav, codificar, rellenar };
