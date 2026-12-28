/* Dinner Sorted: keeps one shared file in your Google Drive so your phones can stay in step.
   How to set it up: SYNC-SETUP.md. Paste appsscript.json as well: it limits this script to files it made itself.

   Reading:  GET  ?rev=<last seen>             -> { ok, rev, doc }  or  { ok, rev, same: true }
   Writing:  POST { baseRev, doc } as text     -> { ok, rev }  or, if someone else saved first,  { ok: false, conflict: true, rev, doc }
   Trouble:  { ok: false, error }
   The app does all the joining, so this should not need changing when the app does. */

const FILE = 'Dinner Sorted shared data.json';
const COPIES = ['Dinner Sorted shared data (copy 1).json', 'Dinner Sorted shared data (copy 2).json'];   // each at least a day apart
const MOST = 5000000;      // characters. Google Drive's limit for a simple save is 5 MB
const API = 'https://www.googleapis.com/';

/** Run this once in the editor. It asks for permission and makes the file. */
function setup() {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { if (!find(FILE)) save(FILE, null, JSON.stringify({ rev: '', doc: null })); } finally { lock.releaseLock(); }
  console.log('Ready. "' + FILE + '" is in your Google Drive. Next: Deploy, New deployment.');
}

function doGet(e) {
  return answer(() => {
    const now = load().now, seen = e && e.parameter && e.parameter.rev;
    return seen && seen === now.rev ? { ok: true, rev: now.rev, same: true } : { ok: true, rev: now.rev, doc: now.doc };
  });
}

function doPost(e) {
  return answer(() => {
    const text = e && e.postData && e.postData.contents || '';
    if (text.length > MOST) return { ok: false, error: 'big' };
    let sent; try { sent = JSON.parse(text); } catch (err) { return { ok: false, error: 'badrequest' }; }
    if (!sent || typeof sent.baseRev !== 'string' || !looksRight(sent.doc)) return { ok: false, error: 'badrequest' };
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(20000)) return { ok: false, error: 'busy' };
    try {
      const was = load(), now = was.now;
      if (now.doc && (now.doc.version > sent.doc.version || now.doc.sync > sent.doc.sync)) return { ok: false, error: 'newer' };
      if (now.rev !== sent.baseRev) return { ok: false, conflict: true, rev: now.rev, doc: now.doc };
      if (now.doc) keepCopy(was.text);
      const rev = Utilities.getUuid();
      save(FILE, was.file, JSON.stringify({ rev: rev, doc: sent.doc }));
      return { ok: true, rev: rev };
    } finally { lock.releaseLock(); }
  });
}

function looksRight(d) {
  return !!d && d.app === 'dinner-sorted' && typeof d.version === 'number' && typeof d.sync === 'number' && !!d.cells && typeof d.cells === 'object' && !Array.isArray(d.cells);
}

function answer(work) {
  let out;
  try { out = work(); } catch (err) { out = { ok: false, error: err && err.message === 'damaged' ? 'damaged' : 'drive' }; }
  out.now = Date.now();
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function load() {
  const file = find(FILE); if (!file) return { file: null, text: '', now: { rev: '', doc: null } };
  const text = drive('drive/v3/files/' + file.id + '?alt=media').getContentText('UTF-8');
  if (!text) return { file: file, text: '', now: { rev: '', doc: null } };
  let now; try { now = JSON.parse(text); } catch (err) { throw new Error('damaged'); }
  if (!now || typeof now.rev !== 'string' || (now.doc && !looksRight(now.doc))) throw new Error('damaged');
  return { file: file, text: text, now: now };
}

// The older of the two copies is written over, but only once the newer one is a day old.
function keepCopy(text) {
  try {
    const have = COPIES.map(find), age = f => f ? Date.now() - new Date(f.modifiedTime).getTime() : Infinity;
    if (Math.min(age(have[0]), age(have[1])) < 864e5) return;
    const i = age(have[0]) >= age(have[1]) ? 0 : 1;
    save(COPIES[i], have[i], text);
  } catch (err) { }        // a missed copy should not stop the save
}

// With this script's permission, Drive only ever shows it files it made.
function find(name) {
  const q = encodeURIComponent("name = '" + name + "' and trashed = false");
  return JSON.parse(drive('drive/v3/files?orderBy=createdTime&pageSize=1&fields=files(id,modifiedTime)&q=' + q).getContentText()).files[0] || null;
}

function save(name, file, text) {
  const id = file ? file.id : JSON.parse(drive('drive/v3/files?fields=id', { method: 'post', contentType: 'application/json', payload: JSON.stringify({ name: name, mimeType: 'application/json' }) }).getContentText()).id;
  drive('upload/drive/v3/files/' + id + '?uploadType=media&fields=id', { method: 'patch', contentType: 'application/json; charset=utf-8', payload: text });
}

function drive(path, more) {
  const r = UrlFetchApp.fetch(API + path, Object.assign({ headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true }, more));
  if (r.getResponseCode() >= 300) throw new Error('Google Drive said ' + r.getResponseCode() + '. If this is the first run, wait two minutes and run it again.');
  return r;
}
