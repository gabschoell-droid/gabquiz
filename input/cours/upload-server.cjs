// Serveur de réception des photos de cours (WiFi local) — version PWA installable.
// - GET /                     -> appli photo (PWA : manifest + service worker + caméra directe)
// - POST /upload?matiere=X   -> sauve dans input/cours/_reception/<matiere>/
// - GET /list, /ping, /manifest.webmanifest, /sw.js, /icon-*.png
// Lancer : node input/cours/upload-server.cjs   (port 8787)
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname; // input/cours
const RECEPTION = path.join(ROOT, '_reception');
const MANIFEST = path.join(RECEPTION, 'manifest.jsonl');
const PORT = 8787;

fs.mkdirSync(RECEPTION, { recursive: true });

const MATIERES = ['chimie', 'Probas', 'Stats', 'BV', 'outil maths', 'tronc commun udv', 'BA', 'BOM'];

function sanitize(s) {
  return String(s || 'divers').toLowerCase().replace(/[^a-z0-9à-ÿ ]/gi, '').trim().replace(/\s+/g, '-').slice(0, 40) || 'divers';
}

function saveUpload(matiere, filename, buffer) {
  const dir = path.join(RECEPTION, sanitize(matiere));
  fs.mkdirSync(dir, { recursive: true });
  const ext = (path.extname(filename || '') || '.jpg').toLowerCase();
  const name = sanitize(matiere) + '_' + new Date().toISOString().replace(/[:.]/g, '-') + ext;
  const dest = path.join(dir, name);
  fs.writeFileSync(dest, buffer);
  const entry = { date: new Date().toISOString(), matiere: sanitize(matiere), fichier: path.join('_reception', sanitize(matiere), name), taille: buffer.length };
  fs.appendFileSync(MANIFEST, JSON.stringify(entry) + '\n');
  return entry;
}

function parseMultipart(buf, boundary) {
  const b = Buffer.from('--' + boundary);
  const parts = [];
  let start = buf.indexOf(b);
  while (start !== -1) {
    const next = buf.indexOf(b, start + b.length);
    const end = next === -1 ? buf.length : next;
    const part = buf.slice(start + b.length, end);
    const headEnd = part.indexOf('\r\n\r\n');
    if (headEnd !== -1) {
      const head = part.slice(0, headEnd).toString('utf8');
      let body = part.slice(headEnd + 4);
      if (body.slice(-2).toString() === '\r\n') body = body.slice(0, -2);
      const nameM = /name="([^"]*)"/.exec(head);
      const fileM = /filename="([^"]*)"/.exec(head);
      parts.push({ name: nameM ? nameM[1] : '', filename: fileM ? fileM[1] : '', data: body });
    }
    start = next;
  }
  return parts;
}

const MANIFEST_WEB = JSON.stringify({
  name: 'Cours Photos — gabquiz',
  short_name: 'CoursPhotos',
  start_url: '/',
  display: 'standalone',
  background_color: '#1a1a2e',
  theme_color: '#ff7000',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
  ]
});

const SW = `const C='cours-v1';self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/manifest.webmanifest','/icon-192.png','/icon-512.png'])));self.skipWaiting()});self.addEventListener('activate',e=>{e.waitUntil(clients.claim())});self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))})`;

const PAGE = `<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#ff7000">
<link rel="manifest" href="/manifest.webmanifest">
<title>Cours Photos</title>
<style>
body{font-family:system-ui,sans-serif;max-width:480px;margin:24px auto;padding:0 14px;background:#1a1a2e;color:#eee}
h1{font-size:22px;color:#ff7000}
select,button{width:100%;padding:14px;margin:10px 0;font-size:17px;border-radius:10px;border:0}
select{background:#16213e;color:#eee}
button{background:#ff7000;color:#fff;font-weight:700;cursor:pointer}
#msg{padding:10px;border-radius:8px;min-height:20px}
.ok{background:#0f3d1e}.ko{background:#4d1212}
</style>
<h1>Photo de cours</h1>
<select id="m">${MATIERES.map(m => '<option>' + m + '</option>').join('')}</select>
<input type="file" id="f" accept="image/*" capture="environment" style="width:100%;margin:10px 0;color:#eee">
<button id="b" onclick="go()">Envoyer</button>
<div id="msg"></div>
<script>
if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
function msg(t,ok){var d=document.getElementById('msg');d.textContent=t;d.className=ok?'ok':'ko';}
function go(){
  var f=document.getElementById('f').files[0];
  if(!f){msg('Prends ou choisis une photo',false);return;}
  msg('Compression...',true);
  var img=new Image();
  img.onload=function(){
    var c=document.createElement('canvas');
    var max=1600, k=Math.min(1,max/img.width,max/img.height);
    c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    c.toBlob(function(b){
      msg('Envoi...',true);
      var fd=new FormData(); fd.append('file',b,'photo.jpg');
      fetch('/upload?matiere='+encodeURIComponent(document.getElementById('m').value),{method:'POST',body:fd})
        .then(r=>r.json())
        .then(j=>{ msg(j.ok?('OK : '+j.fichier):('Erreur : '+(j.error||'?')), !!j.ok); if(j.ok) document.getElementById('f').value=''; })
        .catch(e=>msg('PC injoignable (meme WiFi ?)',false));
    },'image/jpeg',0.85);
  };
  img.src=URL.createObjectURL(f);
}
</script>`;

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const send = (code, type, data) => { res.writeHead(code, { 'content-type': type, 'access-control-allow-origin': '*' }); res.end(data); };
  if (req.method === 'POST' && u.pathname === '/upload') {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      const bm = /boundary=(.+)$/.exec(req.headers['content-type'] || '');
      let entry;
      if (bm) {
        const file = parseMultipart(buf, bm[1]).find(p => p.name === 'file' && p.data.length);
        if (!file) return send(400, 'application/json', JSON.stringify({ ok: false, error: 'pas de fichier' }));
        entry = saveUpload(u.searchParams.get('matiere'), file.filename, file.data);
      } else {
        entry = saveUpload(u.searchParams.get('matiere'), 'photo.jpg', buf);
      }
      send(200, 'application/json', JSON.stringify({ ok: true, ...entry }));
    });
    return;
  }
  if (u.pathname === '/list') {
    const lines = fs.existsSync(MANIFEST) ? fs.readFileSync(MANIFEST, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
    return send(200, 'application/json', JSON.stringify(lines));
  }
  if (u.pathname === '/ping') return send(200, 'application/json', JSON.stringify({ ok: true, serveur: 'upload-cours-pwa', port: PORT }));
  if (u.pathname === '/manifest.webmanifest') return send(200, 'application/manifest+json', MANIFEST_WEB);
  if (u.pathname === '/sw.js') return send(200, 'application/javascript', SW);
  for (const ic of ['icon-192.png', 'icon-512.png']) {
    if (u.pathname === '/' + ic && fs.existsSync(path.join(ROOT, ic))) {
      return send(200, 'image/png', fs.readFileSync(path.join(ROOT, ic)));
    }
  }
  send(200, 'text/html; charset=utf-8', PAGE);
}).listen(PORT, '0.0.0.0', () => {
  console.log('Appli Cours Photos : http://0.0.0.0:' + PORT + '  (dossier : ' + RECEPTION + ')');
});
