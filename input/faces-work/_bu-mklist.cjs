// _bu-mklist.cjs — liste courante des sans-photo (134 - wiki-faces-bu) pour la phase E.
const fs = require('fs');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';
const noFace = JSON.parse(fs.readFileSync(p.join(D, '_bu-noface.json'), 'utf8'));
const facesBU = JSON.parse(fs.readFileSync(p.join(D, 'wiki-faces-bu.json'), 'utf8'));
const rest = noFace.filter(f => !facesBU[f.name]);
fs.writeFileSync(p.join(D, '_bu-noface-e.json'), JSON.stringify(rest, null, 1));
console.log('phase E: ' + rest.length + ' joueurs sans photo sur ' + noFace.length);
