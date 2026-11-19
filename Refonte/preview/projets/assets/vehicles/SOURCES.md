# Modèles 3D des véhicules

Les quatre modèles sont sous licence Creative Commons Attribution 4.0 International. Le catalogue d’origine indique que chaque modèle est téléchargeable et sa licence est également inscrite dans les métadonnées des GLB. [Licence CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fr)

| Fichier local | Œuvre et auteur | Fichier source | Taille locale | Triangles |
| --- | --- | --- | ---: | ---: |
| `peugeot-208.glb` | [2021 Peugeot 208](https://sketchfab.com/3d-models/2021-peugeot-208-c3a458884cf7434fa99b2172c96061a4), [tonielpro520](https://sketchfab.com/tonielpro520) | [GLB CreaWrap](https://www.creawrap.ch/models/peugeot-208/peugeot-208.glb) | 1 649 720 octets | 124 264 |
| `citroen-c3-picasso.glb` | [Citroen PICASSO 3D model](https://sketchfab.com/3d-models/citroen-picasso-3d-model-2fbf653e4e6c438b95a290928137cf9d), [ziedarchi](https://sketchfab.com/ziedjemai83) | [GLB source](https://raw.githubusercontent.com/pedrosoandre/carros/2d18dfd9db96bbf0d9cffa949deaf7f571388cbf/assets/citroen-picasso.glb) | 848 852 octets | 55 994 |
| `dacia-duster.glb` | [2011 Dacia (Renault) Duster](https://sketchfab.com/3d-models/2011-dacia-renault-duster-30bc2e09de66426bb67be72c95fa2476), [razor24](https://sketchfab.com/razor24) | [GLB source](https://raw.githubusercontent.com/pedrosoandre/carros/2d18dfd9db96bbf0d9cffa949deaf7f571388cbf/assets/renault-duster.glb) | 764 112 octets | 24 194 |
| `fiat-ducato.glb` | [2014 Fiat Ducato](https://sketchfab.com/3d-models/2014-fiat-ducato-8a651ad182414bb0a8b6c6d8d5bd7c01), [razor24](https://sketchfab.com/razor24) | [GLB source](https://raw.githubusercontent.com/pedrosoandre/carros/2d18dfd9db96bbf0d9cffa949deaf7f571388cbf/assets/fiat-ducato.glb) | 791 028 octets | 26 968 |

CreaWrap a allégé le modèle détaillé de la Peugeot 208 et retiré ses logos avant de publier le GLB de son configurateur. [Crédits CreaWrap](https://www.creawrap.ch/credits)

Les trois autres fichiers sources proviennent du dépôt public `pedrosoandre/carros` au commit `2d18dfd9db96bbf0d9cffa949deaf7f571388cbf`. Le dépôt a récupéré ces modèles via l’API officielle de téléchargement de Sketchfab. Certains GLB sources y ont été dédupliqués, simplifiés et compressés. [Crédits de l’archive](https://github.com/pedrosoandre/carros/blob/2d18dfd9db96bbf0d9cffa949deaf7f571388cbf/CREDITS.md) · [Modifications de l’archive](https://github.com/pedrosoandre/carros/blob/2d18dfd9db96bbf0d9cffa949deaf7f571388cbf/LICENSE-3D-MODELS.md)

## Adaptations pour la rue Atlas

- Les véhicules sont centrés au sol, alignés dans le sens de marche et dimensionnés pour les voies de la rue. Les quatre roues disposent de pivots indépendants. Les maillages qui partagent un matériau sont regroupés par carrosserie ou roue. La scène applique des plaques françaises fictives.
- **Peugeot 208.** Le modèle détaillé remplace la version texturée de Gruny utilisée dans la V2. La carrosserie, le vitrage, l’habitacle, les jantes et les optiques proviennent de maillages distincts. La teinte, le vitrage et les matériaux d’éclairage sont adaptés à la rue. Les pneus et les pièces de freinage ont été allégés. Le modèle est reconditionné en GLB Meshopt après décodage de la version CreaWrap.
- **Citroën C3 Picasso.** La géométrie d’origine a été restaurée sur la carrosserie et le vitrage. Les normales des portières ont été lissées localement en suivant leur profil. Le vernis et la teinte ont été ajustés. La texture d’origine des phares et la transparence des optiques sont rétablies. Certaines pièces peu visibles derrière les jantes ont été allégées.
- **Dacia Duster et Fiat Ducato.** Les GLB V2 utilisent des maillages simplifiés et des matériaux ajustés pour leurs teintes, vitrages, jantes et optiques.
- Les quatre GLB totalisent 4 053 712 octets, textures incluses. La 208 et le C3 Picasso utilisent la compression de maillage Meshopt. Le décodeur 1.1.1, par Arseny Kapoulkine, est fourni localement. [Licence MIT du décodeur](meshopt-LICENSE.md) · [Meshoptimizer](https://github.com/zeux/meshoptimizer)
