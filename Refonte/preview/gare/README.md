# Accueil · La gare de La Défense (proposition)

Aperçu local : `python3 Refonte/motion/serve.py --port 8791`, puis [http://127.0.0.1:8791/Refonte/preview/gare/](http://127.0.0.1:8791/Refonte/preview/gare/). L'Accueil validé (`../accueil/`), l'aperçu « plongée » (`../accueil-plongee/`) et l'Atlas principal ne sont pas modifiés. L'arrêt Accueil de l'Atlas ne pointe pas encore ici.

Il n'y a pas de transition entre deux scènes : comme pour Projets, on arrive directement dans le lieu, à la même heure du cycle de 120 s que l'Atlas.

## Parcours (un seul défilement)
| Étape | Lieu | Ce qui se passe |
|---|---|---|
| Parvis | Parvis de La Défense, entrée Calder-Miró | Verrière d'acier et de verre, tours, Grande Arche au loin. On descend par les escaliers mécaniques. |
| Hall | Salle d'échange « Cœur Transport », niveau -2 | Plafond béton à nervures, deux kiosques ronds à bandeau turquoise, boutiques et panneaux lumineux, portiques. |
| Tableau | Tableau des départs | Tableau à palettes dont chaque ligne est une section : Profil, Passions, Valeur, Compétences, Parcours, Projets, Contact. Les palettes se retournent avec le défilement, dans les deux sens. Chaque ligne est un lien. |
| Quai | Quai central Transilien, niveau -1 | Escalator vers le quai, piliers, carrelage, rails. Un train arrive de face. |
| Voiture | À bord | Les portes s'ouvrent, on monte. La carte de la ligne au-dessus des fenêtres est le menu : chaque station est un lien. Le train repart, le quai défile derrière les vitres. |

## Fidélité à la gare réelle
Respecté, d'après les sources publiques : la gare sous le parvis au pied de la Grande Arche, le hall « Cœur Transport », les niveaux (rue, quais Transilien en -1, mezzanine en -2), deux quais centraux et quatre voies pour les Transilien L et U, le passage des escaliers mécaniques entre le parvis et la salle d'échange.

Composé d'après des photographies de référence : plafond de béton nervuré, colonnes blanches, kiosques ronds à néon turquoise, bandeaux de terre cuite et panneaux lumineux, escaliers mécaniques en inox doré, sol sombre brillant, quai sombre avec bande podotactile, carrelage blanc, éclairage par tubes, train en inox cannelé à portes rouges, verrière de l'entrée Calder-Miró.

Simplifié ou inventé : toutes les cotes (hall, quai, hauteurs), l'emplacement des kiosques, des portiques et des piliers, les panneaux publicitaires (abstraits), la signalétique (pas de logos officiels), la composition du train (inspirée d'une rame Transilien, sans marque), les tours et la Grande Arche (volumes). Le tableau à palettes, la carte « Ligne Atlas » et l'itinéraire sont des licences artistiques. Le quai RER A, profond, n'est pas modélisé faute de documentation. Ce n'est pas une copie exacte de la gare.

## Fichiers
- `plan.mjs` : parcours, trajectoire de la caméra, mouvement du train, destinations.
- `scene.mjs` : rendu WebGL, lumière du cycle jour/nuit, lampes qui suivent le visiteur, zones cliquables.
- `build-city.mjs` : parvis, verrière, escaliers, hall, portiques. `build-rail.mjs` : quai, voies, train.
- `flap.mjs` : tableau à palettes. `textures.mjs` : toutes les surfaces sont dessinées dans le code.
- `page.mjs`, `index.html`, `gare.css` : page, étapes, repli, liens.

Réutilise le moteur de lumière de l'Atlas (`lighting.mjs`), les matériaux de l'aperçu Projets et l'horloge partagée. Options de débogage : `?debug` (expose `window.__accueil`), `?cam=x,y,z,yaw,pitch`, `?noshadow`.

## Accès et repli
- Les destinations existent toujours en HTML : liste masquée pour les lecteurs d'écran (lien « Aller aux destinations »), boutons visibles aux étapes Tableau et Voiture, zones cliquables sur le tableau et sur la carte.
- Mouvement réduit, données économisées, WebGL absent : vues fixes jour/nuit dans `assets/`. Sur téléphone la carte de la ligne n'entre pas en entier dans le champ : les boutons de destination prennent le relais.

## Références visuelles et crédits
Photographies consultées pour s'en inspirer, non reproduites ni intégrées (Wikimedia Commons, CC BY-SA 4.0, auteur Remontees) : « Vue d'ensemble du hall Cœur Transport » (2024), « Entrée Calder-Miró de la gare de La Défense » (2024), « Escalators en provenance du RER A… » (2024), « Transilien L en gare de la Défense » (2017), « Gare de la Défense-Quai Transilien L » (2017). Informations de structure : Wikipédia (articles « Gare de La Défense »), Paris La Défense.

## Limites
- Chargement à froid d'environ 11 s : prévoir un écran d'attente avant l'intégration à l'Atlas.
- Tours et Grande Arche en volumes simples ; arrière-plan peu détaillé.
- Pas de piétons ni de sons. Le téléphone physique reste à vérifier.
