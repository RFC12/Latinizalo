'use strict';
/* El trabajo pesado va aparte para que la ventana no se congele. */
const { parentPort, workerData: d } = require('node:worker_threads'); const fs = require('node:fs'); const taller = require('./taller'); const codaw = require('./motores/codaw');
let t = 0; const alAvanzar = (p) => { const n = Date.now(); if (n - t > 100) { t = n; parentPort.postMessage({ p }); } };
(async () => {
  if (d.que === 'aplicar') return taller.aplicar(d.p, d.dir, { ...d.op, alAvanzar });
  if (d.que === 'deshacer') return taller.deshacer(d.p, d.dir);
  if (d.que === 'alDia') return taller.ponerAlDia(d.p, d.dir, { ...d.op, alAvanzar });
  const i = codaw.inventario(d.dir, d.p.codaw); const f = (s) => `"${String(s).replace(/"/g, '""')}"`;
  fs.writeFileSync(d.salida, `\ufeffnombre;otros nombres;voz;segundos;paquete\r\n${i.voces.map((v) => { const [a, ...o] = v.claves; return [f(a), f(o.join(' ')), f(v.voz || ''), (v.ms / 1000).toFixed(2).replace('.', ','), v.paquete].join(';'); }).sort().join('\r\n')}\r\n`); return i.voces.length;
})().then((ok) => parentPort.postMessage({ ok: ok === undefined ? null : ok }), (e) => parentPort.postMessage({ error: e.message, code: e.code }));
