# L'atelier de l'horloger — scénario (v1, à valider)

## L'idée en une phrase
Sur l'établi, une montre s'assemble pièce par pièce au fil du scroll. Chaque pièce correspond à une étape du travail de la donnée, et un projet réel montre comment je l'ai faite. À la fin, la montre est fermée, elle donne l'heure du visiteur, et le dos du boîtier porte mon contact.

**Correspondance horlogerie → donnée** (c'est la clé de lecture, elle est rappelée en une ligne à chaque scène) :

| Pièce | Rôle dans la montre | Étape de la donnée | Preuve (projet) |
|---|---|---|---|
| Platine | la base où tout se fixe | les fondations | BUT Science des données |
| Barillet | stocke l'énergie | collecter | Comparateur de villes |
| Rouage | transmet et démultiplie | nettoyer, analyser | Audit réseaux sociaux (PSG) |
| Échappement | trie, laisse passer au bon rythme | classer, mesurer | Avis Steam |
| Balancier-spiral | le cœur qui bat juste | modéliser, prédire | Deep learning |
| Cadran | ce qu'on lit | restituer | 4 dashboards |
| Aiguilles | ce qu'on en décide | décider | Mission Superstore |
| Boîtier | protège, rend portable | le terrain | Alternance ITME + M1 EMLV |
| Fond gravé | la signature | me contacter | Contact, CV |

La création (film Spotify, RX-8) est à part, dans une **vitrine** au bout de l'établi, accessible depuis le menu et après la scène finale.

## Direction artistique
- **Lieu :** un atelier calme, la nuit, sous une lampe d'établi. Bois sombre (noyer), tapis de cuir vert bouteille, plateau de pièces en velours noir. Pas de néons, pas d'écrans flottants.
- **Matières :** acier poli et brossé pour les pièces, laiton doré pour les rouages, rubis rouges (pierres), cadran laqué bleu nuit avec index appliqués acier.
- **Esprit Rolex sans ses signes :** sobriété, acier et or, cadran lisible. Pas de couronne-logo, pas de lunette cannelée, pas de loupe sur la date, pas de forme de boîte reconnaissable, aucun nom de modèle.
- **Couleurs :** fond noir chaud `#0E0D0B`, texte ivoire `#EDE6D6`, or `#C9A24A`, acier `#A9B0B5`, accent rubis `#9B1B30` (rare : états actifs).
- **Typographie :** titres en serif élégant (Fraunces ou Cormorant), texte courant en sans lisible (Manrope), étiquettes techniques en mono (IBM Plex Mono), petites capitales espacées.
- **Son (coupé par défaut) :** tic-tac discret qui démarre quand le balancier est posé, petit « clic » métal à chaque pièce fixée.

## L'interface autour de la scène
- **En haut à gauche :** mon nom, et en dessous l'étape en cours (« 03 / 09 — Rouage »).
- **En haut à droite :** `FR | EN`, son on/off, **Version lecture**, **Plan**.
- **Plan :** un panneau qui liste les 9 étapes et la vitrine ; un clic emmène directement à la scène. On peut donc tout voir sans scroller.
- **Progression :** une petite trotteuse en bas à droite fait le tour à mesure qu'on avance.
- **Fiche projet :** sur chaque scène, un bouton « Ouvrir la fiche » (ou un clic sur la pièce) ouvre un panneau façon certificat de chronométrie : Problème → Ce que j'ai fait → Résultat → Limites, avec 1 ou 2 visuels et un lien. La scène s'arrête derrière, on reprend où on était en fermant.
- **Textes en scène :** 3 lignes au maximum par scène. Le détail est dans la fiche, pas dans la 3D. L'effet « texte qui se décode » est réservé aux étiquettes techniques, jamais aux phrases à lire.

## Les scènes

Durées en hauteur d'écran (vh) de scroll. Total ≈ 1 400 vh, soit environ 2 à 3 minutes de lecture sans ouvrir les fiches.

### 0. Ouverture — l'établi (100 vh)
- **Image :** vue de haut, la lampe s'allume. Sur le tapis, toutes les pièces sont rangées dans le plateau, encore en désordre. Le boîtier vide attend au centre.
- **Texte :** « Justin Walmé — Data analyst en formation » · « Une donnée utile se construit comme une montre : pièce par pièce, avec précision. » · indice « Faites défiler pour assembler ».
- **EN :** "Useful data is built like a watch: piece by piece, with precision."

### 1. Platine — Les fondations (120 vh)
- **Mouvement :** la caméra descend, la platine (disque d'acier percé, perlage) glisse du plateau et se pose au centre.
- **Étiquette :** `PLATINE · FONDATIONS`
- **Texte :** BUT Science des données : statistiques, programmation, bases de données, visualisation. « Tout le reste se fixe ici. »
- **Pas de fiche projet**, mais un lien vers le parcours (scène 7).

### 2. Barillet — Collecter (150 vh)
- **Mouvement :** le barillet arrive, le ressort se tend (on le voit s'enrouler à travers le couvercle ajouré). Cinq petits fils lumineux partent du plateau vers le barillet : les cinq sources ouvertes.
- **Étiquette :** `BARILLET · COLLECTE`
- **Texte :** « Rassembler cinq sources ouvertes pour comparer deux villes en un clic. »
- **Fiche :** Comparateur de villes, captures Comparaison et Logement, lien vers l'app en ligne.

### 3. Rouage — Nettoyer et analyser (160 vh)
- **Mouvement :** quatre roues dorées se posent une à une et s'engrènent. Quand la dernière est posée, tout le train tourne ensemble, lentement.
- **Étiquette :** `ROUAGE · ANALYSE`
- **Texte :** « 11 140 publications de quatre clubs, triées et comparées. La vidéo engage trois fois plus que l'image. »
- **Fiche :** Audit réseaux sociaux (PSG, Inter, Bayern, Man United).

### 4. Échappement — Classer et mesurer (150 vh)
- **Mouvement :** gros plan sur la roue d'échappement et l'ancre ; l'ancre bascule et laisse passer une dent à la fois. Les rubis s'éclairent.
- **Étiquette :** `ÉCHAPPEMENT · CLASSEMENT`
- **Texte :** « Lire des avis d'utilisateurs et mesurer si un outil automatique les classe juste : 71 % d'accord, contre 54 % pour une méthode naïve. »
- **Fiche :** Avis Steam (Blender, Krita, Aseprite), avec la mention de l'assistant IA.

### 5. Balancier-spiral — Modéliser (160 vh) — *le moment fort*
- **Mouvement :** le balancier descend et se pose ; une pause, puis il se met à osciller. Le tic-tac démarre (si le son est activé), et tout le mouvement s'anime pour la première fois.
- **Étiquette :** `BALANCIER · MODÈLE`
- **Texte :** « Entraîner un modèle, c'est le régler jusqu'à ce qu'il batte juste. Images : de 39 % à 78 % de bonnes réponses. »
- **Fiche :** Deep learning (vins et CIFAR-10), courbes d'apprentissage.

### 6. Cadran et aiguilles — Restituer puis décider (200 vh, en deux temps)
- **6a. Cadran (100 vh) :** la caméra remonte, le mouvement est recouvert par le cadran bleu nuit. Quatre index s'allument à tour de rôle, chacun lié à un dashboard (Bitcoin, insertion pro, RATP, NBA).
  - `CADRAN · RESTITUTION` — « Un bon tableau de bord se lit d'un coup d'œil, comme un cadran. »
  - **Fiche :** les 4 dashboards, en galerie.
- **6b. Aiguilles (100 vh) :** les aiguilles se posent et prennent l'**heure réelle du visiteur**.
  - `AIGUILLES · DÉCISION` — « Lire, puis décider. Sur 9 994 lignes de ventes, les remises de plus de 20 % font perdre 135 000 $. »
  - **Fiche :** Mission Superstore.

### 7. Boîtier — Le terrain (180 vh)
- **Mouvement :** la montre se retourne, entre dans le boîtier, la glace se pose, le joint se serre. Sur la carrure (le flanc du boîtier), une frise gravée défile : mon parcours.
- **Étiquette :** `BOÎTIER · TERRAIN`
- **Texte :** « Une montre doit tenir hors de l'atelier. En alternance chez ITME (Groupement Mousquetaires), à la DRH Service d'Appui : outil de BI, déclarations sociales, CSRD. »
- **Panneau parcours** (au lieu d'une fiche projet) : BUT Science des données → M1 EMLV → alternance ITME, avec les missions de la fiche.

### 8. Fond gravé — Me contacter (120 vh)
- **Mouvement :** la montre se retourne une dernière fois. Le fond du boîtier porte une gravure fine : mon nom et trois lignes cliquables.
- **Texte gravé :** e-mail · LinkedIn · CV (PDF).
- **Puis :** la montre se remet face visible et continue de tourner. En dessous : « Voir la vitrine : mes créations » et « Revoir l'assemblage ».

### 9. La vitrine — Création (hors parcours principal, 80 vh)
- **Image :** une petite vitrine éclairée au bout de l'établi, avec deux objets posés :
  - un écran ancien qui joue en boucle muette le film Spotify (son au clic) ;
  - la RX-8 en cours d'assemblage, avec un petit carton « En cours d'assemblage ».
- On y accède depuis le Plan ou en fin de parcours. Le visiteur pressé peut donc la sauter.

## Versions annexes
- **Version lecture :** une page HTML simple, générée depuis le même fichier de contenu que la scène : sections dans le même ordre, toutes les fiches dépliées, images et liens. C'est aussi la page lue par les moteurs de recherche et les lecteurs d'écran.
- **Mobile :** la même histoire en version allégée. La montre reste en haut de l'écran (moins de pièces, ombres simplifiées), les textes défilent en cartes en dessous. Si l'appareil est trop lent (mesuré au chargement), on bascule sur des images fixes pré-rendues de chaque étape.
- **Mouvements réduits** (réglage système) : pas de mouvements de caméra, des fondus entre les étapes.

## Technique (pour la construction)
- Three.js : pièces générées en code (dents de roues, perlage, ponts), matériaux métal physiques, éclairage d'atelier avec une seule lampe chaude et un reflet d'environnement doux.
- GSAP ScrollTrigger : une timeline unique, chaque pièce va de « posée dans le plateau » à « montée dans la montre ».
- Contenu dans un seul fichier FR/EN partagé avec la future « maison de la donnée ».
- Budget : chargement initial sous 3 Mo, 60 i/s sur un portable récent, 30 i/s minimum sur un téléphone de milieu de gamme.

## Points à trancher
1. **Couleur du cadran :** bleu nuit (proposé), noir, ou blanc argenté ?
2. **Ordre :** commencer par l'établi en désordre (proposé) ou par la montre finie qui se démonte d'abord, comme sur igloo.inc ?
3. **Heure réelle du visiteur sur les aiguilles :** garder ?
