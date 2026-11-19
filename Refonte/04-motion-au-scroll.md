# Une vidéo de motion design pilotée par le défilement

Avis créatif et technique · 6 novembre 2026 · Analyse et proposition, sans implémentation.

**Oui, cette idée peut devenir une très bonne signature pour ton portfolio. Je la privilégierais pour La Fabrique : le défilement révèle comment des données deviennent une information compréhensible.** Elle correspond à ton travail, se prête à une mise en scène originale et apporte quelque chose aux recruteurs comme aux clients. Le Passage peut offrir une entrée plus spectaculaire ; Atlas des systèmes gagne davantage à animer directement ses relations qu'à les enfermer dans une vidéo.

Le site actuel possède déjà une vidéo liée au défilement. La refonte doit donc surtout améliorer son intention, sa place dans la lecture et sa robustesse. Une vidéo bien encodée et une bibliothèque d'animation ne garantissent pas à elles seules une expérience fluide sur tous les appareils.

## Le choix créatif

| Direction | Mouvement proposé | Intérêt pour ton profil | Limite à fixer |
|---|---|---|---|
| **La Fabrique — recommandée** | Des plans contenant sources, transformations, modèle et indicateurs s'assemblent pour former un rapport. | Rend visible le travail de BI qui précède le dashboard ; explique la méthode aux clients et la contribution technique aux recruteurs. | Employer les étapes d'un vrai projet, sans transformer la page en cours technique ni ajouter une mécanique décorative. |
| **Atlas des systèmes** | Une relation s'éclaire, puis son chemin jusqu'à l'usage devient visible. La carte reste sélectionnable. | Montre les liens entre données, SI et besoins métier. | Conserver titres, liens et légendes dans le HTML ; préférer des tracés animés pour les relations interactives. Une vidéo pourrait servir seulement d'ouverture. |
| **Le Passage** | Un volume s'ouvre et laisse apparaître une première réalisation. Un seul déplacement spatial donne son caractère au début du site. | Première impression mémorable, liée à l'idée de transformation. | Limiter le voyage à une séquence courte ; les projets doivent rester accessibles immédiatement. Le contact ne doit pas attendre la fin d'un film. |

Une combinaison cohérente serait **la logique de La Fabrique pour le récit** et **la qualité de matière et de lumière du Passage pour son traitement**. Il faut alors garder un seul geste principal : révéler une construction. Ajouter simultanément une carte, un tunnel, une machine et un dashboard diluerait l'idée.

Les concepts d'origine sont décrits dans [les directions créatives](/Users/Justin/Desktop/Perso/E-portfolio/Refonte/02-directions-creatives.md).

## Un récit en quatre chapitres

Les proportions ci-dessous sont une proposition de storyboard, pas un minutage validé. Dans une séquence liée au scroll, le visiteur décide du temps qu'il passe à chaque endroit ; le récit doit rester compréhensible lorsqu'il s'arrête, repart en arrière ou saute directement aux projets.

| Chapitre | État et mouvement | Texte et preuve à proximité | Mobile et mouvement réduit |
|---|---|---|---|
| **1. Comprendre — 0 à 20 %** | Quelques éléments séparés occupent l'espace. Une question donne une direction à leur organisation. Éviter le nuage de chiffres arbitraire. | Une phrase courte sur le besoin d'un projet existant ; le rôle de Justin est visible. | Premier état composé comme une image autonome. |
| **2. Structurer — 20 à 50 %** | Les éléments s'alignent en plans. Une relation apparaît entre source, préparation et modèle. | Une explication simple ; un détail technique peut être ouvert séparément. | Plans empilés verticalement ; transitions limitées ou images fixes. |
| **3. Rendre lisible — 50 à 80 %** | Les plans se réunissent. Un indicateur et une visualisation prennent leur place dans un rapport. | Vraie capture de livrable et légende qui explique son utilité. Aucun résultat chiffré inventé. | Cadrage spécifique, sans réduire un vaste schéma de bureau. |
| **4. Mettre en action — 80 à 100 %** | Le mouvement s'arrête sur une composition calme. La preuve prend le premier plan. | « Lire l'étude de cas », puis accès aux autres projets et au contact. | Même contenu en lecture normale, immédiatement consultable. |

