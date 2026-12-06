# AGENTS.md — album-panini

## Workflow (chaque session)

- Après chaque modif du jeu : vérifier que `npm run dev` tourne (http://localhost:5173), sinon le relancer ; terminer la réponse par « Recharge la page (**F5**) ».
- Toute question/demande sur le stade (GAB Arena), même sans modif : reset tous les upgrades stade à 0 via migration one-shot dans l'initialiseur `eco` de `src/App.jsx`, flag `paniniStandReset_vN` (incrémenter N à chaque fois).

## Interdit — ne jamais reproposer

- Mercato (toutes formes), évolution des joueurs (+1 note), défis de saison, recrutement en carrière, « pause » comme option.

## Détails dans les skills (`.vibe/skills/`)

- `panini-session` — workflow complet, reset stade
- `panini-rejected` — liste des idées rejetées
- `panini-faces` — pipeline photos (`input/faces-work/_final.cjs` → `wikiFaces.js`/`wikiTitles.js`, ne pas éditer à la main ; scripts par ligue `_bu-*` `_lg-*` `_l1-*` `_sa-*` `_pl-*`)
- `panini-tech` — stack (React 18 + Vite + Tailwind v3, pas de git), `rarity()` dans `src/data/players.js` (`k:"icon"` = légendaire, `panini-shine` dans `src/index.css`), fallback avatar dans `src/components/Faces.jsx`
