# Atlas · La Défense, du sol au plan

Motion indépendant de 46 secondes. Une seule caméra survole la ville et bascule à la verticale entre 0 et 8,5 secondes. Sept trajets d’environ 4,35 secondes relient les huit repères. La fin prend du recul pour montrer le tracé entier.

Les façades, les toitures, les chaussées et le tracé sont rendus en WebGL avec Three.js r179.1. Le réseau guide un itinéraire de présentation.

Les géométries proviennent de la [BD TOPO® de l’IGN](https://www.data.gouv.fr/datasets/bd-topo-r), Licence Ouverte 2.0. Extraits WFS récupérés le 7 novembre 2026, EPSG:3857, emprise 2,198–2,289° E et 48,871–48,909° N. Couches `batiment`, `troncon_de_route`, `surface_hydrographique` et `zone_de_vegetation`. [Three.js est fourni sous licence MIT](scene/vendor/LICENSE).

La V2 prolonge le décor avec 7 692 emprises de bâtiments et 1 718 tronçons à l’ouest, dans les fichiers `*-ouest.json`. L’itinéraire reste calculé sur le réseau d’origine. La caméra et l’ordre de profondeur des chaussées, trottoirs et marquages ont été réglés pour stabiliser leur superposition d’une image à la suivante.

La V3 ajoute les textures [BD ORTHO® de l’IGN](https://cartes.gouv.fr/rechercher-une-donnee/dataset/IGNF_BD-ORTHO) et le relief du [RGE ALTI®](https://cartes.gouv.fr/aide/fr/guides-utilisateur/utiliser-les-services-de-la-geoplateforme/calcul-altimetrique/), récupérés le 7 novembre 2026 sous Licence Ouverte 2.0. Les quatre dalles WMS sont assemblées en un atlas de 6 144 × 4 256 pixels, soit environ 1,08 m par texel sur la zone rendue. Elles sont projetées sur le terrain et les toitures du décor. L’altitude du terrain est interpolée à partir de 16 983 échantillons à 48 m ; les tabliers de ponts utilisent les altitudes des tronçons BD TOPO. Les vitrages, les toits en pente, la végétation, l’eau et les véhicules sont rendus dans la même scène. Les volumes de [First](https://www.parisladefense.com/fr/territoire/tours-batiments/first) et les passerelles de [The Link](https://www.parisladefense.com/fr/territoire/projets/link) sont interprétés à partir des descriptions publiques de Paris La Défense.

Les scripts [orthophotos](work/fetch-imagery.mjs) et [altimétrie](work/fetch-elevation.mjs) documentent les requêtes de collecte. Le film se rend ensuite hors ligne à partir des dalles et de la grille locales.

La V4 place le repère « Passions » à l’ouest de la piste d’athlétisme du [stade Jean-Guimier à Nanterre](https://www.athle.fr/contacts/503978/S), sur un chemin du réseau BD TOPO. La piste et le terrain central restent dégagés à l’image. L’arrivée se fait vers 18,4 s ; les sept autres repères gardent leurs positions. L’orthophoto et la grille de relief de la V3 restent la base de la vue verticale.

L’ouverture utilise le panorama HDR [Qwantani Sunset (Pure Sky)](https://polyhaven.com/a/qwantani_sunset_puresky), photographié par Greg Zaal et traité par Jarod Guest, sous [CC0](https://polyhaven.com/license). Le fichier Radiance 4K est servi localement en `.bin`. Les reflets de la Seine sont calculés dans la scène à partir d’une caméra miroir ; les façades vitrées échantillonnent le même ciel que l’arrière-plan. Ces reflets et les détails de berge s’estompent pendant la montée. Les modules `Reflector` et `RGBELoader` viennent de Three.js r179, sous licence MIT.

La V5 recale le lit de la Seine sur les contours BD TOPO. À hauteur des tours, le fleuve reflète le décor à travers des vagues calculées à plusieurs échelles. Le raccord vers la vue verticale fait progressivement apparaître les détails photographiques de la BD ORTHO sur l’eau, comme sur le reste de la ville. Les quais, les feuillages proches du pont et un bateau de scène avec son sillage complètent l’ouverture.

Le [film maître V5](outputs/atlas-vol-la-defense-v5.mp4) est conservé. Les exports V1 à V4 et les captures intermédiaires ont été retirés. Les anciens scripts de comparaison restent des références de diagnostic.

Le [manifeste](scene/project.json) fixe la sortie à 1920 × 1080, 24 images/s, 1104 images. `window.__seek(t)` reconstruit chaque image à partir du temps absolu. Le script `render-web.mjs` du skill `cinematic-motion-studio` permet de rendre la scène depuis le dossier `scene/`.

Le prototype du portfolio importe la même scène. Il charge un dérivé 2K du ciel HDR et `scene/data/bd-topo.json.gz`, qui contient les géométries sans perte. Après une mise à jour des sources BD TOPO, régénérer l’archive comme un tableau `[couches, couchesOuest]`. Chaque groupe contient, dans l’ordre, les JSON `batiment`, `troncon_de_route`, `surface_hydrographique` et `zone_de_vegetation`, puis le flux est compressé en gzip. Le lecteur d’export continue à lire les fichiers JSON individuels et le HDR 4K.

Le trafic en direct illustre un jour ouvré condensé en deux minutes. Les files se forment sur les chaussées du pont de Neuilly aux deux heures de pointe, puis se résorbent. Le placement s’appuie sur les observations de saturation dans les deux sens du pont et sur les charges relevées près du boulevard circulaire. Les débits et la durée des files sont adaptés à la scène. [Avis MRAe Île-de-France du 26 juin 2024, p. 14](https://www.mrae.developpement-durable.gouv.fr/IMG/pdf/24-06-26_coubevoie_nanterre_puteaux_92_requalification_blvd_devedjian_avis_delibere.pdf)
