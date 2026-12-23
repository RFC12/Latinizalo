'use strict';
/* Encuentra Assassin's Creed Rogue aunque ninguna tienda lo tenga anotado: el juego abierto ahora mismo y las carpetas de juegos de cada disco. Solo mira nombres de carpetas. */
const fs = require('node:fs'); const fsp = require('node:fs/promises'); const path = require('node:path'); const { execFile } = require('node:child_process');
const bueno = (d) => !!d && fs.existsSync(path.join(d, 'ACC.exe')) && fs.existsSync(path.join(d, 'DataPC_NorthAtlantic.forge'));
/** El numero del proceso del juego, o 0 si esta cerrado. */
const proceso = () => new Promise((ok) => {
  if (process.env.ROGUE_EN_MARCHA || process.platform !== 'win32') { let n = 0; try { n = process.env.ROGUE_EN_MARCHA && fs.existsSync(process.env.ROGUE_EN_MARCHA) ? Number(fs.readFileSync(process.env.ROGUE_EN_MARCHA, 'utf8')) || 1 : 0; } catch (_) { /* cerrado */ } ok(n); return; }
  execFile('tasklist', ['/FI', 'IMAGENAME eq ACC.exe', '/NH', '/FO', 'CSV'], { windowsHide: true }, (e, o) => { const m = !e && /"ACC\.exe","(\d+)"/i.exec(o); ok(m ? Number(m[1]) : 0); });
});
const abierto = () => new Promise((ok) => { if (process.platform !== 'win32' || process.env.ROGUE_EN_MARCHA) { ok(null); return; } execFile('powershell', ['-NoProfile', '-Command', '(Get-Process ACC -ErrorAction SilentlyContinue | Select-Object -First 1).Path'], { windowsHide: true, timeout: 8000 }, (e, o) => ok(!e && o.trim() ? path.dirname(o.trim()) : null)); });
const CAJON = /^(steam|steamlibrary|steamapps|common|games?|juegos?|jogos|jeux|giochi|spiele|gry|epic games|gog games|gog galaxy|ubisoft|ubisoft game launcher|program files( \(x86\))?|archivos de programa.*|my games|pc games|xboxgames)$/i; const ROGUE = /rogue|ac ?rogue|assassin/i;
async function enDisco(raiz, hondo = 5) { let l; try { l = await fsp.readdir(raiz, { withFileTypes: true }); } catch (_) { return null; } const d = l.filter((x) => x.isDirectory()).map((x) => x.name); for (const n of d) if (ROGUE.test(n) && bueno(path.join(raiz, n))) return path.join(raiz, n); if (hondo) for (const n of d) if (CAJON.test(n) || (ROGUE.test(n) && hondo > 3)) { const r = await enDisco(path.join(raiz, n), hondo - 1); if (r) return r; } return null; }
async function discos(lista) { const L = lista || (process.platform === 'win32' ? 'CDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((x) => `${x}:\\`) : []); const r = await Promise.all(L.filter((x) => { try { return fs.existsSync(x); } catch (_) { return false; } }).map((x) => enDisco(x))); return r.find(Boolean) || null; }
module.exports = { bueno, proceso, abierto, enDisco, discos };
