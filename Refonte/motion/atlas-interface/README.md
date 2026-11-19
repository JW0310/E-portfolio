# Atlas — itinéraire et affiches de section

Chaque arrêt de la carte ouvre une affiche cliquable. L’affiche présente la destination et mène vers une page dédiée. Sur cette page, le défilement anime l’illustration pendant la lecture des trois chapitres.

L’ouverture de la page principale part d’une photo nocturne de La Défense. Le défilement rapproche la skyline, révèle la carte en oblique puis redresse le point de vue au-dessus de la Grande Arche. Le même défilement dirige ensuite le cadrage et le tracé entre les huit arrêts. Le lien `index.html?decor=atlas` permet de comparer avec le fond dessiné.

La skyline est une photo de [Pablo, La Défense vue depuis l’Arc de Triomphe](https://commons.wikimedia.org/wiki/File:La_D%C3%A9fense,_Paris,_France_at_night.jpg) sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), redimensionnée, compressée et affichée avec une teinte CSS. La vue verticale vient de la [BD ORTHO® IGN](https://www.data.gouv.fr/datasets/bd-ortho-r), sous Licence Ouverte 2.0. Extrait WMS `ORTHOIMAGERY.ORTHOPHOTOS` en EPSG:3857 récupéré le 7 novembre 2026 et stocké dans `media/`. Les positions du parcours sont des repères éditoriaux.

## Voir et essayer

Ouvrir [index.html](index.html), ou lancer depuis la racine du portfolio :

```sh
python3 Refonte/motion/serve.py --port 8789
```

Puis ouvrir `http://127.0.0.1:8789/Refonte/motion/atlas-interface/`.

- Faire défiler la carte, puis cliquer sur une affiche pour explorer sa destination.
- Les boutons de section donnent un accès direct. Les flèches et « Étape suivante » conservent la transition entre destinations voisines.
- « Lire l’animation » déroule la composition en 64 secondes ; le bouton se transforme en pause.
- Sur un petit écran, les sections se choisissent dans le menu. Sur la page dédiée, la barre supérieure ramène au point de départ sur la carte.

## Composition

Sur l’orthophoto, l’itinéraire suit l’axe de La Défense à l’Arc de Triomphe avant de rejoindre le Trocadéro et la tour Eiffel. Le tracé s’allume à mesure qu’il se construit. Le décor dessiné conserve ses rues et îlots pour la variante Atlas.

Chaque étape dure huit secondes dans la lecture temporelle : ouverture de l’écran à l’arrivée, lecture, fermeture, puis trajet de 5,4 à 8 secondes vers le point suivant. L’accueil est ouvert au départ et le contact reste ouvert à la fin. Au défilement, cette durée est une coordonnée du parcours : le visiteur détermine le temps de lecture.

Ordre : accueil → profil → passions → valeur → compétences → parcours → projets → contact.

## Modifier le contenu et le mouvement

- [sections.js](sections.js) : titres, textes, listes et liens des huit écrans, repris du portfolio actuel. Les écrans sont alimentés par ce tableau de données.
- [section-editorial.js](section-editorial.js) contient les accroches, les chapitres et les accents des huit destinations.
- [section-motion.js](section-motion.js) dessine les illustrations SVG et définit les mouvements de chaque destination.
- [section.html](section.html), [section-page.js](section-page.js) et [street.css](street.css) constituent le gabarit partagé. Le paramètre d’URL `section` sélectionne le contenu et le motion de la page.
- [interface.js](interface.js) : construction du HTML, ouverture/fermeture des écrans, synchronisation avec le trajet, défilement et commandes.
- [style.css](style.css) : composition, typographie, styles desktop et mobile.
- [atlas.js](atlas.js) dessine la carte et l’itinéraire dans le Canvas. [landing.css](landing.css) définit la composition de l’ouverture et les plans de la transition.

Les textes restent sélectionnables et les liens sont de vrais liens. Le contenu n’est pas dessiné dans le Canvas. La préférence de réduction du mouvement remplace les trajets animés par des états fixes, tout en préservant les huit sections.

Il s’agit d’un prototype d’interaction dans `Refonte`, pas d’un remplacement du site actuel. Les liens de détail des projets renvoient encore aux livrables et au portfolio existants ; aucun formulaire ni envoi automatique n’a été ajouté.

## Rendu

Le contrat local `window.__ready` / `window.__seek(secondes)` pilote simultanément le décor et le HTML. Le manifeste [project.json](project.json) décrit 64 secondes, 1 920 × 1 080 et 30 images/s. La scène n’utilise aucune dépendance réseau. Les anciens films restent dans leur dossier, inchangés.

Aperçu vidéo de l’itération précédente : archivé hors du dépôt.

## Vérifications de l’itération précédente

- Affichage et interactions vérifiés dans le navigateur en 1280 × 720 et en 390 × 844 : sections, lecture/pause, défilement du contenu puis du parcours, menu mobile et clavier.
- Focus restitué au panneau après « Étape suivante ». PageDown continue le voyage après une sélection de section.
- Huit états rendus en Full HD. Contrôle hors ordre du temps de la carte et des styles/textes HTML : structure identique ; trois pixels diffèrent d’un niveau de couleur sur 255 lors d’une ouverture partiellement transparente (anticrénelage du navigateur).
- Aucune erreur JavaScript observée. Les liens locaux et les coordonnées proviennent du site existant ; aucun envoi de message n’a été effectué.
- La préférence de mouvement réduit est implémentée, mais n’a pas été activée dans les réglages du système pour ce contrôle. Les performances sur téléphone physique et la refonte complète restent hors du périmètre de ce prototype.
