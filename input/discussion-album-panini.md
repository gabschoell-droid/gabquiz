# 📋 Album Panini — Pack du Boss ⚽ : historique complet de la discussion

> Document de reprise — généré le 24/10/2026 pour Gabriel Schoell.
> Objectif : pouvoir reprendre le projet (dans Vibe ou avec l'agent VS Code) avec tout le contexte.

---

## 🎮 Le projet

Jeu **"Album Panini — Pack du Boss ⚽"** : quiz-pack Panini des 5 grands championnats
(Premier League, La Liga, Serie A, Bundesliga, Ligue 1) + mode carrière du **FC GAB**
(le club de Gabriel, remplaçant Hull en Premier League).

Deux versions existent :
1. **Canvas Vibe** (chat.mistral.ai) — la version « live », jouable, carrière actuelle. Mono-fichier React, **limite dure 983 895 octets**.
2. **Projet local Vite + React** (ZIP `album-panini-local.zip`) — même code, sans limite de taille, à continuer avec l'extension VS Code « Mistral Vibe ».

---

## ✅ Toutes les features implémentées (historique des versions)

| Version | Feature |
|---|---|
| ≤V83 | (Historique antérieur) Album, packs, collection, carrière FC GAB, compétitions PL/Carabao/FA Cup/LDC, compo XI, boutique, sons/hymnes, quiz interactifs en match, musées palmarès (V77), stats & records (V78), mercato simulé entre les 19 autres clubs (V80-V81, réalisté V81), nettoyages V79. |
| **V84** | **Cartons rouges + blessures** en match (les corners existaient déjà : événement "head" = CORNER POUR FC GAB). Rouges : 15 % de 1, 5 % de 2, 55 % contre l'adversaire ; effet sur la possession (±2,5 pts/carton). Blessures avec zone (cuisse/cheville/genou/épaule/dos). Fix critique : déclaration `NAT_OF` avalée par un commentaire → crash réparé. |
| **V84b** | Ajustement probabilités (15 %/1 rouge, 5 %/2 ; 15 % de blessure par équipe). |
| **V85** | **Remplacements** après blessure : le remplaçant est tiré du banc réel du club, affiché dans le feed (« 🔁 X entre en jeu »). |
| **V86** | **Stats par joueur : buts + passes décisives**. `pickScorer(teamId, x)` exclut le buteur pour choisir un passeur différent (75 % des buts). `eco.sc` (buts), `eco.as` (passes déc.). |
| **V87** | **Clean sheets** : si l'adversaire ne marque pas, le gardien titulaire du FC GAB est crédité (`eco.cs`). |
| **V88** | **Passe déc. affichée dans le feed de but** : « ⚽ 34' BUT de X (passe de Y) ! ». |
| **V89** | Fix build error : reste de commentaire corrompu (`oyenne ~8`) collé au code du pack icône → supprimé. |
| **V90** | **Onglet STATS réorganisé** : 3 classements triés décroissant (meilleur en haut) — ⚽ BUTS (top 5), 🎁 PASSES D. (top 3), 🧤 CLEAN SHEETS (top 3). |
| **V91** | **Ballon d'Or en fin de saison** : meilleur joueur FC GAB (buts×1,2 + passes×0,5 + bonus classement) contre les stars des 6 meilleurs clubs PL. Vainqueur affiché en fin de saison + ligne par saison au musée + compteur BALLONS D'OR (gagnés par le FC GAB). |
| **V92** | **Blessures graves** : 30 % de gravité sur blessure FC GAB → OUT 2-5 matchs (`eco.out`). Le joueur out ne peut plus marquer/faire de passes (exclu du pool). Décrément automatique à chaque fin de match. Bannière 🚑 INFIRMERIE en haut de l'onglet COMPO. |
| **V93** | **Refacto** : helpers globaux `R()` (random), `ri(N)` (random int), `eR()` (lecture éco) — 98+13+2 remplacements, −1 012 octets, zéro changement de comportement. |
| **V94** | **Bouton 💾 EXPORT** de la sauvegarde (nav) : JSON de toutes les clés localStorage `panini*` + 📋 COPIER. + Livraison du projet local ZIP avec **📥 IMPORT** de carrière. |

---

## ⚙️ État technique actuel

- Canvas : **983 798 octets** (limite 983 895 — marge ~97 o, très juste !)
- Sauvegarde/backup : `knowledge://knowledge/album-panini/` (journal versions + backup CANVAS.md synchronisé après chaque modification)
- Clés localStorage : `paniniEco_v1` (économie + carrière + stats sc/as/cs/out + legacy), `paniniXI_final_v1` (compo), `paniniPackSig`, `paniniExtra_v1`, `paniniShopPack_v1`, `paniniQuizUsed`, etc.

### Règles de modification du canvas (à respecter absolument)
1. Toujours terminer par l'instruction « Recharge la page (**F5**) ».
2. Après chaque modification : resynchroniser le backup (rm + cp, md5 identiques) + entrée version (Vxx) dans le journal KNOWLEDLEDGE.md.
3. Grep de la zone modifiée après chaque edit ; jamais de `\n` final dans old/new_string ; scan backslash `grep -c '\\"'` = 0 ; scan anti-corruption `grep -nE '[);}\]][a-zà-ÿ]{3,}'`.
4. Ne jamais écrire le canvas avec node/fs — uniquement l'outil edit.
5. Ne jamais toucher aux lignes base64/wikimedia.
6. Ne pas modifier le canvas sans demande explicite (le panneau se rouvre sinon).
7. **PAS de mercato/transferts pour le FC GAB** (rejeté définitivement). L'onglet mercato = transferts simulés entre les 19 autres clubs, ne pas le faire évoluer vers des achats pour le FC GAB.
8. Dans les questions à choix proposées à Gabriel, jamais « pause » comme exemple de 4e option.

---

## 💻 La version locale (VS Code + extension Mistral Vibe)

Installé par Gabriel : VS Code + extension **« Mistral Vibe VS Code »** (Mistral AI — pas « Mistral Code Enterprise », qui est deprecated ; les autres extensions Mistral du marketplace sont tierces, à ignorer). **GitHub n'est pas nécessaire** (refuser la proposition).

Lancement :
1. Dézipper `album-panini-local.zip` (extraire tout, chemin par défaut)
2. VS Code → Fichier → Ouvrir le dossier → `album-panini` (celui contenant `package.json`)
3. Terminal → `npm install` puis `npm run dev` → http://localhost:5173

Stack : Vite 5, React 18, Tailwind CSS **v3** (config PostCSS classique). Le code entier du jeu est dans `src/App.jsx` (mono-fichier pour l'instant — l'agent Vibe Code peut le découper en modules sans risque de limite).

### Transfert de carrière (canvas → local)
1. Canvas (F5 d'abord) : bouton **💾** dans la nav → **📋 COPIER**
2. Local : bouton **💾** → coller dans le champ (Ctrl+V) → **📥 IMPORTER** → la page se recharge avec la carrière restaurée (saison, palmarès, stats, album, compo)

---

## 💡 Idées de features évoquées (pas encore faites)

- Missions hebdo avec crédits en récompense
- Développement du club (stade, infrastructures, centre de formation)
- Autre championnat (ex. Albanie) + montées/descentes — « parked » par Gabriel, à re-proposer
- Découpage du code local en modules (src/data, src/audio, src/components...) via l'agent VS Code
- ⚠ Marge canvas très faible (~97 o) : toute feature canvas nécessite un refacto/trim préalable

---

## 🧩 Contexte utile

- Gabriel : L1 Sciences de la Vie (cours SV, bio végétale, stats, probas, maths, chimie — skills dédiés existent). Jeu « Album Panini » = quiz-pack révision + carrière foot.
- La banque de quiz contient des questions de cours (chimie, bio, maths, stats, probas) générées pour le jeu.
- Gisements d'octets identifiés pour trims futurs : conversion styles inline → Tailwind (beaucoup déjà fait), commentaires (presque épuisés), banque de quiz (dernier recours, change le contenu).
