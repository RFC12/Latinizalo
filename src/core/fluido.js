'use strict';
/*
 * Fluidez y raton, a partir de lo que paso de verdad en la ultima partida.
 *
 * DLSS 5: su complemento anota cada 600 fotogramas los FPS y los milisegundos de grafica que usa. Con eso se elige la
 * resolucion de trabajo mas alta que llega al objetivo. El coste baja casi con el numero de pixeles.
 * Raton: en juegos de Unreal quita el suavizado y la aceleracion (UInputSettings), que es lo que da sensacion de flotar.
 */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path');
const PASOS = [100, 85, 75, 67, 60];
const mediana = (l) => { const s = [...l].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

/** Mediana de los ultimos tramos medidos. Se saltan los que tuvieron parones largos (cargas, minimizado). */
function medir(texto) {
  const l = []; for (const m of texto.matchAll(/600 frames:.*?frame interval ([\d.]+) ms.*?feed GPU ([\d.]+) ms\/frame.*?worst frame ([\d.]+) ms/g)) if (Number(m[3]) < 400) l.push({ ms: Number(m[1]), gpu: Number(m[2]) });
  const u = l.slice(-12); if (u.length < 4) return null; return { ms: mediana(u.map((x) => x.ms)), gpu: mediana(u.map((x) => x.gpu)), tramos: u.length };
}
/** objetivo: la frecuencia de la pantalla, sin pasar de 90 FPS. */
function decidir({ ms, gpu }, actual, hz) {
  const meta = 1000 / Math.min(90, Math.max(30, hz || 60)); const estima = (r) => ms - gpu + gpu * (r / actual) ** 2; const fps = Math.round(1000 / ms);
  // para subir se pide margen: asi no va cambiando de un dia para otro
  const r = PASOS.find((x) => estima(x) <= meta * (x > actual ? 0.88 : 1.03)) || PASOS[PASOS.length - 1];
  return { resolucion: r, fps, espera: Math.round(1000 / estima(r)), corto: estima(r) > meta * 1.25 };
}

const SEC = '/script/engine.inputsettings'; const CLAVES = ['bEnableMouseSmoothing', 'bViewAccelerationEnabled'];
/** Pone las dos claves en False dentro de su seccion, sin tocar el resto. */
function sinSuavizado(t) {
  const nl = t.includes('\r\n') ? '\r\n' : t.includes('\n') ? '\n' : '\r\n'; const L = t.trim() ? t.split(/\r?\n/) : []; let i = L.findIndex((x) => x.trim().toLowerCase() === `[${SEC}]`);
  if (i < 0) { while (L.length && !L[L.length - 1].trim()) L.pop(); if (L.length) L.push(''); L.push(`[${SEC}]`, ''); i = L.length - 2; }
  let fin = L.findIndex((x, k) => k > i && /^\s*\[/.test(x)); if (fin < 0) fin = L.length;
  for (const k of CLAVES) { const p = L.findIndex((x, n) => n > i && n < fin && x.trim().toLowerCase().startsWith(`${k.toLowerCase()}=`)); if (p >= 0) L[p] = `${k}=False`; else { L.splice(i + 1, 0, `${k}=False`); fin++; } }
  return L.join(nl);
}
const lee = (b) => (b[0] === 0xff && b[1] === 0xfe ? { t: b.subarray(2).toString('utf16le'), u: true } : { t: b.toString('latin1'), u: false });
const escribe = (f, t, u) => fsp.writeFile(f, u ? Buffer.concat([Buffer.from([255, 254]), Buffer.from(t, 'utf16le')]) : Buffer.from(t, 'latin1'));
const ficha = (d, id) => path.join(d, `raton-${String(id).replace(/[^\w-]/g, '_')}.json`); const leeFicha = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { return null; } };

/** gus: el GameUserSettings.ini del juego; Input.ini va al lado. */
async function raton(gus, id, guarda) {
  if (!gus) return { soporte: false }; const f = path.join(path.dirname(gus), 'Input.ini'); const g = leeFicha(ficha(guarda, id)); let t = ''; try { t = lee(await fsp.readFile(f)).t; } catch (e) { if (e.code !== 'ENOENT') return { soporte: false }; }
  return { soporte: true, directo: sinSuavizado(t).trim() === t.trim(), nuestro: !!g, archivo: f };
}
async function ratonPoner(gus, id, guarda) {
  const r = await raton(gus, id, guarda); if (!r.soporte || r.directo) return { hecho: false }; let b = null; try { b = await fsp.readFile(r.archivo); } catch (e) { if (e.code !== 'ENOENT') throw e; } const x = b ? lee(b) : { t: '', u: false };
  if (!r.nuestro) { await fsp.mkdir(guarda, { recursive: true }); await fsp.writeFile(ficha(guarda, id), JSON.stringify({ archivo: r.archivo, antes: b ? b.toString('base64') : null })); }
  await escribe(r.archivo, sinSuavizado(x.t), x.u); return { hecho: true };
}
async function ratonVolver(id, guarda) { const f = ficha(guarda, id); const g = leeFicha(f); if (!g) return { hecho: false }; if (g.antes === null) await fsp.rm(g.archivo, { force: true }); else await fsp.writeFile(g.archivo, Buffer.from(g.antes, 'base64')); await fsp.rm(f, { force: true }); return { hecho: true }; }
module.exports = { medir, decidir, sinSuavizado, raton, ratonPoner, ratonVolver };
