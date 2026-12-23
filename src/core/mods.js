'use strict';
/*
 * Parches de juego que se ponen y se quitan desde la ventana: complementos, ajustes del juego y videos de inicio. El catalogo
 * (parches/mods.json) es solo datos y se actualiza desde GitHub; cada archivo se baja de una publicacion de este repositorio y
 * se comprueba con su SHA-256. Nunca se toca el .exe. Lo que habia se guarda en _latinizalo/mods.json para deshacerlo.
 */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path'); const crypto = require('node:crypto');
const RAIZ = 'https://github.com/RFC12/Latinizalo/releases/download/'; const raiz = () => process.env.LATINIZALO_MODS || RAIZ; const APAGADO = '.apagado';
const err = (m, code) => Object.assign(new Error(m), { code }); const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const rel = (p) => typeof p === 'string' && p && /^[\w .'()/-]+$/.test(p) && !p.startsWith('/') && !p.split('/').some((x) => !x || x === '..' || x === '.');
const hex = (h) => /^[0-9a-f]{64}$/.test(h); const cinco = (t) => Array.isArray(t) && t.length === 5 && t.every((x) => typeof x === 'string' && x);
function validar(c) {
  const mal = (m) => err(m, 'CATALOGO'); if (!c || !Array.isArray(c.mods)) throw mal('Lista de parches mal formada'); const ids = new Set();
  for (const m of c.mods) {
    if (!/^[a-z0-9-]+$/.test(m.id) || ids.has(m.id) || !/^\d+\.\d+\.\d+$/.test(m.version) || !cinco(m.nombre) || !cinco(m.texto) || !m.juego || !rel(m.juego.exe) || !/\.exe$/i.test(m.juego.exe) || (m.juego.marca && !rel(m.juego.marca))) throw mal('Parche mal formado'); ids.add(m.id);
    if (m.publicacion && !/^[\w.-]+$/.test(m.publicacion)) throw mal('Publicación no permitida');
    for (const a of m.archivos || []) if (!rel(a.r) || !/\.(asi|ini|dll|jpg)$/i.test(a.r) || !/^[\w.-]+$/.test(a.a) || !hex(a.h) || !(a.antes || []).every(hex) || (/\.dll$/i.test(a.r) && !a.cargador)) throw mal('Archivo no permitido');
    for (const g of m.ajustes || []) if (!['juego', 'documentos'].includes(g.en) || !rel(g.r) || !/\.ini$/i.test(g.r) || !Object.entries(g.claves).every(([k, v]) => /^\w+$/.test(k) && /^(\w+|\{(ancho|alto|hz)\})$/.test(v))) throw mal('Ajuste no permitido');
    if (![...(m.apagar || []), ...(m.choca || []), ...(m.restos || [])].every(rel) || !(m.apagar || []).every((x) => /\.(bik|bk2|webm|wmv|mp4)$/i.test(x)) || !(m.restos || []).every((x) => /\.(log|journal)$/i.test(x))) throw mal('Archivo no permitido');
  } return c;
}
const ficha = (dir) => path.join(dir, '_latinizalo', 'mods.json'); const leer = (dir) => { try { return JSON.parse(fs.readFileSync(ficha(dir), 'utf8')); } catch (_) { return {}; } };
async function guardar(dir, s) { if (!Object.keys(s).length) { await fsp.rm(ficha(dir), { force: true }); await fsp.rmdir(path.dirname(ficha(dir))).catch(() => {}); return; } await fsp.mkdir(path.dirname(ficha(dir)), { recursive: true }); await fsp.writeFile(ficha(dir), JSON.stringify(s, null, 1)); }
const lee = (f) => fsp.readFile(f).catch((e) => { if (e.code === 'ENOENT') return null; throw e; });
async function abierto(f) { try { await (await fsp.open(f, 'r+')).close(); return false; } catch (e) { if (['EBUSY', 'EPERM', 'EACCES'].includes(e.code)) return true; throw e; } }
const delJuego = (cat, dir) => (cat ? cat.mods : []).filter((m) => fs.existsSync(path.join(dir, m.juego.exe)) && (!m.juego.marca || fs.existsSync(path.join(dir, m.juego.marca))));
const donde = (g, dir, docs) => path.join(g.en === 'juego' ? dir : docs, g.r);
const valor = (t, k) => { const m = new RegExp(`^${k}[ \\t]*=[ \\t]*([^\\r\\n]*)`, 'm').exec(t); return m ? m[1].trim() : null; };
const claves = (g, p) => Object.fromEntries(Object.entries(g.claves).map(([k, v]) => [k, v === '{ancho}' ? String(p.ancho) : v === '{alto}' ? String(p.alto) : v === '{hz}' ? String(p.hz) : v]));
/** Cambia solo las claves que el juego ya tiene. Si el archivo es de solo lectura, se queda igual. */
async function escribe(f, c) {
  const o = await fsp.readFile(f, 'latin1'); let t = o; const antes = {};
  for (const [k, v] of Object.entries(c)) { const a = valor(t, k); if (a === null || a.toLowerCase() === String(v).toLowerCase()) continue; antes[k] = a; t = t.replace(new RegExp(`^(${k}[ \\t]*=[ \\t]*)[^\\r\\n]*`, 'm'), (_, x) => x + v); }
  if (t !== o) { const modo = (await fsp.stat(f)).mode; await fsp.chmod(f, 0o666); try { await fsp.writeFile(f, t, 'latin1'); } finally { await fsp.chmod(f, modo); } } return antes;
}
const esCargador = (b) => b.includes('Ultimate ASI Loader') || b.includes(Buffer.from('Ultimate-ASI-Loader', 'utf16le'));

async function uno(m, dir, docs, p) {
  const s = leer(dir)[m.id]; let hay = 0; let faltan = 0; let viejo = false; let otro = null; const A = m.archivos || [];
  for (const a of A) { const b = await lee(path.join(dir, a.r)); if (!b) { faltan++; continue; } const h = sha(b); if (a.cargador) { if (h !== a.h && !esCargador(b)) otro = a.r; } else { hay++; if (!/\.(ini|jpg)$/i.test(a.r) && h !== a.h) viejo = true; } }
  for (const c of m.choca || []) if (fs.existsSync(path.join(dir, c))) otro = c;
  let enc = 0; let apa = 0; for (const v of m.apagar || []) { if (fs.existsSync(path.join(dir, v))) enc++; if (fs.existsSync(path.join(dir, v) + APAGADO)) apa++; }
  let mal = 0; let sinAjustes = false; for (const g of m.ajustes || []) { const t = await lee(donde(g, dir, docs)); if (!t) { if (g.en === 'documentos') sinAjustes = true; continue; } const x = t.toString('latin1'); for (const [k, v] of Object.entries(claves(g, p))) { const y = valor(x, k); if (y !== null && y.toLowerCase() !== v.toLowerCase()) mal++; } }
  const soloAjustes = !A.length && !(m.apagar || []).length; const puesto = soloAjustes ? !!s : A.length ? hay > 0 : apa > 0; let e = 'falta';
  if (otro && !puesto) e = 'choca'; else if (puesto) e = faltan || enc ? 'reparar' : viejo || (s && s.version !== m.version) ? 'actualizar' : 'puesto';
  if (e === 'falta' && !A.length && (m.apagar || []).length && !enc) return null;
  return { id: m.id, version: m.version, nombre: m.nombre, texto: m.texto, estado: e, otro, sinAjustes: sinAjustes && !!m.exigeAjustes, cambiado: puesto && mal > 0, auto: !!m.auto };
}
async function estado(cat, dir, docs, p) { const r = []; for (const m of delJuego(cat, dir)) { const e = await uno(m, dir, docs, p); if (e) r.push(e); } return r; }
const busca = (cat, dir, id) => { const m = delJuego(cat, dir).find((x) => x.id === id); if (!m) throw err('Ese parche no es para este juego.', 'NADA'); return m; };

async function poner(cat, dir, docs, p, id) {
  const m = busca(cat, dir, id); const e = await uno(m, dir, docs, p); if (!e || e.estado === 'choca') throw err('Ya hay un mod parecido en este juego. Quítalo antes de poner este.', 'OTRO');
  if (await abierto(path.join(dir, m.juego.exe))) throw err('Cierra el juego y vuelve a intentarlo.', 'OCUPADO'); if (e.sinAjustes && m.exigeAjustes) throw err('Abre el juego una vez para que cree sus ajustes.', 'SIN_AJUSTES');
  const bajar = [];
  for (const a of m.archivos || []) {
    const b = await lee(path.join(dir, a.r)); if (b && (a.cargador || /\.(ini|jpg)$/i.test(a.r) || sha(b) === a.h)) continue;
    const suyo = process.env.LATINIZALO_PARTES ? await lee(path.join(process.env.LATINIZALO_PARTES, a.a)) : null; if (suyo && sha(suyo) === a.h) { bajar.push([a, suyo]); continue; } // la edicion de un solo juego trae los archivos dentro
    const r = await fetch(`${raiz()}${m.publicacion}/${a.a}`, { signal: AbortSignal.timeout(180000) }).catch(() => null); if (!r || !r.ok) throw err('No pude descargar el parche. Revisa tu conexión.', 'RED');
    const d = Buffer.from(await r.arrayBuffer()); if (sha(d) !== a.h) throw err('La descarga no coincide con la publicación. No cambié nada.', 'DAÑADO'); bajar.push([a, d]);
  }
  const todo = leer(dir); const s = todo[id] || { ajustes: {} }; s.version = m.version; s.ajustes = s.ajustes || {}; todo[id] = s; await guardar(dir, todo);
  for (const [a, d] of bajar) { const f = path.join(dir, a.r); await fsp.mkdir(path.dirname(f), { recursive: true }); await fsp.writeFile(f, d); }
  for (const v of m.apagar || []) { const f = path.join(dir, v); if (!fs.existsSync(f)) continue; await fsp.rm(f + APAGADO, { force: true }); await fsp.rename(f, f + APAGADO); }
  for (const g of m.ajustes || []) { const f = donde(g, dir, docs); if (!fs.existsSync(f)) continue; const k = `${g.en}:${g.r}`; s.ajustes[k] = { ...await escribe(f, claves(g, p)), ...(s.ajustes[k] || {}) }; }
  await guardar(dir, todo); return { hecho: true };
}
async function quitar(cat, dir, docs, id) {
  const m = busca(cat, dir, id); if (await abierto(path.join(dir, m.juego.exe))) throw err('Cierra el juego y vuelve a intentarlo.', 'OCUPADO'); const todo = leer(dir); const s = todo[id];
  for (const g of m.ajustes || []) { const v = s && s.ajustes && s.ajustes[`${g.en}:${g.r}`]; const f = donde(g, dir, docs); if (v && fs.existsSync(f)) await escribe(f, v); }
  for (const v of m.apagar || []) { const f = path.join(dir, v); if (!fs.existsSync(f + APAGADO)) continue; if (fs.existsSync(f)) await fsp.rm(f + APAGADO); else await fsp.rename(f + APAGADO, f); }
  const A = m.archivos || []; const carp = new Set(); for (const a of A) if (!a.cargador) { await fsp.rm(path.join(dir, a.r), { force: true }); carp.add(path.dirname(path.join(dir, a.r))); } for (const r of m.restos || []) await fsp.rm(path.join(dir, r), { force: true });
  // el cargador es comun: solo se quita si es el nuestro y ya no queda ningun complemento
  for (const a of A) if (a.cargador) { const d = path.dirname(path.join(dir, a.r)); let quedan = false; for (const x of [d, path.join(d, 'plugins'), path.join(d, 'scripts'), path.join(d, 'update')]) try { if ((await fsp.readdir(x)).some((n) => /\.asi$/i.test(n))) quedan = true; } catch (_) { /* no existe */ } const b = await lee(path.join(dir, a.r)); if (!quedan && b && [a.h, ...(a.antes || [])].includes(sha(b))) await fsp.rm(path.join(dir, a.r)); }
  for (const c of carp) if (path.resolve(c) !== path.resolve(dir)) await fsp.rmdir(c).catch(() => {}); delete todo[id]; await guardar(dir, todo); return { hecho: true };
}
module.exports = { validar, estado, poner, quitar };
