# _reception — photos de cours envoyées depuis le téléphone

Dépose ici tes photos de cours directement depuis GitHub (appli mobile ou navigateur du tel) :
`github.com/gabschoell-droid/gabquiz` → **Add file → Upload files** → chemin :

```
input/cours/_reception/<matiere>/ma-photo.jpg
```

## Matières

| Dossier | Matière |
|---|---|
| `chimie/` | Chimie |
| `Probas/` | Probabilités |
| `Stats/` | Statistiques |
| `BV/` | Biologie végétale |
| `outil maths/` | Outils mathématiques |
| `tronc commun udv/` | Unité du vivant (tronc commun) |
| `BA/` | BA (à fournir) |
| `BOM/` | BOM (à fournir) |

## Appli mobile (sans APK, installable en 30 s)

Sur le tel, même WiFi que le PC, ouvre dans Chrome : `http://192.168.1.222:8787`
puis menu ⋮ → **« Ajouter à l'écran d'accueil »** → l'appli « CoursPhotos » s'installe avec son icône.
Elle ouvre la caméra directement, choisit la matière, compresse et envoie la photo sur le PC.

## Traitement AUTOMATIQUE (cron toutes les 60 s)

Tant que la session Vibe tourne sur le PC, un cron surveille `_reception/` :
- détecte les nouvelles photos (non listées dans `traites.json`)
- fait `git fetch/merge` pour aussi attraper les photos poussées sur GitHub depuis le tel
- les transcrit dans `input/cours/<matiere>/cours.md` (paquets de 4, agents parallèles si gros lot)
- prévient l'agent de la matière, marque les photos comme traitées, commit + push

→ plus besoin de rien demander : photo envoyée = cours transcrit dans l'agent automatiquement.
(Si la session Vibe est fermée, le traitement attend la prochaine session ouverte.)

## Pipeline rapide de transcription (pour les prochaines photos)

Dès qu'il y a des photos en attente dans `_reception/<matiere>/` :

1. Découper la liste des photos en **paquets de 4 max**
2. Lancer **un agent par paquet en parallèle** (pas un seul agent avec tout) — chaque agent lit ses 4 images et renvoie la transcription markdown. Évite les erreurs API 520 (trop d'images d'un coup).
3. Assembler les transcriptions dans `input/cours/<matiere>/cours.md` (une section par photo, nom du fichier en titre)
4. Envoyer le fichier à l'agent de la matière (`agent-<matiere>`)
5. `git add -A && git commit && git push origin main`

## Ensuite

Sur le PC : `git pull` → les photos sont dispatchées dans `input/cours/<matiere>/cours.md`
et envoyées à l'agent spécialiste de la matière (session Vibe).

Alternative sans GitHub : serveur local `http://<IP-du-PC>:8787` (même WiFi) → upload direct sur le PC.
