// Petit serveur de réception des photos de cours envoyées depuis le téléphone (WiFi local).
// - POST /upload?matiere=chimie  (multipart/form-data, champ "file") -> sauve dans input/cours/_reception/
// - GET  /          -> page HTML avec caméra + choix de matière (fonctionne aussi depuis le navigateur du tel)
// - GET  /list      -> JSON des photos reçues
// Lancer : node input/cours/upload-server.cjs   (port 8787)
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..'); // input/cours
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

// Parse minimal d'un body multipart/form-data (1 fichier, champ "file")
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

const PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Photos de cours</title><style>body{font-family:sans-serif;max-width:480px;margin:24px auto;padding:0 12px}select,button{width:100%;padding:12px;margin:8px 0;font-size:16px}#msg{color:#070}</style>
<h2>Photo de cours</h2>
<select id="m">${MATIERES.map(m => '<option>' + m + '</option>').join('')}</select>
<input type="file" id="f" accept="image/*" capture="environment" style="width:100%;margin:8px 0">
<button onclick="go()">Envoyer</button><div id="msg"></div>
<script>
function go(){var f=document.getElementById('f').files[0];if(!f){msg('Choisis une photo');return}
var fd=new FormData();fd.append('file',f);
fetch('/upload?matiere='+encodeURIComponent(document.getElementById('m').value),{method:'POST',body:fd})
.then(r=>r.json()).then(j=>msg(j.ok?'Envoyé : '+j.fichier:'Erreur')).catch(e=>msg('Erreur réseau'));}
function msg(t){document.getElementById('msg').textContent=t}
</script>`;

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname === '/upload') {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      const ct = req.headers['content-type'] || '';
      const bm = /boundary=(.+)$/.exec(ct);
      let entry;
      if (bm) {
        const file = parseMultipart(buf, bm[1]).find(p => p.name === 'file' && p.data.length);
        if (!file) { res.writeHead(400, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: false, error: 'pas de fichier' })); }
        entry = saveUpload(u.searchParams.get('matiere'), file.filename, file.data);
      } else {
        entry = saveUpload(u.searchParams.get('matiere'), 'photo.jpg', buf);
      }
      res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' });
      res.end(JSON.stringify({ ok: true, ...entry }));
    });
    return;
  }
  if (u.pathname === '/list') {
    const lines = fs.existsSync(MANIFEST) ? fs.readFileSync(MANIFEST, 'utf8').trim().split('\n').map(JSON.parse) : [];
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(lines));
  }
  if (u.pathname === '/ping') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, serveur: 'upload-cours', port: PORT }));
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(PAGE);
}).listen(PORT, '0.0.0.0', () => {
  console.log('Serveur photos de cours : http://0.0.0.0:' + PORT + '  (dossier : ' + RECEPTION + ')');
});
