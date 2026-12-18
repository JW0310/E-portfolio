# « Le drop » vivant : plan de réalisation

> **Pour les agents :** sous-compétence REQUISE : superpowers:subagent-driven-development ou superpowers:executing-plans, tâche par tâche. Les étapes utilisent des cases (`- [ ]`) pour le suivi.

**But :** rendre le site réactif au curseur et au doigt, mettre en scène le défilement, et afficher les six paires en vraie 3D, sans ralentir le premier écran.

**Architecture :**
- Deux nouveaux modules partagés par `index.html` et `projet.html` :
  - `assets/vivant.js` (script classique) porte les effets 2D et une boucle `requestAnimationFrame` commune.
  - `assets/paires3d.js` (module ES chargé à la demande) affiche les modèles GLB avec three.js, dans un seul rendu WebGL partagé.
- Le code existant reste en place. `index.html` appelle seulement quelques points d'accroche : `VIVANT.coupe`, `VIVANT.progression`, `PAIRES3D.monter`.
- Repli permanent : la photo détourée avec l'effet relief actuel (`DROP.relief` / `DROP.animer`).

**Technique :** HTML/CSS/JS sans framework ; three.js hébergé dans `assets/vendor/` ; tests Playwright (`@playwright/test`) dans `tests/`, servis par `python3 -m http.server 5193` ; Blender 5 et `gltfpack` pour les modèles ; Gemini (app Mac) pour les vues ; service image → 3D en ligne, sur le compte de Justin.

**Conception :** `docs/superpowers/specs/2026-12-18-animations-3d-design.md` (à lire avec ce plan).

## Contraintes globales

