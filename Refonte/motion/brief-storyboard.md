# Atlas des systèmes × Le Passage — brief et storyboard

Études de mouvement pour le portfolio de Justin Walme — 6 novembre 2026.

## Format et livrables

Deux films complets de **48 secondes**, comportant chacun **huit chapitres de six secondes**. Les deux directions suivent la même structure pour comparer leur rythme, leur identité et la place laissée au contenu. Le lecteur permet une lecture temporelle, une comparaison à instant égal et, au choix, une progression pilotée par le défilement.

Le format de production est **1280 × 720 px, 24 images par seconde, soit 1 152 images**. Chaque direction possède un film sans titres incrustés pour l’intégration web, un film de présentation titré à télécharger et une affiche fixe. Les films ne contiennent pas de voix ni de bande sonore. Les textes du lecteur sont en HTML et restent lisibles indépendamment du film.

| Direction | Film pour le lecteur web | Film complet de présentation | Affiche |
| --- | --- | --- | --- |
| 05 — Atlas des systèmes | [atlas.mp4](atlas/outputs/atlas.mp4) | [atlas-presentation.mp4](atlas/outputs/atlas-presentation.mp4) | [poster.jpg](atlas/outputs/poster.jpg) |
| 10 — Le Passage | [passage.mp4](passage/outputs/passage.mp4) | [passage-presentation.mp4](passage/outputs/passage-presentation.mp4) | [poster.jpg](passage/outputs/poster.jpg) |

Le lecteur est [index.html](index.html). Les liens ci-dessus constituent le contrat de livraison ; le lecteur signale explicitement un fichier absent ou impossible à décoder. Il ne simule pas un film lorsque le média manque.

Ce document a été rapproché des [sources de la scène Atlas](atlas/scene/build_atlas.py), des [sources de la scène Passage](passage/scene/build_passage.py) et des planches de contrôle [Atlas](qa/atlas-film-strip.jpg) / [Passage](qa/passage-film-strip.jpg). Il décrit les scènes construites et les intentions de leur transposition web. Il ne constitue pas une validation de la qualité des MP4 finaux. Les panneaux ont été revus sur les rendus finaux ; les corrections et les vérifications des vidéos sont consignées dans le [bilan de livraison](qa/validation.md).

Les tables ci-dessous comptent les images à partir de zéro, de **0 à 1 151**. Les scènes Blender utilisent la plage équivalente **1 à 1 152**.

## Intention commune

Le visiteur doit retenir une personne et sa façon de travailler : **Justin Walme, à la croisée de la Business Intelligence, des systèmes d’information et des besoins métier**. Recruteurs et clients ont la même importance. Les films présentent un univers professionnel et personnel sans inventer de résultat client, de mission ITME, de niveau d’expertise ni de disponibilité.

L’ordre demandé pour cette production est : **accueil → profil → passions → valeur → compétences → parcours → projets → contact**. Chaque chapitre occupe six secondes. Les projets NBA, SNCF et insertion professionnelle sont les réalisations citées ; ils ne sont pas présentés comme des missions commerciales pour ces organisations.

Le récit doit fonctionner sans obligation de visionner le début : les huit chapitres sont accessibles directement, le passage d’une direction à l’autre conserve la position, et le contenu reste disponible en mode images fixes.

## Rythme et lisibilité

L’intention émotionnelle est calme, précise et singulière. Les deux scènes utilisent un mouvement de caméra déterministe ; les objets animés restent peu nombreux. Cette construction permet de retrouver un même état à une même position du film. La sensation de rythme et le confort visuel doivent être jugés sur les séquences complètes.

Dans **Atlas**, chacun des sept premiers chapitres consacre environ **3,75 secondes** à une observation orbitale de sa terrasse, puis **2,25 secondes** à un déplacement en arc vers la suivante. Le dernier chapitre poursuit l’observation du forum. Dans **Le Passage**, la caméra avance continûment dans le couloir, avec une variation périodique de l’allure et de légers déplacements latéraux. Les six secondes désignent une section éditoriale ; elles ne comprennent pas toutes un arrêt ou une transformation d’objet.

Les caméras ne s’immobilisent pas avant la dernière image dans les scripts actuels. Le lecteur s’arrête à la fin du fichier et ne lance pas de boucle automatique. Si la lecture exige un temps d’arrêt plus long dans une future version, il devra être ajouté au montage ou au parcours : il n’est pas acquis dans cette étude.

