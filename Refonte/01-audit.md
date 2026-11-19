# Audit du portfolio de Justin Walme

Analyse du 6 novembre 2026 · Cible de la refonte : recruteurs et clients, à parts égales.

Le portfolio dispose déjà d'un contenu crédible : une expérience en BI, un parcours qui associe technique et management des SI, des tableaux de bord et des livrables consultables. Son principal frein est la manière de présenter ces preuves. Le décor de centre de données et le vocabulaire de cockpit occupent beaucoup de place, tandis que les projets et le raisonnement de Justin arrivent tard. La refonte peut devenir beaucoup plus singulière en montrant **comment Justin rend une information complexe compréhensible et utile**.

Ce document distingue les observations sur les captures, les constats dans le code et les recommandations de conception. Il ne constitue ni un audit WCAG complet ni une mesure Lighthouse.

## Périmètre et preuves

Le site local a été parcouru dans le navigateur intégré : accueil, projets, ouverture du projet SNCF, contact, puis accueil mobile. Les quatre captures de bureau ont un format de 897 × 774 px ; la capture mobile a un format de 390 × 844 px. Les cinq fichiers ci-dessous ont été ouverts et examinés pendant cette analyse.

Le code actuel, les ressources locales et les deux CV ont également été lus. Le formulaire n'a pas été soumis ; la réception d'un message et la configuration du service d'hébergement ne sont donc pas vérifiées. Aucun test exhaustif au clavier, au lecteur d'écran, de contraste ou de performance réseau n'a été réalisé.

## 1. Comprendre le profil dès l'accueil

**État : promesse compréhensible, identité à préciser.**

![Accueil du portfolio, capture de bureau](/Users/Justin/Desktop/Perso/E-portfolio/Refonte/audit/01-accueil.png)

*Capture 01 — Accueil : grand titre, fond de centre de données, deux actions et début du panneau « Indicateurs profil ».*

Le titre dit clairement que Justin transforme les données en décisions. La phrase suivante nomme Power BI, la structuration des données et les indicateurs : elle rend la contribution concrète. Les deux actions « Explorer les projets » et « Échanger sur mes projets » sont visibles.

Le centre de données occupe cependant presque tout l'arrière-plan et suggère davantage l'infrastructure informatique que les missions de BI présentées. La petite mention « Data cockpit », les libellés techniques et les indicateurs ajoutent une seconde narration. L'ensemble est expressif, mais cette expression reste peu personnelle : elle montre un univers informatique avant de montrer une manière de travailler.

**Pour la refonte :** conserver une promesse courte et compréhensible, puis présenter un premier cas réel dès l'accueil. Faire porter la singularité sur une transformation visible, une composition ou une interaction liée à la donnée. Le statut étudiant et l'alternance restent des repères de contexte ; la contribution doit ouvrir la lecture.

Sources : [accroche et actions, index.html:73](/Users/Justin/Desktop/Perso/E-portfolio/index.html:73), [indicateurs de profil, index.html:100](/Users/Justin/Desktop/Perso/E-portfolio/index.html:100).

## 2. Explorer les projets

**État : preuves disponibles, hiérarchie à renforcer.**

![Liste des projets, capture de bureau](/Users/Justin/Desktop/Perso/E-portfolio/Refonte/audit/02-projets.png)

*Capture 02 — Section projets : premières cartes NBA et SNCF, captures des dashboards et filtres par catégorie.*

Les visuels sont ceux de vrais livrables et les titres identifient le sujet. Les tags Power BI, ETL et DAX donnent rapidement un contexte technique. En revanche, les cartes ont un poids visuel comparable et présentent surtout le sujet et les outils ; elles ne permettent pas encore de comprendre immédiatement le rôle de Justin, le besoin initial et ce qui distingue chaque réalisation.

Dans l'ordre du document, les projets sont la section 06, après le profil, les passions, la valeur, les compétences et le parcours. L'accès direct par la navigation existe, mais la lecture linéaire retarde les preuves.

**Pour la refonte :** sélectionner deux ou trois cas phares, puis proposer une collection secondaire. Chaque aperçu doit répondre à une question métier : ce que le visiteur va comprendre en ouvrant ce projet. Le recruteur pourra évaluer le rôle et la méthode ; le client pourra reconnaître un besoin proche du sien.

Sources : [ordre des sections, index.html:152](/Users/Justin/Desktop/Perso/E-portfolio/index.html:152), [projets et filtres, index.html:449](/Users/Justin/Desktop/Perso/E-portfolio/index.html:449).

