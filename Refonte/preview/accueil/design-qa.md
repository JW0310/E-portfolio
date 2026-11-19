# Contrôle visuel de l’Accueil

**Parcours**

- Le clic sur l’arrêt Accueil de l’Atlas ouvre la rue des Calques. La caméra longe une voie pavée en courbe, laisse apparaître la placette puis tourne vers la devanture. Les façades basses en brique et enduit, les lanternes murales et la placette donnent une silhouette distincte à cette rue. [Les trois plans du parcours](qa/accueil-rue-entree-atelier.webp).
- L’arrêt Entrée cadre le nom peint sur la devanture et montre le seuil. La porte s’ouvre vers l’intérieur avant le passage et se referme derrière la caméra. La marche inverse rejoue le même geste. Franchissement de la porte (capture d’origine non conservée).
- La table est dans la pièce. À la première passe, elle était trop de biais pour lire le schéma. Son orientation et le rapprochement de la caméra ont été corrigés. Le comparatif de l’étape Relier (capture d’origine non conservée) rapproche l’ancien point de vue derrière la vitre et le nouveau point de vue intérieur, à la même taille, en début de soirée. Le graphique final (capture d’origine non conservée) expose les trois valeurs et le total.

**Cadrages**

- Captures de bureau en 1 440 × 810 px CSS, densité 1. Contrôle tactile en émulation Chrome, 390 × 664 px CSS, avec un cadrage vertical qui garde les inscriptions et le calque visibles. Enseigne en portrait (capture d’origine non conservée) · schéma en portrait (capture d’origine non conservée).
- Le titre et la barre de progression gardent Anton et Manrope. À l’intérieur, les indications se limitent au nom de l’étape et à la commande de lecture pour laisser de la place aux calques.
- Les vitrages du fond et les détails des portes de la rue restent simplifiés pour ce prototype. Les vues tactiles utilisent une réflexion de vitrine allégée. Rue de jour (capture d’origine non conservée) · rue de nuit (capture d’origine non conservée).

**Vérification**

- Contrôles Chrome sur ordinateur et en émulation tactile. Navigation depuis l’Atlas, six arrêts, marche et franchissement du seuil dans les deux sens, fermeture de la porte, tracé du calque et graphique. Conservation de la phase du cycle lors de l’aller-retour.
- Lecture des données au clavier et retour du focus, vues fixes de jour et de nuit en mouvement réduit et avec WebGL désactivé. Aucun échec de chargement sur le parcours testé.
- Les six tiroirs, le sas et les vues fixes de Projets ont repassé leurs contrôles de régression.

final result: passed