Les incrustations restent des **titres courts et des repères**. Les précisions sur Justin, les compétences et les projets se trouvent dans la page, en dehors du film. Ces repères restent principalement à gauche sur ordinateur, sur une zone préparée pour la lecture. Sur petit écran, le lecteur les place sous l’image afin de ne pas compresser le texte dans le film. Aucun texte professionnel essentiel ne doit dépendre d’un détail illisible dans le décor.

## Direction 05 — Atlas des systèmes

**Forme construite :** une maquette architecturale en relief, composée de **huit terrasses circulaires** sur un terrain commun. Un itinéraire courbe en cuivre les relie. Des lignes de niveau soulignent le terrain ; chaque terrasse accueille un objet ou un petit ensemble correspondant à une section du portfolio.

**Mouvements construits :** l’itinéraire se dessine pendant le premier chapitre. La caméra observe chaque terrasse puis passe à la suivante. Les quatre couches de la terrasse Compétences s’écartent légèrement puis retrouvent leur position ; les autres éléments sont essentiellement fixes. Les relations du décor ne changent pas en réponse à une action du visiteur : dans le lecteur, le défilement choisit la position du film.

**Caractère :** lumière de jour, ivoire, céladon, pétrole et cuivre. La proximité avec JSTN 04 est une inspiration, pas une reproduction exacte de ses couleurs : le rendu emploie aussi des teintes minérales propres à la scène. La carte reste une métaphore ; elle ne présente pas de coordonnées ni de chiffres comme des données réelles.

| Chapitre | Temps / images | Contenu construit et mouvement prévu | Repères HTML du lecteur |
| --- | --- | --- | --- |
| 01 — Accueil | 0–6 s / 0–143 | Vue haute de la terrasse d’entrée, de sa boussole sculpturale et de l’itinéraire cuivre qui se dessine. La boussole reste fixe ; la caméra descend et se rapproche avant le raccord vers Profil. | **Relier.** Justin Walme — Business Intelligence & systèmes d’information. |
| 02 — Profil | 6–12 s / 144–287 | Portrait local de Justin monté sur un socle, devant une colonnade courbe. Observation orbitale courte, puis déplacement vers la terrasse suivante. | **Comprendre.** Une démarche entre technique et usages. |
| 03 — Passions | 12–18 s / 288–431 | Terrain de tennis miniature avec filet et globe à méridiens, sur la même terrasse. Ces objets fixes représentent le tennis et le voyage ; sneakers et entraînement restent cités dans les textes. | **Explorer.** Sneakers · tennis · entraînement · voyages. |
| 04 — Valeur | 18–24 s / 432–575 | Deux socles circulaires reliés par un pont cuivre et accompagnés de petits piliers. Le pont est déjà construit ; la caméra en révèle la liaison. | **Éclairer.** Préparer, clarifier et rendre les résultats utilisables. |
| 05 — Compétences | 24–30 s / 576–719 | Un modèle de quatre plateaux, des joints verticaux et de petits modules. Les plateaux se séparent légèrement puis se rapprochent au début du chapitre ; la caméra poursuit le trajet. Cette métaphore ne montre pas un véritable flux de données. | **Construire.** Power BI · Power Query · DAX · SQL · Python · R. |
| 06 — Parcours | 30–36 s / 720–863 | Une succession de marches, de repères verticaux et une ligne ascendante. L’ensemble est fixe ; le déplacement donne à lire sa progression. Aucune marche n’est attribuée à une date inventée. | **Avancer.** Formation et expérience se construisent ensemble. |
| 07 — Projets | 36–42 s / 864–1007 | Galerie de trois panneaux utilisant les fichiers locaux NBA, SNCF et insertion professionnelle. Les captures sont des images posées dans la scène, à consulter en détail dans les projets ; les filtres des rapports ne sont pas interactifs dans le film. | **Démontrer.** NBA · SNCF · insertion professionnelle. |
| 08 — Contact | 42–48 s / 1008–1151 | Forum circulaire avec colonnade, anneau cuivre et deux bancs. La caméra poursuit une lente observation orbitale jusqu’à la dernière image. | **Échanger.** Un projet ou une opportunité. |

**À observer sur le rendu final :** les raccords entre terrasses permettent-ils de garder son orientation ? Le portrait et les trois panneaux sont-ils visibles après la correction de leur affichage ? L’itinéraire et les lignes de niveau restent-ils stables dans le fichier compressé ? Le spectateur retient-il les sections autant que les objets ?

## Direction 10 — Le Passage

**Forme construite :** un **couloir continu en huit zones**, chacune annoncée par une arche principale. Un sol, une ligne de bronze, des murs latéraux et des bancs relient les zones. Des arches secondaires et des nervures complètent certains passages. La caméra avance à hauteur humaine en regardant vers les objets exposés à droite.

