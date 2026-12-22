'use strict';
/* Bibliotecas de Steam, copias de cada juego (tambien las repetidas) y lo que dicen los registros al abrirlo. */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path');
const { execFile } = require('node:child_process');

function vdf(text) {
  const root = {}; const pila = [root]; let k = null; const re = /"((?:[^"\\]|\\.)*)"|([{}])|\/\/[^\n]*/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const t = pila[pila.length - 1];
    if (m[2] === '{') { const o = {}; if (k !== null) t[k] = o; pila.push(o); k = null; } else if (m[2] === '}') { if (pila.length > 1) pila.pop(); k = null; } else if (m[1] !== undefined) { const v = m[1].replace(/\\(.)/g, '$1'); if (k === null) k = v.toLowerCase(); else { t[k] = v; k = null; } }
  }
  return root;
}
function raiz() {
  if (process.env.LATINIZALO_STEAM) return Promise.resolve(process.env.LATINIZALO_STEAM);
  if (process.platform !== 'win32') return Promise.resolve(null);
  return new Promise((ok) => execFile('reg', ['query', 'HKCU\\Software\\Valve\\Steam', '/v', 'SteamPath'], { windowsHide: true }, (e, o) => { const m = !e && /SteamPath\s+REG_SZ\s+(.+)/i.exec(o); ok(m ? path.normalize(m[1].trim()) : null); }));
}
async function bibliotecas(r) {
  const s = new Map([[r.toLowerCase(), r]]);
  try { for (const l of Object.values(vdf(await fsp.readFile(path.join(r, 'steamapps', 'libraryfolders.vdf'), 'utf8')).libraryfolders || {})) if (l && l.path) { const p = path.normalize(l.path); s.set(p.toLowerCase(), p); } } catch (_) { /* solo la principal */ }
  return [...s.values()];
}
/** [{ appid, name, dir, idioma, activa }]: activa = la que abre Steam (tiene appmanifest). */
async function juegos(r) {
  r = r || await raiz(); if (!r) return { raiz: null, juegos: [], sueltas: [] };
  const libs = await bibliotecas(r); const out = [];
  for (const l of libs) {
    const d = path.join(l, 'steamapps'); let n = []; try { n = await fsp.readdir(d); } catch (_) { continue; }
    for (const f of n.filter((x) => /^appmanifest_\d+\.acf$/i.test(x))) {
      try {
        const a = vdf(await fsp.readFile(path.join(d, f), 'utf8')).appstate || {}; const g = path.join(d, 'common', a.installdir || '');
        if (a.installdir && fs.existsSync(g)) out.push({ appid: Number(a.appid), name: a.name, dir: g, carpeta: a.installdir, listo: Number(a.stateflags || 4) % 8 === 4, idioma: ((a.userconfig || {}).language || (a.mountedconfig || {}).language || '').toLowerCase() });
      } catch (_) { /* manifiesto a medias */ }
    }
  }
  // copias sueltas con el mismo nombre de carpeta en otro disco
  for (const j of out) j.otras = libs.map((l) => path.join(l, 'steamapps', 'common', j.carpeta)).filter((p) => p.toLowerCase() !== j.dir.toLowerCase() && fs.existsSync(p) && !out.some((x) => x.dir.toLowerCase() === p.toLowerCase()));
  // carpetas que Steam ya no registra pero que tienen DLSS 5 (o sus restos)
  const sueltas = [];
  for (const l of libs) { const c = path.join(l, 'steamapps', 'common'); let n = []; try { n = await fsp.readdir(c); } catch (_) { continue; } for (const x of n) { const d = path.join(c, x); if (!out.some((j) => j.dir.toLowerCase() === d.toLowerCase()) && (fs.existsSync(path.join(d, '_DLSS5_Backup')) || fs.existsSync(path.join(d, '_latinizalo', 'dlss5')))) sueltas.push({ appid: 0, name: x, dir: d, idioma: '', otras: [] }); } }
  return { raiz: r, juegos: out, sueltas };
}
async function cola(f, n = 400000) {
  try { const h = await fsp.open(f, 'r'); try { const s = (await h.stat()).size; const b = Buffer.alloc(Math.min(n, s)); await h.read(b, 0, b.length, s - b.length); return b.toString('utf8').split(/\r?\n/); } finally { await h.close(); } } catch (_) { return []; }
}
/** Por que no abre: lee los registros de Steam. No cambia nada. */
async function diagnostico(r, appid) {
  r = r || await raiz(); const out = []; if (!r) return out;
  const con = await cola(path.join(r, 'logs', 'content_log.txt')); const cons = await cola(path.join(r, 'logs', 'console_log.txt')); const gp = await cola(path.join(r, 'logs', 'gameprocess_log.txt'));
  const id = new RegExp(`AppID ${appid}\\b`);
  const lic = con.filter((l) => id.test(l) && /ownership ticket/i.test(l)).pop();
  if (lic && /Access Denied/i.test(lic)) out.push({ id: 'licencia', nivel: 'mal', titulo: 'Steam no reconoce la licencia de este juego en tu cuenta', texto: 'Steam rechaza el permiso cada vez que lo abres («Access Denied»). Por eso tampoco puede sincronizar la nube. Inicia sesión con la cuenta que lo compró o añádelo a esta. Latinízalo no modifica la protección del juego.' });
  const acc = cons.filter((l) => id.test(l)).slice(-40);
  if (acc.some((l) => /syncfailed/.test(l)) || (acc.length && /SynchronizingCloud/.test(acc[acc.length - 1]))) out.push({ id: 'nube', nivel: 'aviso', titulo: 'Se queda sincronizando la nube', texto: 'En Steam: clic derecho en el juego › Propiedades › General, y apaga «Steam Cloud» para este juego. Haz antes una copia de tus partidas.' });
  const sal = gp.map((l) => id.test(l) && /exit code (-?\d+)/.exec(l)).filter(Boolean).pop();
  if (sal && sal[1] !== '0') out.push({ id: 'cierre', nivel: 'aviso', titulo: `El juego se cerró solo la última vez (código ${sal[1]})`, texto: 'Prueba en Steam: Propiedades › Archivos instalados › Verificar integridad. Después vuelve a aplicar el parche.' });
  return out;
}
module.exports = { vdf, raiz, bibliotecas, juegos, diagnostico };
