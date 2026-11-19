# Atlas à hauteur de rue — Brief de reprise · V1

## Mission

Reprendre les pages dédiées du portfolio Atlas de Justin Walme avec le même niveau de réalisme que la page principale. Le visiteur ouvre une section depuis un arrêt de l’Atlas et se retrouve **à hauteur de piéton, en première personne, dans une rue parisienne rendue en WebGL et animée en temps réel**. Il avance en défilant et découvre la section à travers les lieux et les objets. L’expérience doit parler autant à un recruteur qu’à un client potentiel.

La page principale de la refonte est `Refonte/index.html`. Elle présente La Défense, le passage de la skyline à la vue satellite et l’itinéraire rouge. **Accueil** désigne aussi la première page dédiée, `Refonte/motion/atlas-interface/accueil.html`. Bien distinguer les deux dans les échanges et les fichiers.

## Direction validée

- **La rue raconte la section.** Une vitrine, une enseigne, une affiche, une porte, un écran derrière une vitre ou un intérieur portent le récit. Selon la section, le visiteur peut franchir un seuil ou rester dehors. Chaque lieu doit avoir une raison d’exister dans le récit.
- **Le défilement dirige la caméra.** Un mouvement vers le bas fait avancer, un mouvement vers le haut permet de revenir. À l’arrêt, la rue continue de vivre. Soigner les ralentissements devant les repères, les changements de direction et les transitions intérieur/extérieur. Le visiteur doit pouvoir lire ou interagir pendant un arrêt.
- **La ville tient au premier plan.** Privilégier la justesse des proportions et des matériaux. Soubassements en pierre, relief des encadrements, serrurerie, profondeur des vitrines, bordures, joints du trottoir, chaussée, marquages, grilles d’arbres, mobilier et signalétique doivent rester crédibles à hauteur d’œil. Distinguer les variations de matière, les ombres de contact et les reflets de verre. Soigner en priorité ce qui passe près de la caméra.
- **La circulation a des silhouettes et un comportement crédibles.** Viser trois à six modèles si le coût de rendu le permet, avec plusieurs gabarits de voitures et au moins une camionnette. Roues, vitrages, phares, feux arrière et freinage doivent se lire de près. Espacer les véhicules et varier la densité selon l’heure du cycle. Pour une rue fictive, garder un trafic plausible pour le gabarit de la voie.
- **La végétation s’intègre à la rue.** Quelques sujets bien placés suffisent. Travailler les troncs, les branches, le volume des feuilles et les ombres. Les piétons sont facultatifs. Les tester après le décor et les véhicules, avec une marche crédible et des trajectoires sur les trottoirs.
- **Le jour et la nuit se suivent entre les pages.** Partager la phase du cycle de 120 secondes de l’Atlas. Prévoir le soleil, la lune lorsqu’elle est visible, des ombres orientées, ainsi que l’allumage cohérent des lampadaires, spots, vitrines, enseignes et véhicules. Garder des fenêtres éteintes et des variations par lieu. Adapter la direction de la lumière à l’orientation de chaque rue.

## Choix proposés pour le premier rendu

**Commencer par Projets**, section prioritaire et la plus longue à terme. Le prototype couvre un seul tronçon et une seule vitrine ou entrée. L’étude SNCF est un bon premier sujet grâce aux trois captures disponibles dans `Image/SNCF-p1.jpeg` à `Image/SNCF-p3.jpeg`. Le visiteur arrive sur le trottoir, longe des vitrines, ralentit devant celle qui présente le projet et peut ouvrir le livrable. Un passage bref vers l’intérieur peut être testé si le seuil aide à révéler le rapport. La place de SNCF dans la sélection finale reste ouverte.

**Composer une rue fictive d’inspiration parisienne** pour éprouver le rendu à l’échelle du piéton. Cette option permet de choisir le cadrage, les façades et le trajet selon ce que la section doit montrer. Si des rues réelles sont retenues ensuite, revoir l’itinéraire de l’Atlas et les points d’arrivée pour choisir les rues et perspectives les plus intéressantes. La rue fictive ne doit pas être présentée comme une adresse réelle.

**Tester d’abord la compréhension par le décor.** Garder les textes éditoriaux hors du premier rendu immersif, avec des intitulés courts pour la navigation et les interactions. Comparer ensuite avec quelques légendes HTML si le visiteur ne comprend pas le sujet ou le passage à suivre. Garder un accès lisible aux sections et aux projets, y compris en mouvement réduit. Sur la future page Projets, prévoir un index accessible dès l’arrivée et une page ou un lien direct par étude. Les captures, rapports et vidéos réels restent consultables à leur taille utile.

## Mise en œuvre proposée