**Mouvements construits :** travelling continu à allure variable ; alignement de petits blocs dans Valeur ; rapprochement et rotation de trois plateaux dans Compétences. Les autres pièces sont fixes. Les zones ne s’assemblent pas au passage de la caméra : le trajet les révèle.

**Caractère :** basalte sombre, pierres grises et vertes, travertin, calcaire clair et bronze. Le côté gauche offre un champ de mur destiné aux repères HTML ; la lisibilité a été contrôlée dans le lecteur de comparaison au format bureau. Cette direction constitue une extension immersive au-delà de la charte actuelle.

| Chapitre | Temps / images | Contenu construit et mouvement prévu | Repères HTML du lecteur |
| --- | --- | --- | --- |
| 01 — Accueil | 0–6 s / 0–143 | Approche d’une arche massive sombre, avec une seconde embrasure claire et le couloir visible dans sa profondeur. La caméra part légèrement sur la gauche et rejoint son axe de visite. | **L’essentiel.** Justin Walme — Business Intelligence & systèmes d’information. |
| 02 — Profil | 6–12 s / 144–287 | Alcôve avec le portrait local de Justin, socle cylindrique, anneau de bronze et éléments verticaux en pierre. Le portrait est une image encadrée fixe. | **Le regard.** Une démarche entre technique et usages. |
| 03 — Passions | 12–18 s / 288–431 | Espace à tonalité verte avec raquette de tennis sculpturale, méridien et végétation stylisée. Le décor évoque principalement tennis et voyage ; les autres centres d’intérêt sont portés par les textes. | **L’élan.** Sneakers · tennis · entraînement · voyages. |
| 04 — Valeur | 18–24 s / 432–575 | Une table porte quinze petits blocs. Leurs positions et rotations se rapprochent d’un arrangement régulier pendant le passage de la caméra. La structure est une métaphore de clarification, sans mesure de gain affichée. | **L’usage.** Préparer, clarifier et rendre les résultats utilisables. |
| 05 — Compétences | 24–30 s / 576–719 | Trois plateaux au-dessus d’un établi se rapprochent et s’alignent. Les nervures en bronze cadrent l’espace. L’animation évoque une modélisation ; elle ne décrit pas le modèle réel d’un projet. | **La méthode.** Power BI · Power Query · DAX · SQL · Python · R. |
| 06 — Parcours | 30–36 s / 720–863 | Cinq piliers de hauteur croissante reliés par un fil de bronze. La caméra longe cet ensemble fixe ; les repères de formation et d’expérience restent dans le texte de la page. | **Le chemin.** Formation et expérience se construisent ensemble. |
| 07 — Projets | 36–42 s / 864–1007 | Deux panneaux montrent les captures locales NBA et SNCF, disposées successivement dans la galerie. **Insertion professionnelle est citée dans les repères HTML mais ne possède pas de panneau dans cette scène.** Les images ne sont pas des rapports interactifs. | **Les preuves.** NBA · SNCF · insertion professionnelle. |
| 08 — Contact | 42–48 s / 1008–1151 | Arche claire, terrasse ouverte, siège et cercle de bronze incomplet. La caméra avance vers la terrasse jusqu’à la dernière image ; le mouvement n’inclut pas de pose finale immobile. | **La suite.** Un projet ou une opportunité. |

**À observer sur le rendu final :** les objets restent-ils visibles assez longtemps pendant le travelling ? Les seuils et les bords de murs passent-ils proprement dans le champ ? Les panneaux, les lignes fines et les textures supportent-ils la compression ? La dernière image convient-elle comme fin de film malgré l’absence de ralentissement jusqu’à l’arrêt ?

## Fonctionnement du lecteur

- **Lecture temporelle :** démarrage volontaire, pause, reprise, retour au début et curseur natif utilisable au clavier. Pas de lecture automatique à l’ouverture de la page.
- **Comparaison :** changer Atlas/Passage conserve le chapitre et la position ; la lecture ne reprend automatiquement que si elle était déjà engagée par le visiteur.
- **Défilement facultatif :** le film est en pause et sa position suit la progression dans la zone de lecture. Les demandes rapides se remplacent par la cible la plus récente. Une seule commande de recherche vidéo est envoyée à la fois ; la suivante attend la fin de la recherche précédente.
- **Chapitres :** huit accès directs, au même niveau que la timeline. En mode défilement, leur sélection place aussi la page à la position correspondante.
- **Mouvement réduit :** le mode images fixes est sélectionné à l’ouverture quand la préférence système le demande. Une image fixe propre à chaque chapitre est visible ; les huit textes restent consultables. Le visiteur peut choisir explicitement la lecture animée.
- **États honnêtes :** absence de média, erreur de décodage ou lecture refusée sont indiquées. Une affiche n’est jamais présentée comme un film qui se joue.
- **Téléchargement :** chaque direction propose son film complet de présentation titré ainsi que le film sans titres. Les liens portent le nom de la direction pour éviter toute ambiguïté.