- Bleu royal `#2340FF`, polices actuelles (Nunito Sans variable : `wght` de 200 à 1000, `wdth` de 75 à 125), pas de charte JSTN.
- Seul le décor fuit le pointeur : jamais un `a`, `button`, `input`, `textarea`, ni un élément qui contient un focusable.
- Avec `prefers-reduced-motion: reduce`, rien ne se déforme, rien ne fuit, il n'y a ni traînée ni écriture progressive, les paires restent fixes et tout reste visible.
- Une seule boucle `requestAnimationFrame` par page, en pause quand `document.hidden`.
- Le premier écran ne charge ni three.js ni aucun GLB. On garde un LCP sous 1,2 s et un CLS à 0 (mesurés comme dans l'audit).
- Un GLB pèse au plus 2 Mo, au format `Image/drop/3d/<nom>.glb`, et ne se charge qu'à l'approche de sa paire.
- Repli 3D → photo dans cinq cas :
  - mouvement réduit ;
  - pas de WebGL2 ;
  - `navigator.hardwareConcurrency <= 4` ;
  - `navigator.deviceMemory <= 4` (si l'information existe) ;
  - échec de chargement.
- Les écouteurs tactiles sont `passive: true` et n'appellent jamais `preventDefault` : le défilement mobile reste intact.
- Contenu, textes et chiffres inchangés : tout est réel. Rien d'inventé dans les textes ajoutés (404, aperçu).
- Chaque tâche est commitée sur la branche `refonte/vivant`. La fusion dans `main` attend l'accord de Justin sur l'aperçu Netlify.

## Points d'attention pour la revue

1. **Navigation au clavier dans la collection horizontale** : la bande de coupe et la lampe ont `pointer-events:none`, ne reçoivent jamais le focus, et le contour de focus du panneau reste visible. Test dans la tâche 6.
2. **Passage ordinateur ↔ mobile** (déclenchement de `mqH` et redimensionnement) avec un modèle 3D monté : le canevas se redimensionne sans déformation ni doublon. Test dans la tâche 8.
3. **Défilement tactile** sur un titre élastique ou un sticker : la page défile normalement. Test dans la tâche 4.
4. **Onglet caché puis rouvert** : la boucle reprend sans saut, car le delta de temps est borné à 50 ms. Test dans la tâche 2.
5. **GLB lent ou en erreur 404** : la photo reste affichée, sans erreur non interceptée dans la console. Test dans la tâche 8.

---

### Task 0: banc de test et branche

**Fichiers :**
- Créer : `tests/package.json`, `tests/playwright.config.js`, `tests/socle.spec.js`
- Modifier : `.gitignore` (ajouter `tests/node_modules/`, `tests/test-results/`, `tests/playwright-report/`)

Le `package.json` est dans `tests/` et non à la racine : Netlify ne doit pas lancer d'installation npm au déploiement.

- [ ] **Étape 1 :** `git switch -c refonte/vivant` depuis `main` à jour.
- [ ] **Étape 2 :** dans `tests/package.json`, ajouter la dépendance de développement `@playwright/test` (version épinglée). Dans `playwright.config.js` :
  - `webServer: { command: "python3 -m http.server 5193", cwd: "..", port: 5193, reuseExistingServer: true }` ;
  - `use.baseURL = "http://localhost:5193"` ;
  - deux projets : `bureau` (Desktop Chrome 1440×900) et `mobile` (iPhone 13, `hasTouch`).
- [ ] **Étape 3 : test de référence** `socle.spec.js` :
  - `test("accueil : six paires, aucune erreur console")`, qui affirme `page.locator(".produit")` de longueur 6, et que la liste `pageerror` et les `console.error` est vide ;
  - `test("projet.html?id=deep affiche la paire")`, qui affirme que `.relief` est visible.
- [ ] **Étape 4 :** `cd tests && npm install && npx playwright test`. Attendu : PASS sur les deux projets. Le site actuel sert de référence.
- [ ] **Étape 5 :** commit `Ajoute un banc de test Playwright`.

### Task 1: correctifs de l'audit

**Fichiers :**
- Créer : `404.html`, `robots.txt`, `sitemap.xml`, `Image/partage.jpg` (1200×630), `tests/audit.spec.js`
- Modifier : `index.html`, `projet.html` (balises `<head>`, lien d'évitement, dimensions des images)

- [ ] **Étape 1 : tests qui échouent** `audit.spec.js` :
  - `og:title`, `og:description`, `og:image` (URL absolue `https://e-portfolio-justin-walme.netlify.app/Image/partage.jpg`), `og:type=website`, `twitter:card=summary_large_image` sont présents sur `/` et sur `/projet.html?id=clubs`. Sur `projet.html`, `og:title` vaut le titre du projet, posé par le JS existant qui fixe déjà `document.title` ;
  - `GET /404.html` donne 200 et contient un lien `href="index.html"` ;
  - `GET /robots.txt` contient `Sitemap: https://e-portfolio-justin-walme.netlify.app/sitemap.xml`, et `sitemap.xml` liste `/` et les six `projet.html?id=…` ;
  - le premier élément focalisable de la page est le lien `a[href="#contenu"]` au texte « Aller au contenu », et `main#contenu` existe ;
  - `page.getByRole("heading", { level: 1, name: "Justin Walme", exact: true })` a un compte de 1. Ce test vérifie le constat de l'audit : s'il passe déjà, aucune modification n'est nécessaire ;
  - toute `img` hors `.relief` a des attributs `width` et `height`.
- [ ] **Étape 2 :** lancer les tests. Attendu : FAIL sur les balises, la 404, robots, le lien d'évitement et les dimensions.
- [ ] **Étape 3 : implémenter.**
  - `404.html` reprend `assets/drop.css`, avec le titre « Paire épuisée », une phrase et un lien « Retour à la collection » vers `index.html#collection`. Netlify sert `404.html` automatiquement.
  - Le lien d'évitement est visible au focus seulement (classe `.sr` retirée au `:focus`).
  - `Image/partage.jpg` est composé en Python/PIL à partir du portrait et d'une paire : fond `#2340FF`, « Justin Walme » en Nunito Sans 1000 chasse 75, sous-titre « Data et BI, la collection 26/27 ». Moins de 200 Ko.
- [ ] **Étape 4 :** tests en PASS, plus `socle.spec.js` toujours en PASS.
- [ ] **Étape 5 :** commit `Ajoute aperçu de partage, page 404, lien d'évitement, robots et sitemap`.

### Task 2: socle `vivant.js` (pointeur et boucle partagée)

**Fichiers :**
- Créer : `assets/vivant.js`, `tests/vivant-socle.spec.js`
- Modifier : `index.html` (charger `assets/vivant.js` après `drop.js`, remplacer son propre `requestAnimationFrame(boucle)` par `VIVANT.chaqueImage(boucle)`), `projet.html` (charger le script)

**Interfaces, produites :**
- `window.VIVANT.calme : boolean`, qui reflète `prefers-reduced-motion` et se met à jour en direct.
- `VIVANT.pointeur : { x:number, y:number, actif:boolean, type:"mouse"|"touch"|"pen" }`, en coordonnées du viewport, alimenté par `pointermove`, `pointerdown` et `pointerleave` sur `window`, tous passifs.
- `VIVANT.chaqueImage(fn: (dt:number, t:number) => void) : () => void` : ajoute `fn` à la boucle unique et renvoie de quoi la retirer. `dt` est en ms, borné à 50. La boucle est en pause quand `document.hidden`.
- `VIVANT.fin : boolean`, qui vaut `matchMedia("(hover:hover) and (pointer:fine)")`.

- [ ] **Étape 1 : tests qui échouent** :
  - `chaqueImage` appelle la fonction au moins 10 fois en 300 ms ;
  - après `document.dispatchEvent(new Event("visibilitychange"))` avec `document.hidden` forcé à `true` par `Object.defineProperty` dans un `addInitScript`, aucun appel pendant 200 ms ; au retour, le premier `dt` reçu est `<= 50` ;
  - avec `page.emulateMedia({ reducedMotion: "reduce" })`, `VIVANT.calme === true` ;
  - les bandeaux défilent toujours : le `transform` de `#rail-1` change en 500 ms.
- [ ] **Étape 2 :** tests en FAIL (`VIVANT` indéfini).
- [ ] **Étape 3 :** implémenter `assets/vivant.js` (IIFE comme `drop.js`). Brancher `index.html` dessus.
- [ ] **Étape 4 :** les tests de la tâche et `socle.spec.js` passent.
- [ ] **Étape 5 :** commit `Ajoute le socle vivant : pointeur et boucle d'animation partagée`.

### Task 3: typographie élastique

**Fichiers :**
- Modifier : `assets/vivant.js`, `assets/drop.css` (classe `.el-lettre`), `index.html` et `projet.html` (appels)
- Créer : `tests/elastique.spec.js`

**Interfaces :**
- Utilise : `VIVANT.pointeur`, `VIVANT.chaqueImage`, `VIVANT.calme`.
- Produit : `VIVANT.elastique(el: HTMLElement, opts?: { rayon?:number }) : void`.
  - Si `el` contient déjà des `.lettre` (le nom de l'accueil, découpé par le code existant), il les réutilise. Sinon, il découpe le texte en `span.el-lettre aria-hidden="true"` et ajoute une copie `span.sr` du texte, pour que le nom accessible ne change pas.
  - Pour chaque lettre, à la distance `d` du pointeur, avec un rayon par défaut de 180 px : `font-variation-settings: "wght" W, "wdth" L`, avec un facteur `k = lissage(1 - d/rayon)`. W va de la graisse de base calculée de l'élément jusqu'à 1000, L de 75 jusqu'à 118. Le retour se fait avec un amortissement d'environ 0,15 par image.
  - Ne fait rien si `VIVANT.calme`.

Cibles :
- `.hero-nom` ;
- `#t-saison`, `#t-collection`, `#t-acote`, `#t-contact` ;
- dans `projet.html`, le `h1` du projet.

- [ ] **Étape 1 : tests qui échouent** :
  - souris placée au centre de la première lettre de `#t-contact` : au bout de 300 ms, sa `font-variation-settings` calculée contient un `wdth` supérieur à 100 ;
  - souris à 600 px de là : retour sous `wdth` 80 en 1 s ;
  - `getByRole("heading", { name: "Fin du drop", exact: true })` est toujours trouvé ;
  - **mobile** : un toucher (`page.touchscreen.tap`) sur la première lettre de `#t-contact` fait passer son `wdth` au-dessus de 100 ;
  - en mouvement réduit, après le survol, la `font-variation-settings` est inchangée ;
  - la révélation `.cut` fonctionne toujours : `#t-saison` prend la classe `is-in` quand on fait défiler jusqu'à lui.
- [ ] **Étape 2 :** FAIL.
- [ ] **Étape 3 :** implémenter et brancher les cibles.
- [ ] **Étape 4 :** PASS, plus `socle`.
- [ ] **Étape 5 :** commit `Les titres se déforment sous le pointeur`.

### Task 4: stickers qui fuient, bouton aimanté, traînée

**Fichiers :**
- Modifier : `assets/vivant.js`, `assets/drop.css`, `index.html`, `projet.html`
- Créer : `tests/fuite.spec.js`

**Interfaces, produites :**
- `VIVANT.fuir(el, { rayon=140, max=60 })`.
  - Agit sur la propriété CSS `translate`, et non sur `transform`, pour se combiner avec le tampon et la rotation `--r` existants.
  - Avec un toucher (`pointerdown` de type `touch` à moins de `rayon`), la fuite se fait d'un saut.
  - Lève une erreur en console et ne fait rien si `el` est, ou contient, un focusable.
- `VIVANT.aimanter(el, { rayon=90, max=10 })` : `translate` vers le pointeur, seulement si `VIVANT.fin`.
- `VIVANT.trainee()` : un `canvas` fixe en `pointer-events:none` et `aria-hidden`, environ 14 points `#2340FF` qui s'estompent en 300 ms. Créé seulement si `VIVANT.fin` et pas en mouvement réduit.

Cibles :
- fuite : tous les `.sticker` de `index.html` et de `projet.html` ;
- aimant : `.formulaire button[type=submit]` ;
- traînée : les deux pages.

- [ ] **Étape 1 : tests qui échouent** (projet `bureau`, sauf mention contraire) :
  - souris à 40 px du centre de `#st-hero` : son `translate` calculé est non nul en 300 ms, et le sticker s'éloigne du pointeur ;
  - aucun `a, button, input, textarea` de la page n'a de `translate` non nul après un passage de la souris sur toute la largeur de chaque section ;
  - souris à 50 px du bouton « Envoyer le message » : le `translate` du bouton pointe vers la souris, avec une norme ≤ 10 px ;
  - `canvas.trainee` existe sur `bureau` et n'existe pas sur `mobile` ;
  - **projet `mobile`** : un glissé tactile vertical (`page.touchscreen` / `mouse.wheel`) qui part d'un sticker fait bien défiler la page (`scrollY` augmente). Point d'attention 3 ;
  - en mouvement réduit : aucun `translate` et pas de `canvas.trainee`.
- [ ] **Étape 2 :** FAIL.
- [ ] **Étape 3 :** implémenter.
- [ ] **Étape 4 :** PASS, plus les tests précédents.
- [ ] **Étape 5 :** commit `Les stickers fuient, le bouton d'envoi attire, le curseur laisse une traînée`.

### Task 5: texte qui s'écrit (La saison)

**Fichiers :**
- Modifier : `assets/vivant.js`, `index.html` (appel sur le détail de chaque étape de `#drops`)
- Créer : `tests/ecrire.spec.js`

**Interface, produite :** `VIVANT.ecrire(el, { duree=1000 })`.
- Le texte complet reste dans un `span.sr`.
- Un `span aria-hidden` visible s'écrit caractère par caractère quand `el` est visible à 40 %, une seule fois.
- La hauteur est réservée dès le départ (texte final en `visibility:hidden` dessous), pour éviter tout décalage de mise en page.
- En mouvement réduit, le texte est affiché tout de suite.

- [ ] **Étape 1 : tests qui échouent** :
  - après le défilement jusqu'à `#drops`, 1,5 s plus tard, le texte visible du premier détail est égal à `CONTENU.parcours[0].detail` ;
  - 100 ms après l'apparition, il est plus court ;
  - la hauteur de `#drops` est la même avant et après l'écriture (à 1 px près) ;
  - en mouvement réduit, le texte est complet tout de suite.
- [ ] **Étape 2 :** FAIL.
- [ ] **Étape 3 :** implémenter.
- [ ] **Étape 4 :** PASS.
- [ ] **Étape 5 :** commit `Le détail de la saison s'écrit à la lecture`.

### Task 6: coupes franches entre les paires

**Fichiers :**
- Modifier : `assets/vivant.js`, `assets/drop.css`, `index.html` (appel dans `activer(i)` et observateur en mode vertical)
- Créer : `tests/coupe.spec.js`

**Interface, produite :** `VIVANT.coupe(conteneur: HTMLElement, couleur: string)`.
- Insère, ou réutilise, un `div.coupe` en `aria-hidden`, `pointer-events:none`, en position absolue sur toute la surface du `conteneur`, au fond `couleur`.
- Lui donne la classe `on`, qui déclenche le balayage de gauche à droite en 450 ms : une entrée en `clip-path`, puis une sortie sèche.

Appels :
- en mode horizontal, depuis `activer(i)` quand `i` change et vaut au moins 0, avec `conteneur = .collection .pin` et `couleur = COLORIS[id].bg` du panneau d'arrivée ;
- en mode vertical, un `IntersectionObserver` à 35 % sur chaque `.panneau.produit`, avec `conteneur = panneau`.

Pas d'appel en mouvement réduit.

- [ ] **Étape 1 : tests qui échouent** :
  - **bureau** : en défilant du panneau 1 au panneau 2, `.coupe.on` apparaît avec `background-color` égal à `rgb` de `COLORIS.superstore.bg` ;
  - **mobile** : la même chose sur le deuxième panneau ;
  - **clavier** (point d'attention 1) : après des Tab successifs jusqu'au bouton « Voir la fiche complète » du panneau 3, le bouton est l'`activeElement` et sa zone `getBoundingClientRect` est entièrement dans le viewport ; `.coupe` a `pointer-events: none` ;
  - en mouvement réduit, il n'y a pas de `.coupe`.
- [ ] **Étape 2 :** FAIL.
- [ ] **Étape 3 :** implémenter.
- [ ] **Étape 4 :** PASS, plus `socle`.
- [ ] **Étape 5 :** commit `Coupes franches entre les paires de la collection`.

### Task 7: la lampe

**Fichiers :**
- Modifier : `assets/vivant.js`, `assets/drop.css`, `index.html` (après `DROP.animer(track)`), `projet.html`
- Créer : `tests/lampe.spec.js`

**Interface, produite :** `VIVANT.lampe(reliefEl, image: {src, alt})`.
- Ajoute, dans `.relief-cadre`, un `img.lampe` avec `alt=""`, puisque l'image est déjà décrite dans la fiche projet.
- L'image est masquée par `mask-image: radial-gradient(circle 120px at var(--lx) var(--ly), #000 60%, transparent)`.
- `--lx` et `--ly` suivent le pointeur (souris ou doigt) au-dessus du relief. L'opacité vaut 0 quand le pointeur est hors du relief.

Source : `CONTENU.details[id].visuels[0]` quand la liste n'est pas vide, aujourd'hui `villes` et `dashboards`. Pas de lampe en mouvement réduit.

- [ ] **Étape 1 : tests qui échouent** :
  - le panneau `villes` contient `img.lampe[src$="villes-comparaison.jpg"]` ;
  - le panneau `clubs` n'en contient aucun ;
  - souris déplacée sur le relief `villes` : `--lx` change et l'opacité calculée de `.lampe` dépasse 0,9 ;
  - souris hors du relief : l'opacité revient à 0 ;
  - sur `projet.html?id=dashboards`, la lampe est présente.
- [ ] **Étape 2 :** FAIL.
- [ ] **Étape 3 :** implémenter.
- [ ] **Étape 4 :** PASS.
- [ ] **Étape 5 :** commit `La lampe révèle les captures des projets sous les paires`.

### Task 8: moteur 3D des paires, avec repli

**Fichiers :**
- Créer :
  - `assets/vendor/three.module.min.js`, `assets/vendor/GLTFLoader.js`, `assets/vendor/meshopt_decoder.module.js` (même version de three.js, épinglée et notée en tête de `paires3d.js`) ;
  - `assets/paires3d.js` ;
  - `tests/fixtures/chaussure-test.glb` (un pavé texturé de moins de 50 Ko, exporté depuis Blender) ;
  - `tests/paires3d.spec.js`.
- Modifier : `assets/drop.js` (ajouter `DROP.MODELES`), `index.html` et `projet.html` (chargement différé).

**Interfaces :**
- `DROP.MODELES : { [id:string]: string[] }` : les noms des GLB dans `Image/drop/3d/`. Vide au départ. `villes` aura deux entrées (München, Berlin), placées côte à côte avec un écart de 0,15 longueur de chaussure.
- `assets/paires3d.js` (module ES) exporte :
  - `peut3D() : boolean` : WebGL2, pas de mouvement réduit, `hardwareConcurrency > 4`, `deviceMemory` absent ou `> 4` ;
  - `monter(reliefEl: HTMLElement, id: string) : { regler(progression:number):void, demonter():void } | null`. Renvoie `null` si `!peut3D()` ou si l'id n'a pas de modèle.

Comportement de `monter` :
- charge les GLB avec `GLTFLoader` et le décodeur meshopt ;
- tant que ce n'est pas chargé, la photo reste ;
- une fois chargé, ajoute `.en-3d` sur `reliefEl`. Le CSS masque alors `.relief-sujet` et montre le canevas, avec un fondu de 300 ms ;
- en cas d'erreur, `console.warn` une seule fois et la photo reste.

Rendu :
- un seul `WebGLRenderer` partagé, avec `alpha:true` et `devicePixelRatio` plafonné à 2 ;
- le canevas est déplacé dans le relief visible ;
- le rendu est coupé hors écran (`IntersectionObserver`) ;
- le canevas suit la taille du relief (`ResizeObserver`) ;
- `regler(p)` fixe la rotation Y à `p * 2π` ;
- le pointeur ajoute ±15° en X et ±25° en Y, amortis, par `VIVANT.chaqueImage` ;
- la lumière est une lumière d'ambiance plus une directionnelle chaude, avec une ombre de contact ; le fond est transparent sur la photo de studio (`--fond`).

Chargement différé :
- `index.html` fait `import("./assets/paires3d.js")` quand `#collection` approche à 800 px ;
- puis `monter` sur chaque relief dont l'id figure dans `DROP.MODELES` ;
- `regler` reçoit, depuis `tick()`, la progression du panneau : `off` existant ramené de [-1,1] à [0,1] en mode horizontal, la position dans le viewport en mode vertical ;
- `projet.html` charge le module au `load` et règle la progression avec `scrollY`.

- [ ] **Étape 1 : tests qui échouent** (via `page.route("**/Image/drop/3d/deep-dunk-travis.glb", …)` qui sert la fixture, et `DROP.MODELES.deep = ["deep-dunk-travis"]` injecté par `addInitScript` avant `drop.js`) :
  - le premier chargement de `/` ne demande ni `three.module.min.js` ni aucun `.glb`, d'après le journal réseau avant tout défilement ;
  - après le défilement jusqu'au panneau `deep`, le relief a `.en-3d` et contient un `canvas` de largeur > 0 ;
  - **point d'attention 5** : avec le GLB en 404 ou retardé de 5 s, la photo `.relief-sujet` reste visible, il n'y a pas de `.en-3d` et aucune `pageerror` ;
  - `hardwareConcurrency` forcé à 4 : pas de canevas, la photo reste ;
  - en mouvement réduit : pas de canevas ;
  - **point d'attention 2** : avec un modèle monté, on redimensionne de 1440 à 600 px de large puis on revient à 1440. Il y a un seul `canvas` dans la page, et ses dimensions CSS sont celles du relief à 2 px près ;
  - `projet.html?id=deep` : `.en-3d` est présent.
- [ ] **Étape 2 :** FAIL.
- [ ] **Étape 3 :** implémenter. Télécharger three.js depuis le dépôt npm officiel (`npm pack three@<version>` dans le bloc-notes) et copier les trois fichiers.
- [ ] **Étape 4 :** PASS, plus toute la suite.
- [ ] **Étape 5 :** commit `Moteur 3D des paires avec repli sur la photo`.

### Task 9: paire test, les Dunk Travis Scott (point de décision)

**Fichiers :**
- Créer :
  - `outils/nettoyer_modele.py` (script Blender : `blender -b -P outils/nettoyer_modele.py -- entree.glb sortie.glb`) ;
  - `Image/drop/3d/deep-dunk-travis.glb`.
- Modifier : `assets/drop.js` (`MODELES.deep`).

- [ ] **Étape 1 :** `git show 08dc8b6:Image/drop/deep-dunk-travis.png > <bloc-notes>/deep.png`. Le fichier reste hors du dépôt.
- [ ] **Étape 2 : Gemini.** Faire générer depuis `deep.png` une seule chaussure, celle de droite, en cinq vues : profil extérieur, profil intérieur, avant, arrière, dessus. Fond gris neutre uni, même éclairage, même échelle, sans boîte ni étiquette. Récupérer par « Copier l'image » puis l'enregistrement du presse-papiers via `osascript`, comme pour les paires précédentes.
- [ ] **Étape 3 : contrôle de cohérence.** Montage des cinq vues côte à côte, qui est montré à Justin. On regénère la vue fautive si le coloris, le swoosh, le motif paisley, les lacets en corde ou la semelle diffèrent.
- [ ] **Étape 4 : ARRÊT.** Justin choisit le service (de préférence un service multi-vues), crée son compte et se connecte dans le navigateur. Claude ne crée pas de compte et ne paie rien.
- [ ] **Étape 5 :** lancer la génération multi-vues sur l'offre gratuite et télécharger le GLB texturé. Si l'offre gratuite impose un abonnement, rend le modèle public ou exige un crédit, s'arrêter et demander à Justin.
- [ ] **Étape 6 : nettoyage Blender.** Le script `nettoyer_modele.py` :
  - applique les transformations ;
  - centre au sol (min Z = 0) ;
  - oriente la pointe vers +X ;
  - met à l'échelle pour une longueur de 1 ;
  - décime à 50 000 triangles au plus ;
  - limite la texture à 2048 px.

  Puis `npx gltfpack -i sortie.glb -o Image/drop/3d/deep-dunk-travis.glb -cc -tc`.

  Vérification : `ls -l` donne moins de 2 Mo, et un rendu Blender de contrôle en vues 3/4 et dessous est montré à Justin.
- [ ] **Étape 7 :** `DROP.MODELES.deep = ["deep-dunk-travis"]`. La suite de tests passe, avec la vraie paire à la place de la fixture.
- [ ] **Étape 8 :** commit, push, ouverture de la PR « Le drop vivant », aperçu Netlify. Justin essaie la collection et `projet.html?id=deep` sur ordinateur et sur téléphone.
- [ ] **Étape 9 : DÉCISION DE JUSTIN.** Si c'est oui : tâche 10. Si c'est non : `MODELES.deep` est vidé (la photo reste), on passe à la tâche 11, et la tâche 10 est annulée.

### Task 10: les cinq autres paires

**Fichiers :** `Image/drop/3d/{clubs-aj4-psg, superstore-superstar, steam-chuck70, dashboards-nb990, villes-munchen, villes-berlin}.glb`, `assets/drop.js`.

- [ ] **Étape 1 :** pour chaque paire, refaire les étapes 1 à 7 de la tâche 9. Pour `villes`, deux chaussures distinctes : München (la gauche) et Berlin (la droite). On regroupe les cinq vues par lot dans Gemini et on montre à Justin un seul montage de contrôle par paire.
- [ ] **Étape 2 :** `DROP.MODELES` complet. Vérifier que `villes` affiche les deux modèles côte à côte, et que le poids total de `Image/drop/3d/` est sous 12 Mo.
- [ ] **Étape 3 :** suite de tests en PASS, plus une mesure de l'audit en production simulée (`LCP < 1,2 s`, `CLS 0`, aucun GLB au premier écran).
- [ ] **Étape 4 :** commit et push, l'aperçu se met à jour.

### Task 11: livraison

- [ ] **Étape 1 :** suite complète `npx playwright test` en PASS sur `bureau` et `mobile`.
- [ ] **Étape 2 :** captures de l'aperçu Netlify (collection en mode 3D, lampe, titre déformé, version mobile) envoyées à Justin.
- [ ] **Étape 3 :** mettre à jour `AUDIT-drop.md` : la signature de motion s'enrichit des effets ajoutés, des modules et du repli.
- [ ] **Étape 4 :** fusion en « Squash and merge » **seulement après l'accord explicite de Justin**, puis contrôle en production (les GLB répondent 200, aucune erreur console).
