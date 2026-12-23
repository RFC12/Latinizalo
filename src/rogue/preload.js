'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const api = {}; for (const n of ['estado', 'poner', 'quitar', 'todo', 'nada', 'graficos', 'botones', 'fps', 'comunidad', 'ponerOtro', 'quitarOtro', 'trucos', 'jugar', 'vivo', 'elegir', 'idioma', 'enlace']) api[n] = (...a) => ipcRenderer.invoke(n, ...a);
api.foco = (f) => ipcRenderer.on('foco', () => f()); contextBridge.exposeInMainWorld('rogue', api);
