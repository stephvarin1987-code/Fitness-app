# Fitness (PWA)

App de suivi fitness : profil, matériel par lieu, programmes (full body, haut/bas, push/pull/legs), séances avec progression, cardio, corps. FR et DE.
Les données restent sur l'appareil (IndexedDB). Sauvegarde et transfert par export/import JSON (Réglages).

## Mettre en ligne (GitHub Pages)

1. Crée un dépôt public : https://github.com/new (par exemple `fitness-app`).
2. Envoie tous les fichiers de ce dossier à la racine du dépôt (branche `main`).
3. Dépôt, Settings, Pages : https://docs.github.com/pages — Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.
4. L'adresse sera `https://TON-PSEUDO.github.io/fitness-app/`.

## APK Android (automatique)

Chaque envoi sur `main` déclenche GitHub Actions (onglet Actions) qui construit `Fitness.apk` et le publie dans Releases.
Dernière version : https://github.com/stephvarin1987-code/Fitness-app/releases/latest/download/Fitness.apk
(Autoriser les sources inconnues sur Android. Les mises à jour s'installent par-dessus.)

L'APK est signé avec une clé de débogage publique (`android-signing/debug.keystore`) : parfait pour un usage perso ou entre amis, à ne pas publier tel quel sur le Play Store.

## Installer sur le téléphone (sans APK)

- iPhone : Safari, Partager, « Sur l'écran d'accueil ».
- Android : Chrome, menu ⋮, « Installer l'application ».

## Mettre à jour

Modifie les fichiers, envoie-les sur GitHub, puis dans `sw.js` change `CACHE = 'fitness-v1'` en `fitness-v2`, etc. La nouvelle version apparaît au deuxième chargement.

## Fichiers

- `index.html`, `styles.css` : page et styles (voir `DESIGN.md`)
- `js/app.js` : interface et logique
- `js/data.js` : matériel, exercices, modèles de programmes
- `js/i18n.js` : textes FR/DE
- `js/db.js` : stockage local, export/import
- `sw.js`, `manifest.webmanifest` : mode hors ligne et installation
- `fonts/` : Barlow Condensed et Inter (licence SIL OFL 1.1), auto-hébergées

## Confidentialité

Aucun serveur, aucun traceur, aucune requête externe. La page contient `noindex` pour éviter l'indexation par les moteurs de recherche. Le dépôt GitHub (code uniquement) est public, tes données ne s'y trouvent jamais.
