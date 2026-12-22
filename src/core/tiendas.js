'use strict';
/* Juegos instalados fuera de Steam: Epic, GOG y Ubisoft. Solo lee lo que cada tienda deja anotado en el PC. */
const fsp = require('node:fs/promises'); const fs = require('node:fs'); const path = require('node:path'); const { execFile } = require('node:child_process');
const reg = (k) => new Promise((ok) => { if (process.platform !== 'win32') { ok(''); return; } execFile('reg', ['query', k, '/s'], { windowsHide: true, maxBuffer: 8388608 }, (e, o) => ok(e ? '' : o)); });
/** Salida de «reg query /s» a { clave: { nombre: valor } } */
function leerReg(t) { const o = {}; let k = null; for (const l of String(t).split(/\r?\n/)) { if (/^HKEY_/i.test(l)) { k = l.trim(); o[k] = {}; } else { const m = /^\s{4}(.+?)\s{4}REG_\w+\s{4}?(.*)$/.exec(l); if (m && k) o[k][m[1].toLowerCase()] = m[2].trim(); } } return o; }
async function epic(dir = path.join(process.env.PROGRAMDATA || 'C:\\ProgramData', 'Epic', 'EpicGamesLauncher', 'Data', 'Manifests')) {
  let l = []; try { l = await fsp.readdir(dir); } catch (_) { return []; } const out = [];
  for (const f of l.filter((x) => /\.item$/i.test(x))) try { const j = JSON.parse(await fsp.readFile(path.join(dir, f), 'utf8')); if (j.bIsIncompleteInstall || !(j.AppCategories || ['games']).includes('games') || !/^[\w-]+$/.test(j.AppName) || !fs.existsSync(j.InstallLocation)) continue; out.push({ id: `epic-${j.AppName}`, name: j.DisplayName, dir: path.normalize(j.InstallLocation), exe: j.LaunchExecutable ? path.join(j.InstallLocation, j.LaunchExecutable) : null, url: `com.epicgames.launcher://apps/${j.AppName}?action=launch&silent=true`, tienda: 'Epic Games' }); } catch (_) { /* a medias */ }
  return out;
}
const gog = (t) => Object.entries(leerReg(t)).filter(([, v]) => v.gamename && v.path && !v.dependson && fs.existsSync(v.path)).map(([k, v]) => ({ id: `gog-${k.split('\\').pop()}`, name: v.gamename, dir: path.normalize(v.path), exe: v.exe && path.isAbsolute(v.exe) ? v.exe : v.exe ? path.join(v.path, v.exe) : null, tienda: 'GOG' }));
const ubi = (t) => Object.entries(leerReg(t)).filter(([k, v]) => /\\\d+$/.test(k) && v.installdir && fs.existsSync(v.installdir)).map(([k, v]) => { const n = k.split('\\').pop(); return { id: `ubi-${n}`, name: path.basename(path.normalize(v.installdir)), dir: path.normalize(v.installdir), exe: null, url: `uplay://launch/${n}/0`, tienda: 'Ubisoft' }; });
async function todas() { const [e, g, u] = await Promise.all([epic(), reg('HKLM\\SOFTWARE\\WOW6432Node\\GOG.com\\Games').then(gog), reg('HKLM\\SOFTWARE\\WOW6432Node\\Ubisoft\\Launcher\\Installs').then(ubi)]); return [...e, ...g, ...u]; }
module.exports = { todas, epic, gog, ubi, leerReg };
