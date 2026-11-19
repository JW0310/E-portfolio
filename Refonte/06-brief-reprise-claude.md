# Brief de reprise pour Claude — Portfolio Atlas

Tu reprends la refonte du portfolio de Justin Walme dans `/Users/Justin/Desktop/Perso/E-portfolio`. Le portfolio parle à des recruteurs et à des clients potentiels. La refonte s’appelle **Atlas**. Elle part de La Défense, passe de la skyline à la vue satellite et relie les sections par un itinéraire rouge.

Pars des aperçus WebGL existants. Le [brief initial](05-brief-rues-webgl.md) explique l’intention de départ. L’état et les décisions ci-dessous intègrent les retours donnés depuis.

## Ouvrir le projet

Depuis la racine `E-portfolio`, utilise le serveur local existant. Si le port 8791 est libre, lance-le ainsi et garde-le actif pendant la revue.

```sh
python3 Refonte/motion/serve.py --port 8791
```

| Aperçu | Où entrer |
|---|---|
| [Atlas](http://127.0.0.1:8791/Refonte/#accueil) | Clique sur la carte **Accueil** pour éprouver la transition depuis l’Atlas. |
| [Accueil · Rue des Calques](http://127.0.0.1:8791/Refonte/preview/accueil/) | Défile de la rue à la porte puis jusqu’au [schéma sur la table](http://127.0.0.1:8791/Refonte/preview/accueil/#relier). |
| [Projets · Rue et vitrine](http://127.0.0.1:8791/Refonte/preview/projets/) | Essaie la vitrine, le [sas](http://127.0.0.1:8791/Refonte/preview/projets/#sas) et les [tiroirs](http://127.0.0.1:8791/Refonte/preview/projets/#atelier). |
| [Profil · Trait d’union](http://127.0.0.1:8791/Refonte/motion/atlas-interface/profil.html) | Référence éditoriale et visuelle pour la prochaine section. |

Au moment de la passation, `Refonte/` existe dans le dossier de travail et n’est pas suivi par Git. Reprends ce dossier local avec ses fichiers existants. Le `index.html` à la racine sert de source aux fiches de projets, avec les ressources de `Image/` et `document/`.

## État des deux prototypes

**Projets est validé par Justin.** La rue s’appelle rue du Contre-Rail. L’Atelier des données a une devanture bordeaux et un tableau de bord de vitrine filtrable, alimenté par les six projets présents dans le portfolio. Au scroll, le visiteur entre dans un sas vintage avec carreaux de ciment, porte en verre strié et répertoire mural. Le meuble en noyer porte un tiroir par projet. Au clic, le tiroir coulisse, le dossier se redresse avec une vraie capture, puis une fiche s’ouvre. Les documents et vidéos existants sont liés depuis les fiches concernées. Le répertoire et la liste HTML permettent aussi l’accès direct. La révision des contenus et les futurs ajouts de projets sont prévus pour une passe ultérieure. L’aperçu Projets fonctionne sur sa propre URL. L’arrêt Projets de l’Atlas principal pointe encore vers l’ancienne page dédiée. [README de Projets](preview/projets/README.md) · [Contrôle visuel](preview/projets/design-qa.md).

**Accueil est livré pour revue.** Justin a choisi la table lumineuse de la piste 2 et la devanture bleu pétrole de la piste 1, rebaptisée **Atelier du Trait**. Son dernier retour a demandé le même parcours que dans Projets et une rue différente. Cette version se lance depuis l’arrêt Accueil de l’Atlas. Le visiteur arrive dans la **rue des Calques**, une voie fictive pavée en courbe qui s’élargit en placette, avec des façades basses, de la brique et des lanternes murales. Il marche jusqu’à la devanture, franchit la porte qui s’ouvre au scroll et découvre les calques depuis l’intérieur. Sur la table, l’exemple D‑001 passe par **Sources → Préparer → Relier → Restituer**. Le graphique et la lecture HTML utilisent les mêmes données de démonstration. Justin doit encore donner son retour sur le nouveau parcours. [README de l’Accueil](preview/accueil/README.md) · [Contrôle visuel](preview/accueil/design-qa.md).

## Direction de travail

- Depuis un arrêt de l’Atlas, faire arriver le visiteur dans la rue, en première personne à hauteur de piéton. Le scroll pilote la marche dans les deux sens. Le lieu, l’enseigne et les objets portent le sujet de la section. Choisir pour chaque rue un tracé, des façades et un mobilier qui lui donnent une identité propre. Réutiliser les ressources 3D pertinentes et soigner en priorité les détails proches de la caméra.
- Travailler dans les aperçus locaux avec Three.js et WebGL, sans Blender. Conserver le cycle de lumière de 120 secondes partagé avec l’Atlas dans le même onglet. Les commandes **Jour** et **Nuit** servent à comparer le rendu. **Cycle** revient à la phase courante.
- Préserver un accès direct et lisible au contenu en HTML. Vérifier le parcours au scroll, le retour en arrière, les liens, le clavier et les vues fixes en mouvement réduit ou sans WebGL. L’Accueil et Projets ont été vérifiés dans Chrome sur ordinateur et en émulation tactile. Le rendu sur téléphone physique reste à vérifier.

## Prochaine étape

Prends en compte les retours de Justin sur l’Accueil quand il les donne. Pour **Profil**, le prochain arrêt, pars de la page [Trait d’union](motion/atlas-interface/profil.html) et de [sa scène et ses médias](motion/profil-trait-union/). Propose, comme pour l’Accueil, trois directions visuelles suffisamment différentes pour permettre un choix. Pour chacune, indique la rue ou le lieu, l’objet ou le dispositif qui révèle le profil, et le mouvement du visiteur. Présente les pistes avant leur développement, puis livre un aperçu local de la piste retenue pour revue avant d’intégrer la section.

Ordre de l’Atlas après Accueil et Profil. **Passions → Valeur → Compétences → Parcours → Projets → Contact.** Les pages et films précédents dans `Refonte/motion/` servent de sources pour leurs contenus.

## Fichiers de travail

| Rôle | Fichiers |
|---|---|
| Atlas, arrêts et rendu de La Défense | [index.html](index.html), [atlas-home.js](atlas-home.js), [atlas-live.mjs](atlas-live.mjs) |
| Moteur de rue et horloge partagés | [scene.mjs](preview/projets/scene.mjs), [clock.mjs](preview/projets/clock.mjs), [lighting.mjs](motion/atlas-vol/scene/lighting.mjs) |
| Rue des Calques, marche, atelier, calques | [place.mjs](preview/accueil/place.mjs), [route.mjs](preview/accueil/route.mjs), [workshop.mjs](preview/accueil/workshop.mjs), [sheets.mjs](preview/accueil/sheets.mjs), [example.mjs](preview/accueil/example.mjs) |
| Atelier des données, catalogue et fiches | [interior.mjs](preview/projets/interior.mjs), [projects.mjs](preview/projets/projects.mjs), [project-panel.mjs](preview/projets/project-panel.mjs) |