Je partirais d'un seul cas, NBA ou SNCF, après vérification de sa chaîne réelle de traitement. Cette séquence forme une introduction ou un passage entre deux sections. Elle ne doit pas couvrir mécaniquement l'ensemble du parcours, du CV et du contact. Aucun son n'est nécessaire à sa compréhension.

## Le site reste un site, avec le HTML au-dessus de la vidéo

La vidéo porte la matière, la profondeur et les transitions. Le nom, le rôle, les titres, les explications, les liens et les actions restent du **HTML lisible, sélectionnable et accessible**, posé au-dessus ou à côté. Les chiffres nécessaires à comprendre un cas ne sont pas uniquement inscrits dans le film. Le projet demeure consultable si le média ne se charge pas.

Le défilement reste natif : pas d'interception de la molette ou du geste tactile, pas de verrouillage du document, pas de passage obligatoire par tous les plans. Une zone visuelle peut rester temporairement en place pendant que les chapitres défilent ; la navigation, le clavier et les accès directs continuent à fonctionner. Le contenu suivant doit rester proche, sans plusieurs écrans vides destinés uniquement à ralentir une animation.

Pour coordonner les chapitres, **GSAP ScrollTrigger** est une option pertinente : `scrub: true` relie directement la progression au défilement ; un nombre ajoute un temps de rattrapage. Cela pilote une progression, pas les capacités de décodage du navigateur. Commencer avec une liaison directe ou un lissage bref à comparer ; éviter de cumuler ce lissage avec celui du lecteur actuel. Si une progression lissée commande la vidéo, sa mise à jour doit suivre l'animation elle-même. ScrollTrigger peut fonctionner sans détourner le défilement. [Documentation officielle de ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/).

## Ce qui existe déjà dans le code

Le mécanisme actuel est écrit en JavaScript natif ; il n'utilise pas GSAP.

- Une vidéo silencieuse avec `playsinline`, une image d'attente, une source mobile, un WebM et un MP4. La couche décorative est fixe, ne capte pas les clics et se trouve sous le contenu HTML. [Vidéo, index.html:14](/Users/Justin/Desktop/Perso/E-portfolio/index.html:14) · [Couches, CSS/style.css:81](/Users/Justin/Desktop/Perso/E-portfolio/CSS/style.css:81).
- Huit intervalles relient les sections de la page à des portions de la vidéo. Le calcul tient compte de leur position réelle. [Chapitres, index.html:754](/Users/Justin/Desktop/Perso/E-portfolio/index.html:754) · [Correspondance, index.html:861](/Users/Justin/Desktop/Perso/E-portfolio/index.html:861).
- La position de scroll donne un temps cible ; une boucle `requestAnimationFrame` rapproche `currentTime` de cette cible avec un facteur fixe de `0.28`. [Scrub, index.html:891](/Users/Justin/Desktop/Perso/E-portfolio/index.html:891).
- Le mouvement est figé lorsqu'un dialogue s'ouvre. Les positions sont recalculées après certaines modifications de mise en page, changements de langue et redimensionnements. [Dialogue, index.html:807](/Users/Justin/Desktop/Perso/E-portfolio/index.html:807) · [Recalcul, index.html:927](/Users/Justin/Desktop/Perso/E-portfolio/index.html:927).
- Un repli statique existe pour `prefers-reduced-motion` et, lorsqu'elle est disponible, l'indication d'économie de données. [Préférences, index.html:775](/Users/Justin/Desktop/Perso/E-portfolio/index.html:775).

Ces choix sont une base utile. Repartir de zéro n'est pas nécessaire pour comprendre ou éprouver l'idée.

## Les fichiers ont déjà été préparés pour la recherche temporelle

Contrôle local avec `ffprobe 8.1.2` : métadonnées, nombre d'images et indicateur `key_frame` des images décodées. Les tailles du tableau sont en Mo décimaux, arrondies.

| Source actuelle | Codec et dimensions | Durée / images | Images clés | Taille |
|---|---|---|---|---|
| [MP4 bureau](/Users/Justin/Desktop/Perso/E-portfolio/Image/portfolio-scroll.mp4) | H.264 · 1280 × 720 | 15,1 s · 901 images ; cadence nominale 60 i/s | 181 | 10,5 Mo |
| [MP4 mobile](/Users/Justin/Desktop/Perso/E-portfolio/Image/portfolio-scroll-mobile.mp4) | H.264 · 960 × 540 | 15,1 s · 901 images ; cadence nominale 60 i/s | 181 | 6,1 Mo |
| [WebM bureau](/Users/Justin/Desktop/Perso/E-portfolio/Image/portfolio-scroll.webm) | VP9 · 1280 × 720 | 15,1 s · 901 images ; cadence nominale 60 i/s | 181 | 13,7 Mo |

