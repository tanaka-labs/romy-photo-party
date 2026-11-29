# Romy Photo Party 📸

Photobooth « purikura » pour l'anniversaire de Romy (6 ans). iPad + Safari, paysage, tout en français, 100 % local : aucune photo n'est envoyée en ligne.

## Démarrer (Mac)

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # régénère les thèmes, vérifie TypeScript, construit dist/
npm test           # tests unitaires (Vitest)
```

Test sans caméra : ajouter `?simcam=1` (caméra simulée) et `?fast=1` (compte à rebours accéléré) à l'URL.
`?nosw=1` désactive le service worker.

## iPad

Version en ligne : https://tanaka-labs.github.io/romy-photo-party/ (GitHub Pages, déployée à chaque push sur `main`).

La caméra exige **HTTPS** : déployer la version statique (Vercel, preset Vite, build `npm run build`, sortie `dist`), puis ouvrir l'URL https dans Safari et autoriser la caméra. Une adresse http://IP-du-Mac ou un fichier HTML envoyé par AirDrop ne donnera pas accès à la caméra.

Avant la fête :
1. Ouvrir l'URL dans Safari, faire une séance complète (caméra, voix, sons, dessin au doigt, enregistrement).
2. Choisir **un seul mode** : Safari *ou* « Sur l'écran d'accueil » (stockages séparés) et ne plus changer.
3. Optionnel : Accès guidé (Réglages › Accessibilité) après avoir vérifié l'export.
4. iPad branché, fixé à hauteur d'enfant, lumière de face.

Pendant ou après la fête : Galerie › **Enregistrer toutes les photos dans Photos** (feuille de partage, « Enregistrer N images », par lots de 20). Safari ne permet pas d'enregistrer dans Photos sans un geste : un appui par lot.

Après la fête : Réglages parents (appui long ⚙︎ en bas à droite + calcul) › Galerie › **Tout exporter (ZIP)** › AirDrop vers le Mac. Le ZIP contient `decorees/` et `originales/`.

## Fonctionnement

Accueil → Thème → Caméra prête → 4 photos automatiques (consigne vocale + au moins 3 s, puis compte à rebours 3-2-1 avec bips pour chaque photo) → Décoration → Bravo ! → Accueil.

- **Caméra** : caméra avant (`facingMode: user`, idéal 1920×1080, sans micro), aperçu et photo en miroir, recadrage « cover » (jamais étiré), les images noires sont refusées. Arrêt de la caméra en décoration, en quittant ou si l'app passe en arrière-plan (proposition « Continuer » / « Recommencer »).
- **Décoration** : 4 dispositions (grille 2×2, bande, polaroïds, superposés), 3 cadres et 3 fonds par thème, autocollants + accessoires (taper pour ajouter, glisser, +/−, rotation, supprimer, pincer à deux doigts), dessin 7 couleurs + arc-en-ciel, 3 tailles, gomme, annuler, tout effacer, textes prédéfinis + prénom. Changer de thème conserve photos et décorations.
- **Rendu** : un seul moteur Canvas pour l'aperçu et l'export (fond → photos → cadre → autocollants → dessins → textes) : l'export JPEG 1800×2400 (q 0,92) est identique à l'aperçu.
- **Stockage** : IndexedDB (photo décorée, 4 originales, miniature, thème, disposition, date) en une transaction ; « Bravo » ne s'affiche qu'après validation. En cas d'erreur (ex. mémoire pleine) : décorations gardées, boutons Réessayer / Exporter.
- **Enregistrer la photo** : feuille de partage iOS (`navigator.share`, choisir « Enregistrer l'image » pour Photos), sinon téléchargement + image en grand pour appui long. Safari ne peut pas écrire seul dans Photos.
- **Espace parents** : appui long 1,5 s sur ⚙︎ ou ▦ puis addition. Réglages : prénom, âge, compte à rebours, sons, voix, verrou galerie, retour auto (30 s, seulement après enregistrement réussi et jamais pendant un partage), import d'images PNG/WebP/JPEG privées (validées, ré-encodées en PNG ; SVG refusés).
- **Mes cadres** (réglages parents) : PNG transparent portrait 3:4 (idéal 1800 × 2400) avec des trous transparents pour les photos ; remplace le cadre du thème et son titre, à choisir dans l'onglet Cadre. Les cadres sans transparence sont refusés. Restent sur l'iPad, jamais publiés.
- **PWA** : manifeste + service worker (coque de l'app et thèmes en cache, jamais les photos). Pas de mise à jour forcée pendant une séance.

## Configuration

`src/config.ts` : prénom, âge, titre, langue, nombre de photos, durée du compte à rebours, taille/qualité JPEG, sons, voix, etc. (les réglages parents sont gardés dans `localStorage`).

## Thèmes

16 thèmes d'illustrations SVG originales générées par `scripts/gen-themes.mjs` (motifs dans `scripts/motifs.mjs`) vers `public/themes/<id>/` (`theme.json`, `preview.svg`, `frames/`, `backgrounds/`, `stickers/`, `accessories/`) + un pack commun `_general`. Chargement via un manifeste commun avec thème de secours ; aucun code React par thème.

Noms des thèmes (inspirations du cahier des charges) : Stars de la K-pop, Royaume de glace, Princesses, Aloha les vagues, Super-héros, La maison des chats, Licorne, Dinosaures, Kawaii Japon, Anniversaire, Héros de la toile, Ninjas, Espace et robots, Pirates, Course de voitures, Football. Aucune image de personnage protégée n'est incluse ; les parents peuvent importer localement leurs propres images (jamais publiées).

## Tests effectués (navigateur Chromium du Mac, caméra simulée)

Voir la section « Résultats » du rapport de livraison. Non testé sur iPad physique : voir la liste ci-dessous.

## À vérifier sur l'iPad réel

- [ ] URL https ouverte dans Safari, autorisation caméra avant
- [ ] Prise de vue réelle (miroir, cadrage, luminosité)
- [ ] Voix française (Amélie/Audrey) et sons (vérifier le bouton silencieux / volume)
- [ ] Dessin au doigt, glisser/pincer les autocollants
- [ ] Enregistrement, rechargement de la page, galerie toujours là
- [ ] Plusieurs séances à la suite
- [ ] « Enregistrer la photo » → feuille de partage → Enregistrer l'image
- [ ] Export ZIP + AirDrop
- [ ] (optionnel) Écran d'accueil / hors ligne

## Limites connues

- iOS peut effacer les données d'un site non utilisé pendant longtemps ; le stockage persistant n'est pas garanti → exporter le ZIP après la fête.
- Le verrou parents est une simple protection d'interface.
- Les polices viennent du système (Chalkboard SE sur iPad) pour rester 100 % hors ligne.
- Le ZIP est construit en mémoire (photos JPEG en mode « store ») : pour plusieurs centaines de séances, exporter puis supprimer par lots.
