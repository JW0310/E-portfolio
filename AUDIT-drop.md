# Audit de la maquette « Le drop »

Fichier audité : `Refonte/maquettes/2-drop.html` (avec `contenu.js`), le 11/12/2026. Depuis le 17/12/2026, la page est à la racine : `index.html`, `projet.html` et `assets/` (`contenu.js`, `drop.css`, `drop.js`, `polices/`).
Contrôles faits dans le navigateur à 1440, 768, 700 et 375 px de large, plus une relecture complète du code.

## Corrigé pendant l'audit

| Problème | Gravité | Correction |
|---|---|---|
| Les six visuels de la collection n'étaient plus positionnés (règle CSS cassée par le retrait des prompts) | Bloquant | Règle `.visuel .paire` rétablie |
| Mobile : la pastille « Saison 26/27 » recouvrait l'accroche et le texte de présentation | Important | Pastille déplacée sur le coin du portrait |
| Mobile : le menu ne montrait que « CV » | Important | Les 5 liens sont visibles jusqu'à 360 px ; en dessous, « Saison » est masqué |
| Film en lecture automatique sans moyen de l'arrêter (critère WCAG 2.2.2) | Important | Bouton « Mettre en pause / Reprendre la lecture » |
| « Hors-série, projet personnel » en bleu sur noir : contraste 3,25:1 pour un petit texte (4,5:1 requis) | Moyen | Bleu clair #9AA6FF, contraste supérieur à 7:1 |
| Images d'« À côté » enveloppées dans un `role="img"` au libellé « Emplacement du visuel » : le texte alternatif réel était masqué aux lecteurs d'écran | Moyen | Enveloppe retirée, les `alt` des images sont lus |
| Portrait en PNG de 902 Ko pour 800 px | Moyen | JPEG de 144 Ko (`Image/justin-portrait-2026.jpg`), utilisé par `contenu.js` |
| Images d'« À côté » de 390 à 450 Ko | Faible | Réduites à 1200 px, de 165 à 285 Ko |
| E-mail et LinkedIn provisoires | Bloquant | Repris de l'ancien site (`index.html`) |
| Pas de description ni d'icône d'onglet | Faible | `meta description` et favicon « JW » bleu ajoutés |
| Bouton et textes de prompts Nano Banana | Demande | Retirés (HTML, CSS, JS) ; mention en pied de page : « Visuels générés avec Nano Banana » |

## Ce qui va bien

- Structure de titres propre : un seul `h1`, un `h2` par section, des `h3` pour les entrées.
- Toutes les images ont un texte alternatif ; aucune ressource cassée ; aucune erreur console.
- Aucun débordement horizontal de 375 à 1440 px.
- Contrastes texte/fond de tous les coloris de la collection entre 8,8:1 et 17,5:1.
- `prefers-reduced-motion` respecté : collection en vertical, animations coupées, film sans lecture automatique.
- Liens externes en `rel="noopener"`, CV FR et EN présents et accessibles.
- Page légère au chargement : moins de 1 Mo avant défilement (images en chargement différé, vidéo en `preload="metadata"`).

## Reste à faire

