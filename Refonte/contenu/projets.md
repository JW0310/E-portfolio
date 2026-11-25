# Fiches projets — brouillon FR / EN (à valider)

Règles de rédaction : première personne, rien d'inventé, chaque chiffre vient d'un fichier source (cité). Les projets d'équipe sont indiqués « en équipe », sans noms et sans attribuer plus que ce qui est établi. Aucune identité JSTN.

Structure de chaque fiche : **Problème → Ce que j'ai fait → Résultat → Limites**.

---

## 1. Ce qui fait performer un club sur les réseaux — Audit PSG, Inter, Bayern, Man United
*BUT 3 · projet en équipe · mai 2026*

**FR**
- **Problème :** qu'est-ce qui fait surperformer une publication de club de football sur TikTok, Instagram et X ?
- **Ce que j'ai fait :** nettoyé et croisé 11 140 publications de 4 clubs (janvier à mars 2026) avec Python/pandas, modélisé le tout dans Power BI, comparé plateformes, formats, jours, durées et thèmes, puis formulé 9 recommandations.
- **Résultat :** sur TikTok, le taux d'engagement atteint 10,5 % contre environ 3,6 % sur X et Instagram ; la vidéo (9,5 %) devance largement l'image (3,1 %) et le texte (1,3 %). Sur Instagram, les publications du PSG en collaboration ont un engagement médian de 85 564 contre 51 940 sans collaboration (+65 %).
- **Limites :** le taux d'engagement n'est calculable que sur 3 237 publications sur 11 140 (29 %) ; trois mois seulement ; l'effet collaboration ne concerne que le PSG sur Instagram.

**EN**
- **Problem:** what makes a football club's post outperform on TikTok, Instagram and X?
- **What I did:** cleaned and combined 11,140 posts from 4 clubs (Jan–Mar 2026) with Python/pandas, modelled them in Power BI, compared platforms, formats, days, lengths and themes, and wrote 9 recommendations.
- **Result:** TikTok engagement reaches 10.5% versus about 3.6% on X and Instagram; video (9.5%) clearly beats images (3.1%) and text (1.3%). On Instagram, PSG collaboration posts show a median engagement of 85,564 versus 51,940 without (+65%).
- **Limits:** engagement rate can only be computed for 3,237 of 11,140 posts (29%); only three months; the collaboration effect covers PSG on Instagram only.

*Sources :* `Archives/BUT 3/PSG/Groups_Football_Content/Group D/Sae_PSG_Grp D.pdf` (p. 3, 6, 7, 13, 19), `dataset_final_clean.csv`.
*Vigilance :* le PDF cite des noms de joueurs et de comptes, ne jamais montrer ces pages ; données Emplifi brutes non publiables ; logos de clubs.

---

## 2. Comparer deux villes françaises en un clic
*BUT 3 · projet en équipe*

**FR**
- **Problème :** permettre à quelqu'un qui n'est pas expert de comparer deux villes de plus de 20 000 habitants.
- **Ce que j'ai fait :** collecté et nettoyé cinq sources ouvertes (équipements INSEE, météo Open-Meteo, logement DVF, emploi INSEE, population), construit des tables prêtes à l'analyse, et une application Streamlit de 4 pages (équipements, météo, logement, emploi) avec un filtre global.
- **Résultat :** une application en ligne, accompagnée d'un mode d'emploi et d'une démo vidéo.
- **Limites :** une seule année (2024), deux villes à la fois, agrégations approximatives ; les gros fichiers et les limites des API ont été les principales difficultés. Pistes : score global, transport, sécurité.

**EN**
- **Problem:** let a non-expert compare two French cities of more than 20,000 inhabitants.
- **What I did:** collected and cleaned five open data sources (INSEE amenities, Open-Meteo weather, DVF housing, INSEE employment, population), built analysis-ready tables, and a 4-page Streamlit app (amenities, weather, housing, jobs) with a global filter.
- **Result:** a live app with a user guide and a video demo.
- **Limits:** one year only (2024), two cities at a time, approximate aggregations; large files and API limits were the main difficulties. Next: overall score, transport, safety.