Le lecteur ne constitue pas une nouvelle version du portfolio. Il compare deux films et les textes qui les accompagneraient. Les liens vers le site existant restent identifiés comme tels.

## Critères pour la prochaine transposition au défilement

Le mode de comparaison actuel permet d’éprouver le principe. Une intégration dans le portfolio devra ensuite être évaluée avec les médias définitifs, les textes complets et les appareils visés.

1. **Correspondance entre l’image et la section.** Vérifier les huit limites de chapitre en lecture avant, arrière et après un accès direct. Le texte Profil ne doit pas rester affiché alors que le média montre déjà durablement Passions. Les raccords Atlas occupent la fin de chaque chapitre : décider s’ils appartiennent à la section sortante, à la suivante ou à une courte zone de transition. Les huit durées égales sont un cadre de comparaison, pas une obligation de longueur identique pour les futures sections du site.
2. **Recherche vidéo réactive.** Tester des gestes courts, rapides, inversés et de grands sauts. Conserver la cible la plus récente et une seule recherche en cours ; vérifier que l’image rejoint la cible après le dernier geste. Mesurer le délai avec l’encodage réellement servi, notamment son intervalle d’images clés. Une cadence de film de 24 images par seconde ne garantit pas, à elle seule, un défilement fluide sur tous les appareils.
3. **Défilement naturel et accès direct.** Calibrer la distance de défilement au contenu, sans imposer un long trajet vide. L’accès à Profil, Projets et Contact doit rester explicite. Vérifier aussi l’arrivée depuis une ancre, le retour arrière du navigateur, les redimensionnements et le passage de la lecture temporelle au défilement, afin d’éviter les sauts de position.
4. **Lecture indépendante de la vidéo.** Garder titres, descriptions, CV, contact et preuves de projets dans le HTML. Le film sans titres est le support de l’intégration. Les captures de rapports dans la scène invitent à ouvrir les vrais cas ; elles ne doivent pas être le seul accès à leurs contenus ni à leurs informations importantes.
5. **Mobile et mouvement réduit.** Évaluer le cadrage 16:9, la place du texte, le comportement tactile et le coût de décodage sur un appareil mobile réel. Si le cadrage ne convient pas, prévoir une adaptation dédiée plutôt qu’un recadrage automatique qui retire l’objet principal. Avec le mouvement réduit, conserver une lecture complète des huit sections. Le mode fixe actuel utilise huit images distinctes par direction, extraites des films à 1,5 seconde après le début de chaque chapitre.
6. **Chargement et reprise.** Définir les variantes de média à partir de mesures de poids et de lecture. Tester un chargement lent, une perte de ressource et un retour d’arrière-plan. Afficher une affiche et un état compréhensible pendant l’attente, sans annoncer qu’une animation joue si aucune nouvelle image n’est décodée.
7. **Rythme après ajout du contenu.** Comparer le temps laissé à la lecture avec celui du parcours caméra. Atlas change de terrasse sur les 2,25 dernières secondes de ses premiers chapitres ; Passage reste constamment en mouvement. Si ce mouvement gêne la lecture, ajuster le montage, ajouter un temps de pose ou dissocier la progression de l’image et la longueur de la section. Cette décision doit être prise sur la version enrichie, pas déduite des seules planches fixes.

Aucun seuil universel de performance ni niveau de qualité finale n’est affirmé ici. Ces critères constituent les observations et les essais à réaliser avant de retenir une transposition pour le site professionnel.

## Vérifications de livraison

Contrôler pour chaque MP4 la durée, les dimensions, la cadence, la présence des 1 152 images attendues et la lecture complète. Examiner le début, les raccords de chapitres et la fin. Dans le lecteur, vérifier pause/reprise, curseur, huit chapitres, changement de direction, lecture au défilement et retour en mode temporel. Contrôler aussi une petite largeur et le mode mouvement réduit.

Le présent brief fixe les intentions et le contrat du lecteur. Les contrôles des fichiers vidéo et la revue visuelle des rendus doivent être réalisés sur les fichiers effectivement produits ; le document ne s’y substitue pas.
