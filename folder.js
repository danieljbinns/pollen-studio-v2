/* Pollen Studio v2: connect a local folder (File System Access API, Chrome/Edge desktop only).
 * - Connect: pick a folder once; the handle is kept in IndexedDB (db "pollen-studio-fs") so it survives reloads.
 * - Browsers ask again for permission after a reload, so "Reconnect" re-grants it with one click.
 * - Auto-save: every new generation (image, video, audio, text) is written as a file plus a small .json sidecar.
 * - Save all: writes everything currently in the gallery.
 * Nothing leaves the device. The API key is never written to disk. */
(function () {
  'use strict';
  var S = window.PSStore; if (!S) return;
  var supported = typeof window.showDirectoryPicker === 'function';
  var dir = null, perm = 'none', dbp = null, busy = false;
  var $ = function (q) { return document.querySelector(q); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (ok, fail) {
      if (!window.indexedDB) { fail(new Error('no IndexedDB')); return; }
      var r = indexedDB.open('pollen-studio-fs', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('h'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { fail(r.error); };
    });
    dbp.catch(function () {});
    return dbp;
  }
  function hGet() { return db().then(function (d) { return new Promise(function (ok) { var q = d.transaction('h').objectStore('h').get('dir'); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }, function () { return null; }); }
  function hSet(v) { return db().then(function (d) { return new Promise(function (ok) { var t = d.transaction('h', 'readwrite'); if (v) t.objectStore('h').put(v, 'dir'); else t.objectStore('h').delete('dir'); t.oncomplete = ok; t.onerror = ok; }); }, function () {}); }

  function checkPerm(ask) {
    if (!dir) { perm = 'none'; return Promise.resolve(perm); }
    var o = { mode: 'readwrite' };
    var p = ask && dir.requestPermission ? dir.requestPermission(o) : (dir.queryPermission ? dir.queryPermission(o) : Promise.resolve('granted'));
    return p.then(function (s) { perm = s; return s; }, function () { perm = 'denied'; return perm; });
  }
  function autoOn() { return !!S.prefs().folderAuto; }

  var EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'video/mp4': 'mp4', 'video/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/opus': 'opus', 'audio/flac': 'flac', 'audio/aac': 'aac' };
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'x'; }
  function stamp(ts) { var d = new Date(ts || Date.now()), p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()); }
  function baseName(it) { return stamp(it.ts) + '_' + slug(it.kind) + '_' + slug(it.model) + '_' + String(it.id || '').slice(-6); }
  function meta(it) {
    var m = {}; ['id', 'ts', 'kind', 'model', 'prompt', 'rawPrompt', 'addons', 'values', 'seed', 'cost', 'width', 'height', 'logId', 'external'].forEach(function (k) { if (it[k] !== undefined) m[k] = it[k]; });
    m.savedBy = 'Pollen Studio'; m.savedAt = new Date().toISOString(); return m;
  }
  function writeFile(name, data) {
    return dir.getFileHandle(name, { create: true }).then(function (fh) { return fh.createWritable(); }).then(function (w) { return w.write(data).then(function () { return w.close(); }); });
  }
  function saveItem(it) {
    if (!dir || perm !== 'granted' || !it) return Promise.resolve(false);
    var base = baseName(it), jobs = [];
    if (it.blob) jobs.push(writeFile(base + '.' + (EXT[(it.blob.type || '').split(';')[0]] || 'bin'), it.blob));
    else if (it.output != null || it.text != null) jobs.push(writeFile(base + '.txt', String(it.output != null ? it.output : it.text)));
    jobs.push(writeFile(base + '.json', JSON.stringify(meta(it), null, 2)));
    return Promise.all(jobs).then(function () { return true; });
  }

  // Auto-save hook: wrap PSStore.put so every new item is mirrored to the folder (memory-only mode included).
  var origPut = S.put;
  S.put = function (store, rec) {
    var r = origPut.apply(S, arguments);
    if (store === 'items' && autoOn() && dir && perm === 'granted') r.then(function () { saveItem(rec).catch(function (e) { setNote('Could not write to the folder: ' + e.message, 'err'); }); });
    return r;
  };

  function setNote(t, kind) { var n = $('#fs-note'); if (n) { n.textContent = t || ''; n.className = 'note' + (kind ? ' ' + kind : ''); } }
  function render() {
    var box = $('#st-folder'); if (!box) return;
    if (!supported) {
      box.innerHTML = '📁 <b>Local folder</b> <span class="muted small">Connecting a folder needs Chrome or Edge on a computer (File System Access API). Use Export all on other browsers.</span>';
      return;
    }
    var name = dir ? dir.name : '';
    var h = '📁 <b>Local folder</b> ';
    if (!dir) h += '<span class="muted small">Save your generations straight into a folder on this computer.</span> <button type="button" class="btn small" id="fs-connect">Connect a folder</button>';
    else {
      h += '<span class="small">Connected: <b>' + esc(name) + '</b>' + (perm === 'granted' ? '' : ' <span class="muted">(needs permission again after reload)</span>') + '</span> ';
      if (perm !== 'granted') h += '<button type="button" class="btn small" id="fs-reconnect">Reconnect</button> ';
      h += '<label class="check"><input type="checkbox" id="fs-auto"' + (autoOn() ? ' checked' : '') + '> Auto-save new work</label> ' +
        '<button type="button" class="btn small ghost" id="fs-all"' + (perm === 'granted' ? '' : ' disabled') + '>Save all now</button> ' +
        '<button type="button" class="btn small ghost" id="fs-forget">Disconnect</button>';
    }
    box.innerHTML = h + '<p id="fs-note" class="note"></p>';
    var b;
    if ((b = $('#fs-connect'))) b.addEventListener('click', function () {
      window.showDirectoryPicker({ id: 'pollen-studio', mode: 'readwrite' }).then(function (d) { dir = d; return hSet(d).catch(function () {}).then(function () { return checkPerm(true); }); }) // if the handle can't be kept, it still works for this visit
        .then(function () { if (S.prefs().folderAuto === undefined) S.setPref('folderAuto', true); render(); setNote('Folder connected. New work will be saved there.', 'ok'); }, function (e) { if (e && e.name !== 'AbortError') setNote('Could not open the folder: ' + e.message, 'err'); });
    });
    if ((b = $('#fs-reconnect'))) b.addEventListener('click', function () { checkPerm(true).then(render); });
    if ((b = $('#fs-auto'))) b.addEventListener('change', function (e) { S.setPref('folderAuto', e.target.checked); });
    if ((b = $('#fs-forget'))) b.addEventListener('click', function () { dir = null; perm = 'none'; hSet(null).then(render); });
    if ((b = $('#fs-all'))) b.addEventListener('click', function () {
      if (busy) return; busy = true; setNote('Saving…');
      S.all('items').then(function (rows) {
        var n = 0; return rows.reduce(function (p, it) { return p.then(function () { return saveItem(it).then(function (ok) { if (ok) n++; }); }); }, Promise.resolve()).then(function () { return n; });
      }).then(function (n) { setNote('Saved ' + n + ' item' + (n === 1 ? '' : 's') + ' to ' + dir.name + '.', 'ok'); }, function (e) { setNote('Stopped: ' + e.message, 'err'); }).then(function () { busy = false; });
    });
  }

  window.PSFolder = { supported: supported, render: render, saveItem: saveItem };
  function init() {
    if (!supported) { render(); return; }
    hGet().then(function (d) { dir = d; return checkPerm(false); }).then(render, render);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
