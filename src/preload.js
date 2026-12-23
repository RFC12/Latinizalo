'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');
const api = {}; for (const n of ['lista', 'aplicar', 'deshacer', 'alDia', 'abrir', 'carpeta', 'elegir', 'mirar', 'diagnostico', 'exportar', 'novedades', 'actualizarParches', 'actualizarApp', 'enlace', 'propiedades', 'dlss', 'dlssHacer', 'reshade', 'reshadeHacer', 'reshades', 'mods', 'modsTodos', 'modHacer', 'raton', 'ratonHacer', 'abrirDlss', 'opciones', 'ponerOpcion', 'pc', 'optimo', 'optimizar', 'agregar', 'olvidar', 'imagen', 'automatico']) api[n] = (...a) => ipcRenderer.invoke(n, ...a);
api.ruta = (f) => webUtils.getPathForFile(f); api.al = (n, f) => ipcRenderer.on(n, (_e, d) => f(d));
contextBridge.exposeInMainWorld('lat', api);
