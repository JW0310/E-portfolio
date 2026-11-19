# Atlas · Projets à hauteur de rue — Atelier des données

Pilote autonome sur une rue parisienne fictive. Depuis la racine du dépôt :

```sh
python3 Refonte/motion/serve.py --port 8791
```

[Ouvrir le pilote Projets](http://127.0.0.1:8791/Refonte/preview/projets/). Le défilement fait avancer et reculer. **Vitrine** mène au tableau de bord. **Sas** cadre le répertoire mural, les carreaux de ciment et la porte intérieure en verre strié. **Les dossiers** mène au meuble en noyer. Chaque tiroir coulisse et présente une capture du projet avant l’ouverture de sa fiche. Les captures peuvent être agrandies. Les vidéos et documents existants sont reliés depuis les fiches concernées.

Le répertoire du sas donne accès à chaque fiche. **Les six projets** ouvre le même catalogue avec des commandes HTML utilisables au clavier, en mouvement réduit et en vue fixe.

La vitrine compte les cartes `#projects article.project-card` du [portfolio d’origine](../../../index.html), soit **6 projets** actuellement (4 Data & BI, 1 Web, 1 Communication). Chaque barre du tableau de bord sert de filtre. L’écran de la vitrine et le panneau HTML **Tableau de bord** utilisent le même état. Le panneau reste utilisable au clavier, avec mouvement réduit ou en l’absence de WebGL. Les totaux sont calculés à partir du catalogue local.

Les deux voies de circulation sont séparées par une ligne centrale. Des places en bordure, séparées de la circulation par des marquages courts et des traverses, correspondent aux positions des véhicules stationnés. Les portes cochères ont des ouvrants moulurés et des impostes en retrait ; les fenêtres basses ont des tableaux, appuis et vitrages en profondeur. Les boutiques ont des portes vitrées avec seuils et poignées. Les stores de la Librairie du Passage encadrent l’entrée. L’Atelier associe une devanture bordeaux, une enseigne crème et un tableau de bord assorti. La 208 utilise un maillage plus détaillé. Les portières de la C3 Picasso ont été lissées. Les feuilles des arbres sont rattachées aux rameaux.

**Jour** et **Nuit** fixent la lumière pour la comparaison ; **Cycle** reprend la phase courante. Le bouton **Atlas** ouvre [la vue de raccord de La Défense](http://127.0.0.1:8791/Refonte/preview/projets/atlas.html), rendue avec la scène de l’Atlas au repère Projets. **Entrer dans la rue** garde l’origine de l’horloge dans le même onglet. La rue et cette vue réutilisent la même table de 120 secondes. La page principale et la navigation du portfolio restent inchangées.

La qualité tactile réduit la densité du feuillage, la définition des ombres et le coût du verre. Les préférences de mouvement réduit et d’économie de données, ainsi que l’absence de WebGL, affichent des vues fixes de chaque arrêt.

## Sources

- [Crédits dans l’aperçu](credits.html) : auteurs, modèles et licences visibles depuis la rue.
- [Véhicules](assets/vehicles/SOURCES.md) : quatre modèles Sketchfab sous CC BY 4.0, échelles, maillages, matériaux et optiques adaptés. Roues et feux animés.
- [Végétation](assets/vegetation/SOURCES.md) : géométrie de Poly Haven, écorce de sycomore et photographie de feuille d’érable, sous CC0. Deux qualités adaptées à la rue ; la version bureau change de densité à 25 m.
- [Matériaux de l’atelier](assets/interior/SOURCES.md). Les aperçus des dossiers sont des dérivés WebP des images du portfolio.
- [Phototextures et ciel](credits.html) de Poly Haven sous CC0. [Three.js r179.1 et ses extensions](vendor/LICENSE), MIT ; [Manrope](../../assets/fonts/Manrope-OFL.txt) et [Anton](../../assets/fonts/Anton-OFL.txt), OFL. Modèles, textures et polices chargés localement.

## Repère de performance de la rue V3

Chrome 157 sur Mac Apple M4 (ANGLE Metal), 1440 × 900, rapport de pixels 1. Premier rendu mesuré à 0,73 s lors du dernier essai sur le serveur local (11,97 Mo de ressources encodées). À l’arrivée et devant la vitrine, les échantillons de 2,2 s ont donné 60 i/s et un 95e percentile à 16,8 ms dans les deux cas. Ces chiffres décrivent ce poste et cette session de test.

Le test navigateur couvre la sélection d’une catégorie sur la vitre à la souris et au toucher, la synchronisation avec le panneau HTML, le retour du focus au clavier, la reprise du défilement et le raccord de l’horloge Atlas. Les six GLB ont été chargés sur l’ensemble des essais, avec une seule variante d’arbre par appareil. Le parcours et le tableau ont aussi été vérifiés avec un iPhone 13 émulé, le mouvement réduit et WebGL désactivé. Pas de mesure sur téléphone physique.
