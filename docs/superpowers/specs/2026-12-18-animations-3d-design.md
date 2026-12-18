# « Le drop » vivant : site réactif, mise en scène au défilement et paires en vraie 3D

Date : 18/12/2026. Site : `index.html`, `projet.html`, `assets/` (HTML/CSS/JS sans framework, Netlify, racine du dépôt).

## Intention

Justin veut que son portfolio soit une expérience qui marque, au-delà de montrer ses projets et son profil. Les visiteurs sont surtout des recruteurs et des responsables data/RH, souvent sur téléphone depuis LinkedIn. Le site doit donc être plus vivant, mais rester clair, rapide et lisible en quelques secondes.

Il a choisi deux directions, à combiner :
- **Le site réagit au curseur** (direction 2) : les lettres se déforment, les éléments fuient ou attirent la souris.
- **Le défilement pilote une mise en scène** (direction 3) : les paires tournent, des coupes franches comme dans un clip, une lampe qui révèle, un texte qui s'écrit.

Pour la rotation, il veut de **vrais modèles 3D** des six paires, **générés à partir des photos existantes**.

## Objectifs

### 1. Réactions au curseur (et au doigt sur mobile)
- **Typographie élastique.** Nunito Sans est une police variable : graisse de 200 à 1000, chasse de 75 à 125, et le fichier est déjà chargé. Chaque lettre de « Justin Walme » (accueil), des titres de section (« La saison », « La collection », « À côté ») et de « Fin du drop » gonfle et s'élargit selon sa distance au pointeur. Elle revient à son état normal quand le pointeur s'éloigne.
- **Éléments qui fuient.** Les stickers (`.sticker`) et les étiquettes décoratives s'écartent du pointeur, puis reviennent à leur place.
- **Bouton aimanté.** « Envoyer » du bon de commande attire légèrement le curseur.
- **Traînée.** Le curseur laisse une courte traînée bleue (`#2340FF`), uniquement avec une souris.
- **Sur mobile**, le doigt remplace la souris : glisser sur un titre le déforme, toucher un sticker le fait fuir. Pas de gyroscope : iOS demanderait une autorisation, ce qui casse l'effet.

### 2. Mise en scène au défilement
- **Paires en 3D** dans la collection. Le modèle tourne sur lui-même à mesure qu'on avance dans la collection (défilement horizontal épinglé sur ordinateur, vertical sur mobile). Le pointeur ajoute une inclinaison par-dessus. On voit le talon, la semelle et l'autre profil.
- **Coupes franches.** Entre deux paires, une bande de couleur balaie l'écran, puis la paire suivante apparaît d'un coup : une coupe de clip, pas un fondu. Ce choix reprend la signature « le tampon et la coupe » déjà définie dans `AUDIT-drop.md`. *Choix de Claude :* la bande est une surcouche qui couvre seulement le passage d'un panneau à l'autre. Le défilement horizontal continu et la navigation au clavier actuels restent tels quels. Sur mobile (collection verticale), la même bande passe à l'entrée de chaque paire.
- **La lampe.** Sur le fond coloré de chaque paire, le curseur devient un disque de lumière qui laisse voir, dessous, une capture réelle du projet, prise dans les images déjà listées dans `contenu.js`. Si un projet n'a pas de capture, pas de lampe : aujourd'hui seuls « Villes » et « Dashboards » en ont (`visuels` dans `contenu.js`). Sur mobile, la lampe suit le doigt.
- **Texte qui s'écrit.** Dans « La saison », le détail de chaque étape s'écrit lettre par lettre quand elle arrive à l'écran, vite (environ 1 s par bloc).

### 3. Correctifs de l'audit (proposition de Claude, non rejetée par Justin)
- Balises d'aperçu de partage `og:` et `twitter:`, plus une image d'aperçu de 1200×630 px dans le style du drop.
- Une page `404.html` « Paire épuisée » dans le style du site, avec un lien vers l'accueil.
- Le titre principal ne doit plus être lu deux fois par les lecteurs d'écran : le calque doublé passe en `aria-hidden`.
- Un lien « Aller au contenu » au tout début de la page.
- `width` et `height` sur les quatre images qui n'en ont pas.
- `robots.txt` et `sitemap.xml`.

## Non-objectifs
- Aucune mécanique de jeu ou de boutique : ni panier, ni compte à rebours.
- Pas de 360° en suite d'images, ni de modélisation manuelle.
- Pas de changement de contenu, de couleurs ni de polices.

## Anti-objectifs (ce qui serait un échec même si « ça marche »)
- Un lien utile qui fuit : CV, navigation, boutons de fiche, champs du formulaire. Seul le décor fuit.
- Un recruteur qui ne trouve pas le CV ou le contact en 5 secondes.
- Un premier écran plus lent qu'aujourd'hui, actuellement sous 1 s, ou un saut de mise en page.
- Des mouvements qui donnent le mal de mer : rotation trop rapide, déformation qui empêche de lire.
- Un site cassé ou qui chauffe sur un téléphone moyen.

## Contraintes
- **Code.** JavaScript sans framework, dans la continuité de `assets/drop.js` et de la boucle de défilement d'`index.html`. Une seule bibliothèque ajoutée : **three.js**, pour la 3D. Elle est hébergée dans le dépôt (`assets/vendor/`, pas de CDN) et chargée uniquement à l'approche de la collection.
- **Poids.** Chaque modèle fait au plus 2 Mo, au format GLB compressé (meshopt ou Draco, texture de 1024 à 2048 px). Les modèles se chargent paire par paire, à l'approche. En attendant, la photo détourée actuelle (`Image/drop/detoure/*.webp`) s'affiche avec l'effet relief existant.
- **Repli.** La photo détourée avec l'effet relief actuel, plus une rotation 3D CSS simple, sert de repli dans quatre cas :
  - `prefers-reduced-motion` est actif ;
  - WebGL n'est pas disponible ;
  - l'appareil est faible (`navigator.hardwareConcurrency` ≤ 4 ou `deviceMemory` ≤ 4) ;
  - le modèle ne se charge pas.
