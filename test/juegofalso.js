'use strict';
/* Archivos inventados con el formato de los juegos. Sin nada de las editoras. */
const fs = require('node:fs'); const path = require('node:path'); const os = require('node:os');
const flac = require('../src/core/flac'); const codaw = require('../src/core/motores/codaw');
const P = Buffer.from('fffffffffffdfdfd', 'hex');
const tono = (s, hz = 440, rate = 48000, can = 1) => ({ rate, canales: Array.from({ length: can }, () => Int32Array.from({ length: Math.round(s * rate) }, (_, i) => Math.round(9000 * Math.sin((i * hz * 6.2832) / rate) + (i * 7919) % 200))) });
function wav({ rate, canales }) { const n = canales[0].length; const c = canales.length; const b = Buffer.alloc(44 + n * c * 2); b.write('RIFF', 0); b.writeUInt32LE(b.length - 8, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * c * 2, 28); b.writeUInt16LE(c * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * c * 2, 40); for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) b.writeInt16LE(canales[k][i], 44 + (i * c + k) * 2); return b; }
function flujo(pak, off, tam, ms) { const b = Buffer.alloc(40); b[0] = 1; b[1] = 1; b.writeUInt16LE(pak, 2); b.writeUInt32LE(1, 4); b.writeUInt32LE(off, 8); b.writeUInt32LE(tam, 16); b.writeUInt32LE(ms, 24); return b; }
function lista(nombre, n) { const h = Buffer.alloc(16); h.writeUInt32LE(n, 8); return Buffer.concat([P, P, h, Buffer.from(`${nombre}\0`)]); }
function prep(f, voz) { const i = flac.info(f); const h = Buffer.alloc(24); h.writeUInt32LE(i.rate, 0); h.writeUInt32LE(f.length, 4); h.writeUInt32LE(i.muestras, 8); h[12] = 1; h[13] = 16; h.writeUInt16LE(1024, 14); h.writeUInt32LE(7, 16); h.writeUInt32LE(32768, 20); return Buffer.concat([P, Buffer.alloc(24), P, h, Buffer.from(`${voz}\0`), f.subarray(0, 32768)]); }
function aw(dir) {
  const d = path.join(dir, 'spanish'); fs.mkdirSync(d, { recursive: true });
  const v = [0.4, 0.9, 0.6].map((s, k) => flac.codificar(tono(s, 200 + k * 90), { minimo: 32768 })); const off = []; const partes = []; let n = 0;
  for (const f of v) { off.push(n); const t = Math.ceil(f.length / 2048) * 2048; partes.push(f, Buffer.alloc(t - f.length)); n += t; }
  fs.writeFileSync(path.join(d, 'spa_soundfile54.pak'), Buffer.concat(partes));
  const dos = (k) => Buffer.concat([Buffer.from('0201000000000000', 'hex'), flujo(54, off[k], v[k].length, 400)]);
  const zona = Buffer.concat([Buffer.alloc(300, 0x26), lista('abc_uno', 1), Buffer.alloc(200), dos(0), Buffer.alloc(40), lista('abc_dos', 2), Buffer.alloc(150), dos(0), Buffer.alloc(90), Buffer.from('0301000000000000', 'hex'), P, flujo(54, off[1], v[1].length, 0), prep(v[1], 'voiceovers/nivel/abc_020_pcap'), Buffer.alloc(70000, 'relleno '), lista('abc_tres', 1), Buffer.alloc(99), dos(2), Buffer.alloc(60)]);
  const cab = Buffer.alloc(0x38); cab.write('S1ffu100'); cab.writeUInt32LE(0x72e, 8); cab.write('\x01\x04\x08\x04', 12, 'latin1'); cab.writeUInt32LE(zona.length, 0x2c); cab[0x36] = 1; cab[0x37] = 4;
  fs.writeFileSync(path.join(d, 'spa_nivel.ff'), codaw.cerrar({ cab, zona })); fs.writeFileSync(path.join(d, 'spa_ui.ff'), codaw.cerrar({ cab: (() => { const c = Buffer.from(cab); c.writeUInt32LE(500, 0x2c); return c; })(), zona: Buffer.alloc(500, 1) }));
  fs.writeFileSync(path.join(d, 'spa_mp_x.ff'), Buffer.concat([Buffer.from('S1ff0100'), Buffer.alloc(200, 7)]));
}
const MAG = Buffer.from('325558230e000000', 'hex');
function steam(raiz) {
  const m = (lib, id, name, idioma) => { const s = path.join(lib, 'steamapps'); fs.mkdirSync(path.join(s, 'common', name), { recursive: true }); fs.writeFileSync(path.join(s, `appmanifest_${id}.acf`), `"AppState"\n{\n "appid" "${id}"\n "name" "${name}"\n "installdir" "${name}"\n "UserConfig"\n {\n "language" "${idioma}"\n }\n}`); return path.join(s, 'common', name); };
  const A = path.join(raiz, 'Steam'); const B = path.join(raiz, 'Disco2'); fs.mkdirSync(path.join(A, 'steamapps'), { recursive: true }); fs.mkdirSync(path.join(A, 'logs'), { recursive: true });
  fs.writeFileSync(path.join(A, 'steamapps', 'libraryfolders.vdf'), `"libraryfolders"\n{\n "0"\n {\n "path" "${A.replace(/\\/g, '\\\\')}"\n }\n "1"\n {\n "path" "${B.replace(/\\/g, '\\\\')}"\n }\n}`);
  const bo = m(B, 202970, 'Call of Duty Black Ops II', 'spanish'); const poner = (d, t, n) => { fs.mkdirSync(path.join(d, 'sound'), { recursive: true }); for (const f of ['spl_a.spanish.sabs', 'spl_b.spanish.sabs']) fs.writeFileSync(path.join(d, 'sound', f), Buffer.concat([MAG, Buffer.alloc(n, t)])); };
  poner(bo, 'espana', 5000); const otra = path.join(A, 'steamapps', 'common', 'Call of Duty Black Ops II'); poner(otra, 'latino', 7000); fs.writeFileSync(path.join(otra, 'sound', 'mpl_x.spanish.sabs'), Buffer.concat([MAG, Buffer.alloc(9)]));
  const awd = m(B, 209650, 'Call of Duty Advanced Warfare', 'spanish'); aw(awd);
  const bat = m(A, 209000, 'Batman Arkham Origins', 'spanish'); fs.mkdirSync(path.join(bat, 'SinglePlayer/BMGame/Config'), { recursive: true }); fs.writeFileSync(path.join(bat, 'SinglePlayer/BMGame/Config/BmEngine.ini'), '[Engine]\r\nLanguage=ESN\r\nOtro=1\r\n');
  const acr = m(A, 311560, "Assassin's Creed Rogue", 'spanish'); fs.mkdirSync(path.join(acr, 'videos', 'sp'), { recursive: true }); for (const f of ['ACC.exe', 'DataPC_NorthAtlantic.forge', 'videos/ubi_logo.bik', 'videos/sp/warning_disclaimer.bik']) fs.writeFileSync(path.join(acr, f), f);
  m(A, 391220, 'Rise of the Tomb Raider', 'english');
  fs.mkdirSync(path.join(B, 'steamapps', 'common', 'Copia vieja', '_DLSS5_Backup'), { recursive: true });
  const gt = m(A, 1184050, 'Gears Tactics', 'spanish'); const mod = { 'dxgi.dll': 'r', 'dlss5-feed.addon64': 'a', 'nvngx_dlssnr.dll': 'n', 'dlss5-feed.cfg': 'work_resolution=100\r\n' }; for (const [n, t] of Object.entries(mod)) fs.writeFileSync(path.join(gt, n), t); fs.mkdirSync(path.join(gt, '_DLSS5_Backup')); fs.writeFileSync(path.join(gt, '_DLSS5_Backup', 'manifest.json'), JSON.stringify({ game: { bitness: 64 }, replaced: [], added: Object.keys(mod) }));
  const pal = m(B, 1623730, 'Palworld', 'spanish'); fs.mkdirSync(path.join(pal, 'Pal', 'Content', 'Paks'), { recursive: true }); const L = path.join(raiz, 'Local'); const cfg = path.join(L, 'Pal', 'Saved', 'Config', 'Windows'); fs.mkdirSync(cfg, { recursive: true }); fs.writeFileSync(path.join(cfg, 'GameUserSettings.ini'), '[ScalabilityGroups]\r\nsg.ShadowQuality=3\r\nsg.TextureQuality=1\r\nFrameRateLimit=0.000000\r\n');
  fs.writeFileSync(path.join(A, 'logs', 'content_log.txt'), '[x] AppID 202970 failed to update ownership ticket (Access Denied)\n'); fs.writeFileSync(path.join(A, 'logs', 'gameprocess_log.txt'), '[x] AppID 202970 no longer tracking PID 1, exit code 53\n'); fs.writeFileSync(path.join(A, 'logs', 'console_log.txt'), '[x] GameAction [AppID 202970, ActionID 9] : LaunchApp waiting for user response to SynchronizingCloud "syncfailed"\n');
  return { raiz: A, acr, bo, otra, awd, bat, gt, local: L, disco2: B, nuevo: () => m(B, 750920, 'Shadow of the Tomb Raider', 'spanish') };
}
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lat-'));
module.exports = { steam, aw, tono, wav, tmp, MAG };