### Bloquant pour la mise en ligne
1. ~~**Polices**~~ : **fait le 11/12/2026.** Remplacées par des polices libres (OFL) choisies pour coller au rendu d'origine sur Mac : Nunito Sans en chasse étroite pour les titres (à la place d'Avenir Next Condensed), Hanken Grotesk pour le texte (à la place d'Helvetica Neue, car Graphik n'était pas installée) et D-DIN Bold pour les étiquettes (à la place de DIN Alternate Bold, car D-DIN n'était pas installée). Hébergées dans `polices/` (environ 110 Ko, licences jointes).

### Important
2. **Sous-titres du film** : la voix off n'a pas de sous-titres (critère WCAG 1.2.2). La transcription existe déjà (`transcription-control.json`), il reste à la caler sur le montage final en fichier `.vtt`.
3. **Poids du film** : 16 Mo. Une version web compressée de 4 à 6 Mo suffirait.
4. **Mention Spotify** : ta note de projet demande que « Film conceptuel indépendant · Non commandité » reste visible. À vérifier dans le film, sinon l'ajouter sous la vidéo.
5. **Navigation clavier dans la collection horizontale** : le code suit le focus d'un panneau à l'autre, mais seul le lien du comparateur de villes est focalisable. Un visiteur au clavier traverse les six projets sans arrêt. Pistes : rendre chaque fiche focalisable ou ajouter des liens « projet suivant ».

### À surveiller
6. **Boucle d'animation permanente** : le défilement des bandeaux tourne à chaque image, même quand rien ne bouge. Sans gravité sur ordinateur, mais coûteux en batterie sur téléphone. Pistes : la suspendre quand les bandeaux sont hors écran.
7. **Le nom s'affiche avec un léger retard** sur mobile (animation d'entrée lettre par lettre) : prévoir que le texte reste lisible si le script échoue.
8. **Petits textes des étiquettes** générés par Gemini (ex. « 10,5 % d'engagement » sur la boîte PSG) : à relire un par un, l'IA a remplacé au moins un « · » par un tiret.
9. **Portrait en 800 px** : un peu juste sur écran Retina à grande taille ; un agrandissement (Nano Banana ou autre) améliorerait la netteté.
10. **Marques** : les noms et visuels de modèles réels (Jordan, adidas, Converse, New Balance, Spotify) restent des marques tierces ; à garder dans un usage clairement créatif et non commercial, comme décidé.

## Second contrôle : parcours utilisateur (11/12/2026)

Page parcourue de haut en bas à 1440 et 375 px, à la souris puis au clavier, avec les liens du menu, les CV, le film et le formulaire.

| Problème trouvé | Correction |
|---|---|
| Ordinateur : l'accueil dépassait l'écran (1000 px pour 900), l'encadré « En cours » était coupé | Le nom s'adapte aussi à la hauteur de l'écran |
| Mobile : le menu transparent se mélangeait au texte qui défile dessous | Bande noire pleine sous 820 px |
| Mobile : liens du menu de 22 px de haut, trop petits au doigt | 41 px de haut |
| Clavier : les six projets étaient sautés | Chaque fiche projet reçoit le focus, la collection défile jusqu'à elle |
| Clavier : la collection s'arrêtait à mi-chemin entre deux projets | Défilement instantané après celui du navigateur |
| Compteur de la collection : « 06 / 06 adidas 4DFWD » sur le panneau d'ouverture | Remis à « 00 / 06 » |
| Typographie : « 3,6 » et « % » séparés en fin de ligne, « ? » seul en début de ligne | Espaces insécables avant ? ! : ; % et dans les milliers |
| LinkedIn s'ouvrait à la place du portfolio | Nouvel onglet, annoncé aux lecteurs d'écran |

Vérifié sans erreur : liens du menu, CV FR et EN (fichiers présents), film (pause, son), validation du formulaire (champs vides refusés, e-mail mal formé signalé).

## Relief des paires et pages projet (17/12/2026)

- **Relief** : chaque paire est détourée en local (framework Vision du Mac, aucune image envoyée en ligne) dans `Image/drop/detoure/*.webp`. La photo d'origine reste dans un cadre, avec la silhouette creusée par un masque CSS ; le détourage se pose dessus, s'avance en profondeur et déborde du cadre, puis bascule en suivant la souris. Mouvement réduit : la paire reste sortie, sans animation. Écran tactile : pas de bascule.
- **Pages projet** : `projet.html?id=…` (une seule page, remplie depuis `contenu.js`, bloc `details`). Contexte, démarche, chiffres clés, résultats, défauts connus, visuels, paire précédente et suivante. Tous les chiffres viennent des fiches sourcées de l'ancienne refonte (`Refonte/contenu/projets.md`, commit 8bc1b12).
- **Socle partagé** : `assets/drop.css` et `assets/drop.js` (polices, stickers, étiquette, coloris, relief), utilisés par `index.html` et `projet.html`.
- **Visuels ajoutés** : `Image/projets/` (captures Bitcoin, insertion, NBA, comparateur de villes, recompressées).
- **À faire** : captures pour les projets clubs, Superstore, Steam et deep learning (aucune n'existe encore, voir la liste de l'ancienne fiche).

- 17/12/2026 : paire du projet Deep learning remplacée (adidas 4DFWD → Nike SB Dunk Low Travis Scott, coloris « Paisley et flanelle »). Image générée dans Gemini (`Image/drop/deep-dunk-travis.*`), détourée localement, fond tabac `#6B4A2F`. Les noms de modèle de plus de 20 caractères passent en taille réduite (`.modele.long`) pour ne pas toucher la pastille.
