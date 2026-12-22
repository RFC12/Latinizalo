'use strict';
const test = require('node:test'); const assert = require('node:assert'); const fs = require('node:fs'); const path = require('node:path'); const crypto = require('node:crypto'); const { execFileSync } = require('node:child_process');
const F = require('./juegofalso'); const lz4 = require('../src/core/lz4'); const flac = require('../src/core/flac'); const codaw = require('../src/core/motores/codaw'); const steam = require('../src/core/steam'); const taller = require('../src/core/taller'); const fuentes = require('../src/core/fuentes'); const { Catalogo, validar, sha, BASE } = require('../src/core/catalogo');
const huella = (d) => { const o = []; const r = (x) => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); if (e.isDirectory()) r(p); else o.push(`${path.relative(d, p)}:${sha(fs.readFileSync(p))}`); } }; r(d); return o.sort().join('\n'); };
const P = (id) => new Catalogo('/no').lista().find((p) => p.id === id);

function hacerGod(f, nombre, datos) {
  const god = require('../src/core/god'); const S = 2048; const img = Buffer.alloc(1200 * 4096);
  const ent = (n, sec, tam, dir) => { const b = Buffer.alloc((14 + n.length + 3) & ~3, 255); b.writeUInt16LE(0, 0); b.writeUInt16LE(0, 2); b.writeUInt32LE(sec, 4); b.writeUInt32LE(tam, 8); b[12] = dir ? 16 : 0; b[13] = n.length; b.write(n, 14); return b; };
  img.write('MICROSOFT*XBOX*MEDIA', 32 * S); img.writeUInt32LE(40, 32 * S + 20); img.writeUInt32LE(S, 32 * S + 24); img.fill(255, 40 * S, 42 * S); Buffer.concat([ent('default.xex', 50, 10), ent('sound', 41, S, true)]).copy(img, 40 * S); ent(nombre, 60, datos.length).copy(img, 41 * S); datos.copy(img, 60 * S);
  fs.mkdirSync(path.dirname(f), { recursive: true }); const parte = Buffer.alloc(god.locate(img.length - 1).offset + 4096); for (let o = 0; o < img.length; o += 4096) img.copy(parte, god.locate(o).offset, o, o + 4096);
  const cab = Buffer.alloc(0xb000); cab.write('LIVE'); cab.writeUInt32BE(0x415608c3, 0x360); cab.writeUInt32BE(0x7000, 0x344); cab.writeUInt32BE(1, 0x39d); for (let i = 0; i < 5; i++) cab.writeUInt16BE('Juego'.charCodeAt(i), 0x411 + i * 2); fs.writeFileSync(f, cab); fs.mkdirSync(`${f}.data`); fs.writeFileSync(`${f}.data/Data0000`, parte);
  return { datos };
}