*Sources :* `Archives/BUT 3/SAE/Dev d'un outil décisionnel/` (rapport p. 3, 9, 13, 14 ; mode d'emploi p. 6 ; vidéo .mov).
*À confirmer avec toi :* le lien public https://comparateur-villes.streamlit.app est-il toujours actif et publiable ?

---

## 3. Mission Superstore — où se perd la marge ?
*Master 1 EMLV · projet en équipe*

**FR**
- **Problème :** tirer des enseignements des commandes d'un distributeur (2017–2020), anticiper 2021 et recommander des actions chiffrées.
- **Ce que j'ai fait :** exploré 9 994 lignes (5 009 commandes) dans Tableau, identifié des sous-catégories déficitaires, mesuré l'effet des remises, prévu 2021, segmenté en clusters et construit un tableau de bord interactif.
- **Résultat :** les ventes atteignent 2,30 M$ pour 286 k$ de profit (marge 12,5 %), mais les ventes remisées à plus de 20 % perdent 135 384 $, près de la moitié du profit. Trois recommandations, entre +22 k$ et +135 k$ de gain estimé.
- **Limites :** corrélation n'est pas causalité (R² = 0,23) ; prévision à intervalles larges ; gains non additifs (fourchette réaliste 98–135 k$).

**EN**
- **Problem:** draw lessons from a retailer's orders (2017–2020), anticipate 2021 and recommend quantified actions.
- **What I did:** explored 9,994 rows (5,009 orders) in Tableau, found loss-making sub-categories, measured the effect of discounts, forecast 2021, segmented into clusters and built an interactive dashboard.
- **Result:** sales reach $2.30M for $286k profit (12.5% margin), yet sales discounted above 20% lose $135,384, nearly half of profit. Three recommendations, from +$22k to +$135k estimated gain.
- **Limits:** correlation is not causation (R² = 0.23); wide forecast intervals; gains are not additive (realistic range $98–135k).

*Sources :* pptx « Mission Superstore » (diapos 2, 4–9, 13–16). Ne pas écrire « 20 000 commandes » (chiffre du cahier de mission, pas de l'extrait analysé).
*Vigilance :* noms des coéquipiers et de l'enseignant en pied de chaque diapo → recadrer les captures. Données = jeu pédagogique public.

---

## 4. Ce que pensent les utilisateurs de Blender, Krita et Aseprite
*Master 1 EMLV · Python · novembre 2026*

**FR**
- **Problème :** que recommandent les utilisateurs de trois logiciels créatifs sur Steam, et de quoi parlent leurs avis ?
- **Ce que j'ai fait :** collecte via l'API Steam, base SQLite, analyse avec pandas, comparaison de deux méthodes de sentiment, classement des avis en 9 thèmes, tableau de bord Streamlit de 7 pages et tests automatiques.
- **Résultat :** sur l'échantillon de soutenance (360 avis, 120 par logiciel), 96,4 % recommandent le logiciel. L'analyse de sentiment VADER s'accorde avec la recommandation Steam dans 71,3 % des cas, contre 53,8 % pour une méthode naïve.
- **Limites :** très peu d'avis négatifs (13) ; thèmes par règles lexicales ; échantillon de périodes différentes selon le logiciel. J'ai utilisé un assistant IA comme aide au développement et comme second lecteur lors de l'audit des thèmes, en vérifiant et en expliquant chaque ligne.

**EN**
- **Problem:** what do users of three creative tools recommend on Steam, and what do their reviews discuss?
- **What I did:** collected data through the Steam API, stored it in SQLite, analysed it with pandas, compared two sentiment methods, grouped reviews into 9 themes, built a 7-page Streamlit dashboard and automated tests.
- **Result:** on the defence sample (360 reviews, 120 per tool), 96.4% recommend the tool. VADER sentiment agrees with the Steam recommendation 71.3% of the time versus 53.8% for a naive method.
- **Limits:** very few negative reviews (13); themes come from lexical rules; the periods differ per tool. I used an AI assistant as a development aid and as a second reader during the theme audit, checking and explaining every line.

*Sources :* `EMLV - M1/Initiation à python/Kit_etudiant/Projet fil rouge/` (README, notebooks 01 et 02, `docs/soutenance.html`). Dossier réalisé par toi seul (16 commits, 16–20 nov. 2026) ; le kit de l'école ne contenait que l'énoncé.
*À décider :* l'audit des thèmes mentionne un « assistant » IA comme annotateur. L'énoncé autorise l'IA, mais il vaut mieux l'écrire clairement plutôt que le taire.
*Vigilance :* ne pas publier `data/raw` ni les bases ; l'e-mail personnel est dans les métadonnées git. Aucune capture du dashboard n'existe : à produire.

---

## 5. Quatre dashboards, quatre sujets
*BUT 3 · Dataviz*

**FR**
- **Bitcoin (Power BI) :** 281 805 relevés toutes les 15 minutes de 2018 à 2025, trois pages (chiffres clés, dynamique du marché, risque et volatilité).
- **Insertion professionnelle des masters (Power BI) :** données ouvertes du ministère, deux pages (indicateurs, détail).
- **RATP 2020 (Streamlit) :** 371 stations, trois pages dont une carte interactive avec géocodage.
- **NBA (captures) :** comparaison d'équipes avec KPI (victoires, défaites, ratio) et carte.
- **Limites :** aucun rapport écrit ni conclusion dans les dossiers, donc cette fiche présente des réalisations visuelles, pas des résultats.

**EN**
- **Bitcoin (Power BI):** 281,805 readings every 15 minutes from 2018 to 2025, three pages (key figures, market dynamics, risk and volatility).
- **Master graduates' employment (Power BI):** open ministry data, two pages (indicators, detail).
- **RATP 2020 (Streamlit):** 371 stations, three pages including an interactive map with geocoding.
- **NBA (screenshots):** team comparison with KPIs (wins, losses, ratio) and a map.
- **Limits:** no written report or conclusions in the folders, so this card shows built dashboards, not findings.

*Sources :* `Archives/BUT 3/DataVIZ/` (Dashboard PBI, Projet/Dashboard-RATP, `nba_dashboard1.JPG` et `2.JPG`).
*Vigilance :* noms et logos NBA (marque) ; ne jamais utiliser CV.py, pdp.jpeg, IMG_1239.JPG du même dossier ; Bitcoin = pas un conseil financier.

---

## 6. Deep learning : des vins aux images
*BUT 3 · projet en équipe*

**FR**
- **Étude 1 :** prédire la note de 4 898 vins blancs à partir de 11 mesures physico-chimiques. Un réseau simple fait une erreur moyenne (MAE) de 0,56 ; le meilleur modèle (deux couches avec Dropout) descend à 0,53.
- **Étude 2 :** reconnaître 10 types d'images (CIFAR-10). Un réseau simple atteint 39 % de bonnes réponses, un réseau convolutif 76 %, et 78 % avec augmentation des données.
- **Limites :** gain modéré sur les vins (notes subjectives, concentrées sur 5 et 6) ; chats, chiens et oiseaux restent les plus confondus.

**EN**
- **Study 1:** predict the quality score of 4,898 white wines from 11 physico-chemical measures. A simple network has a mean absolute error (MAE) of 0.56; the best model (two layers with Dropout) reaches 0.53.
- **Study 2:** recognise 10 image classes (CIFAR-10). A simple network scores 39% accuracy, a convolutional network 76%, and 78% with data augmentation.
- **Limits:** modest gain on wines (subjective scores clustered around 5 and 6); cats, dogs and birds remain the most confused.

*Sources :* `Archives/BUT 3/SAE/Apprentissage pour l'IA/Projet/` (Etude1 p. 3–5, 8 ; Etude2 p. 4–5, 8, 10).
*Vigilance :* le 0,56 est la baseline, pas le meilleur modèle ; noms des coéquipiers en couverture.

---

## 7. Création · Un film conceptuel pour Spotify
*Projet personnel indépendant · octobre 2026 · non commandité*

**FR** — Film de 48 secondes (1080p) imaginé comme un panorama des fonctionnalités d'un service de musique, avec voix off française générée par synthèse vocale. Scènes construites en code (HTML/Canvas) rendues localement, mixage son, puis contrôles qualité : transcription des prises, décodage complet, niveau sonore mesuré à −16,3 LUFS. Voix, musique, formes et textes sont synthétiques ou originaux, et aucun audio n'a quitté mon ordinateur.
*Limites :* mixage final non écouté sur plusieurs supports ; nom et logo Spotify = marque tierce, la mention « Film conceptuel indépendant · Non commandité » reste visible.

**EN** — A 48-second (1080p) film imagined as a tour of a music service's features, with a French voice-over generated by speech synthesis. Scenes are built in code (HTML/Canvas) and rendered locally, then sound mixing and quality checks: take transcription, full decode, loudness measured at −16.3 LUFS. Voice, music, shapes and text are synthetic or original, and no audio left my computer.
*Limits:* final mix not yet checked on multiple devices; the Spotify name and logo are third-party marks, so the "independent concept film, not commissioned" notice stays visible.

*Sources :* `Perso/Mavena/spotify-motion-v3/outputs/` (QA.md, poster.jpg, Spotify-V3-Voix-C.mp4).

---

## 8. Création · Mazda RX-8 en 3D — projet en cours
*Projet personnel · Blender · non terminé*

**FR** — Modélisation et mise en mouvement d'une RX-8 dans Blender : modèle suivi par 112 points de contrôle, moteur rotatif schématique de 75 pièces, film d'essai de 29,5 s. Le modèle n'est pas encore validé et le film est loin du résultat voulu : je le présente comme un chantier ouvert, pas comme un produit fini.
*Limites droits :* marque Mazda et pneus Bridgestone visibles ; licence du modèle de base à vérifier avant toute publication. Aucune image du dossier Référence/.

**EN** — Modelling and animating an RX-8 in Blender: a model tracked through 112 control points, a schematic rotary engine of 75 parts, a 29.5-second test film. The model is not validated yet and the film is far from the intended result: I present it as work in progress, not a finished product.
*Rights:* Mazda branding and Bridgestone tyres are visible; the base model's licence must be checked before any publication. No image from the Référence/ folder.

*Sources :* `Perso/Motion-RX-8/README.md`, `Motion/Rendus/RX8_Studio_Preparation_Video.png`.

---

## Visuels à préparer (rien n'est copié pour l'instant)
| Projet | Visuel | État |
|---|---|---|
| PSG | figures du PDF p. 6, 9, 13 (sans les pages avec noms de joueurs) | à extraire |
| Villes | captures du rapport p. 4–8 ou vidéo .mov | à extraire |
| Superstore | diapos 7 et 14, recadrées sans pied de page | à extraire |
| Steam | dashboard Streamlit | à capturer (relancer l'app) |
| Dashboards | `nba_dashboard2.JPG`, maquettes Bitcoin | existent |
| Deep learning | courbes et matrice de confusion du PDF | à extraire |
| Spotify | `poster.jpg`, 10 images de contrôle | existent |
| RX-8 | `RX8_Studio_Preparation_Video.png` | existe |

## Parcours (section à part) — Alternance, M1 (octobre 2026 → décembre 2026, formalisation des missions)
**Employeur :** ITME, entité du Groupement Mousquetaires — DRH Service d'Appui (DRH SA).
**Employer:** ITME, a Groupement Mousquetaires entity — HR Department, Support Services (DRH SA).

Source : capture de la fiche de missions fournie par toi (rédigée côté tuteur entreprise). Je ne reprends que les missions, sans résultat ni chiffre, puisqu'aucun n'est donné.

**FR — Objectif de l'année :** développer mes compétences en systèmes d'information et en data au service de la transformation digitale de la fonction RH : qualité des données, automatisation des reportings, déploiement d'outils décisionnels.
- **Déploiement d'un nouvel outil de BI :** supports de communication et de formation, gestion des tickets utilisateurs, recueil des besoins, webinaires de formation, requêtes modèles, pages personnalisées, enquête de satisfaction, refonte du design du bilan social, migration des requêtes de l'ancien outil.
- **Déclarations sociales obligatoires :** mise à jour, fiabilisation et automatisation (DARES, BDESE, index égalité H/F, bilan social).
- **Reportings :** contribution aux reportings réglementaires et internes.
- **Campagnes CSRD :** recueil du besoin, appropriation de la documentation légale, propositions de règles d'automatisation et d'harmonisation des calculs entre pays, sécurisation et accessibilité des données, coordination avec les équipes IT.
- **Communauté et marque employeur :** animation de la communauté des contrôleurs de gestion sociale, affiches de campagne.

**EN — Goal for the year:** build skills in information systems and data supporting the digital transformation of the HR function: data quality, reporting automation, decision-tool deployment.
- **Rollout of a new BI tool:** communication and training material, user ticket handling, needs gathering, training webinars, template queries, custom pages, satisfaction survey, redesign of the social report, migration of queries from the old tool.
- **Mandatory social filings:** updating, securing and automating (DARES, BDESE, gender equality index, social report).
- **Reporting:** contribution to regulatory and internal reporting.
- **CSRD campaigns:** needs gathering, working through the legal documentation, proposing automation and cross-country calculation rules, securing and easing data access, working with IT teams.
- **Community and employer brand:** running the social management control community, campaign posters.

*À ne pas écrire sans ton accord :* « constituer une base de données et extraire avec l'IA » (ligne de la fiche) et tout résultat chiffré. Employeur : nommé (ITME, Groupement Mousquetaires, DRH SA) ; ne pas utiliser de logo du groupe, seulement le nom en texte.

## Décisions prises
- Lien des villes : https://comparateur-villes.streamlit.app/ → **public, vérifié dans Chrome le 25 nov. 2026**. Captures Comparaison et Logement dans `visuels/`.
- Steam : mention de l'assistant IA incluse (fiche 4).
- Captures : recadrage des noms de coéquipiers.
- NBA : les données sont dans `Archives/BUT 2/SID/Données NBA/` (13 fichiers CSV, dont play_by_play, game_info, team_history, et un modèle sémantique). Le .pbix du dashboard n'y est pas : il ne reste que les captures `nba_dashboard1/2.JPG` du dossier DataVIZ. La fiche 5 présente donc NBA comme « dashboard construit sur la base historique NBA (BUT 2) », sans autre chiffre que ceux lus sur les captures.

## Questions encore ouvertes
1. ~~Nom de l'employeur~~ : fourni (ITME / Groupement Mousquetaires / DRH SA). À confirmer : formulation exacte souhaitée sur le site (ex. « ITME · Groupement Mousquetaires »).
2. ~~Lien des villes~~ : vérifié, public.