- **Mouvement réduit.** Avec `prefers-reduced-motion`, rien ne se déforme, rien ne fuit, pas de traînée, pas d'écriture lettre par lettre, et les paires restent fixes. Tout reste visible.
- **Clavier et lecteurs d'écran.** Les effets sont décoratifs. Les déformations de texte ne changent pas le texte lu, et le focus visible reste en place.
- **Performance.** Une seule boucle `requestAnimationFrame`, partagée avec celle qui existe. La boucle s'arrête quand l'onglet est caché. Le rendu 3D se coupe quand la collection est hors écran.
- **Charte.** Bleu royal `#2340FF`, polices actuelles, pas de charte JSTN.

## Modèles 3D : comment on les obtient
1. Les sources sont les **PNG originaux** des six paires, retirés du dépôt mais toujours dans l'historique git (récupérables depuis le commit `08dc8b6`). Fichiers : `Image/drop/{clubs-aj4-psg, superstore-superstar, villes-city-series, steam-chuck70, dashboards-nb990, deep-dunk-travis}.png`.
2. **Contenu d'un modèle (décidé par Justin) : une seule chaussure par projet, sans boîte ni étiquette.** Pour City Series, München et Berlin sont générées séparément, puis placées côte à côte dans la scène, pour garder l'idée de « comparer deux villes ». Pour obtenir la meilleure génération, chaque chaussure est d'abord **déclinée en plusieurs vues dans Gemini**, à partir de la photo existante : profil extérieur, profil intérieur, avant, arrière et dessus, sur fond neutre uni, même éclairage, même échelle. Ces vues servent d'entrée multi-vues au service 3D, ce qui limite les faces inventées. Avant de générer en 3D, Claude vérifie que les vues restent cohérentes entre elles : coloris, logos, lacets, semelle.
3. Ils sont générés par un **service en ligne image → 3D** (Meshy, Tripo ou Hunyuan3D, en privilégiant celui qui accepte plusieurs vues en entrée). Justin crée lui-même son compte, puis Claude pilote le service dans le navigateur une fois Justin connecté. Les images envoyées sont des visuels de chaussures générés, sans donnée personnelle.
4. **Test sur une seule paire d'abord** (Dunk Low Travis Scott). Justin juge le rendu dans une page de test avant qu'on génère les cinq autres. Si le rendu ne lui va pas, on s'arrête là et les paires gardent le repli : c'est un point de décision explicite.
5. Les modèles sont nettoyés dans **Blender** (installé sur le Mac) : orientation, échelle et centrage communs, décimation à environ 30 à 50 000 triangles, puis texture compressée. L'export en GLB est optimisé avec `gltfpack` ou l'équivalent.
6. Les fichiers vont dans `Image/drop/3d/<nom>.glb`, avec les mêmes noms que les `RELIEF.f` de `drop.js`.

## Approches envisagées
- **Rotation 3D de la photo (CSS).** Pas d'image à créer, mais jamais de dos ni de semelle. Gardée comme repli.
- **8 à 12 angles générés par Gemini, en flip-book.** Un vrai tour, mais 50 à 70 images à faire, et une paire qui change d'un angle à l'autre. Écartée.
- **Retournement « carte » avec la fiche au dos.** Effet graphique, pas réaliste. Écartée.
- **Vrais modèles 3D** : générés depuis les photos (choisi), modélisés à la main (trop long, moins réaliste) ou pris sur Sketchfab (ces paires précises introuvables, licences à gérer).
- **Pour les effets 2D** : du JavaScript sans framework (choisi), parce que la boucle de défilement et le suivi du pointeur existent déjà. GSAP alourdirait le site pour des effets qu'on sait déjà faire. Les animations CSS pilotées par le défilement ne sont pas assez bien prises en charge par Safari pour tout porter.

## Pages concernées (choix de Claude)
Les effets 2D et la paire 3D s'appliquent aussi à `projet.html`, qui affiche déjà la paire du projet en grand via `DROP.relief`. `vivant.js` et `paires3d.js` sont donc des modules partagés, indépendants de la boucle de défilement d'`index.html`, et une boucle `requestAnimationFrame` commune existe sur les deux pages. Sur `projet.html`, la paire tourne au défilement de la page et suit le pointeur.

## Service de génération (choix de Claude)
On commence par l'offre gratuite du service retenu pour la paire test. Si la suite exige un abonnement payant, ou si l'offre gratuite rend les modèles publics avec obligation de créditer, on s'arrête et Justin décide. En cas de licence avec crédit, une ligne de crédits est ajoutée en pied de page.

## Laissé au constructeur
- Courbes, amplitudes et rayons exacts des effets, à régler à l'œil (lisibilité avant tout).
- Lumière et matériau de la scène 3D, cohérents avec le fond coloré de chaque paire (`RELIEF.fond`).
- Découpage du code : un nouveau fichier `assets/vivant.js` pour les effets 2D et `assets/paires3d.js` pour la 3D. Proposition, modifiable.
- Visuel de l'image d'aperçu de partage et de la page 404.

## Livraison
Sur une branche, avec une PR et un aperçu de déploiement Netlify pour que Justin essaie sur ordinateur et sur téléphone. Fusion seulement avec son accord. Ordre de livraison :
1. correctifs d'audit ;
2. effets 2D ;
3. test 3D sur une paire, avec le point de décision de Justin ;
4. les cinq autres paires.
