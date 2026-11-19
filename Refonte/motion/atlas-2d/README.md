# Atlas 2D — brief de mouvement

**État : film produit.** Nouvelle proposition 2D à apprécier visuellement ; aucune validation artistique par le commanditaire n’est présumée.

- [Ouvrir le lecteur : lecture libre et défilement](index.html)
- [Voir / télécharger le film Full HD](outputs/atlas-2d.mp4)
- [Voir les huit états du décor](outputs/planche.png)
- [Consulter le moteur Canvas 2D](scene/atlas.js)

## Direction retenue

La [maquette Atlas des systèmes](../../visuels/atlas-des-systemes.png) fournit trois principes : **la carte, les courbes de niveau et l’itinéraire continu**. La nouvelle expression adopte un **bleu sombre avec des détails cyan lumineux**. Elle reste en deux dimensions, sans architecture, terrasse en volume ni déplacement de caméra 3D.

Le film est un fond abstrait destiné au futur portfolio. **Aucun élément du portfolio n’y est incrusté** : ni portrait, capture de projet, texte, titre, chiffre, logo, pictogramme de passion ou interface. Les contenus réels seront placés en HTML dans le site. Les noms de sections ci-dessous servent uniquement au découpage technique.

## Format et fabrication

- **48 secondes, 30 images par seconde, 1920 × 1080 px**, soit **1 440 images**.
- Huit zones topographiques abstraites, reliées par un fil cyan.
- Film sans incrustation de texte et sans son.
- Dessin déterministe en **Canvas 2D**, rendu local dans **Chrome**, encodage par **FFmpeg**.
- **Aucun recours à Blender.**

À un instant donné correspond la même image, quel que soit le sens de lecture. Le lecteur fourni pilote directement le dessin Canvas : le défilement agit sur le temps de la composition, sans recherche dans une vidéo compressée. Le MP4 est le film de présentation ; ses performances de recherche au scroll sur les appareils cibles restent à mesurer si une intégration vidéo est choisie.

## Composition et mouvement

Le fond reste majoritairement bleu nuit. Les courbes évoquent une topographie abstraite, avec une densité et des orientations qui varient d’une zone à l’autre. Le fil cyan fournit le mouvement principal et relie l’ensemble. Une lumière ponctuelle peut accompagner sa progression, avec un halo contenu.

Environ **42 % de la largeur à gauche** restent calmes pour accueillir le futur contenu HTML. Les contours peuvent y subsister très discrètement ; les concentrations de lignes, les nœuds et les accents lumineux se développent surtout à droite. La composition doit rester lisible en image fixe et ne pas dépendre d’une accumulation d’effets.

La tonalité recherchée est précise et contemporaine. Pas de radar, réticule, grille de cockpit, pluie de particules, chiffres techniques ou esthétique cyberpunk chargée. Les huit sections sont différenciées par les formes et le rythme, sans objet illustratif associé au profil ou aux passions.

## Huit bornes techniques

Les indices d’image commencent à zéro. Ces libellés ne doivent pas apparaître dans le film.

| Borne | Intervalle | Images |
| --- | --- | --- |
| Accueil | 0–6 s | 0–179 |
| Profil | 6–12 s | 180–359 |
| Passions | 12–18 s | 360–539 |
| Valeur | 18–24 s | 540–719 |
| Compétences | 24–30 s | 720–899 |
| Parcours | 30–36 s | 900–1079 |
| Projets | 36–42 s | 1080–1259 |
| Contact | 42–48 s | 1260–1439 |

Le passage entre zones conserve la continuité de l’itinéraire. Ces bornes organisent les 48 secondes ; elles n’imposent ni coupure visible ni apparition de titre.

## Critères de contrôle

1. **Abstraction complète :** aucune image de profil ou de projet, aucun texte, logo, chiffre ou pictogramme dans les 1 440 images.
2. **Lecture en deux dimensions :** formes topographiques, sans perspective architecturale ni objets posés dans un décor.
3. **Zone de contenu préservée :** contrôler des images du début, du milieu et de la fin ; aucun accent dominant ne doit traverser la zone calme à gauche.
4. **Hiérarchie lumineuse :** le fil se distingue des contours. Repère de dessin en Full HD : fil d’environ 2–4 px et halo limité à environ 8–12 px, à ajuster d’après le rendu encodé.
5. **Continuité :** examiner les voisinages de 6, 12, 18, 24, 30, 36 et 42 secondes ; pas de saut de tracé, changement brutal de densité ou lumière qui clignote.
6. **Stabilité des lignes :** les contours fins ne doivent pas scintiller, produire de moiré ou disparaître de manière irrégulière après compression. Les points d’un éventuel bruit visuel restent cohérents dans le temps.
7. **Mouvement réel et déterministe :** vérifier plusieurs instants et une lecture inversée. L’image doit évoluer continûment et retrouver le même état au même instant.
8. **Fichier livré :** confirmer durée, dimensions, cadence, 1 440 images décodables et lecture complète. Les performances de recherche vidéo au défilement seront mesurées sur ce fichier, puis sur les appareils visés.

## Contrôles réalisés

- Huit images de chapitre inspectées, avec une seconde revue indépendante sur trois d’entre elles.
- Extrait de trois secondes rendu et ouvert dans le navigateur avant l’export complet.
- Déterminisme vérifié par égalité des images à 4,8 s après plusieurs sauts en avant et en arrière : [rapport Canvas](outputs/canvas-check.json).
- Film exporté en H.264 : **48 s, 1920 × 1080, 30 i/s, 1 440 images** ; décodage complet sans erreur, aucune requête externe et source inchangée pendant le rendu : [rapport d’export](outputs/atlas-2d.mp4.json).
- Fichier MP4 lu jusqu’à 48 s dans le navigateur ; [planche extraite du film encodé](outputs/planche-film.png) inspectée.
- Lecteur vérifié dans le navigateur : lecture/pause, repères, défilement dans les deux sens et pas d’une image. Le passage Contact 42 s → flèche gauche donne 41,967 s, puis le défilement reprend normalement.
- Palette et composition sans contenu incrusté : dessin Canvas uniquement, sans images, fontes, titres ou logos dans la scène.

Le lecteur est un outil de revue, pas la refonte intégrée du portfolio. Le mouvement démarre à l’arrêt ; la lecture et le mode au défilement s’activent volontairement. Le cadrage mobile du futur site reste à concevoir avec son contenu réel. Les anciennes scènes 3D restent conservées comme historique, sans être utilisées ici.

## Reproduire le rendu

Le dossier `scene/` contient la scène autonome et le manifeste. Son contrat est `window.__ready === true` et `window.__seek(secondes)`. Il peut être rendu avec `scripts/render-web.mjs` du skill `cinematic-motion-studio`, en lui passant `--root scene --manifest scene/project.json --out outputs/atlas-2d.mp4` et les chemins locaux vers Playwright, Chrome et FFmpeg. `render-check.mjs` produit les huit images et contrôle le retour au même instant. Le lecteur et la scène n’ont aucune dépendance réseau.
