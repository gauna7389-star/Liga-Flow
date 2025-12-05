/* saveManager.js
   Manager de guardado para Modo Carrera
   - localStorage con key y versión
   - autosave con backups rotativos
   - export / import (JSON)
   - hooks: onSave, onLoad, onError
*/

(function(global){
  const STORAGE_KEY = "career_save_v1";      // main key
  const BACKUP_PREFIX = "career_backup_v1_"; // backups: 0..n-1
  const BACKUP_COUNT = 5;                    // cuántos backups mantener
  const AUTOSAVE_INTERVAL_MS = 30_000;       // 30s por defecto (ajustable)

  // Estado interno
  let autosaveTimer = null;
  let autosaveEnabled = true;
  let autosaveInterval = AUTOSAVE_INTERVAL_MS;

  // Hooks / listeners
  const listeners = {
    save: [],   // (data) => {}
    load: [],   // (data) => {}
    error: []   // (err) => {}
  };

  // Utils
  function safeJSONParse(str){
    try { return JSON.parse(str); } catch(e) { return null; }
  }
  function nowISO(){ return (new Date()).toISOString(); }

  /* -------------------------
     Guardar (save) al storage
     data: objeto JS serializable
     opts: { notify: true/false, createBackup: true/false }
  ------------------------- */
  function save(data, opts = { notify: true, createBackup: true }){
    try {
      const payload = {
        meta: {
          savedAt: nowISO(),
          version: 1
        },
        data
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      if(opts.createBackup) createRotatingBackup(JSON.stringify(payload));
      if(opts.notify) {
        listeners.save.forEach(fn => {
          try { fn(payload); } catch(e){ console.error("save hook error", e); }
        });
      }
      console.log("[saveManager] Guardado OK:", payload.meta.savedAt);
      return true;
    } catch(err){
      console.error("[saveManager] Error guardando:", err);
      listeners.error.forEach(fn=>{ try{ fn(err); }catch(e){} });
      return false;
    }
  }

  /* -------------------------
     Cargar (load)
     devuelve payload {meta,data} o null
  ------------------------- */
  function load(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return null;
      const payload = safeJSONParse(raw);
      if(!payload) throw new Error("JSON inválido en storage");
      listeners.load.forEach(fn=>{
        try { fn(payload); } catch(e){ console.error("load hook error", e); }
      });
      console.log("[saveManager] Cargado OK:", payload.meta?.savedAt || "unknown");
      return payload;
    } catch(err){
      console.error("[saveManager] Error cargando:", err);
      listeners.error.forEach(fn=>{ try{ fn(err); }catch(e){} });
      return null;
    }
  }

  /* -------------------------
     Eliminar guardado principal
  ------------------------- */
  function clearSave(){
    localStorage.removeItem(STORAGE_KEY);
    console.log("[saveManager] Save principal eliminado");
  }

  /* -------------------------
     Backups rotativos
     Guarda en BACKUP_PREFIX + index, con timestamp
  ------------------------- */
  function createRotatingBackup(serializedPayload){
    try {
      // Shift backups: drop last, move i->i+1, store at 0
      for(let i = BACKUP_COUNT - 1; i > 0; i--){
        const from = BACKUP_PREFIX + (i-1);
        const to   = BACKUP_PREFIX + i;
        const val  = localStorage.getItem(from);
        if(val !== null) localStorage.setItem(to, val);
      }
      const entry = JSON.stringify({
        savedAt: nowISO(),
        payload: safeJSONParse(serializedPayload)
      });
      localStorage.setItem(BACKUP_PREFIX + "0", entry);
      console.log("[saveManager] Backup creado:", entry && JSON.parse(entry).savedAt);
    } catch(e){
      console.error("[saveManager] Error creando backup:", e);
    }
  }

  /* -------------------------
     Listar backups disponibles
     devuelve array [{key, savedAt, payload}]
  ------------------------- */
  function listBackups(){
    const arr = [];
    for(let i=0;i<BACKUP_COUNT;i++){
      const key = BACKUP_PREFIX + i;
      const raw = localStorage.getItem(key);
      if(!raw) continue;
      const obj = safeJSONParse(raw);
      if(!obj) continue;
      arr.push({ key, savedAt: obj.savedAt, payload: obj.payload });
    }
    return arr;
  }

  /* -------------------------
     Restaurar backup por key
     replaceMain: si true, sobrescribe STORAGE_KEY
  ------------------------- */
  function restoreBackup(key, replaceMain = true){
    try {
      const raw = localStorage.getItem(key);
      if(!raw) throw new Error("Backup no encontrado");
      const obj = safeJSONParse(raw);
      if(!obj) throw new Error("Backup inválido");
      if(replaceMain){
        localStorage.setItem(STORAGE_KEY, JSON.stringify(obj.payload));
        console.log("[saveManager] Backup restaurado a save principal:", key);
      }
      listeners.load.forEach(fn=>{ try{ fn(obj.payload); }catch(e){} });
      return obj.payload;
    } catch(e){
      console.error("[saveManager] Error restaurando backup:", e);
      listeners.error.forEach(fn=>{ try{ fn(e); }catch(_){} });
      return null;
    }
  }

  /* -------------------------
     Exportar save (descarga JSON)
     filename por defecto career-save-YYYYMMDD-HHMM.json
  ------------------------- */
  function exportSave(filename){
    const payload = localStorage.getItem(STORAGE_KEY);
    if(!payload){
      alert("No hay partida para exportar.");
      return;
    }
    const blob = new Blob([payload], { type: "application/json" });
    const el = document.createElement("a");
    const ts = (new Date()).toISOString().replace(/[:.]/g,'-');
    el.download = filename || `career-save-${ts}.json`;
    el.href = URL.createObjectURL(blob);
    document.body.appendChild(el);
    el.click();
    el.remove();
    setTimeout(()=> URL.revokeObjectURL(el.href), 2000);
    console.log("[saveManager] Exportado save:", el.download);
  }

  /* -------------------------
     Importar save (pasar el objeto JSON ) 
     si replaceMain=true lo pone como guardado principal
  ------------------------- */
  function importSaveFromObject(obj, replaceMain = true){
    try {
      // si viene string intentar parsear
      const payload = typeof obj === "string" ? safeJSONParse(obj) : obj;
      if(!payload) throw new Error("JSON inválido al importar");
      if(replaceMain){
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        createRotatingBackup(JSON.stringify(payload));
      }
      listeners.load.forEach(fn=>{ try{ fn(payload); }catch(e){} });
      console.log("[saveManager] Importado save");
      return true;
    } catch(e){
      console.error("[saveManager] Error importando:", e);
      listeners.error.forEach(fn=>{ try{ fn(e); }catch(_){} });
      return false;
    }
  }

  /* -------------------------
     Importar desde archivo input[type=file]
     uso: input.addEventListener('change', e => saveManager.importFromFile(e.target.files[0]))
  ------------------------- */
  function importFromFile(file){
    return new Promise((resolve, reject) => {
      if(!file) return reject(new Error("No file"));
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const payload = safeJSONParse(ev.target.result);
          if(!payload) throw new Error("JSON inválido en el archivo");
          importSaveFromObject(payload, true);
          resolve(payload);
        } catch(err){
          listeners.error.forEach(fn=>{ try{ fn(err); }catch(_){} });
          reject(err);
        }
      };
      reader.onerror = (err) => {
        listeners.error.forEach(fn=>{ try{ fn(err); }catch(_){} });
        reject(err);
      };
      reader.readAsText(file);
    });
  }

  /* -------------------------
     Autosave control
  ------------------------- */
  function startAutoSave(intervalMs){
    stopAutoSave();
    autosaveEnabled = true;
    autosaveInterval = intervalMs || AUTOSAVE_INTERVAL_MS;
    autosaveTimer = setInterval(()=>{
      const payloadRaw = localStorage.getItem(STORAGE_KEY);
      if(!payloadRaw) return; // nada que guardar
      // crear backup y notificar save hooks
      createRotatingBackup(payloadRaw);
      listeners.save.forEach(fn => {
        try { fn(safeJSONParse(payloadRaw)); } catch(e){ /* ignore */ }
      });
      console.log("[saveManager] Autosave ejecutado:", nowISO());
    }, autosaveInterval);
    console.log("[saveManager] Autosave iniciado. intervalo:", autosaveInterval);
  }

  function stopAutoSave(){
    if(autosaveTimer) clearInterval(autosaveTimer);
    autosaveTimer = null;
    autosaveEnabled = false;
    console.log("[saveManager] Autosave detenido");
  }

  // Guardar al salir de la pestaña
  window.addEventListener("beforeunload", (e) => {
    try {
      // intentamos guardar (si existe algo nuevo en el objeto global appState, la app debe llamar save)
      const raw = localStorage.getItem(STORAGE_KEY);
      if(raw) createRotatingBackup(raw);
    } catch(err){
      // no hacemos nada más
    }
  });

  /* -------------------------
     API pública
  ------------------------- */
  const api = {
    save, load, clearSave,
    listBackups, restoreBackup,
    exportSave, importSaveFromObject, importFromFile,
    startAutoSave, stopAutoSave,
    on: (event, fn) => {
      if(!listeners[event]) throw new Error("Evento desconocido: " + event);
      listeners[event].push(fn);
      return () => { // unbind
        listeners[event] = listeners[event].filter(f=>f!==fn);
      };
    },
    off: (event, fn) => {
      if(!listeners[event]) return;
      listeners[event] = listeners[event].filter(f=>f!==fn);
    },
    // utilitarios
    isAutoSaveEnabled: () => autosaveEnabled,
    getAutoSaveInterval: () => autosaveInterval
  };

  // Exponer globalmente
  global.saveManager = api;

  // Auto-start autosave por defecto (puedes desactivar llamando saveManager.stopAutoSave())
  try { startAutoSave(); } catch(e){ /* ignore in some environments */ }

})(window);