- Construire le prototype en **Three.js et WebGL**, avec la version locale déjà utilisée par l’Atlas. La caméra suit une trajectoire déterminée par le scroll. Une horloge d’ambiance distincte anime la lumière, la circulation et les éléments autonomes. Prévoir le retour en arrière, les clics vers un repère et le rechargement d’une page déjà défilée. Respecter la préférence de travailler sans Blender exprimée pour la refonte.
- Aujourd’hui, `Refonte/atlas-live.mjs` crée une origine de temps au montage avec `performance.now()`. La phase repart donc à chaque nouveau montage. Proposition : partager une origine absolue par session de navigation, initialisée avant le chargement du décor et conservée dans le même onglet. Calculer la phase à partir du temps écoulé, avec la même table de phases pour l’Atlas et les rues. Réserver l’horloge monotone à l’animation de caméra si nécessaire. Vérifier la continuité au clic, au retour navigateur et à la reprise d’un onglet.
- Constituer un socle commun pour les éclairages, véhicules, façades, sols et mobilier. Composer une rue à partir de modules variés et réserver les détails les plus coûteux aux éléments proches. Réutiliser géométries et textures lorsque la répétition reste discrète. Charger les intérieurs au moment utile et mesurer le coût des ombres et reflets sur ordinateur avant de fixer le budget d’objets.
- Cibler l’ordinateur en priorité. Tester une qualité réduite sur téléphone, ainsi qu’un accès aux contenus avec un visuel fixe en mouvement réduit ou si WebGL ne démarre pas. Le contenu des études, les liens et le sommaire restent dans la page HTML.
- Préparer le pilote sur une route de prévisualisation dans `Refonte/`. Livrer un aperçu interactif, avec des vues rapprochées de jour et de nuit pour juger le niveau de détail. Un enregistrement peut documenter le parcours. Le test décisif se fait dans le navigateur.

## Ce que doit prouver le pilote

1. Les façades, la chaussée, les vitrages et les véhicules restent crédibles à hauteur d’œil, y compris lors d’un arrêt près d’une vitrine.
2. Depuis l’Atlas, la rue s’ouvre à la même phase lumineuse. Le jour et la nuit se succèdent en continu et l’allumage des éléments correspond à leur usage.
3. Le scroll avance et recule sans saut. À l’arrêt, la caméra reste stable et la circulation continue. Le visiteur peut ouvrir le projet en restant libre de repartir.
4. Le premier point d’intérêt donne une idée du projet avec peu de texte et conduit à une vraie capture consultable. L’essai permet de décider où le texte apporte réellement quelque chose.
5. La fluidité et le temps de chargement sont mesurés sur une configuration de bureau indiquée, avec un contrôle du parcours sur téléphone. Les mesures guident le nombre de véhicules, la végétation et l’éventuel ajout de piétons.

## Repères dans le dépôt

| Chemin depuis la racine du dépôt | Rôle |
|---|---|
| `Refonte/index.html`, `Refonte/atlas-home.js`, `Refonte/atlas-live.mjs` | Page principale, navigation, caméra et montage du rendu direct |
| `Refonte/motion/atlas-vol/scene/motion.mjs` | Scène active et méthode `renderAt(storyTime, ambientSeconds)` |
| `Refonte/motion/atlas-vol/scene/lighting.mjs`, `traffic.mjs`, `city.mjs` | Cycle jour/nuit, profil de trafic et décor de référence |
| `Refonte/motion/atlas-vol/outputs/atlas-vol-la-defense-v5.mp4` | Film maître de la V5 du décor, référence de réalisme |
| `Refonte/assets/atlas/` | Vidéos de secours et images fixes de la page principale |
| `Refonte/motion/atlas-interface/` | Pages dédiées, liens entre sections et contenus actuels |
| `index.html`, `Image/`, `document/` | Portfolio d’origine, captures et livrables à réemployer selon le projet |

Démarrer l’aperçu depuis la racine avec `python3 Refonte/motion/serve.py --port 8791`, puis ouvrir `http://127.0.0.1:8791/Refonte/`. Le serveur prend en charge les requêtes partielles nécessaires aux films de secours. Les sources du décor de La Défense et leurs crédits sont documentés dans `Refonte/motion/atlas-vol/README.md`. Documenter également l’origine et les droits des nouvelles textures et des modèles.

Les pages dédiées actuelles servent de référence pour leur contenu et d’aperçu pendant le développement du pilote. Ordre de l’Atlas : Accueil, Profil, Passions, Valeur, Compétences, Parcours, Projets, Contact. Décider de la quantité de texte, des piétons et de la rue réelle ou fictive à partir du premier rendu. Décliner ensuite la direction section par section.

## Message à copier dans le nouveau chat

> Reprends le portfolio dans ce dépôt. Lis `Refonte/05-brief-rues-webgl.md` et examine la page principale Atlas. Commence par un prototype interactif pour Projets : une rue parisienne fictive en première personne, animée en direct avec Three.js, un point d’intérêt qui montre un vrai projet et une caméra pilotée au scroll. Donne la priorité au réalisme de près et à la continuité du cycle jour/nuit de 120 secondes. Présente le pilote dans une page de prévisualisation pour qu’on puisse juger le décor, le mouvement et le besoin de texte avant de décliner les sections.
