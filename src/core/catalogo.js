'use strict';
/*
 * Catalogo de parches y su actualizacion. Cada parche es un JSON (solo datos) con su version; el indice lleva el SHA-256
 * de cada archivo. La app trae una copia y baja las novedades del repositorio sin reinstalarse.
 */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path'); const crypto = require('node:crypto');
const BASE = path.join(__dirname, '..', '..', 'parches');
const URL_BASE = 'https://raw.githubusercontent.com/RFC12/Latinizalo/main/parches/';
const MOTORES = ['archivos', 'ini', 'parametros', 'menu', 'codaw'];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const mal = (m) => Object.assign(new Error(m), { code: 'CATALOGO' });
const relativa = (p) => typeof p === 'string' && !path.isAbsolute(p) && !/^[a-z]:/i.test(p) && !p.split(/[\\/]/).includes('..');
const cmp = (a, b) => { const x = String(a).split('.').map(Number); const y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };

/** Un parche descargado no puede hacer nada que la app no sepa hacer ya. */
function validar(p) {
  if (!p || !/^[a-z0-9-]+$/.test(p.id) || !/^\d+\.\d+\.\d+$/.test(p.version) || !p.nombre || !Array.isArray(p.appids) || !p.appids.every(Number.isInteger)) throw mal('Parche mal formado');
  if (!MOTORES.includes(p.motor)) throw Object.assign(mal(`${p.nombre}: necesita una versión más nueva de Latinízalo`), { code: 'APP_VIEJA' });
  for (const i of p.ini || []) if (!relativa(i.archivo) || !/^[\w.]+$/.test(i.clave) || !/^[\w.-]+$/.test(i.valor)) throw mal('Ajuste no permitido');
  for (const r of p.reglas || []) { if (!relativa(r.a) || r.a === '') throw mal('Ruta no permitida'); new RegExp(r.si); if (r.cabecera && !/^([0-9a-f]{2})+$/.test(r.cabecera)) throw mal('Cabecera no válida'); if (/\\?\.(exe|dll|asi|bat|cmd|ps1|com|scr|vbs|js|msi|lnk)/i.test(r.si)) throw mal('Tipo de archivo no permitido'); }
  if (p.desdeConsola !== undefined && typeof p.desdeConsola !== 'boolean') throw mal('Parche mal formado');
  if (p.parametros && !p.parametros.every((x) => /^[+-]?[\w=.-]+$/.test(x))) throw mal('Parámetro no permitido');
  if (p.emblema && !/^emblemas\/[a-z0-9-]+\.svg$/.test(p.emblema)) throw mal('Emblema no permitido');
  return p;
}

