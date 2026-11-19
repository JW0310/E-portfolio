# Refonte — carnet de conception

Première exploration du 6 novembre 2026 pour le portfolio de Justin Walme. L’originalité est prioritaire ; recruteurs et clients ont une importance égale.

## Prochaine évolution

Le [brief de reprise WebGL à hauteur de rue](05-brief-rues-webgl.md) rassemble la direction, le premier prototype et les repères techniques pour reprendre le projet dans un nouveau chat.

## Proposition en cours
[Accueil · gare de La Défense](preview/gare/README.md) : direction retenue après la plongée, parvis, hall Cœur Transport, tableau des départs et train dont la carte de ligne sert de menu. Aperçu : http://127.0.0.1:8791/Refonte/preview/gare/ (en attente de validation).

Précédente proposition, non retenue :
[Accueil · plongée puis calques](preview/accueil-plongee/README.md) : la plongée de La Défense jusqu'à la rue, puis la rue qui se transforme en calques. Aperçu : http://127.0.0.1:8791/Refonte/preview/accueil-plongee/ (en attente de validation).

## Consulter

**[Ouvrir le portfolio Atlas](index.html).** Sur ordinateur compatible, le décor V5 est rendu en direct avec Three.js. Les voitures, la péniche, les reflets et certaines fenêtres évoluent même à l’arrêt. Le scroll et les flèches pilotent la même caméra, de la skyline à la vue satellite. Chaque arrêt affiche un aperçu qui ouvre sa page dédiée.

