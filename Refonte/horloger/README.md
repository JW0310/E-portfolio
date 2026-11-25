# L'atelier de l'horloger — portfolio 3D (v1)

Une montre s'assemble au fil du scroll ; chaque pièce = une étape de la donnée = un projet.
Scénario : `../scenario-horloger.md`. Contenu FR/EN : `src/content.js` (tiré de `../contenu/projets.md`).

## Lancer
    npm install
    npm run dev      # http://localhost:5173
    npm run build    # site statique dans dist/

## Fichiers
- `src/content.js` : tous les textes FR/EN, fiches, parcours, contact, vitrine.
- `src/watch.js` : la montre générée en code (aucun modèle 3D à télécharger).
- `src/atelier.js` : la pièce (fenêtre, établi à tiroirs, lampe, horloge murale, vitrine), reflets, fils de données.
- `src/textures.js` : cadran, perlage, gravures (canvas).
- `src/main.js` : scroll → étapes, caméra, fiches, plan, langue, son, version lecture.
- `public/media`, `public/docs` : captures, film Spotify, rendu RX-8, CV.

## Accès
- Version lecture : bouton en haut, ou `#lecture` dans l'URL ; aussi utilisée si WebGL est indisponible.
- Mouvements réduits (réglage système) : pas de mouvements de caméra, étapes par paliers.

## L'atelier réaliste (Blender)
Mobilier, objets, textures et ciel de nuit : Poly Haven (CC0), téléchargés dans `assets-src/` (hors git).
1. `blender/build_atelier.py` monte la pièce (`blender/atelier.blend`).
2. `blender/bake.py -- ../assets-src/bake 1024 2048` calcule l'éclairage (Cycles) : lightmaps de la pièce et des meubles, panorama HDR des reflets, vue de la fenêtre.
3. `blender/publish.sh` intègre les teintes, compresse (meshopt + webp) et copie dans `public/atelier/`.
La lampe d'établi n'est pas calculée : c'est le seul éclairage temps réel (ombres de la montre).

## En pause (25 nov. 2026) — reprise
État : parcours complet en 3D (atelier réel, 9 étapes, montre terminée avec bracelet, vitrine), FR/EN, version lecture, mobile, vérifié en captures (`captures/`).
Reste à faire quand on reprend :
- Cornes du boîtier encore anguleuses (profil à adoucir, chanfrein poli plus marqué).
- Contraste du métal en macro : les reflets de la vraie pièce aplatissent un peu l'acier ; tester un éclairage d'appoint invisible ou un second panorama plus contrasté.
- Fluidité sur un vrai téléphone (non mesurée) et mode « mouvements réduits » (non testé).
- Captures manquantes dans les fiches : PSG, Steam, deep learning.
- Poids : environ 7,6 Mo pour la pièce + 4 Mo pour le film ; envisager un chargement différé de la vitrine.
