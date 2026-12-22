'use strict';
/* LZ4 (formato de bloque) en JavaScript puro. */
function descomprimir(s, largo) {
  const d = Buffer.allocUnsafe(largo); let i = 0; let o = 0;
  while (i < s.length) {
    const t = s[i++]; let l = t >> 4; let c;
    if (l === 15) do { c = s[i++]; l += c; } while (c === 255);
    if (i + l > s.length || o + l > largo) throw new Error('Bloque LZ4 dañado');
    s.copy(d, o, i, i + l); i += l; o += l;
    if (i >= s.length) break;
    const f = s[i] | (s[i + 1] << 8); i += 2; let m = t & 15;
    if (m === 15) do { c = s[i++]; m += c; } while (c === 255);
    m += 4;
    if (!f || f > o || o + m > largo) throw new Error('Bloque LZ4 dañado');
    for (let k = 0; k < m; k++, o++) d[o] = d[o - f];
  }
  if (o !== largo) throw new Error('Bloque LZ4 dañado');
  return d;
}

function comprimir(s) {
  const n = s.length; const out = Buffer.allocUnsafe(n + Math.ceil(n / 255) + 16); let o = 0;
  const tabla = new Int32Array(1 << 14).fill(-1); let ancla = 0; let i = 0;
  const largo = (v) => { while (v >= 255) { out[o++] = 255; v -= 255; } out[o++] = v; };
  const emitir = (hasta, f, m) => {
    const l = hasta - ancla; const p = o++;
    out[p] = (l < 15 ? l : 15) << 4; if (l >= 15) largo(l - 15);
    s.copy(out, o, ancla, hasta); o += l;
    if (!m) return;
    out[o++] = f & 255; out[o++] = f >> 8;
    const r = m - 4; out[p] |= r < 15 ? r : 15; if (r >= 15) largo(r - 15);
  };
  // el formato exige acabar en literales: ultimos 5 bytes, y ninguna copia empieza en los ultimos 12
  while (i < n - 12) {
    const v = s.readUInt32LE(i); const h = Math.imul(v, 2654435761) >>> 18; const c = tabla[h]; tabla[h] = i;
    if (c < 0 || i - c > 65535 || s.readUInt32LE(c) !== v) { i++; continue; }
    let m = 4; while (i + m < n - 5 && s[c + m] === s[i + m]) m++;
    emitir(i, i - c, m); i += m; ancla = i;
  }
  emitir(n, 0, 0);
  return out.subarray(0, o);
}
module.exports = { comprimir, descomprimir };
