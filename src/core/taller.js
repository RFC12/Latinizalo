'use strict';
/* Aplica, comprueba, repara y deshace parches. Todo queda anotado en <juego>/_latinizalo con los originales. */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path'); const { spawn } = require('node:child_process');
const steam = require('./steam'); const fuentes = require('./fuentes'); const codaw = require('./motores/codaw'); const { cmp } = require('./catalogo');
const CARPETA = '_latinizalo';
const err = (m, code) => Object.assign(new Error(m), { code });
const dentro = (d, r) => { const b = path.resolve(d); const p = path.resolve(b, r); if (!p.startsWith(b + path.sep)) throw err('Ruta fuera del juego', 'RUTA'); return p; };
const mfRuta = (d) => path.join(d, CARPETA, 'parche.json');
const leerMf = (d) => { try { return JSON.parse(fs.readFileSync(mfRuta(d), 'utf8')); } catch (_) { return null; } };
const guardar = (d, m) => { fs.mkdirSync(path.join(d, CARPETA), { recursive: true }); fs.writeFileSync(`${mfRuta(d)}.tmp`, JSON.stringify(m, null, 1)); fs.renameSync(`${mfRuta(d)}.tmp`, mfRuta(d)); };
const claro = (e) => (['EBUSY', 'EPERM', 'EACCES'].includes(e.code) ? err('Windows no deja cambiar los archivos. Cierra el juego y vuelve a intentarlo.', 'OCUPADO') : e.code === 'ENOSPC' ? err('No queda espacio en el disco del juego.', 'ESPACIO') : e);
const base = (r) => String(r).replace(/\\/g, '/').split('/').pop();

function estado(p, dir) {
  const m = leerMf(dir); if (!m || m.id !== p.id) return { aplicado: false };
  const cambiados = m.archivos.filter((a) => { try { const s = fs.statSync(dentro(dir, a.rel)); return a.tam !== undefined && s.size !== a.tam; } catch (_) { return true; } });
  return { aplicado: m.listo === true, aMedias: !m.listo, version: m.version, fecha: m.fecha, origen: m.origen, archivos: m.archivos.length, rotos: cambiados.length, vieja: cmp(p.version, m.version) > 0 };
}
/** Que archivo va a que sitio, segun las reglas del parche. */
const repartir = (p, l) => l.flatMap((a) => { const r = (p.reglas || []).find((x) => new RegExp(x.si, 'i').test(base(a.ruta))); return r ? [{ desde: a.ruta, tam: a.tam, rel: path.join(r.a, base(a.ruta)), regla: r }] : []; });
const AUDIO = /\.(wav|flac)$/i;
const sirve = (p, l) => (p.motor === 'codaw' ? l.filter((a) => AUDIO.test(a.ruta)) : repartir(p, l));

async function poner(dir, m, rel, desde, mover) {
  const dst = dentro(dir, rel); const orig = dentro(dir, path.join(CARPETA, 'originales', rel)); let a = m.archivos.find((x) => x.rel === rel);
  if (!a) {
    const habia = fs.existsSync(dst); a = { rel, habia }; m.archivos.push(a); guardar(dir, m); // se anota antes: si algo falla, se puede deshacer
    if (habia) { await fsp.mkdir(path.dirname(orig), { recursive: true }); await fsp.rename(dst, orig); }
  } else if (a.habia && !fs.existsSync(orig) && fs.existsSync(dst)) { await fsp.mkdir(path.dirname(orig), { recursive: true }); await fsp.rename(dst, orig); } else await fsp.rm(dst, { force: true });
  await fsp.mkdir(path.dirname(dst), { recursive: true });
  let hecho = false; if (mover) try { await fsp.rename(desde, dst); hecho = true; } catch (e) { if (e.code !== 'EXDEV') throw e; }
  if (!hecho) await fsp.copyFile(desde, dst);
  a.tam = (await fsp.stat(dst)).size;
}
const libre = (d) => fsp.statfs(d).then((s) => s.bavail * s.bsize, () => Infinity);
const gb = (n) => `${(n / 1073741824).toFixed(1)} GB`;

/** Borra lo suyo de _latinizalo, no lo que guarda DLSS 5. */
async function limpiar(dir) { for (const x of ['originales', 'temporal', 'parche.json', 'parche.json.tmp']) await fsp.rm(path.join(dir, CARPETA, x), { recursive: true, force: true }); await fsp.rmdir(path.join(dir, CARPETA)).catch(() => {}); }

