'use strict';
/* Shay's first outfit as a white Templar coat. Nothing from the game is shipped: the design (which part is made of what, colours, trims and crosses) is ours,
 * and the cloth itself is read from the player's own copy when it is installed. Same place in the .forge, same size, and it can be undone. */
const fs = require('node:fs'); const path = require('node:path'); const zlib = require('node:zlib'); const forja = require('./forja');
const FORGE = 'DataPC_extra_chr.forge'; const CUERPO = 'CHR_P_Shay_Assassin_Body_DiffuseMap_PC_Durango_Orbis'; const DETALLES = 'CHR_P_Shay_Assassin_details_DiffuseMap_PC_Durango_Orbis'; const err = (m) => Object.assign(new Error(m), { code: m });
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/* material: colour, colour in the folds, how much of the original relief, limits, stains, weave */
const M = { lana: ['#d9d4c8', '#8d8478', 0.62, 0.45, 1.35, 0.022, 0.02], capa: ['#7d1519', '#30070a', 0.85, 0.45, 1.35, 0.05, 0], forro: ['#8c171b', '#3a0a0d', 0.8, 0.45, 1.35, 0.03, 0.02], camisa: ['#cfc8b8', '#8a7f70', 0.8, 0.45, 1.35, 0.03, 0.012], chaleco: ['#c9bfa9', '#7f7159', 0.85, 0.45, 1.35, 0.03, 0.012], capucha: ['#dcd7cc', '#988e82', 0.8, 0.45, 1.35, 0.02, 0.02], pantalon: ['#3d3a3a', '#1c1a1b', 0.8, 0.45, 1.35, 0.03, 0.02], bota: ['#3a2a22', '#150e0b', 0.9, 0.45, 1.35, 0.04, 0], guante: ['#3b2620', '#130c0a', 0.9, 0.45, 1.35, 0.04, 0], bolsa: ['#5a2f22', '#1e0f0b', 0.95, 0.45, 1.35, 0.04, 0], banda: ['#a3181d', '#4a0b0e', 0.2, 0.6, 1.2, 0.03, 0.02], laton: ['#b08a45', '#4a3517', 0.95, 0.35, 1.6, 0.03, 0], tira: ['#8c171b', '#3a0a0d', 0.9, 0.45, 1.35, 0.03, 0.012] };
const MAT = Object.values(M).map(([c, o, ...n]) => [hex(c), hex(o).map((x) => x * 1.25), ...n]);
const FRANJAS = [[0, 167, '#4b2c20', 0.95], [167, 240, '#8a171b', 0.8], [240, 293, '#b8924d', 0.8], [293, 384, '#8a171b', 0.75], [384, 466, '#d2ccbf', 0.7], [466, 486, '#8a171b', 0.6], [486, 512, '#3b2620', 0.6]];
/** PNG sin entrelazar, de 8 bits */
function png(f) {
  const b = fs.readFileSync(f); let p = 8; let w; let h; let c; const D = []; while (p < b.length) { const n = b.readUInt32BE(p); const t = b.toString('latin1', p + 4, p + 8); const d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); c = { 0: 1, 2: 3, 6: 4 }[d[9]]; } if (t === 'IDAT') D.push(d); p += 12 + n; }
  const z = zlib.inflateSync(Buffer.concat(D)); const l = w * c; const o = Buffer.alloc(l * h); for (let y = 0; y < h; y++) { const t = z[y * (l + 1)]; for (let x = 0; x < l; x++) { const i = y * l + x; const a = x >= c ? o[i - c] : 0; const u = y ? o[i - l] : 0; const q = x >= c && y ? o[i - l - c] : 0; let v = 0; if (t === 1) v = a; else if (t === 2) v = u; else if (t === 3) v = (a + u) >> 1; else if (t === 4) { const e = a + u - q; const A = Math.abs(e - a); const B = Math.abs(e - u); const C = Math.abs(e - q); v = A <= B && A <= C ? a : B <= C ? u : q; } o[i] = z[y * (l + 1) + 1 + x] + v; } } return { w, h, c, d: o };
}
const largo = (w, h) => { let s = 0; for (;;) { s += Math.max(1, (w + 3) >> 2) * Math.max(1, (h + 3) >> 2) * 8; if (w === 1 && h === 1) return s; w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); } };
const de565 = (c) => [((c >> 11) * 255 / 31) | 0, (((c >> 5) & 63) * 255 / 63) | 0, ((c & 31) * 255 / 31) | 0];
/** Luminosidad de una textura BC1 */
function luz(b, w, h) {
  const o = new Float32Array(w * h); const P = [0, 0, 0, 0]; for (let y = 0, i = 0; y < h; y += 4) for (let x = 0; x < w; x += 4, i += 8) { const a = b.readUInt16LE(i); const c = b.readUInt16LE(i + 2); const [A, C] = [a, c].map((k) => { const q = de565(k); return q[0] * 0.299 + q[1] * 0.587 + q[2] * 0.114; }); P[0] = A; P[1] = C; if (a > c) { P[2] = (2 * A + C) / 3; P[3] = (A + 2 * C) / 3; } else { P[2] = (A + C) / 2; P[3] = 0; } let k = b.readUInt32LE(i + 4); for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) { o[(y + v) * w + x + u] = P[k & 3]; k >>>= 2; } } return o;
}
/** Media movil de radio r, tres pasadas: casi gaussiana */
function borra(a, w, h, r) { const t = new Float32Array(Math.max(w, h)); const n = 2 * r + 1; for (let k = 0; k < 3; k++) { for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[x] = s / n; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } for (let x = 0; x < w; x++) a[y * w + x] = t[x]; } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += a[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { t[y] = s / n; s += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x]; } for (let y = 0; y < h; y++) a[y * w + x] = t[y]; } } return a; }
/** Suaviza el grano de la compresion sin perder los pliegues */
function suaviza(l, w, h) { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = l[y * w + x]; let s = 0; let k = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const e = l[Math.min(h - 1, Math.max(0, y + v)) * w + Math.min(w - 1, Math.max(0, x + u))]; const d = (e - c) / 14; const q = 1 / (1 + d * d * 1.6 + (u * u + v * v) * 0.12); s += e * q; k += q; } o[y * w + x] = s / k; } return o; }
const azar = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const ruido = (x, y, e, s) => { const X = x / e; const Y = y / e; const i = Math.floor(X); const j = Math.floor(Y); let f = X - i; let g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (azar(i, j, s) * (1 - f) + azar(i + 1, j, s) * f) * (1 - g) + (azar(i, j + 1, s) * (1 - f) + azar(i + 1, j + 1, s) * f) * g; };
const ent = (v, a, b) => (v < a ? a : v > b ? b : v);
function cuerpo(bc) {
  const W = 2048; const m = png(path.join(__dirname, 'traje', 'traje-mat.png')); const c = png(path.join(__dirname, 'traje', 'traje-capa.png')); if (m.w !== W || c.w !== W || c.c !== 4) throw err('FORGE'); const l = suaviza(luz(bc, W, W), W, W); const Q = 512; const med = [];
  for (let k = 1; k <= MAT.length; k++) { const a = new Float32Array(Q * Q); const p = new Float32Array(Q * Q); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (m.d[y * W + x] === k) { const i = (y >> 2) * Q + (x >> 2); a[i] += l[y * W + x]; p[i] += 1; } borra(a, Q, Q, 14); borra(p, Q, Q, 14); for (let i = 0; i < a.length; i++) a[i] = p[i] > 1e-3 ? a[i] / p[i] : 0; med[k] = a; }
  const o = new Uint8Array(W * W * 3); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; const k = m.d[i]; if (!k) continue; const [col, osc, det, a0, a1, man, tra] = MAT[k - 1]; const fx = Math.min(Q - 1.001, x / 4); const fy = Math.min(Q - 1.001, y / 4); const ix = fx | 0; const iy = fy | 0; const u = fx - ix; const v = fy - iy; const A = med[k]; const z = iy * Q + ix; const me = (A[z] * (1 - u) + A[z + 1] * u) * (1 - v) + (A[z + Q] * (1 - u) + A[z + Q + 1] * u) * v;
    const q = (l[i] + 2) / (me + 2); const n = (ruido(x, y, 16, 3) + 0.5 * ruido(x, y, 32, 5) + 0.3 * ruido(x, y, 64, 7) - 0.9) * 5; const r = ent(ent(q, 0.15, 2.2) ** det, a0, a1) * (1 + man * ent(n, -2, 2)) * (1 + tra * Math.sin(x * 1.54 + y * 0.7) * Math.sin(y * 1.6)); const s = ent((1 - r) * 2.2, 0, 1);
    const al = c.d[i * 4 + 3] / 255; const rc = ent(q, 0.4, 1.4) ** 0.65 * (1 + 0.03 * Math.sin((x + y) * 1.1)); for (let j = 0; j < 3; j++) { const b = (col[j] * (1 - s) + osc[j] * s) * r; o[i * 3 + j] = ent(b * (1 - al) + c.d[i * 4 + j] * rc * al, 0, 255); }
  } return o;
}
function detalles(bc) { const W = 512; const l = luz(bc, W, W); const o = new Uint8Array(W * W * 3); for (const [a, b, c, det] of FRANJAS) { let s = 0; for (let y = 0; y < W; y++) for (let x = a; x < b; x++) s += l[y * W + x]; s /= W * (b - a); const k = hex(c); for (let y = 0; y < W; y++) for (let x = a; x < b; x++) { const r = ent((l[y * W + x] + 2) / (s + 2), 0.25, 1.6) ** det; for (let j = 0; j < 3; j++) o[(y * W + x) * 3 + j] = ent(k[j] * r, 0, 255); } } return o; }
const mitad = (a, w, h) => { const W = Math.max(1, w >> 1); const H = Math.max(1, h >> 1); const o = new Uint8Array(W * H * 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let j = 0; j < 3; j++) { const X = Math.min(w - 1, x * 2 + 1); const Y = Math.min(h - 1, y * 2 + 1); o[(y * W + x) * 3 + j] = (a[(y * 2 * w + x * 2) * 3 + j] + a[(y * 2 * w + X) * 3 + j] + a[(Y * w + x * 2) * 3 + j] + a[(Y * w + X) * 3 + j] + 2) >> 2; } return o; };
/** BC1 por el eje de mayor variacion de cada bloque, con sus niveles mas pequenos */
function bc1(a, w, h) {
  const o = Buffer.alloc(largo(w, h)); let p = 0; const B = new Float32Array(48);
  for (;;) {
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4, p += 8) {
      let mr = 0; let mg = 0; let mb = 0; for (let i = 0; i < 16; i++) { const k = (Math.min(h - 1, y + (i >> 2)) * w + Math.min(w - 1, x + (i & 3))) * 3; mr += B[i * 3] = a[k]; mg += B[i * 3 + 1] = a[k + 1]; mb += B[i * 3 + 2] = a[k + 2]; } mr /= 16; mg /= 16; mb /= 16;
      let rr = 0; let rg = 0; let rb = 0; let gg = 0; let gb = 0; let bb = 0; for (let i = 0; i < 48; i += 3) { const r = B[i] - mr; const g = B[i + 1] - mg; const b = B[i + 2] - mb; rr += r * r; rg += r * g; rb += r * b; gg += g * g; gb += g * b; bb += b * b; } let vx = 1; let vy = 1; let vz = 1; for (let k = 0; k < 5; k++) { const X = rr * vx + rg * vy + rb * vz; const Y = rg * vx + gg * vy + gb * vz; const Z = rb * vx + gb * vy + bb * vz; const n = Math.hypot(X, Y, Z) || 1; vx = X / n; vy = Y / n; vz = Z / n; }
      let lo = 1e9; let hi = -1e9; for (let i = 0; i < 48; i += 3) { const d = (B[i] - mr) * vx + (B[i + 1] - mg) * vy + (B[i + 2] - mb) * vz; if (d < lo) lo = d; if (d > hi) hi = d; } const e = (hi - lo) / 16; hi -= e; lo += e; const q = (d) => (Math.round(ent(mr + vx * d, 0, 255) * 31 / 255) << 11) | (Math.round(ent(mg + vy * d, 0, 255) * 63 / 255) << 5) | Math.round(ent(mb + vz * d, 0, 255) * 31 / 255);
      let c0 = q(hi); let c1 = q(lo); if (c0 < c1) [c0, c1] = [c1, c0]; o.writeUInt16LE(c0, p); o.writeUInt16LE(c1, p + 2); if (c0 === c1) continue; const A = de565(c0); const C = de565(c1); const dx = A[0] - C[0]; const dy = A[1] - C[1]; const dz = A[2] - C[2]; const n = dx * dx + dy * dy + dz * dz; let v = 0; for (let i = 15; i >= 0; i--) { const t = ((B[i * 3] - C[0]) * dx + (B[i * 3 + 1] - C[1]) * dy + (B[i * 3 + 2] - C[2]) * dz) / n * 3; const k = t < 0.5 ? 1 : t < 1.5 ? 3 : t < 2.5 ? 2 : 0; v = v * 4 + k; } o.writeUInt32LE(v, p + 4);
    }
    if (w === 1 && h === 1) return o; a = mitad(a, w, h); w = Math.max(1, w >> 1); h = Math.max(1, h >> 1);
  }
}
/** Donde empieza la imagen dentro del recurso: justo despues de su tamano */
function donde(b, w, h) { const n = largo(w, h); for (let k = 12 + b.readUInt32LE(8); k < 500; k++) { const v = b.readUInt32LE(k); if (v >= n && v <= b.length - k - 4 && v < n + 64) return k + 4; } throw err('OTRA_VERSION'); }
/** Los recursos cambiados, en la forma que pide forja.aplica. archivo: el .forge ORIGINAL del jugador */
function hace(archivo) {
  const fd = fs.openSync(archivo, 'r'); try {
    const I = forja.indice(fd); const N = Buffer.alloc(I.L.length * 0xc0); fs.readSync(fd, N, 0, N.length, I.nom);
    return [[CUERPO, 2048, cuerpo], [DETALLES, 512, detalles]].map(([n, w, f]) => { let i = 0; while (i < I.L.length && !N.toString('latin1', i * 0xc0 + 0x2c, i * 0xc0 + 0xac).startsWith(`${n}\0`)) i++; if (i === I.L.length) throw err('OTRA_VERSION'); const e = I.L[i]; const b = Buffer.alloc(e.n); fs.readSync(fd, b, 0, e.n, e.pos); const { D, R } = forja.paquete(b); const r = Buffer.from(forja.rama(b, D, R[0].pos, R[0].n)); const o = donde(r, w, w); bc1(f(r.subarray(o)), w, w).copy(r, o); const h = 12 + r.readUInt32LE(8); return { forge: FORGE, entrada: i, paquete: n, recursos: [{ indice: 0, nombre: r.toString('latin1', 12, h), datos: r.subarray(h) }] }; });
  } finally { fs.closeSync(fd); }
}
/** Lo mismo en otro hilo, para que la ventana siga viva */
const aparte = (archivo) => new Promise((ok, no) => { const { Worker } = require('node:worker_threads'); const w = new Worker(__filename, { workerData: { archivo } }); w.once('message', (r) => (r.error ? no(err(r.error)) : ok(r.lista.map((x) => ({ ...x, recursos: x.recursos.map((y) => ({ ...y, datos: Buffer.from(y.datos) })) }))))); w.once('error', no); });
{ const { isMainThread, parentPort, workerData } = require('node:worker_threads'); if (!isMainThread && workerData && workerData.archivo) { try { parentPort.postMessage({ lista: hace(workerData.archivo) }); } catch (e) { parentPort.postMessage({ error: e.code || e.message }); } } }
module.exports = { aparte, FORGE, hace, cuerpo, detalles, bc1, luz, donde, png };