test('LZ4: ida y vuelta', () => { for (const b of [Buffer.alloc(0), Buffer.from('hola'), Buffer.alloc(65536), crypto.randomBytes(65536), Buffer.from('abcabcabcabd'.repeat(4000)), crypto.randomBytes(13)]) if (b.length) assert.deepEqual(lz4.descomprimir(lz4.comprimir(b), b.length), b); assert.ok(lz4.comprimir(Buffer.alloc(65536)).length < 400); assert.throws(() => lz4.descomprimir(Buffer.from([0x10, 1, 9, 9]), 50)); });
test('FLAC: ffmpeg lo decodifica idéntico', (t) => {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch (_) { t.skip('sin ffmpeg'); return; }
  const d = F.tmp();
  for (const [s, r, c, min] of [[1.3, 48000, 1, 0], [4.7, 44100, 2, 0], [0.01, 48000, 1, 32768]]) {
    const a = F.tono(s, 333, r, c); const f = path.join(d, 'a.flac'); fs.writeFileSync(f, flac.codificar(a, { minimo: min })); assert.ok(fs.statSync(f).size >= min);
    const pcm = execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', f, '-f', 's16le', '-'], { maxBuffer: 1e8 }); assert.deepEqual(pcm, F.wav(a).subarray(44));
    const g = flac.rellenar(fs.readFileSync(f), 90000); assert.ok(g.length >= 90000); fs.writeFileSync(f, g); assert.deepEqual(execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', f, '-f', 's16le', '-'], { maxBuffer: 1e8 }), pcm);
  }
});
test('Advanced Warfare: lista, reemplaza y deja el resto igual', async () => {
  const d = F.tmp(); F.aw(d); const h0 = huella(d); const inv = codaw.inventario(d); assert.equal(inv.fallos.length, 0); assert.equal(inv.firmados, 1); assert.equal(inv.voces.find((v) => v.voz).ms, 900); assert.equal(inv.voces.length, 3);
  assert.deepEqual(inv.voces.flatMap((v) => [...v.claves]).sort(), ['abc_dos', 'abc_dos#2', 'abc_tres', 'abc_uno']); assert.equal(inv.voces.find((v) => v.voz).voz, 'voiceovers/nivel/abc_020_pcap');
  const s = F.tmp(); const nueva = F.tono(2.5, 700); fs.writeFileSync(path.join(s, 'ABC_020_pcap.wav'), F.wav(nueva)); fs.writeFileSync(path.join(s, 'abc_uno.wav'), F.wav(F.tono(0.1, 90, 44100, 2))); fs.writeFileSync(path.join(s, 'nadie.wav'), F.wav(nueva));
  const r = await taller.aplicar(P('advanced-warfare'), d, { origen: s }); assert.equal(r.puestas, 2); assert.deepEqual(r.omitidos, ['nadie']); assert.ok(r.estado.aplicado);
  const z = codaw.abrir(fs.readFileSync(path.join(d, 'spanish/spa_nivel.ff'))).zona; const pak = fs.readFileSync(path.join(d, 'spanish/spa_soundfile54.pak')); const l = codaw.audios(z); assert.equal(l.length, 4);
  const x = l.find((a) => a.prep); const f = pak.subarray(x.off, x.off + x.tam); assert.equal(x.ms, 0); assert.equal(x.dur, 2500); assert.equal(flac.info(f).muestras, 120000); assert.deepEqual(z.subarray(x.prep.datos, x.prep.datos + 32768), f.subarray(0, 32768)); assert.equal(z.readUInt32LE(x.prep.p + 8), 120000);
  assert.equal(l[0].off, l[1].off); assert.equal(l[0].ms, 100); assert.equal(flac.info(pak.subarray(l[0].off)).canales, 1);
  const h1 = huella(path.join(d, 'spanish')); await taller.aplicar(P('advanced-warfare'), d, { origen: s }); assert.equal(huella(path.join(d, 'spanish')), h1, 'repetir no acumula');
  await taller.deshacer(P('advanced-warfare'), d); assert.equal(huella(d), h0);
});
test('Steam: juegos, copias repetidas y por qué no abre', async () => {
  const r = F.steam(F.tmp()); const { juegos, sueltas } = await steam.juegos(r.raiz); assert.equal(juegos.length, 7); assert.deepEqual(sueltas.map((x) => x.name), ['Copia vieja']); const bo = juegos.find((j) => j.appid === 202970); assert.equal(bo.dir, r.bo); assert.deepEqual(bo.otras, [r.otra]);
  assert.deepEqual((await steam.diagnostico(r.raiz, 202970)).map((x) => x.id), ['licencia', 'nube', 'cierre']); assert.equal((await steam.diagnostico(r.raiz, 209000)).length, 0);
});
test('Black Ops II: encuentra las voces de la otra copia, las pone, repara y deshace', async () => {
  const r = F.steam(F.tmp()); const p = P('black-ops-2'); const j = (await steam.juegos(r.raiz)).juegos.find((x) => x.appid === 202970); const h0 = huella(r.bo);
  const s = await taller.sugerir(p, j); assert.equal(s.length, 1); assert.equal(s[0].distintos, 2);
  const x = await taller.aplicar(p, r.bo, { origen: s[0].dir }); assert.deepEqual(x.omitidos, ['mpl_x.spanish.sabs']); assert.equal(x.estado.archivos, 2); assert.ok(fs.readFileSync(path.join(r.bo, 'sound/spl_a.spanish.sabs')).includes('latino')); assert.equal((await taller.sugerir(p, j)).length, 0);
  const nuevo = { ...p, version: '1.1.0' }; assert.ok(taller.estado(nuevo, r.bo).vieja); assert.equal((await taller.ponerAlDia(nuevo, r.bo)).rehecho, false); assert.ok(!taller.estado(nuevo, r.bo).vieja);
  fs.writeFileSync(path.join(r.bo, 'sound/spl_a.spanish.sabs'), Buffer.concat([F.MAG, Buffer.alloc(5000, 'espana')])); assert.equal(taller.estado(p, r.bo).rotos, 1); assert.equal((await taller.ponerAlDia(p, r.bo)).rehecho, true); assert.equal(taller.estado(p, r.bo).rotos, 0);
  await taller.deshacer(p, r.bo); assert.equal(huella(r.bo), h0);
});
test('Voces de Xbox 360 sin convertir: se rechazan y no se toca nada', async () => {
  const r = F.steam(F.tmp()); const h0 = huella(r.bo); const s = F.tmp(); fs.writeFileSync(path.join(s, 'spl_a.spanish.sabs'), Buffer.concat([Buffer.from('235855320000000e', 'hex'), Buffer.alloc(99)]));
  await assert.rejects(taller.aplicar(P('black-ops-2'), r.bo, { origen: s }), { code: 'FORMATO' }); assert.equal(huella(r.bo), h0);
  const x = Buffer.alloc(200); x.write('XEX2'); x.writeUInt32BE(1, 0x14); x.writeUInt32BE(0x40006, 0x18); x.writeUInt32BE(100, 0x1c); x.writeUInt32BE(0x415608c3, 112); const c = F.tmp(); fs.writeFileSync(path.join(c, 'default.xex'), x);
  const i = await fuentes.inspeccionar(path.join(c, 'default.xex')); assert.deepEqual(i.consola.map((k) => [k.tipo, k.titulo]), [['XEX', '415608C3']]); await assert.rejects(taller.aplicar(P('black-ops-2'), r.bo, { origen: c }), { code: 'CONSOLA' });
});
test('Ajustes .ini: cambia solo la clave y deshace', async () => { const r = F.steam(F.tmp()); const h0 = huella(r.bat); await taller.aplicar(P('arkham-origins'), r.bat); assert.match(fs.readFileSync(path.join(r.bat, 'SinglePlayer/BMGame/Config/BmEngine.ini'), 'latin1'), /^\[Engine\]\r\nLanguage=Esm\r\nOtro=1\r\n$/); await taller.deshacer(P('arkham-origins'), r.bat); assert.equal(huella(r.bat), h0); });
test('ZIP: solo saca lo que hace falta', async (t) => { const r = F.steam(F.tmp()); const d = F.tmp(); try { execFileSync('zip', ['-qr', path.join(d, 'v.zip'), 'sound'], { cwd: r.otra }); execFileSync('tar', ['-tf', path.join(d, 'v.zip')], { stdio: 'ignore' }); } catch (_) { t.skip('sin zip'); return; } const x = await taller.aplicar(P('black-ops-2'), r.bo, { origen: path.join(d, 'v.zip') }); assert.equal(x.estado.archivos, 2); assert.ok(!fs.existsSync(path.join(r.bo, '_latinizalo/temporal'))); });
test('Catálogo: huellas al día y nada peligroso', () => {
  const i = JSON.parse(fs.readFileSync(path.join(BASE, 'indice.json'))); assert.equal(sha(fs.readFileSync(path.join(BASE, 'ajustes.json'))), i.ajustes, 'ejecuta tools/catalogo.py'); for (const x of i.parches) { assert.equal(sha(fs.readFileSync(path.join(BASE, `${x.id}.json`))), x.sha256, `${x.id}: ejecuta tools/catalogo.py`); assert.equal(sha(fs.readFileSync(path.join(BASE, 'emblemas', `${x.id}.svg`))), x.emblema); } assert.equal(new Catalogo('/no').lista().length, i.parches.length);
  const b = P('black-ops-2'); for (const m of [{ reglas: [{ si: 'x', a: '../..' }] }, { reglas: [{ si: '\\.dll$', a: 'sound' }] }, { ini: [{ archivo: 'C:/a.ini', clave: 'A', valor: 'b' }] }, { parametros: ['-x & calc'] }, { emblema: '../a.svg' }]) assert.throws(() => validar({ ...b, ...m })); assert.throws(() => validar({ ...b, motor: 'nuevo' }), { code: 'APP_VIEJA' });
});
test('Actualización de parches: baja, comprueba la huella y no rompe lo que hay', async () => {
  const red = F.tmp(); fs.cpSync(BASE, red, { recursive: true }); const ap = path.join(F.tmp(), 'parches'); const traer = async (u) => { const f = path.join(red, new URL(u).pathname.slice(1)); return { ok: fs.existsSync(f), status: 404, arrayBuffer: async () => fs.readFileSync(f) }; }; const c = new Catalogo(ap, { url: 'https://x/', traer });
  assert.equal(await c.buscar(), null); const f = path.join(red, 'black-ops-2.json'); const p = JSON.parse(fs.readFileSync(f)); p.version = '1.2.0'; fs.writeFileSync(f, JSON.stringify(p)); const i = JSON.parse(fs.readFileSync(path.join(red, 'indice.json'))); i.revision++; const e = i.parches.find((x) => x.id === p.id); e.version = '1.2.0'; e.novedad = 'Arreglo'; fs.writeFileSync(path.join(red, 'indice.json'), JSON.stringify(i));
  await assert.rejects(c.actualizar(), /no coincide/); assert.equal(c.lista().find((x) => x.id === p.id).version, '1.0.0'); e.sha256 = sha(fs.readFileSync(f)); fs.writeFileSync(path.join(red, 'indice.json'), JSON.stringify(i));
  assert.deepEqual((await c.buscar()).cambios.map((x) => [x.id, x.antes, x.version, x.novedad]), [['black-ops-2', '1.0.0', '1.2.0', 'Arreglo']]); await c.actualizar(); assert.equal(c.lista().find((x) => x.id === p.id).version, '1.2.0'); assert.equal(await c.buscar(), null); assert.ok(c.emblema(c.lista()[0]).startsWith('<svg'));
});
test('GOD: recorre el disco y saca solo lo pedido', async () => {
  const d = F.tmp(); const f = path.join(d, 'ABCDEF'); const { datos } = hacerGod(f, 'voz.wav', crypto.randomBytes(1500000));
  const i = await fuentes.inspeccionar(d); assert.deepEqual(i.consola.map((x) => [x.tipo, x.titulo, x.nombre]), [['GOD', '415608C3', 'Juego']]); const s = F.tmp(); const l = await fuentes.extraerGod(f, s, (r) => /\.wav$/.test(r)); assert.equal(l.length, 1); assert.deepEqual(fs.readFileSync(path.join(s, 'sound/voz.wav')), datos);
});
test('DLSS 5: detecta, ajusta, quita, vuelve a poner y no toca lo del juego', async () => {
  const x = require('../src/core/dlss5'); const d = F.tmp(); const w = (r, t) => { const p = path.join(d, r); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); }; const B = 'Bin/Win64/';
  w('juego.exe', 'x'); w(`${B}nvngx_dlss.dll`, 'del juego'); assert.deepEqual((({ tipo, nativo }) => ({ tipo, nativo }))(await x.estado(d)), { tipo: 'no', nativo: true }); const h0 = huella(d);
  const p = { [`${B}dxgi.dll`]: 'r', [`${B}dlss5-feed.addon64`]: 'a', [`${B}renodx-dlss5.addon64`]: 'n', [`${B}nvngx_dlssnr.dll`]: 'm', [`${B}reshade-shaders/Shaders/F.fx`]: 'f', [`${B}dlss5-feed.cfg`]: 'enabled=1\r\nwork_resolution=100\r\n', [`${B}ReShade.ini`]: '[ADDON]\r\nA=1\r\n\r\n[GENERAL]\r\nPerformanceMode=0\r\n\r\n[INPUT]\r\nK=1\r\n', [`${B}ReShadePreset.ini`]: 'Techniques=Lumenite_Kernel@k.fx,DLSS5_Feed@f.fx,Lumenite_LSAO@l.fx\r\n' };
  for (const [r, t] of Object.entries(p)) w(r, t); w('_DLSS5_Backup/manifest.json', JSON.stringify({ game: { bitness: 64 }, replaced: [], added: Object.keys(p).map((r) => r.replace(/\//g, '\\')) })); const h1 = huella(d);
  let e = await x.estado(d); assert.equal(e.tipo, 'activo'); assert.ok(e.nativo && e.ajustable); await x.ajustar(d, 'equilibrado'); const l = (r) => fs.readFileSync(path.join(d, B, r), 'latin1'); assert.match(l('dlss5-feed.cfg'), /work_resolution=75\r\nwork_upscale=1/); assert.match(l('ReShade.ini'), /\[GENERAL\]\r\nSkipLoadingDisabledEffects=1\r\nPerformanceMode=1\r\n\r\n\[INPUT\]/); assert.equal(l('ReShadePreset.ini'), 'Techniques=Lumenite_Kernel@k.fx,DLSS5_Feed@f.fx\r\n'); assert.equal((await x.estado(d)).ajuste, 'equilibrado');
  await x.ajustar(d, 'calidad'); assert.match(l('ReShadePreset.ini'), /LSAO/); await x.ajustar(d, 'original'); assert.equal(huella(d), h1);
  w(`${B}dlss5-feed.log`, 'log'); await x.quitar(d); assert.equal((await x.estado(d)).tipo, 'guardado'); assert.equal(fs.readFileSync(path.join(d, B, 'nvngx_dlss.dll'), 'utf8'), 'del juego'); assert.ok(!fs.existsSync(path.join(d, B, 'reshade-shaders')));
  w('EasyAntiCheat/EasyAntiCheat_x64.dll', ''); await assert.rejects(x.poner(d), { code: 'TRAMPAS' }); fs.rmSync(path.join(d, 'EasyAntiCheat'), { recursive: true }); await x.poner(d); assert.equal(huella(d), h1);
  fs.rmSync(path.join(d, '_DLSS5_Backup'), { recursive: true }); await assert.rejects(x.quitar(d), { code: 'SIN_REGISTRO' }); assert.equal((await x.estado(d)).tipo, 'activo');
  for (const r of Object.keys(p)) fs.rmSync(path.join(d, r)); fs.rmSync(path.join(d, B, 'reshade-shaders'), { recursive: true }); w(`${B}dlss5-feed.log`, 'l'); assert.equal((await x.estado(d)).tipo, 'restos'); await x.quitar(d); assert.equal(huella(d), h0);
  w(`${B}nvngx_dlssnr.dll`, 'oficial'); assert.equal((await x.estado(d)).tipo, 'juego');
});
test('GOD dentro de un comprimido: lo reconoce sin extraer, y lo abre si el parche sabe usarlo', async () => {
  const L = (...n) => n.map((ruta) => ({ ruta, tam: 1 })); const G = 'Juego/415608C3/00007000/ABCDEF0123456789AB';
  assert.deepEqual(fuentes.consolaEnLista(L(G, `${G}.data/Data0000`, `${G}.data/Data0001`, 'leeme.txt')).map((x) => [x.tipo, x.titulo, x.partes, x.completo]), [['GOD', '415608C3', 2, true]]); assert.equal(fuentes.consolaEnLista(L(G, `${G}.data/Data0001`))[0].completo, false); assert.equal(fuentes.consolaEnLista(L('A/default.xex'))[0].nombre, 'A'); assert.equal(fuentes.consolaEnLista(L('a.txt')).length, 0);
  const d = F.tmp(); const { datos } = hacerGod(path.join(d, '415608C3/00007000/ABCDEF0123456789AB'), 'spl_a.spanish.sabs', Buffer.concat([F.MAG, Buffer.alloc(9000, 'latino')])); const z = path.join(F.tmp(), 'juego.zip'); execFileSync('tar', ['-cf', path.basename(z), '-C', d, '415608C3'], { cwd: path.dirname(z) });
  const r = F.steam(F.tmp()); const h0 = huella(r.bo); await assert.rejects(taller.aplicar(P('black-ops-2'), r.bo, { origen: z }), (e) => e.code === 'CONSOLA' && /no extraje nada/.test(e.message)); assert.equal(huella(r.bo), h0);
  const x = await taller.aplicar({ ...P('black-ops-2'), desdeConsola: true }, r.bo, { origen: z }); assert.equal(x.estado.archivos, 1); assert.deepEqual(fs.readFileSync(path.join(r.bo, 'sound/spl_a.spanish.sabs')), datos); await taller.deshacer(P('black-ops-2'), r.bo); assert.equal(huella(r.bo), h0);
});
test('RAR en partes y con contraseña: la pide, la comprueba y ve el juego de dentro', async () => {
  const f = path.join(__dirname, 'rar', 'clave.part2.rar'); // sirve elegir cualquier parte
  await assert.rejects(fuentes.inspeccionar(f), { code: 'NEEDS_PASSWORD' }); await assert.rejects(fuentes.inspeccionar(f, { clave: 'otra' }), { code: 'BAD_PASSWORD' });
  const i = await fuentes.inspeccionar(f, { clave: 'AnDreX' }); assert.equal(i.partes, 3); assert.equal(i.consola[0].tipo, 'XEX');
  const r = F.steam(F.tmp()); await assert.rejects(taller.aplicar(P('advanced-warfare'), r.awd, { origen: f, clave: 'AnDreX' }), /RAR de 3 partes/);
  const d = F.tmp(); fs.copyFileSync(f, path.join(d, 'clave.part2.rar')); await assert.rejects(fuentes.inspeccionar(path.join(d, 'clave.part2.rar')), { code: 'MISSING_VOLUME' });
});
test('Otras tiendas: Epic, GOG y Ubisoft', async () => {
  const t = require('../src/core/tiendas'); const d = F.tmp(); const j = path.join(d, 'Juego'); fs.mkdirSync(j); const m = path.join(d, 'm'); fs.mkdirSync(m); const w = (n, o) => fs.writeFileSync(path.join(m, `${n}.item`), JSON.stringify({ DisplayName: n, AppName: n, InstallLocation: j, LaunchExecutable: 'a.exe', AppCategories: ['games'], ...o })); w('Uno', {}); w('Dos', { bIsIncompleteInstall: true }); w('Motor', { AppCategories: ['engines'] }); fs.writeFileSync(path.join(m, 'x.item'), '{');
  assert.deepEqual((await t.epic(m)).map((x) => [x.name, x.url]), [['Uno', 'com.epicgames.launcher://apps/Uno?action=launch&silent=true']]);
  assert.equal(t.gog(`\r\nHKEY_LOCAL_MACHINE\\SOFTWARE\\X\\123\r\n    gameName    REG_SZ    Mi Juego\r\n    path    REG_SZ    ${j}\r\n    exe    REG_SZ    b.exe\r\n`)[0].id, 'gog-123'); assert.equal(t.ubi(`HKEY_LOCAL_MACHINE\\SOFTWARE\\Installs\\895\r\n    InstallDir    REG_SZ    ${j}/\r\n    Language    REG_SZ    es\r\n`)[0].url, 'uplay://launch/895/0'); assert.equal(t.gog('').length, 0);
});
test('Ajustes según el PC: solo cambia lo que existe y devuelve cada valor', async () => {
  const o = require('../src/core/optimo'); const tabla = new Catalogo('/no').ajustes(); const d = F.tmp(); const L = F.tmp(); const G = F.tmp(); const base = { local: L, documentos: L }; fs.mkdirSync(path.join(d, 'Pal/Content/Paks'), { recursive: true }); const p = { vram: 8, ancho: 2560, alto: 1080, hz: 100 };
  assert.equal((await o.estado(F.tmp(), 1, tabla, base, p, 'x', G)).soporte, 'no'); assert.equal((await o.estado(d, 1, tabla, base, p, 'x', G)).soporte, 'abrir');
  const f = path.join(L, 'Pal/Saved/Config/WindowsNoEditor/GameUserSettings.ini'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, '[Internationalization]\r\nA=True\r\n'); assert.equal((await o.estado(d, 1, tabla, base, p, 'x', G)).soporte, 'no'); const t0 = '[ScalabilityGroups]\r\nsg.ResolutionQuality=100\r\nsg.ShadowQuality=3\r\nsg.TextureQuality=2\r\n\r\n[/Script/Engine.GameUserSettings]\r\nResolutionSizeX=1280\r\nResolutionSizeY=720\r\nFrameRateLimit=0.000000\r\nOtro=1\r\n'; fs.writeFileSync(f, t0);
  await o.aplicar(d, 1, tabla, base, p, 'x', G, 'equilibrado'); let t = fs.readFileSync(f, 'latin1'); assert.match(t, /sg.ResolutionQuality=100\r\nsg.ShadowQuality=2\r\nsg.TextureQuality=2\r\n/); assert.match(t, /X=2560\r\nResolutionSizeY=1080\r\nFrameRateLimit=100.000000\r\nOtro=1/); assert.ok(!/Foliage/.test(t)); assert.equal((await o.estado(d, 1, tabla, base, p, 'x', G)).nivel, 'equilibrado');
  await o.aplicar(d, 1, tabla, base, p, 'x', G, 'fluidez'); assert.match(fs.readFileSync(f, 'latin1'), /sg.ShadowQuality=1/); await o.aplicar(d, 1, tabla, base, { ...p, vram: 2 }, 'x', G, 'fluidez'); assert.match(fs.readFileSync(f, 'latin1'), /sg.ShadowQuality=0/); await o.aplicar(d, 1, tabla, base, p, 'x', G, 'original'); assert.equal(fs.readFileSync(f, 'latin1'), t0);
  assert.throws(() => o.validar({ niveles: [{ vram: 1, sg: { 'r.Algo': 1 } }] })); assert.throws(() => o.validar({ ...tabla, carpetas: { 1: 'LOCAL/../../x' } }));
});
test('Gráficos de Rogue: según GPU, CPU, RAM y pantalla, respeta solo lectura y deshace', async () => {
  const o = require('../src/core/optimo'); const tabla = new Catalogo('/no').ajustes(); const d = F.tmp(); const L = F.tmp(); const G = F.tmp(); const base = { local: L, documentos: L }; const p = { vram: 8, ancho: 2560, alto: 1080, hz: 100, nucleos: 12, ram: 32 };
  fs.writeFileSync(path.join(d, 'ACC.exe'), ''); fs.writeFileSync(path.join(d, 'DataPC_NorthAtlantic.forge'), ''); assert.equal((await o.estado(d, 1, tabla, base, p, 'r', G)).soporte, 'abrir');
  const f = path.join(L, "Assassin's Creed Rogue/AssassinRogue.ini"); fs.mkdirSync(path.dirname(f)); const t0 = '[Graphics_DX11]\r\nDisplayWidth=1280\r\nDisplayHeight=720\r\nRefreshRate=60\r\nAntiAliasingMode=0\r\nOceanQuality=0\r\nVSync=0\r\nShadowQuality=1\r\nSSAO=0\r\nOtro=7\r\n'; fs.writeFileSync(f, t0); fs.chmodSync(f, 0o444);
  const v = (k) => Number(new RegExp(`^${k}=(\\d+)`, 'm').exec(fs.readFileSync(f, 'latin1'))[1]); const pon = (q, n, l) => o.aplicar(d, 1, tabla, base, { ...p, ...q }, 'r', G, n, l);
  await pon({}, 'equilibrado'); assert.deepEqual(['DisplayWidth', 'RefreshRate', 'AntiAliasingMode', 'OceanQuality', 'VSync', 'ShadowQuality', 'SSAO', 'Otro'].map(v), [2560, 100, 1, 2, 0, 3, 3, 7]); assert.equal(fs.statSync(f).mode & 0o222, 0); let e = await o.estado(d, 1, tabla, base, p, 'r', G); assert.deepEqual([e.propio, e.nivel, e.libre, e.cambios], [true, 'equilibrado', true, 0]);
  await pon({}, 'equilibrado', false); assert.equal(v('VSync'), 1); await pon({}, 'equilibrado', true); assert.equal(v('VSync'), 0); await pon({}, 'calidad'); assert.equal(v('VSync'), 0); await pon({}, 'calidad', false); assert.equal(v('VSync'), 1);
  await pon({ nucleos: 4 }, 'equilibrado'); assert.equal(v('ShadowQuality'), 2); await pon({ ram: 4, nucleos: 4, vram: 2 }, 'equilibrado'); assert.equal(v('SSAO'), 0); await pon({ ancho: 3840, alto: 2160, hz: 144, vram: 8 }, 'equilibrado'); assert.equal(v('SSAO'), 2); await pon({ vram: 0 }, 'fluidez'); assert.equal(v('OceanQuality'), 0);
  await pon({}, 'original'); assert.equal(fs.readFileSync(f, 'latin1'), t0); assert.throws(() => o.validar({ ...tabla, juegos: [{ ...tabla.juegos[0], r: '../x.ini' }] })); assert.throws(() => o.validar({ ...tabla, juegos: [{ ...tabla.juegos[0], niveles: [{ vram: 0, claves: { A: 'x' } }] }] }));
});
test('Idiomas: todas las líneas completas y con las mismas partes', () => {
  const { TEXTOS, IDIOMAS } = require('../src/ui/idiomas'); const v = new Set(); const partes = (s) => new Set(s.match(/\{\w+\}/g) || []);
  for (const l of TEXTOS) { assert.equal(l.length, IDIOMAS.length, l[0]); assert.ok(l.every((x) => x.trim()), l[0]); assert.ok(!v.has(l[0]), `repetida: ${l[0]}`); v.add(l[0]); for (const x of l.slice(1)) for (const k of partes(x)) assert.ok(partes(l[0]).has(k), x); }
  for (const p of new Catalogo('/no').lista()) assert.ok(v.has(p.texto), `sin traducir: ${p.id}`);
});
test('GOD: se reconoce desde cualquier punto, con DLC y actualizaciones, y avisa si faltan partes', async () => {
  const d = F.tmp(); const f = path.join(d, '41560914/00007000/ABCDEF0123456789AB'); hacerGod(f, 'a.bin', crypto.randomBytes(5000)); const paq = (r, tipo) => { const c = Buffer.alloc(0x2000); c.write('LIVE'); c.writeUInt32BE(tipo, 0x344); c.writeUInt32BE(0x41560914, 0x360); fs.mkdirSync(path.dirname(path.join(d, r)), { recursive: true }); fs.writeFileSync(path.join(d, r), c); }; paq('41560914/00000002/DLC1', 2); paq('41560914/000B0000/tu00000001_00000000', 0xb0000); fs.writeFileSync(path.join(d, 'LEEME'), Buffer.alloc(9000));
  assert.deepEqual((await fuentes.inspeccionar(d)).consola.map((x) => [x.tipo, x.nombre, x.completo]), [['GOD', 'Juego', true], ['TU', '', true], ['DLC', '', true]]);
  for (const x of [f, `${f}.data`, `${f}.data/Data0000`, path.dirname(f)]) assert.equal((await fuentes.inspeccionar(x)).consola[0].tipo, 'GOD', x);
  const h = fs.openSync(f, 'r+'); fs.writeSync(h, Buffer.from([0, 0, 0, 3]), 0, 4, 0x39d); fs.closeSync(h); assert.equal((await fuentes.inspeccionar(f)).consola[0].completo, false);
});
test('ReShade: detecta, actualiza desde el instalador, guarda la anterior y no toca otras DLL', async () => {
  const zlib = require('node:zlib'); const http = require('node:http'); const d = F.tmp();
  const dll = (v, firmada) => { const b = Buffer.alloc(150000); b.write('MZ'); b.writeUInt32LE(0x80, 0x3c); b.writeUInt32LE(0x4550, 0x80); b.writeUInt16LE(0x8664, 0x84); if (firmada) b.writeUInt32LE(9, 0x80 + 24 + 112 + 36); b.write('ReShade', 2000, 'utf16le'); b.write('crosire', 2100); b.write('bd04effe', 3000, 'hex'); b.writeUInt16LE(v[1], 3008); b.writeUInt16LE(v[0], 3010); b.writeUInt16LE(v[2], 3014); return b; };
  const zip = (l) => { const a = []; const c = []; let o = 0; for (const [n, x] of l) { const z = zlib.deflateRawSync(x); const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50); h.writeUInt16LE(8, 8); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(x.length, 22); h.writeUInt16LE(n.length, 26); const k = Buffer.alloc(46); k.writeUInt32LE(0x02014b50); k.writeUInt16LE(8, 10); k.writeUInt32LE(z.length, 20); k.writeUInt32LE(x.length, 24); k.writeUInt16LE(n.length, 28); k.writeUInt32LE(o, 42); a.push(h, Buffer.from(n), z); c.push(k, Buffer.from(n)); o += 30 + n.length + z.length; } const cd = Buffer.concat(c); const e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50); e.writeUInt16LE(l.length, 8); e.writeUInt16LE(l.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(o, 16); return Buffer.concat([...a, cd, e]); };
  const exe = Buffer.concat([Buffer.alloc(5000, 'M'), zip([['ReShade32.dll', dll([6, 9, 1])], ['ReShade64.dll', dll([6, 9, 1])]]), Buffer.alloc(900, 'firma')]); const pedidos = [];
  const s = http.createServer((q, r) => { pedidos.push(q.url); r.end(q.url === '/tags' ? '[{"name":"v6.8.0"},{"name":"v6.9.1"},{"name":"v6.10-x"}]' : exe); }); await new Promise((r) => s.listen(0, '127.0.0.1', r)); const u = `http://127.0.0.1:${s.address().port}/`;
  process.env.LATINIZALO_RESHADE = u; process.env.LATINIZALO_RESHADE_VER = `${u}tags`; delete require.cache[require.resolve('../src/core/reshade')]; const x = require('../src/core/reshade');
  try {
    const vieja = dll([6, 8, 0]); fs.mkdirSync(path.join(d, 'bin')); fs.writeFileSync(path.join(d, 'bin', 'dxgi.dll'), vieja); const otra = Buffer.alloc(200000, 'x'); fs.writeFileSync(path.join(d, 'd3d11.dll'), otra);
    assert.deepEqual(await x.estado(d), { hay: true, version: '6.8.0', nueva: '6.9.1', vieja: true, anterior: null }); assert.deepEqual(x.abrir(exe)['64'].length, 150000);
    if (process.platform !== 'win32') {
      assert.equal((await x.actualizar(d, path.join(d, 'baja'))).cambiadas, 1); assert.ok(pedidos.includes('/ReShade_Setup_6.9.1_Addon.exe')); assert.equal((await x.estado(d)).anterior, '6.8.0'); assert.equal((await x.actualizar(d, path.join(d, 'baja'))).cambiadas, 0);
      await x.volver(d); assert.ok(fs.readFileSync(path.join(d, 'bin', 'dxgi.dll')).equals(vieja));
    } else await assert.rejects(x.actualizar(d, path.join(d, 'baja')), { code: 'FIRMA' });
    assert.ok(fs.readFileSync(path.join(d, 'd3d11.dll')).equals(otra)); assert.equal(x.identifica(dll([6, 8, 0], true)).complementos, false); assert.throws(() => x.abrir(Buffer.alloc(5000)), { code: 'DAÑADO' });
  } finally { s.close(); }
});
test('DLSS 5: detecta la profundidad vacia y la arregla sin perder los ajustes', async () => {
  const x = require('../src/core/dlss5'); const d = F.tmp(); const w = (r, t) => { fs.writeFileSync(path.join(d, r), t); }; const sonda = (v) => `[feed] MV probe (centre): mean |mv| 2.371 px\n${`[feed] Depth probe: min 0, variance ${v}, 100% finite\n`.repeat(4)}`;
  w('dlss5-feed.addon64', 'a'); w('ReShade.ini', '[GENERAL]\r\nPerformanceMode=1\r\n'); w('dlss5-feed.log', sonda('0')); assert.equal((await x.estado(d)).profundidad, 'vacia');
  assert.deepEqual(await x.arreglarProfundidad(d), { hecho: true }); assert.match(fs.readFileSync(path.join(d, 'ReShade.ini'), 'utf8'), /PerformanceMode=1[^]*\[DEPTH\]\r\nDepthCopyBeforeClears=1/); assert.deepEqual(await x.arreglarProfundidad(d), { hecho: false, ya: true });
  w('dlss5-feed.log', sonda('0.03')); assert.equal((await x.estado(d)).profundidad, 'bien'); w('dlss5-feed.log', sonda('0').replace('2.371', '0.001')); assert.equal((await x.estado(d)).profundidad, null);
});
test('Fluidez: elige la resolucion de DLSS 5 con lo medido y quita el suavizado del raton', async () => {
  const x = require('../src/core/fluido'); const D5 = require('../src/core/dlss5'); const d = F.tmp(); const linea = (ms, gpu, peor = 45) => `[feed] 600 frames: feed CPU 4 ms/frame | frame interval ${ms} ms (0 fps) | feed CPU is 1% | feed GPU ${gpu} ms/frame (1%) | worst frame ${peor} ms (feed 1)\n`;
  assert.equal(x.medir(linea(10, 3).repeat(3)), null); assert.equal(x.medir(linea(10, 3).repeat(4) + linea(500, 3, 9000).repeat(9)).ms, 10);
  const c = x.decidir({ ms: 13.4, gpu: 8.6 }, 100, 99); assert.equal(c.resolucion, 85); assert.ok(!c.corto); assert.ok(x.decidir({ ms: 40, gpu: 5 }, 100, 60).corto); assert.equal(x.decidir({ ms: 8, gpu: 4 }, 100, 60).resolucion, 100);
  // una vez ajustado no vuelve a cambiar con la medida nueva
  assert.equal(x.decidir({ ms: 11.0, gpu: 6.2 }, 85, 99).resolucion, 85);
  const w = (r, t) => fs.writeFileSync(path.join(d, r), t); w('dlss5-feed.addon64', 'a'); w('dlss5-feed.cfg', 'enabled=1\nwork_resolution=100\nwork_upscale=0\n'); await assert.rejects(D5.ajustar(d, 'auto', 99), { code: 'SIN_DATOS' });
  w('dlss5-feed.log', `[feed] config: enabled=1 work_resolution=100%\n${linea(13.4, 8.6).repeat(5)}`); const r = await D5.ajustar(d, 'auto', 99); assert.match(r.cambios.join(' '), /85 %.*75 FPS/); assert.match(fs.readFileSync(path.join(d, 'dlss5-feed.cfg'), 'utf8'), /work_resolution=85\r?\nwork_upscale=1/); assert.equal((await D5.estado(d)).ajuste, 'auto');
  const g = path.join(d, 'GameUserSettings.ini'); const inp = path.join(d, 'Input.ini'); const orig = '[/Script/Engine.InputSettings]\r\nbEnableMouseSmoothing=True\r\nA=1\r\n[B]\r\nbEnableMouseSmoothing=True\r\n'; fs.writeFileSync(inp, orig); const G = path.join(d, 'guarda');
  assert.equal((await x.ratonPoner(g, 'j', G)).hecho, true); const t = fs.readFileSync(inp, 'utf8'); assert.match(t, /InputSettings\]\r\nbViewAccelerationEnabled=False\r\nbEnableMouseSmoothing=False\r\nA=1\r\n\[B\]\r\nbEnableMouseSmoothing=True/); assert.equal((await x.ratonPoner(g, 'j', G)).hecho, false);
  await x.ratonVolver('j', G); assert.equal(fs.readFileSync(inp, 'utf8'), orig); fs.rmSync(inp); await x.ratonPoner(g, 'j', G); assert.ok(fs.existsSync(inp)); await x.ratonVolver('j', G); assert.ok(!fs.existsSync(inp)); assert.equal((await x.raton(null, 'j', G)).soporte, false);
});
test('Parches de juego: instala, detecta, repara, actualiza y quita sin dejar rastro', async () => {
  const M = require('../src/core/mods'); const { createHash } = require('node:crypto'); const h = (b) => createHash('sha256').update(b).digest('hex'); const d = F.tmp(); const docs = F.tmp(); const red = F.tmp(); const W = (b, r, t) => { fs.mkdirSync(path.dirname(path.join(b, r)), { recursive: true }); fs.writeFileSync(path.join(b, r), t); }; const L = (b, r) => fs.readFileSync(path.join(b, r), 'utf8'); const hay = (r) => fs.existsSync(path.join(d, r));
  const c5 = ['a', 'b', 'c', 'd', 'e']; const J = { exe: 'J.exe', marca: 'm.forge' }; const car = 'x Ultimate ASI Loader'; const A = (r, t, k) => { W(red, `p1/${path.basename(r)}`, t); return { r, a: path.basename(r), h: h(t), ...k }; };
  const cat = M.validar({ mods: [{ id: 'uno', version: '1.0.0', juego: J, publicacion: 'p1', nombre: c5, texto: c5, archivos: [A('dinput8.dll', car, { cargador: true }), A('plugins/uno.asi', 'uno'), A('plugins/uno.ini', 'x=1')], restos: ['plugins/uno.log'], ajustes: [{ en: 'documentos', r: 'J/j.ini', claves: { Ancho: '{ancho}', VSync: '1' } }] },
    { id: 'dos', version: '1.0.0', juego: J, publicacion: 'p1', nombre: c5, texto: c5, archivos: [A('dinput8.dll', car, { cargador: true }), A('plugins/dos.asi', 'dos')], choca: ['viejo.asi'] }, { id: 'intro', version: '1.0.0', juego: J, nombre: c5, texto: c5, apagar: ['v/logo.bik', 'v/no.bik'] }] });
  W(d, 'J.exe', 'x'); W(d, 'm.forge', 'x'); W(d, 'v/logo.bik', 'video'); const orig = '[G]\r\nAncho=800\r\nVSync=0\r\nOtro=7\r\n'; W(docs, 'J/j.ini', orig); fs.chmodSync(path.join(docs, 'J/j.ini'), 0o444);
  const s = require('node:http').createServer((q, a) => { try { a.end(fs.readFileSync(path.join(red, q.url))); } catch (_) { a.statusCode = 404; a.end(); } }).listen(0); process.env.LATINIZALO_MODS = `http://127.0.0.1:${s.address().port}/`; const p = { ancho: 2560, alto: 1080, hz: 100 }; const E = async () => Object.fromEntries((await M.estado(cat, d, docs, p)).map((x) => [x.id, x.estado + (x.cambiado ? '*' : '')]));
  try {
    assert.deepEqual(await E(), { uno: 'falta', dos: 'falta', intro: 'falta' }); for (const i of ['uno', 'dos', 'intro']) await M.poner(cat, d, docs, p, i); assert.deepEqual(await E(), { uno: 'puesto', dos: 'puesto', intro: 'puesto' });
    assert.equal(L(docs, 'J/j.ini'), '[G]\r\nAncho=2560\r\nVSync=1\r\nOtro=7\r\n'); assert.equal(fs.statSync(path.join(docs, 'J/j.ini')).mode & 0o200, 0); assert.ok(!hay('v/logo.bik') && hay('v/logo.bik.apagado'));
    W(d, 'plugins/uno.log', 'l'); fs.rmSync(path.join(d, 'plugins/uno.asi')); W(d, 'v/logo.bik', 'otra vez'); assert.equal((await E()).intro, 'reparar'); await M.poner(cat, d, docs, p, 'intro'); assert.equal((await E()).intro, 'puesto'); W(d, 'plugins/uno.asi', 'version vieja'); assert.equal((await E()).uno, 'actualizar'); await M.poner(cat, d, docs, p, 'uno'); assert.equal((await E()).uno, 'puesto');
    await M.quitar(cat, d, docs, 'uno'); assert.ok(hay('dinput8.dll'), 'el cargador sigue: lo usa otro parche'); assert.equal(L(docs, 'J/j.ini'), orig); assert.ok(!hay('plugins/uno.ini') && !hay('plugins/uno.log')); await M.quitar(cat, d, docs, 'dos'); await M.quitar(cat, d, docs, 'intro'); assert.deepEqual(fs.readdirSync(d).sort(), ['J.exe', 'm.forge', 'v']); assert.deepEqual(fs.readdirSync(path.join(d, 'v')), ['logo.bik']);
    W(d, 'viejo.asi', 'x'); assert.equal((await E()).dos, 'choca'); await assert.rejects(M.poner(cat, d, docs, p, 'dos'), { code: 'OTRO' }); W(d, 'dinput8.dll', 'de otro mod'); assert.equal((await E()).uno, 'choca'); fs.rmSync(path.join(d, 'dinput8.dll')); W(red, 'p1/uno.asi', 'cambiado'); await assert.rejects(M.poner(cat, d, docs, p, 'uno'), { code: 'DAÑADO' }); assert.ok(!hay('dinput8.dll'));
    for (const x of [{ r: '../x.asi' }, { r: 'x.exe' }, { r: 'x.dll' }, { a: '../x' }]) assert.throws(() => M.validar({ mods: [{ ...cat.mods[0], archivos: [{ ...cat.mods[0].archivos[1], ...x }] }] })); assert.throws(() => M.validar({ mods: [{ ...cat.mods[0], apagar: ['J.exe'] }] }));
    M.validar(JSON.parse(fs.readFileSync(path.join(__dirname, '../parches/mods.json'))));
  } finally { s.close(); delete process.env.LATINIZALO_MODS; fs.chmodSync(path.join(docs, 'J/j.ini'), 0o644); }
});
