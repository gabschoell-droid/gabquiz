# Album Panini — Pack du Boss ⚽ (version locale)

Le jeu complet (album, carrière FC GAB, matchs en direct, mercato, boutique, sons, quiz) dans un vrai projet React — **sans la limite de taille du canvas**.

## Installation

1. Dézipper le dossier, puis l'ouvrir dans **VS Code**
2. Dans le terminal de VS Code :
   ```
   npm install
   npm run dev
   ```
3. Ouvrir http://localhost:5173 — le jeu tourne !

## Sauvegarde dans un fichier du jeu

Le panneau **💾** contient deux boutons supplémentaires (version locale uniquement) :

- **📁 SAUVER DANS LE FICHIER** : écrit la sauvegarde dans `public/save-panini.json`
- **📂 RESTAURER LE FICHIER** : recharge la sauvegarde depuis ce fichier

L'écriture passe par le serveur dev Vite (`vite.config.js`, plugin `panini-save`) : le bouton ne fonctionne donc que si le jeu est lancé via `npm run dev` (ou `dev-server.cmd`). Le fichier est un JSON de toutes les clés `panini*` — il suit le projet, se sauvegarde avec OneDrive/Git, et permet de changer d'ordinateur sans copier-coller.

## Récupérer ta carrière (transfert depuis le canvas Vibe)

1. Dans le jeu du canvas (chat.mistral.ai) : bouton **💾** dans la barre de navigation → **📋 COPIER**
2. Ici, dans le jeu local : bouton **💾** → coller le texte dans le champ (Ctrl+V) → **📥 IMPORTER**
3. Ta saison, ton palmarès, tes stats, ta compo et ton album sont restaurés. ✅

Le bouton 💾 local exporte aussi la sauvegarde locale (même format) — pratique pour sauvegarder/changer d'ordinateur.

## Structure

Le code a été découpé en modules (refacto — contenu identique au mono-fichier d'origine) :

```
src/
├── App.jsx                  — composant racine (état, navigation, panneau 💾)
├── lib/rng.js               — helpers aléatoire R, ri, eR
├── data/
│   ├── clubs.js             — CLUBS, maillots, logos (base64), stades... + clubOf
│   ├── players.js           — nationalités, visages, parseSquad, playerById...
│   └── quiz.js              — COURSE_BANK (banque de quiz) + makeQuiz
├── audio/audio.js           — sons, sfx, hymnes, foule, musique (tout l'audio)
├── game/engine.js           — moteur : carrière, calendrier, PL/coupes/LDC, mercato simulé, récompenses
└── components/
    ├── Faces.jsx            — visages SVG, cartes joueur, fiche joueur, modale club, badge Bdg
    ├── Pack.jsx             — animation d'ouverture de pack
    ├── Compo.jsx            — formations, compatibilité postes, XI, SlotPicker, CompoView
    ├── Match.jsx            — match en direct, tirs au but, tirages, MatchView
    ├── Shop.jsx             — boutique
    └── FilterBtn.jsx        — petit bouton filtre partagé
```

- `src/index.css` + `tailwind.config.js` — Tailwind CSS (requis : les classes du jeu)
- Le canvas Vibe (chat.mistral.ai) reste un mono-fichier ; ces deux versions évoluent désormais séparément.

## Notes

- Tailwind v3 (installation classique PostCSS).
- Les sauvegardes sont dans le `localStorage` du navigateur (par appareil/navigateur).
- Les chants/hymnes utilisent des fichiers Wikimedia (connexion internet requise pour l'audio).
