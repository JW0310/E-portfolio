# Accueil · plongée puis calques (proposition)

Aperçu local : `python3 Refonte/motion/serve.py --port 8791`, puis [http://127.0.0.1:8791/Refonte/preview/accueil-plongee/](http://127.0.0.1:8791/Refonte/preview/accueil-plongee/). L'Accueil validé (`../accueil/`) et l'Atlas principal ne sont pas modifiés.

## Parcours
Un seul défilement, trois scènes à la suite.

| Défilement | Ce que voit le visiteur |
|---|---|
| 0 → 9 % | La Défense en skyline, puis en vue satellite (le vol d'ouverture de l'Atlas). |
| 9 → 27 % | Plongée vers les toits, caméra libre au-dessus du premier arrêt de l'itinéraire. |
| 22 → 37 % | La vue se fige en feuille de calque (gris, papier, quadrillage), puis se détache en diagonale et révèle la rue. |
| 37 → 70 % | Rue des Calques. Une vague part du fond de la rue et la transforme en couches de calque (contours à l'encre, hachures, lavis, une teinte par profondeur). Le trait rouge de l'itinéraire se dessine au sol vers la porte. La vague se retire avant l'atelier. |
| 70 → 100 % | Porte, atelier, table : identique à l'Accueil validé. |

## Fichiers
- `plan.mjs` : table de défilement, étapes de lecture, trajectoire de la plongée.
- `calque.mjs` : post-traitement de la rue (profondeur, contours, couches), ruban rouge, chapitre dérivé de l'Accueil.
- `plongee.mjs`, `index.html`, `plongee.css` : page, deux rendus WebGL superposés, feuille de calque en CSS.
- Deux petits ajouts hors du dossier : `motion/atlas-vol/scene/motion.mjs` accepte une pose de caméra libre (`renderAt(t, ambiance, pose)`), `preview/projets/scene.mjs` accepte un `chapter.render` facultatif. Les autres pages ne changent pas.

## Repli
Mouvement réduit, données économisées ou WebGL absent : vues fixes (`../accueil/assets/` pour la rue et l'atelier, images de l'Atlas pour la ville, `assets/calques-*.webp` pour les calques). Le contenu des étapes reste lisible via « Lire la démarche ». Sur téléphone, la ville et la rue sont rendues en direct dans l'émulation testée ; le téléphone physique reste à vérifier.

## Limites connues
- L'arrivée dans la rue est une coupure habillée par la feuille de calque : la rue est fictive, elle n'est pas au pied de la plongée.
- Le chargement à froid dépasse 11 s (26 Mo) : il faut un écran d'attente ou un chargement progressif avant d'intégrer à l'Atlas.
- L'effet calque donne un rendu « lavis » bien lisible de jour ; de nuit il reste plus sombre.
- Les repères Jour/Nuit des vues fixes de la ville réutilisent la même image de l'Atlas.
