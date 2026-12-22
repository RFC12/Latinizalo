'use strict';
/* Prueba con la app real: detecta, aplica, muestra la actualizacion y deshace. */
const { _electron } = require('playwright-core'); const http = require('node:http'); const fs = require('node:fs'); const path = require('node:path'); const F = require('./juegofalso'); const { BASE, sha } = require('../src/core/catalogo');
(async () => {
  const out = path.resolve(process.argv[2] || 'build/e2e'); fs.mkdirSync(out, { recursive: true }); const r = F.steam(F.tmp()); const red = F.tmp(); fs.cpSync(BASE, red, { recursive: true });
  const f = path.join(red, 'black-ops-2.json'); const p = JSON.parse(fs.readFileSync(f)); p.version = '9.0.0'; fs.writeFileSync(f, JSON.stringify(p)); const ip = path.join(red, 'indice.json'); const i = JSON.parse(fs.readFileSync(ip)); i.revision += 5; Object.assign(i.parches.find((x) => x.id === p.id), { version: '9.0.0', novedad: 'Mejora de compatibilidad.', sha256: sha(fs.readFileSync(f)) }); let publicado = false;
  const s = http.createServer((q, a) => { const x = path.join(red, new URL(q.url, 'http://x').pathname); if (!publicado || !fs.existsSync(x)) { a.statusCode = 404; a.end(); return; } a.end(fs.readFileSync(x)); }).listen(0); fs.writeFileSync(ip, JSON.stringify(i));
  const app = await _electron.launch({ args: ['--no-sandbox', path.join(__dirname, '..')], env: { ...process.env, LATINIZALO_STEAM: r.raiz, LATINIZALO_DATOS: F.tmp(), LATINIZALO_URL: `http://127.0.0.1:${s.address().port}/` } });
  const w = await app.firstWindow(); const err = []; w.on('pageerror', (e) => err.push(e.message)); w.on('console', (m) => { if (m.type() === 'error') err.push(m.text()); });
  const ve = (t) => w.getByText(t).first().waitFor({ timeout: 15000 }); const foto = (n) => w.screenshot({ path: path.join(out, `${n}.png`) });
  await ve('Encontré otras voces en tu PC'); await ve('Steam no reconoce la licencia'); await foto('1-bo2'); await w.getByRole('button', { name: 'Usar estas voces' }).click(); await ve('El juego ya está en latino.'); if (!fs.readFileSync(path.join(r.bo, 'sound/spl_a.spanish.sabs')).includes('latino')) throw new Error('no se aplicó');
  publicado = true; await w.evaluate(() => lat.novedades()); await ve('Hay parches nuevos'); await foto('2-novedad'); await w.getByRole('button', { name: 'Actualizar ahora' }).click(); await ve('Parches al día'); await ve('Parche 9.0.0'); await foto('3-al-dia');
  await w.getByRole('button', { name: 'Volver al original' }).click(); await ve('Los archivos originales están de vuelta.'); if (fs.existsSync(path.join(r.bo, '_latinizalo'))) throw new Error('quedaron restos');
  await w.getByRole('button', { name: /Advanced Warfare/ }).click(); await ve('Exportar lista de voces'); await foto('4-aw'); await w.getByRole('button', { name: /Alan Wake/ }).click(); await ve('¿Dónde está el juego?'); await w.setViewportSize({ width: 800, height: 600 }).catch(() => {}); await foto('5-falta');
  await app.close(); s.close(); if (err.length) throw new Error(err.join('\n')); console.log('VENTANA BIEN');
})().catch((e) => { console.error(e); process.exit(1); });