let ocupado = false;
async function aplicar(p, dir, { origen, clave, alAvanzar = () => {} } = {}) {
  if (ocupado) throw err('Ya hay un parche en marcha.', 'OCUPADO'); ocupado = true;
  const tmp = path.join(dir, CARPETA, 'temporal'); let antes = leerMf(dir);
  if (antes && antes.id !== p.id) { ocupado = false; throw err('Esta carpeta ya tiene otro parche. Deshazlo primero.', 'OTRO'); }
  const m = antes || { id: p.id, archivos: [] }; m.version = p.version; m.origen = origen || null; m.listo = false; const omitidos = []; let puestas = null;
  try {
    await fsp.rm(tmp, { recursive: true, force: true });
    if (p.motor === 'ini') {
      let n = 0;
      for (const i of p.ini) {
        const f = dentro(dir, i.archivo); let t; try { t = await fsp.readFile(f, 'latin1'); } catch (_) { continue; }
        const re = new RegExp(`^(${i.clave.replace('.', '\\.')}[ \\t]*=[ \\t]*)([^\\r\\n]*)`, 'gim'); if (!re.test(t)) continue; re.lastIndex = 0; n++;
        const s = t.replace(re, (_, a) => a + i.valor); await fsp.mkdir(tmp, { recursive: true }); const g = path.join(tmp, 'ini'); await fsp.writeFile(g, s, 'latin1'); await poner(dir, m, i.archivo, g, true);
      }
      if (!n) throw err('No encontré los ajustes de idioma. Abre el juego una vez y vuelve a intentarlo.', 'SIN_INI');
    } else if (p.motor === 'archivos' || p.motor === 'codaw') {
      if (!origen) throw err('Elige de dónde salen las voces.', 'ORIGEN');
      const ins = await fuentes.inspeccionar(origen, { clave }); let l = ins.archivos; let mover = false; const c360 = ins.consola[0];
      // si solo es la version de Xbox 360 se dice ya, antes de extraer decenas de GB
      if (c360 && !p.desdeConsola && !sirve(p, l).length) throw err(`Es ${c360.tipo === 'GOD' ? 'un GOD' : 'un juego XEX'} de Xbox 360${c360.titulo ? ` (${c360.titulo})` : ''}${ins.partes > 1 ? `, en un RAR de ${ins.partes} partes` : ''}. Lo reconozco, pero todavía no puedo convertir sus voces a PC, así que no extraje nada.`, 'CONSOLA');
      if (c360 && c360.completo === false && !sirve(p, l).length) throw err('Al GOD de ese archivo le faltan partes (DataNNNN).', 'DAÑADO');
      if (ins.tipo === 'god') { l = await fuentes.extraerGod(ins.origen, tmp, (r) => sirve(p, [{ ruta: r }]).length > 0, alAvanzar); mover = true; } else if (ins.tipo !== 'carpeta') {
        if (!sirve(p, l).length && !c360) throw err(`Ahí no hay voces de ${p.nombre} para PC.`, 'NADA');
        const pide = l.reduce((s, a) => s + a.tam, 0) * (c360 ? 1.3 : 1); const hay = await libre(dir); if (hay < pide * 1.05) throw err(`Faltan ${gb(pide * 1.05 - hay)} libres en el disco del juego.`, 'ESPACIO');
        l = await fuentes.extraer(ins, tmp, { clave, alAvanzar }); mover = true;
        if (!sirve(p, l).length) l = await fuentes.abrirGods(l, path.join(tmp, 'gods'), (r) => sirve(p, [{ ruta: r }]).length > 0, alAvanzar);
      }
      if (ins.tipo === 'carpeta' && c360 && !sirve(p, l).length) { l = await fuentes.abrirGods(l, path.join(tmp, 'gods'), (r) => sirve(p, [{ ruta: r }]).length > 0, alAvanzar); mover = true; }
      if (!sirve(p, l).length) throw err(ins.consola.length ? `Eso es la versión de Xbox 360 (${ins.consola[0].titulo}). Su audio usa otro formato y todavía no se puede convertir a PC.` : `Ahí no hay voces de ${p.nombre} para PC.`, ins.consola.length ? 'CONSOLA' : 'NADA');
      if (p.motor === 'codaw') {
        const pide = 1.5e9; const hay = await libre(dir); if (hay < pide) throw err(`Faltan ${gb(pide - hay)} libres en el disco del juego.`, 'ESPACIO');
        // si ya estaba aplicado se parte de los originales, para no sumar cambios sobre cambios
        if (antes) { await restaurar(dir, m); antes = null; }
        const sal = path.join(tmp, 'nuevo'); const r = codaw.construir(dir, sirve(p, l).map((a) => a.ruta), sal, { ...p.codaw, alAvanzar: (x) => alAvanzar({ paso: 'construir', ...x }) });
        if (!r.puestas) throw err('Ningún archivo tiene el nombre de una voz del juego. Exporta la lista de voces para ver los nombres.', 'NADA');
        puestas = r.puestas; omitidos.push(...r.sinPareja); for (const c of r.cambios) await poner(dir, m, c.rel, c.desde, true);
      } else {
        const plan = repartir(p, l); const usar = [];
        for (const x of plan) {
          if (x.regla.cabecera) { const n = x.regla.cabecera.length / 2; const c = (await fuentes.trozo(x.desde, 0, n)).toString('hex'); if (c !== x.regla.cabecera) throw err(`${base(x.desde)} no es de la versión de PC (o está dañado). Las voces de Xbox 360 no se pueden copiar tal cual.`, 'FORMATO'); }
          const existe = fs.existsSync(dentro(dir, x.rel)) || m.archivos.some((a) => a.rel === x.rel); if (p.reemplaza && !existe) omitidos.push(base(x.rel)); else usar.push(x);
        }
        if (!usar.length) throw err(`Pon ${p.nombre} en Español - España en Steam, espera la descarga y vuelve a intentarlo.`, 'BASE');
        if (!mover) { const pide = usar.reduce((s, x) => s + x.tam, 0); const hay = await libre(dir); if (hay < pide * 1.02) throw err(`Faltan ${gb(pide * 1.02 - hay)} libres en el disco del juego.`, 'ESPACIO'); }
        let n = 0; for (const x of usar) { alAvanzar({ paso: 'copiar', hecho: n++, total: usar.length, archivo: base(x.rel) }); await poner(dir, m, x.rel, x.desde, mover); }
      }
    } else if (!p.parametros) throw err('Este juego se configura desde su propio menú.', 'MENU');
    m.listo = true; m.fecha = new Date().toISOString(); guardar(dir, m);
    return { estado: estado(p, dir), omitidos, puestas };
  } catch (e) {
    if (!antes && fs.existsSync(mfRuta(dir))) await restaurar(dir, m).catch(() => {});
    throw claro(e);
  } finally { await fsp.rm(tmp, { recursive: true, force: true }).catch(() => {}); if (!leerMf(dir)) await limpiar(dir).catch(() => {}); ocupado = false; }
}
async function restaurar(dir, m) {
  while (m.archivos.length) {
    const a = m.archivos[m.archivos.length - 1]; const dst = dentro(dir, a.rel); const o = dentro(dir, path.join(CARPETA, 'originales', a.rel));
    if (!a.habia) await fsp.rm(dst, { force: true }); else if (fs.existsSync(o)) { await fsp.rm(dst, { force: true }); await fsp.rename(o, dst); }
    m.archivos.pop(); guardar(dir, m);
  }
  await fsp.rm(mfRuta(dir), { force: true });
}
async function deshacer(p, dir) {
  if (ocupado) throw err('Ya hay un parche en marcha.', 'OCUPADO'); const m = leerMf(dir); if (!m) throw err('No hay nada que deshacer.', 'NADA'); ocupado = true;
  try { await restaurar(dir, m); await limpiar(dir); return { estado: estado(p, dir) }; } catch (e) { throw claro(e); } finally { ocupado = false; }
}
/** Tras actualizar el catalogo: vuelve a aplicar si hace falta, o solo anota la version nueva. */
async function ponerAlDia(p, dir, op = {}) {
  const m = leerMf(dir); const e = estado(p, dir); if (!m || !e.aplicado) return null;
  if (!e.rotos && cmp(p.rehacerDesde || '0.0.0', m.version) <= 0) { m.version = p.version; guardar(dir, m); return { estado: estado(p, dir), rehecho: false }; }
  if (m.origen && !fs.existsSync(m.origen)) throw err('Para actualizarlo necesito otra vez las voces: elige de dónde salen.', 'ORIGEN');
  return { ...(await aplicar(p, dir, { ...op, origen: m.origen })), rehecho: true };
}
async function abrir(p, appid) { const r = await steam.raiz(); if (!r) throw err('No encuentro Steam.', 'STEAM'); spawn(path.join(r, 'steam.exe'), ['-applaunch', String(appid), ...(p.parametros || [])], { detached: true, stdio: 'ignore' }).unref(); }

/** Busca voces que ya tengas: otras copias del juego en tus discos. */
async function sugerir(p, juego) {
  if (p.motor !== 'archivos') return [];
  const out = [];
  for (const d of juego.otras || []) {
    const l = repartir(p, (await Promise.all([...new Set(p.reglas.map((r) => r.a))].map((a) => fuentes.recorrer(path.join(d, a))))).flat()); let dif = 0; let bytes = 0;
    for (const x of l) try { const a = await fsp.stat(dentro(juego.dir, x.rel)); bytes += x.tam; if (a.size !== x.tam) dif++; } catch (_) { /* no esta en la activa */ }
    if (dif) out.push({ dir: path.join(d, p.reglas[0].a), distintos: dif, bytes });
  }
  return out;
}
module.exports = { estado, aplicar, deshacer, ponerAlDia, abrir, sugerir, leerMf, CARPETA };
