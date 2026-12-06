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

## Ensuite

Sur le PC : `git pull` → les photos sont dispatchées dans `input/cours/<matiere>/cours.md`
et envoyées à l'agent spécialiste de la matière (session Vibe).

Alternative sans GitHub : serveur local `http://<IP-du-PC>:8787` (même WiFi) → upload direct sur le PC.