class Catalogo {
  constructor(dir, { base = BASE, url = URL_BASE, traer = fetch } = {}) { this.dir = dir; this.base = base; this.url = url; this.traer = traer; }
  leer(rel) { for (const d of [this.dir, this.base]) try { return { b: fs.readFileSync(path.join(d, rel)), d }; } catch (_) { /* siguiente */ } return null; }
  indice() {
    const l = (d) => { try { return JSON.parse(fs.readFileSync(path.join(d, 'indice.json'), 'utf8')); } catch (_) { return null; } };
    const a = l(this.dir); const b = l(this.base); return a && (!b || a.revision > b.revision) ? { i: a, d: this.dir } : { i: b, d: this.base };
  }
  lista() {
    const { i, d } = this.indice();
    return i.parches.map((x) => { try { const p = validar(JSON.parse(fs.readFileSync(path.join(d, `${x.id}.json`), 'utf8'))); return p; } catch (_) { return null; } }).filter(Boolean);
  }
  ajustes() { const { d } = this.indice(); for (const x of [d, this.base]) try { return require('./optimo').validar(JSON.parse(fs.readFileSync(path.join(x, 'ajustes.json'), 'utf8'))); } catch (_) { /* la que trae la app */ } return null; }
  mods() { const { d } = this.indice(); for (const x of [d, this.base]) try { return require('./mods').validar(JSON.parse(fs.readFileSync(path.join(x, 'mods.json'), 'utf8'))); } catch (_) { /* la que trae la app */ } return null; }
  emblema(p) { const { d } = this.indice(); try { return fs.readFileSync(path.join(d, p.emblema), 'utf8'); } catch (_) { return ''; } }
  async get(rel, max = 262144) {
    const r = await this.traer(this.url + rel, { cache: 'no-store', signal: AbortSignal.timeout(15000) }); if (!r.ok) throw mal(`GitHub respondió ${r.status}`);
    const b = Buffer.from(await r.arrayBuffer()); if (b.length > max) throw mal('Archivo demasiado grande'); return b;
  }
  /** Mira si hay novedades. No cambia nada. */
  async buscar() {
    const n = JSON.parse((await this.get(`indice.json?t=${Date.now()}`)).toString('utf8')); const { i } = this.indice();
    if (!Number.isInteger(n.revision) || n.revision <= i.revision) return null;
    const ant = new Map(i.parches.map((x) => [x.id, x]));
    const cambios = n.parches.filter((x) => !ant.has(x.id) || cmp(x.version, ant.get(x.id).version) > 0).map((x) => ({ id: x.id, nombre: x.nombre, version: x.version, antes: (ant.get(x.id) || {}).version || null, novedad: x.novedad || '' }));
    return { revision: n.revision, cambios, indice: n };
  }
  /** Descarga y comprueba todo en una carpeta aparte; solo si esta completo reemplaza al anterior. */
  async actualizar(nov) {
    nov = nov || await this.buscar(); if (!nov) return null;
    const t = `${this.dir}.nuevo`; await fsp.rm(t, { recursive: true, force: true }); await fsp.mkdir(path.join(t, 'emblemas'), { recursive: true });
    for (const x of nov.indice.parches) {
      if (!/^[a-z0-9-]+$/.test(x.id)) throw mal('Índice mal formado');
      for (const [rel, h] of [[`${x.id}.json`, x.sha256], [`emblemas/${x.id}.svg`, x.emblema]]) {
        const ya = this.leer(rel); const b = ya && sha(ya.b) === h ? ya.b : await this.get(rel);
        if (sha(b) !== h) throw mal(`${rel} no coincide con su huella; se descarta la actualización`);
        await fsp.writeFile(path.join(t, rel), b);
      }
      const p = JSON.parse(await fsp.readFile(path.join(t, `${x.id}.json`), 'utf8')); if (p.id !== x.id || p.version !== x.version) throw mal(`${x.id}.json no coincide con el índice; se descarta la actualización`);
      try { validar(p); } catch (e) { if (e.code !== 'APP_VIEJA') throw e; }
    }
    if (nov.indice.ajustes) { const ya = this.leer('ajustes.json'); const b = ya && sha(ya.b) === nov.indice.ajustes ? ya.b : await this.get('ajustes.json'); if (sha(b) !== nov.indice.ajustes) throw mal('ajustes.json no coincide con su huella; se descarta la actualización'); require('./optimo').validar(JSON.parse(b)); await fsp.writeFile(path.join(t, 'ajustes.json'), b); }
    if (nov.indice.mods) { const ya = this.leer('mods.json'); const b = ya && sha(ya.b) === nov.indice.mods ? ya.b : await this.get('mods.json'); if (sha(b) !== nov.indice.mods) throw mal('mods.json no coincide con su huella; se descarta la actualización'); JSON.parse(b); await fsp.writeFile(path.join(t, 'mods.json'), b); }
    await fsp.writeFile(path.join(t, 'indice.json'), JSON.stringify(nov.indice)); await fsp.rm(this.dir, { recursive: true, force: true }); await fsp.rename(t, this.dir);
    return nov.cambios;
  }
}
module.exports = { Catalogo, validar, cmp, sha, BASE };
