// Almacenamiento local de Gray Zones Mapper v2: IndexedDB sin librerías.
// Todo se queda en este navegador. Nada se envía a ningún servidor.
// Almacenes: maps (un mapa por asunto), versions (instantáneas fechadas), meta (mapa abierto).
(function () {
  'use strict';
  var NAME = 'gzm';
  var VERSION = 1;
  var dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) { reject(new Error('no-indexeddb')); return; }
      var r;
      try { r = indexedDB.open(NAME, VERSION); } catch (e) { reject(e); return; }
      r.onupgradeneeded = function () {
        var d = r.result;
        if (!d.objectStoreNames.contains('maps')) d.createObjectStore('maps', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('versions')) {
          var s = d.createObjectStore('versions', { keyPath: 'id' });
          s.createIndex('mapId', 'mapId', { unique: false });
        }
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta', { keyPath: 'key' });
      };
      r.onsuccess = function () { resolve(r.result); };
      r.onerror = function () { reject(r.error); };
      r.onblocked = function () { reject(new Error('blocked')); };
    });
    dbp.catch(function () { dbp = null; });
    return dbp;
  }

  // Ejecuta fn(transacción) y resuelve con lo que fn deje en out.v cuando la transacción termina.
  function run(stores, mode, fn) {
    return open().then(function (d) {
      return new Promise(function (resolve, reject) {
        var t = d.transaction(stores, mode);
        var out = { v: undefined };
        fn(t, out);
        t.oncomplete = function () { resolve(out.v); };
        t.onerror = function () { reject(t.error); };
        t.onabort = function () { reject(t.error); };
      });
    });
  }

  var DB = {
    available: function () { return open().then(function () { return true; }, function () { return false; }); },
    get: function (store, key) {
      return run([store], 'readonly', function (t, out) {
        var r = t.objectStore(store).get(key);
        r.onsuccess = function () { out.v = r.result; };
      });
    },
    all: function (store) {
      return run([store], 'readonly', function (t, out) {
        var r = t.objectStore(store).getAll();
        r.onsuccess = function () { out.v = r.result || []; };
      });
    },
    put: function (store, obj) {
      return run([store], 'readwrite', function (t) { t.objectStore(store).put(obj); });
    },
    putMany: function (store, list) {
      return run([store], 'readwrite', function (t) {
        var s = t.objectStore(store);
        list.forEach(function (o) { s.put(o); });
      });
    },
    versionsOf: function (mapId) {
      return run(['versions'], 'readonly', function (t, out) {
        var r = t.objectStore('versions').index('mapId').getAll(IDBKeyRange.only(mapId));
        r.onsuccess = function () { out.v = (r.result || []).sort(function (a, b) { return b.at - a.at; }); };
      });
    },
    deleteMap: function (id) {
      return run(['maps', 'versions'], 'readwrite', function (t) {
        t.objectStore('maps').delete(id);
        var c = t.objectStore('versions').index('mapId').openCursor(IDBKeyRange.only(id));
        c.onsuccess = function () {
          var cur = c.result;
          if (cur) { cur.delete(); cur.continue(); }
        };
      });
    },
    clearAll: function () {
      return run(['maps', 'versions', 'meta'], 'readwrite', function (t) {
        t.objectStore('maps').clear();
        t.objectStore('versions').clear();
        t.objectStore('meta').clear();
      });
    }
  };

  window.GZDB = DB;
})();
