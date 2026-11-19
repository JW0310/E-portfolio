# Contrôle visuel de l’Atelier des données

**Constats**

- P2 corrigé dans le sas. Le premier cadrage coupait les carreaux et laissait le répertoire en bordure. Le point d’arrêt a reculé et le champ s’élargit à l’arrivée. La vue de jour montre la bordure fleurie, le répertoire et le meuble au-delà de la porte. La vue d’approche expose le relief du verre strié.
- P2 corrigé sur le meuble. Le rebord du tiroir masquait le dossier à l’ouverture. La chemise se redresse désormais avec le coulissement. La vue rapprochée montre la capture SNCF et l’étiquette du tiroir avant la fiche.
- P2 corrigé en portrait. La première vue coupait les poignées des colonnes latérales. Le recul et le champ spécifiques au format portrait gardent les six zones tactiles à portée, vérifiées par six ouvertures successives.
- P3 dans le rendu de la lumière naturelle. Le feuillage de cour, l’ombre portée et le reflet du laiton sont simplifiés dans le rendu WebGL. Le bois, le verre strié et les carreaux restent lisibles dans les deux éclairages.

**Comparaison**

- [Maquette 2](qa/exec-f2e4bbc7-ced4-4b5c-ab07-467a69d74802.png) et vue WebGL (capture d’origine non conservée) avec le tiroir central inférieur ouvert, de jour, cadrage depuis le sas et interface masquée. Maquette de 1 586 × 992 px, Chrome à 1 440 × 900 px CSS, densité 1. Comparatif ramené à 900 × 562 px par vue (capture d’origine non conservée).
- Les détails du meuble (capture d’origine non conservée) montrent la même grille de trois tiroirs sur deux rangs, les poignées en laiton, le plateau clair et la chemise ouverte. Le meuble est plus éloigné dans le sas pour laisser une étape de découverte au défilement.
- Le répertoire (capture d’origine non conservée) reprend l’applique, le cadre et les séparations horizontales. Le panneau de la maquette a été transformé en index cliquable. Titre en Georgia bordeaux, libellés en Manrope foncé sur crème, un projet par ligne. Les étiquettes du meuble sont courtes pour garder une seule ligne, avec les titres complets dans la fiche (capture d’origine non conservée).
- Le [sas et le tiroir ouvert](qa/atelier-sas-et-tiroir.webp) montrent le chêne clair au sol, le noyer plus sombre, le verre strié et les accents bordeaux. Le détail des captures est consultable en grand depuis la fiche. Vue de nuit (capture d’origine non conservée) et vue tactile à 390 × 664 px CSS (capture d’origine non conservée) contrôlées séparément.

**Vérification**

- Ouverture des six tiroirs à la souris et au toucher en émulation. Lecture des titres et captures, navigation dans les galeries SNCF et NBA, fermeture et retour du tiroir. Accès par le répertoire et par la liste HTML au clavier, y compris en mouvement réduit et sans WebGL.
- Retour vers la vitrine avec fermeture des deux portes, filtre du tableau de bord et accès aux dossiers. Cycle partagé confirmé en naviguant du sas vers l’Atlas puis vers la rue. Aucun avertissement ni échec réseau sur le parcours testé dans Chrome.
- Test tactile réalisé en émulation Chrome. Lecture des vidéos externes et tests sur téléphone physique à vérifier.

final result: passed