Depuis la racine du projet, lancer `python3 Refonte/motion/serve.py --port 8791`, puis ouvrir [la page principale](http://127.0.0.1:8791/Refonte/). Le film V5 prend le relais sur téléphone et en cas d’indisponibilité de WebGL. Le serveur accepte les requêtes partielles du MP4. En mouvement réduit ou avec l’économiseur de données, seuls les plans fixes sont chargés. Les médias sont dans `assets/atlas/`. Les polices Anton et Manrope et leurs licences sont dans `assets/fonts/`.

Le [carnet de conception](carnet.html) rassemble les dix directions, les maquettes, l’audit illustré et les références. La [maquette interactive précédente](motion/atlas-interface/index.html) et le [lecteur du décor seul](motion/atlas-2d/index.html) restent consultables.

- [Audit détaillé du site existant](01-audit.md)
- [Dix directions de conception détaillées](02-directions-creatives.md)
- [Références et inspirations vérifiées](03-references.md)
- [Avis sur les animations et vidéos au défilement](04-motion-au-scroll.md)
- [Prompts et provenance des trois premières maquettes](references/prompts-maquettes.md)
- [Prompts et provenance des sept nouvelles maquettes](references/prompts-maquettes-suite.md)

## Maquettes

| Direction dans le carnet | Nom | Série |
|---|---|---|
| 01 | [Contrechamp](visuels/contrechamp.png) | Première exploration conservée |
| 02 | [Le Bureau des décisions](visuels/bureau-des-decisions.png) | Nouvelle maquette |
| 03 | [La Fabrique](visuels/fabrique.png) | Nouvelle maquette |
| 04 | [Index vivant](visuels/index-vivant.png) | Nouvelle maquette |
| 05 | [Atlas des systèmes](visuels/atlas-des-systemes.png) | Nouvelle maquette |
| 06 | [Édition Justin](visuels/edition-justin.png) | Nouvelle maquette |
| 07 | [Collection raisonnée](visuels/collection-raisonnee.png) | Première exploration conservée |
| 08 | [Match point](visuels/match-point.png) | Nouvelle maquette |
| 09 | [Le Fil conducteur](visuels/fil-conducteur.png) | Nouvelle maquette |
| 10 | [Le Passage](visuels/le-passage.png) | Première exploration conservée |

Les numéros identifient les concepts, indépendamment de l’ordre d’affichage des générations dans le chat. Les dix images sont des **maquettes d’intention statiques**, générées avec l’outil intégré Image Gen. Les trois premiers rendus mesurent 1487 × 1058 px, pour une cible demandée de 1440 × 1024 ; les images sont conservées dans leurs dimensions natives. La provenance et les références utilisées figurent dans les deux fichiers de prompts.

Ce sont des intentions de composition, pas des interfaces fonctionnelles. Leurs graphismes et textes peuvent réinterpréter les éléments source. Une réalisation devra replacer les véritables captures, le monogramme master si retenu, les bonnes polices et le contenu vérifié. Les interactions et adaptations mobiles sont décrites, pas implémentées. Cette première phase était statique. Elle est désormais complétée par [Atlas 2D et son lecteur au défilement](motion/atlas-2d/index.html).

Contrechamp et Collection raisonnée explorent les palettes JSTN 06 et 04. Le Passage constitue une extension hors charte, notamment typographique. Les polices dessinées dans les maquettes ne garantissent pas l’emploi des fontes exactes. Les variantes de formulations entre les images et les fiches sont des propositions éditoriales à départager.

Les maquettes placent les projets, utiles aux deux publics, au premier plan. La prochaine itération devra préciser les accès au CV actualisé et le contact contextualisé « Projet / Opportunité ».

Point précis à corriger dans la maquette Contrechamp : le sous-titre placé sous « Insertion professionnelle » décrit le parcours de Justin. Il devra devenir « Analyse de l’emploi et de la poursuite d’études », et le parcours restera une rubrique distincte. L’image sert ici à juger la composition.

## Recommandations initiales — historique

Avec ton intérêt pour une vidéo calée au scroll, je place désormais **La Fabrique** en tête : son mouvement explique ton travail. **Contrechamp** reste une recommandation pour une lecture centrée sur les études de cas. **Collection raisonnée** met davantage ta personnalité en avant. **Le Passage** maximise l’impact visuel et exige davantage de travail sur les médias et l’animation. Les sept autres pistes sont désormais illustrées elles aussi : elles ouvrent des alternatives narratives et graphiques, au-delà d’un changement de couleurs.

Avant de développer, retenir une ou deux directions et identifier ce qui plaît : composition, matière, typographie ou interaction. Un mélange est possible, mais une idée doit rester dominante.

## Le mouvement au service du récit

Les animations ou vidéos dont la progression suit le défilement présentent un intérêt particulier pour **La Fabrique** (voir se construire un livrable), **Atlas des systèmes** (suivre une relation) et **Le Passage** (traverser une courte scène). Le carnet propose un récit en quatre étapes : **besoin → matière disponible → construction → livrable**.

Le texte reste en HTML, lisible et sélectionnable ; projets, CV et contact restent accessibles directement. Le mobile reçoit un cadrage et une durée adaptés. La préférence de réduction du mouvement permet de parcourir les mêmes informations avec des états fixes. Ces choix sont des intentions à éprouver après sélection d’une direction, pas des fonctions déjà développées.

Voir [l’avis détaillé sur les animations au défilement](04-motion-au-scroll.md).

## Éléments à clarifier au moment de réaliser

- Intitulé et missions actuelles chez ITME.
- CV français et anglais, niveaux de langue et disponibilité réelle.
- Rôle personnel, contexte académique/professionnel, méthode et limites de chaque projet phare.
- Informations professionnelles publiables et périmètre des éventuelles missions proposées.

Aucun résultat client, pourcentage de gain ou témoignage n’a été inventé. L’audit local ne vérifie pas la réception du formulaire, la performance réseau ni la conformité d’accessibilité globale.

## Outils mobilisés

Skills Product Design (audit, contexte et idéation), UI UX Pro Max, brainstorming, charte JSTN, Motion Design Master, Cinematic Motion Studio et GSAP ScrollTrigger ; inspection du code et des CV ; navigateur intégré pour cinq captures ; Image Gen pour dix maquettes ; recherche de sources primaires pour les inspirations. Les recommandations génériques de UI UX Pro Max ont été traitées comme un repère et adaptées à la priorité d’originalité, sans reprendre ses badges ni ses évaluations automatiques de conformité.

Les skills disponibles suffisaient : aucun skill ni dépôt supplémentaire téléchargé. Le site existant et les expérimentations n’ont pas été modifiés. Tous les livrables de cette phase se trouvent dans ce dossier.

## Premiers essais 3D — archivés

Les premiers essais Blender (Atlas des systèmes, Le Passage), leurs contrôles techniques et le lecteur comparatif ont été déplacés hors du dépôt, dans `E-portfolio-Refonte-archive/` (à côté du dossier du projet). Ils n’avaient pas été retenus. La direction active est le rendu WebGL (Atlas, rues Accueil et Projets).