## 3. Lire une étude de cas : SNCF

**État : livrable visible, démonstration incomplète.**

![Détail de l'étude SNCF](/Users/Justin/Desktop/Perso/E-portfolio/Refonte/audit/03-etude-sncf.png)

*Capture 03 — Dialogue SNCF : un titre, un paragraphe de description et une succession de captures de tableaux de bord.*

Le visiteur peut examiner le résultat. La description mentionne le nettoyage, les temps de résolution, les défaillances et les indicateurs. En revanche, la fiche ne raconte pas le problème à résoudre, les décisions de modélisation, les difficultés, la contribution personnelle ou les limites de l'analyse. Le code confirme que le contenu est essentiellement une description suivie de trois images.

**Pour la refonte :** adopter une trame courte : question de départ → rôle et contexte → choix de traitement → résultat observable → limites et apprentissages. Ajouter des annotations sur quelques détails du dashboard serait plus utile que multiplier les captures. Les métriques visibles dans le rapport décrivent le jeu de données ; elles ne sont pas des résultats commerciaux obtenus par Justin.

Le CV français classe cette étude parmi les projets de BUT. Le logo SNCF ne doit donc pas laisser entendre qu'il s'agit d'une mission réalisée pour ce client. La même règle de précision s'applique aux autres études.

Sources : [contenu de la fiche, index.html:684](/Users/Justin/Desktop/Perso/E-portfolio/index.html:684), [CV français](/Users/Justin/Desktop/Perso/E-portfolio/document/CV_Justin_WALME.pdf).

## 4. Prendre contact

**État : moyens de contact visibles, parcours de réception non vérifié.**

![Section de contact](/Users/Justin/Desktop/Perso/E-portfolio/Refonte/audit/04-contact.png)

*Capture 04 — Contact : adresse email, LinkedIn et formulaire avec champs nom, email et message.*

Le visiteur dispose de trois moyens de poursuivre l'échange. Les champs sont nommés et le message d'introduction couvre la data, la BI et les SI. L'adresse email est aussi un lien `mailto:` ; elle dépend donc de la messagerie configurée chez le visiteur. LinkedIn ouvre un lien externe. Leur présence est attestée par la capture et le code, sans validation d'envoi ou de réception.

Le formulaire utilise une déclaration Netlify et les contraintes natives de saisie. Sa capacité à recevoir les demandes dépend du déploiement ; elle n'a pas été testée. L'absence d'un lien vers le CV dans la page est une occasion manquée pour les recruteurs : les PDF existent pourtant dans le dossier `document`.

**Pour la refonte :** proposer une invitation ouverte aux deux publics, par exemple « Un poste, un projet ou une question ? ». Prévoir un accès clair au CV actualisé et un contact simple. Ne pas annoncer une disponibilité, un statut indépendant, des délais ou une offre commerciale qui n'ont pas été confirmés.

Sources : [email et LinkedIn, index.html:592](/Users/Justin/Desktop/Perso/E-portfolio/index.html:592), [formulaire, index.html:603](/Users/Justin/Desktop/Perso/E-portfolio/index.html:603).

## 5. Découvrir le site sur mobile

**État : contenu accessible dans la capture, premier écran trop occupé par le titre.**

![Accueil du portfolio sur mobile](/Users/Justin/Desktop/Perso/E-portfolio/Refonte/audit/05-mobile.png)

*Capture 05 — Accueil à 390 × 844 px : titre sur six lignes, texte d'introduction et actions proches du bas de l'écran.*

L'identité, la navigation et les actions restent présentes. Le titre prend une grande partie de la hauteur disponible ; aucun projet n'apparaît dans ce premier écran. Le fond photographique reste fortement visible derrière le texte. Le bouton de langue conserve son icône, mais son libellé visible est masqué sur mobile ; le code fournit toutefois un nom accessible.

**Pour la refonte :** composer une véritable introduction mobile : titre plus court, espace réservé à une preuve visuelle et action immédiatement repérable. Toute interaction originale doit aussi fonctionner au toucher, sans dépendre du survol ou d'une longue séquence de défilement. Cette capture ne permet pas de conclure sur toutes les tailles d'écran ni sur les comportements tactiles.

Sources : [typographie mobile, CSS/style.css:1236](/Users/Justin/Desktop/Perso/E-portfolio/CSS/style.css:1236), [bouton de langue mobile, CSS/style.css:1226](/Users/Justin/Desktop/Perso/E-portfolio/CSS/style.css:1226), [nom accessible du bouton, index.html:782](/Users/Justin/Desktop/Perso/E-portfolio/index.html:782).

## Le profil sur lequel construire

| Élément attesté par le site | Ce qu'il apporte à la refonte |
|---|---|
| BUT Science des Données, IUT Paris Rives de Seine, 2023–2026 | Fondations en statistiques, préparation, modélisation et visualisation. |
| Consultant Power BI en alternance chez IMMO Mousquetaires, octobre 2024–septembre 2026 | Expérience de besoins métiers, dashboards, schémas en étoile, Power Query et DAX. |
| Master MSID à l'EMLV depuis le 14 septembre 2026 | Évolution vers le management des SI et de la donnée. |
| Alternance chez ITME depuis le 7 septembre 2026 | Contexte professionnel actuel ; poste et missions restent à préciser. |
| Projets NBA, SNCF, insertion professionnelle et Bitcoin | Preuves BI consultables, à transformer en récits de méthode. |
| Portfolio et animation sur l'apprentissage des langues | Capacité de communication et terrain d'expérimentation créative. |

Sources : [présentation du profil, index.html:162](/Users/Justin/Desktop/Perso/E-portfolio/index.html:162), [parcours, index.html:398](/Users/Justin/Desktop/Perso/E-portfolio/index.html:398), [ensemble des projets, index.html:467](/Users/Justin/Desktop/Perso/E-portfolio/index.html:467).

Le positionnement le mieux soutenu est **BI, données et systèmes d'information, avec une attention à la compréhension métier**. Le titre actuel « Data Science Portfolio » est plus large que les preuves proposées. Les métiers de consultant BI, analyste SI et chef de projet data sont mentionnés comme des perspectives, et ne doivent pas devenir trois expertises acquises par simple réécriture.

Les passions offrent aussi des prises pour une identité personnelle : goût du détail et de la collection avec les sneakers, discipline du tennis, curiosité des voyages. Elles peuvent guider le rythme, la composition ou une métaphore du site sans prendre le pas sur le travail. Les interventions au Forum des Anciens, mentionnées dans les CV, sont une piste concrète pour montrer la transmission.

## Informations à harmoniser avant publication

| Sujet | Écart constaté | Conséquence |
|---|---|---|
| Langues | Site : anglais B1 et espagnol A2. Les deux CV : anglais B2 et espagnol B1. | Confirmer les niveaux ; ne pas choisir automatiquement les plus élevés. |
| Situation actuelle | Site : Master et ITME depuis septembre 2026. CV FR : BUT en cours et recherche d'alternance. | Mettre à jour le CV avant de rendre son téléchargement visible. |
| CV anglais | Mention de deuxième année et d'un âge de 19 ans. | Refaire une version cohérente avec la situation actuelle. |
| Bénévolat | CV FR : Forum des Anciens en 2024 et 2025. CV EN : décembre 2023 et janvier 2025. | Vérifier les dates si cet élément est repris. |
| Poste ITME | L'entreprise et la date sont données, mais pas l'intitulé ni les missions. | Compléter avec des informations validées et présentables. |

Sources : [langues du site, index.html:361](/Users/Justin/Desktop/Perso/E-portfolio/index.html:361), [CV français](/Users/Justin/Desktop/Perso/E-portfolio/document/CV_Justin_WALME.pdf), [CV anglais](/Users/Justin/Desktop/Perso/E-portfolio/document/CV_Justin_WALME_Anglais.pdf).

Les fichiers disponibles ne fournissent pas de gains de temps, de résultats commerciaux, de nombres d'utilisateurs ou de témoignages vérifiables. Ces éléments ne doivent pas être inventés pour donner une apparence plus professionnelle au site.

## Points de code à garder dans le cadrage technique

Ces constats proviennent de la lecture du code, sauf indication contraire. Ils ne sont pas présentés comme des résultats de tests utilisateurs.

- **Poids du décor vidéo.** Les fichiers locaux pèsent environ 5,9 Mo pour la version mobile, 10 Mo pour le MP4 bureau et 13 Mo pour le WebM. Le navigateur choisit une source : ces poids ne doivent pas être additionnés comme s'ils étaient tous téléchargés. La vidéo est déclarée avec `preload="auto"` puis chargée explicitement. Le mode de mouvement réduit et l'économie de données figent le rendu mais ne retirent pas les sources. La refonte doit budgéter le coût de son effet signature. [Déclaration, index.html:15](/Users/Justin/Desktop/Perso/E-portfolio/index.html:15) · [Chargement, index.html:985](/Users/Justin/Desktop/Perso/E-portfolio/index.html:985).
- **Scores de compétences sans référentiel.** Les valeurs 90, 85, 78, etc. ne sont pas expliquées. Des projets, des responsabilités et des exemples d'usage seront plus crédibles pour les deux publics. [Compétences, index.html:315](/Users/Justin/Desktop/Perso/E-portfolio/index.html:315).
- **État des filtres peu explicite pour les aides techniques.** Le script change une classe visuelle, sans état `aria-pressed` équivalent ; le conteneur porte `role="list"` avec des boutons directs. [Filtres, index.html:458](/Users/Justin/Desktop/Perso/E-portfolio/index.html:458) · [Gestion, index.html:796](/Users/Justin/Desktop/Perso/E-portfolio/index.html:796).
- **Titres des dialogues à associer explicitement.** Les `<dialog>` ont un titre visible mais pas d'association `aria-labelledby`. Le comportement au lecteur d'écran reste à tester. [Dialogue NBA, index.html:649](/Users/Justin/Desktop/Perso/E-portfolio/index.html:649).
- **Lien contact depuis la fiche SNCF à vérifier.** Le lien vise `#contact` sans fermeture explicite du dialogue dans le code ; la fenêtre pourrait masquer la destination après activation. Ce comportement n'a pas été confirmé dans les captures. [Lien, index.html:694](/Users/Justin/Desktop/Perso/E-portfolio/index.html:694) · [Gestion des dialogues, index.html:824](/Users/Justin/Desktop/Perso/E-portfolio/index.html:824).
- **Images de rapports recadrées.** Les ratios fixes et `object-fit: cover` peuvent masquer une partie des captures. Prévoir un affichage intégral ou un agrandissement. [Styles des images, CSS/style.css:1113](/Users/Justin/Desktop/Perso/E-portfolio/CSS/style.css:1113).
- **Bilinguisme à terminer.** Certains textes de spécialités, compétences et libellés ne suivent pas le changement de langue. Le choix revient au français au chargement. [Spécialités, index.html:171](/Users/Justin/Desktop/Perso/E-portfolio/index.html:171) · [Initialisation, index.html:1029](/Users/Justin/Desktop/Perso/E-portfolio/index.html:1029).
- **Dépendance à stabiliser.** Lucide est chargé depuis une URL `@latest` ; une version fixée rendra le comportement plus prévisible. [Script, index.html:743](/Users/Justin/Desktop/Perso/E-portfolio/index.html:743).

Des bases utiles sont déjà présentes : sections nommées, descriptions d'images, labels de formulaire, focus visible, dialogue natif, adaptation mobile et prise en compte du mouvement réduit. Toutes les ressources locales référencées par le HTML ont été trouvées sur disque. Cela ne vaut pas validation des ressources externes ni conformité d'accessibilité. Sources : [focus, CSS/style.css:1164](/Users/Justin/Desktop/Perso/E-portfolio/CSS/style.css:1164), [mouvement réduit, CSS/style.css:1169](/Users/Justin/Desktop/Perso/E-portfolio/CSS/style.css:1169).

## Critères pour choisir une direction de refonte

1. **Une originalité reliée à Justin.** La direction raconte sa manière de comprendre, structurer et rendre lisible ; elle ne dépend pas seulement d'un décor spectaculaire.
2. **Une preuve accessible rapidement.** Un visiteur peut identifier la contribution de Justin et ouvrir un cas dès le début de sa visite.
3. **Deux lectures complémentaires.** Les recruteurs trouvent rôle, parcours, méthode et CV ; les clients trouvent problèmes traités, livrables et moyen d'échanger.
4. **Un récit honnête.** Études universitaires, expériences en entreprise et explorations personnelles sont identifiées clairement.
5. **Une expérience mobile conçue dès le départ.** L'effet signature conserve son sens au toucher, avec mouvement réduit et sur une connexion modeste.
6. **Une identité qui tient sans animation.** Typographie, composition, images et contenus suffisent à rendre le portfolio reconnaissable.

La refonte peut être très audacieuse. Son meilleur point d'appui est déjà dans les réalisations : faire apparaître de la clarté là où les données semblent complexes.
