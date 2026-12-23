'use strict';
/* Baja los archivos de los parches de Rogue y los deja en partes/ para la edicion de un solo juego. Comprueba cada huella. */
const fs = require('node:fs'); const path = require('node:path'); const crypto = require('node:crypto'); const mods = [...require('../parches/mods.json').mods, ...require('../parches/rogue.json').mods]; const d = path.join(__dirname, '..', 'partes');
(async () => {
  fs.mkdirSync(d, { recursive: true }); const L = new Map(mods.filter((m) => m.id.startsWith('acr-')).flatMap((m) => (m.archivos || []).map((a) => [a.a, { ...a, p: m.publicacion }])));
  for (const a of L.values()) { const r = await fetch(`https://github.com/RFC12/Latinizalo/releases/download/${a.p}/${a.a}`); if (!r.ok) throw new Error(`${a.a}: ${r.status}`); const b = Buffer.from(await r.arrayBuffer()); if (crypto.createHash('sha256').update(b).digest('hex') !== a.h) throw new Error(`${a.a}: no coincide`); fs.writeFileSync(path.join(d, a.a), b); }
  const r = await fetch('https://github.com/RFC12/Latinizalo/releases/download/parches-v1/LICENSES.txt'); fs.writeFileSync(path.join(d, 'LICENSES.txt'), Buffer.from(await r.arrayBuffer())); console.log(`${L.size} archivos`);
})().catch((e) => { console.error(e.message); process.exit(1); });
