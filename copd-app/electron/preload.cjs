const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("desktop", {
  load: () => ipcRenderer.invoke("load"),
  save: (text) => ipcRenderer.invoke("save", String(text)),
  saveFile: (name, text) => ipcRenderer.invoke("saveFile", String(name), String(text)),
  print: () => ipcRenderer.invoke("print"),
  remind: (title, list) => ipcRenderer.invoke("remind", String(title), list),
});