Les MP4 ont aussi leurs métadonnées `moov` placées avant les données vidéo `mdat`. Cette disposition est déjà celle recherchée par une préparation au démarrage rapide. Le navigateur choisit une source ; on ne doit pas additionner ces trois tailles pour annoncer un poids de téléchargement réel.

Des images clés rapprochées réduisent le chemin de décodage nécessaire pour atteindre une image intermédiaire. Cette observation explique pourquoi l'encodage compte, sans prouver la fluidité de ces fichiers sur un téléphone. [MDN — compression temporelle et images clés](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Video_processing_concepts).

Pour les futurs exports, comparer plusieurs compromis de cadence, résolution, qualité et espacement des images clés sur le même extrait. Dans libx264, `g` définit la taille maximale du groupe d'images et `keyint_min` sa taille minimale ; `faststart` concerne la place des métadonnées MP4. Ces réglages répondent à des problèmes différents. Il n'y a pas lieu de prescrire aveuglément « toutes les images en images clés » ou de réappliquer `faststart` aux fichiers présents. [FFmpeg — options des encodeurs](https://raw.githubusercontent.com/FFmpeg/FFmpeg/master/doc/encoders.texi), [FFmpeg — conteneurs MOV/MP4](https://raw.githubusercontent.com/FFmpeg/FFmpeg/master/doc/muxers.texi).

## Les écueils techniques à traiter

**Le temps demandé n'est pas une preuve d'image affichée.** Modifier `currentTime` déclenche une recherche dans le média. Le code actuel peut écrire une nouvelle valeur à chaque rafraîchissement, sans consulter `seeking` ni attendre `seeked`. Le risque est de produire beaucoup de demandes intermédiaires lorsque le visiteur défile vite ou change de sens. Il faut éprouver une commande qui conserve la cible la plus récente, évite les écritures redondantes et tient compte du travail du décodeur ; ce comportement n'a pas été mesuré ici. [MDN — currentTime](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime), [MDN — seeking](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeking).

**Le lissage actuel dépend du rythme d'affichage.** Le facteur `0.28` s'applique à chaque itération et non à une durée écoulée. Il ne donne donc pas le même temps de rattrapage à différentes fréquences d'écran. Le seuil de 12 ms est également inférieur à la durée nominale d'une image à 60 i/s, environ 16,7 ms. Ce sont des paramètres à remplacer ou à éprouver, pas la preuve d'un défaut visible systématique. [Boucle actuelle, index.html:895](/Users/Justin/Desktop/Perso/E-portfolio/index.html:895).

**Métadonnées disponibles ne signifie pas média prêt partout.** L'initialisation se fait à `loadedmetadata` ou avec `readyState >= 1`. Cela rend la durée exploitable mais ne garantit pas que les images demandées plus loin sont chargées et affichables. Prévoir un état d'attente bref et une image de repli ; le contenu ne doit jamais attendre le film. [Initialisation, index.html:948](/Users/Justin/Desktop/Perso/E-portfolio/index.html:948), [MDN — readyState](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/readyState).

**Le repli statique n'empêche pas le téléchargement actuel.** `preload="auto"`, les sources présentes dès le HTML et l'appel à `load()` restent en place, même si l'animation est figée. `preload` est une indication au navigateur, et `auto` autorise le téléchargement complet. La future version doit décider si le média est utile avant de lui affecter sa source, puis charger l'extrait nécessaire au bon moment. [Chargement, index.html:985](/Users/Justin/Desktop/Perso/E-portfolio/index.html:985), [MDN — preload](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/preload).

**Le fichier mobile reste horizontal.** 960 × 540 est toujours du 16:9, affiché avec `object-fit: cover`. Réduire la résolution n'est pas recomposer une scène verticale. La prochaine production doit réserver une zone lisible au texte et adapter ses mouvements au cadre mobile. Le `play()` puis `pause()` déclenché au premier geste est un traitement particulier du lecteur actuel, dont l'efficacité doit être vérifiée sur les navigateurs visés. [Amorçage, index.html:961](/Users/Justin/Desktop/Perso/E-portfolio/index.html:961).

**Le mouvement réduit doit conserver le récit.** La préférence doit supprimer le scrub et les grands mouvements, puis montrer un état représentatif ou quatre illustrations statiques. Les textes, projets et actions restent identiques. Une réduction de durée CSS ne suffit pas si une boucle JavaScript continue de déplacer la scène. [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion).

## Vidéo ou séquence d'images ?

| Solution | Ce qu'elle apporte | Ce qu'elle coûte | Usage proposé |
|---|---|---|---|
| **Vidéo pré-calculée** | Matières, lumière et caméra déjà rendues ; ressource compacte selon le contenu et l'encodage. | Recherche temporelle et décodage variables ; allers-retours rapides à tester ; textes intégrés peu adaptables. | Premier choix à éprouver pour La Fabrique en volume ou Le Passage. |
| **Séquence d'images affichée dans un canvas** | Choix explicite d'une image selon la progression ; contrôle fin du rendu une fois les images disponibles. | Téléchargement, décodage, cache et mémoire à gérer. Ce n'est pas automatiquement plus léger ni plus fluide. | Comparaison utile si un extrait vidéo court reste trop lent à parcourir. |
| **HTML/SVG animé** | Relations, textes et éléments interactifs restent indépendants ; adaptation au contenu et au cadre. | Une scène complexe peut coûter cher à dessiner ; pas le même rendu matériel qu'une vidéo. | Premier choix pour Atlas, et pour les légendes de toutes les directions. |

Ordre de grandeur pour les images : conserver 120 images de 960 × 540 en RGBA représente environ **249 Mo bruts** (`120 × 960 × 540 × 4`), avant les autres allocations. Ce calcul n'est pas une mesure de consommation du navigateur ; il montre pourquoi un petit poids compressé ne suffit pas à garantir un petit cache mémoire. Une séquence demande un chargement progressif et une politique de libération adaptés.

## Le prototype à réaliser avant toute production longue

Je recommande un **extrait de 6 à 8 secondes de média**, quatre états clés et un seul passage représentatif — par exemple l'assemblage du modèle vers le rapport. Ces secondes correspondent au fichier, pas à une durée de visite imposée. Le test doit inclure un cadrage de bureau et une composition mobile, ainsi que les vrais textes HTML et les accès directs aux projets.

Comparer d'abord quelques encodages de cette même scène. Ajouter une version en images seulement si le résultat vidéo ou les besoins d'interaction le justifient. Observer le résultat avec cache vide puis rempli, défilement lent et rapide, changements de sens, saut par la navigation, redimensionnement, retour à la page et mouvement réduit. Tester sur un iPhone et un Android représentatifs avant d'étendre le traitement au site ; une simulation de viewport ne remplace pas leur décodeur ni leurs contraintes mémoire.

Le contrôle technique doit comparer la cible demandée à l'image réellement présentée, relever les phases de recherche, le transfert, le délai d'apparition et la mémoire. Lorsque disponible, `requestVideoFrameCallback()` fournit notamment le temps du média présenté ; il aide à observer le résultat mais ne supprime pas les coûts de décodage. [MDN — requestVideoFrameCallback](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback).

Le prototype est convaincant si le visiteur comprend la transformation, peut interrompre ou contourner la scène, atteint vite une preuve, et retrouve une image cohérente après un changement de sens. Si ces critères échouent, raccourcir ou simplifier le mouvement est un choix de conception valable. La qualité du portfolio doit rester perceptible sur une image fixe.

## État de cette note

**Vérifié :** code local du scrub, structure des sources, dimensions, durée, tailles, nombre d'images clés et position des métadonnées MP4. Documentation primaire consultée le 6 novembre 2026 : GSAP, MDN et sources officielles de FFmpeg.

**Proposé :** choix créatif, storyboard, composition mobile, pipeline et protocole du prototype. **Non mesuré :** fluidité réelle sur appareils, latence de décodage, mémoire du navigateur, comportement réseau du site déployé et compatibilité complète. Aucun média n'a été réencodé et aucun code du site n'a été modifié pour cette note.

Skills utilisés : [motion-design-master](/Users/Justin/.agents/skills/motion-design-master/SKILL.md) pour le choix de pipeline et la structure du mouvement ; [gsap-scrolltrigger](/Users/Justin/.agents/skills/gsap-scrolltrigger/SKILL.md) pour la liaison au défilement. Les documentations officielles ont servi à vérifier les comportements techniques.
