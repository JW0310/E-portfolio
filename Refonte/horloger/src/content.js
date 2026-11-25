// Source unique du contenu FR / EN. Tiré de Refonte/contenu/projets.md (validé).
// La scène 3D, la version lecture et le mobile lisent tous ce fichier.

export const ui = {
  fr: {
    role: 'Data analyst en formation',
    plan: 'Plan',
    reading: 'Version lecture',
    immersive: 'Version 3D',
    sound: 'Son',
    open: 'Ouvrir la fiche',
    close: 'Fermer',
    scroll: 'Faites défiler pour assembler',
    problem: 'Problème',
    did: 'Ce que j’ai fait',
    result: 'Résultat',
    limits: 'Limites',
    link: 'Voir en ligne',
    vitrine: 'Voir la vitrine : mes créations',
    replay: 'Revoir l’assemblage',
    loading: 'Préparation de l’atelier…',
    vitrineLabel: 'Vitrine · Création',
    vitrineTitle: 'Hors de l’établi',
    vitrineText: 'Dans la vitrine de l’atelier, deux projets personnels : un film conceptuel et une voiture en cours de modélisation.',
    watchFilm: 'Regarder le film',
    seeProject: 'Voir le projet',
    nogl: 'Votre navigateur n’affiche pas la 3D. Voici la version lecture.',
    skip: 'Aller au contenu',
    planTitle: 'Le plan de l’atelier',
    inProgress: 'En cours d’assemblage',
    soundOn: 'Activer le son',
    soundOff: 'Couper le son',
  },
  en: {
    role: 'Data analyst in training',
    plan: 'Map',
    reading: 'Reading version',
    immersive: '3D version',
    sound: 'Sound',
    open: 'Open the card',
    close: 'Close',
    scroll: 'Scroll to assemble',
    problem: 'Problem',
    did: 'What I did',
    result: 'Result',
    limits: 'Limits',
    link: 'See it live',
    vitrine: 'See the showcase: my creative work',
    replay: 'Watch the assembly again',
    loading: 'Setting up the workshop…',
    vitrineLabel: 'Showcase · Creative work',
    vitrineTitle: 'Off the workbench',
    vitrineText: 'In the workshop showcase, two personal projects: a concept film and a car still being modelled.',
    watchFilm: 'Watch the film',
    seeProject: 'See the project',
    nogl: 'Your browser cannot display 3D. Here is the reading version.',
    skip: 'Skip to content',
    planTitle: 'Workshop map',
    inProgress: 'Being assembled',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
  },
};

export const intro = {
  fr: {
    title: 'Justin Walmé',
    line: 'Une donnée utile se construit comme une montre : pièce par pièce, avec précision.',
  },
  en: {
    title: 'Justin Walmé',
    line: 'Useful data is built like a watch: piece by piece, with precision.',
  },
};

// Chaque étape = une pièce de la montre = une étape de la donnée = une preuve.
export const steps = [
  {
    id: 'platine',
    fr: {
      label: 'Platine · Fondations',
      title: 'Les fondations',
      text: 'BUT Science des données : statistiques, programmation, bases de données, visualisation. Tout le reste se fixe ici.',
    },
    en: {
      label: 'Mainplate · Foundations',
      title: 'The foundations',
      text: 'Bachelor in Data Science (BUT): statistics, programming, databases, visualisation. Everything else is fixed here.',
    },
  },
  {
    id: 'barillet',
    fr: {
      label: 'Barillet · Collecte',
      title: 'Collecter',
      text: 'Rassembler cinq sources ouvertes pour comparer deux villes en un clic.',
    },
    en: {
      label: 'Barrel · Collection',
      title: 'Collect',
      text: 'Bring five open data sources together to compare two cities in one click.',
    },
    project: {
      meta: { fr: 'BUT 3 · projet en équipe', en: 'BUT year 3 · team project' },
      url: 'https://comparateur-villes.streamlit.app/',
      media: [
        { src: 'media/villes-comparaison.jpg', fr: 'Page Comparaison : équipements par catégorie', en: 'Comparison page: amenities by category' },
        { src: 'media/villes-logement.jpg', fr: 'Page Logement : prix moyen au m²', en: 'Housing page: average price per m²' },
      ],
      fr: {
        title: 'Comparer deux villes françaises en un clic',
        problem: 'Permettre à quelqu’un qui n’est pas expert de comparer deux villes de plus de 20 000 habitants.',
        did: 'Collecté et nettoyé cinq sources ouvertes (équipements INSEE, météo Open-Meteo, logement DVF, emploi INSEE, population), construit des tables prêtes à l’analyse, et une application Streamlit de 4 pages (équipements, météo, logement, emploi) avec un filtre global.',
        result: 'Une application en ligne, accompagnée d’un mode d’emploi et d’une démo vidéo.',
        limits: 'Une seule année (2024), deux villes à la fois, agrégations approximatives ; les gros fichiers et les limites des API ont été les principales difficultés. Pistes : score global, transport, sécurité.',
      },
      en: {
        title: 'Compare two French cities in one click',
        problem: 'Let a non-expert compare two French cities of more than 20,000 inhabitants.',
        did: 'Collected and cleaned five open data sources (INSEE amenities, Open-Meteo weather, DVF housing, INSEE employment, population), built analysis-ready tables, and a 4-page Streamlit app (amenities, weather, housing, jobs) with a global filter.',
        result: 'A live app with a user guide and a video demo.',
        limits: 'One year only (2024), two cities at a time, approximate aggregations; large files and API limits were the main difficulties. Next: overall score, transport, safety.',
      },
    },
  },
  {
    id: 'rouage',
    fr: {
      label: 'Rouage · Analyse',
      title: 'Nettoyer et analyser',
      text: '11 140 publications de quatre clubs, triées et comparées. La vidéo engage trois fois plus que l’image.',
    },
    en: {
      label: 'Gear train · Analysis',
      title: 'Clean and analyse',
      text: '11,140 posts from four clubs, cleaned and compared. Video engages three times more than images.',
    },
    project: {
      meta: { fr: 'BUT 3 · projet en équipe · mai 2026', en: 'BUT year 3 · team project · May 2026' },
      figures: [
        { v: '10,5 %', ven: '10.5%', fr: 'engagement TikTok', en: 'TikTok engagement' },
        { v: '9,5 %', ven: '9.5%', fr: 'vidéo', en: 'video' },
        { v: '3,1 %', ven: '3.1%', fr: 'image', en: 'image' },
        { v: '1,3 %', ven: '1.3%', fr: 'texte', en: 'text' },
      ],
      fr: {
        title: 'Ce qui fait performer un club sur les réseaux',
        problem: 'Qu’est-ce qui fait surperformer une publication de club de football sur TikTok, Instagram et X ?',
        did: 'Nettoyé et croisé 11 140 publications de 4 clubs (janvier à mars 2026) avec Python/pandas, modélisé le tout dans Power BI, comparé plateformes, formats, jours, durées et thèmes, puis formulé 9 recommandations.',
        result: 'Sur TikTok, le taux d’engagement atteint 10,5 % contre environ 3,6 % sur X et Instagram ; la vidéo (9,5 %) devance largement l’image (3,1 %) et le texte (1,3 %). Sur Instagram, les publications du PSG en collaboration ont un engagement médian de 85 564 contre 51 940 sans collaboration (+65 %).',
        limits: 'Le taux d’engagement n’est calculable que sur 3 237 publications sur 11 140 (29 %) ; trois mois seulement ; l’effet collaboration ne concerne que le PSG sur Instagram.',
      },
      en: {
        title: 'What makes a club perform on social media',
        problem: 'What makes a football club’s post outperform on TikTok, Instagram and X?',
        did: 'Cleaned and combined 11,140 posts from 4 clubs (Jan–Mar 2026) with Python/pandas, modelled them in Power BI, compared platforms, formats, days, lengths and themes, and wrote 9 recommendations.',
        result: 'TikTok engagement reaches 10.5% versus about 3.6% on X and Instagram; video (9.5%) clearly beats images (3.1%) and text (1.3%). On Instagram, PSG collaboration posts show a median engagement of 85,564 versus 51,940 without (+65%).',
        limits: 'Engagement rate can only be computed for 3,237 of 11,140 posts (29%); only three months; the collaboration effect covers PSG on Instagram only.',
      },
    },
  },
  {
    id: 'echappement',
    fr: {
      label: 'Échappement · Classement',
      title: 'Classer et mesurer',
      text: 'Lire des avis d’utilisateurs et vérifier qu’un outil automatique les classe juste : 71 % d’accord, contre 54 % pour une méthode naïve.',
    },
    en: {
      label: 'Escapement · Classification',
      title: 'Classify and measure',
      text: 'Read user reviews and check that an automatic tool classifies them right: 71% agreement, versus 54% for a naive method.',
    },
    project: {
      meta: { fr: 'Master 1 EMLV · Python · novembre 2026', en: 'Master 1 EMLV · Python · November 2026' },
      figures: [
        { v: '360', ven: '360', fr: 'avis analysés', en: 'reviews analysed' },
        { v: '96,4 %', ven: '96.4%', fr: 'recommandent', en: 'recommend' },
        { v: '71,3 %', ven: '71.3%', fr: 'accord VADER', en: 'VADER agreement' },
        { v: '53,8 %', ven: '53.8%', fr: 'méthode naïve', en: 'naive method' },
      ],
      fr: {
        title: 'Ce que pensent les utilisateurs de Blender, Krita et Aseprite',
        problem: 'Que recommandent les utilisateurs de trois logiciels créatifs sur Steam, et de quoi parlent leurs avis ?',
        did: 'Collecte via l’API Steam, base SQLite, analyse avec pandas, comparaison de deux méthodes de sentiment, classement des avis en 9 thèmes, tableau de bord Streamlit de 7 pages et tests automatiques.',
        result: 'Sur l’échantillon de soutenance (360 avis, 120 par logiciel), 96,4 % recommandent le logiciel. L’analyse de sentiment VADER s’accorde avec la recommandation Steam dans 71,3 % des cas, contre 53,8 % pour une méthode naïve.',
        limits: 'Très peu d’avis négatifs (13) ; thèmes par règles lexicales ; échantillon de périodes différentes selon le logiciel. J’ai utilisé un assistant IA comme aide au développement et comme second lecteur lors de l’audit des thèmes, en vérifiant et en expliquant chaque ligne.',
      },
      en: {
        title: 'What users think of Blender, Krita and Aseprite',
        problem: 'What do users of three creative tools recommend on Steam, and what do their reviews discuss?',
        did: 'Collected data through the Steam API, stored it in SQLite, analysed it with pandas, compared two sentiment methods, grouped reviews into 9 themes, built a 7-page Streamlit dashboard and automated tests.',
        result: 'On the defence sample (360 reviews, 120 per tool), 96.4% recommend the tool. VADER sentiment agrees with the Steam recommendation 71.3% of the time versus 53.8% for a naive method.',
        limits: 'Very few negative reviews (13); themes come from lexical rules; the periods differ per tool. I used an AI assistant as a development aid and as a second reader during the theme audit, checking and explaining every line.',
      },
    },
  },
  {
    id: 'balancier',
    fr: {
      label: 'Balancier · Modèle',
      title: 'Modéliser',
      text: 'Entraîner un modèle, c’est le régler jusqu’à ce qu’il batte juste. Images : de 39 % à 78 % de bonnes réponses.',
    },
    en: {
      label: 'Balance wheel · Model',
      title: 'Model',
      text: 'Training a model means regulating it until it beats true. Images: from 39% to 78% correct answers.',
    },
    project: {
      meta: { fr: 'BUT 3 · projet en équipe', en: 'BUT year 3 · team project' },
      figures: [
        { v: '39 %', ven: '39%', fr: 'réseau simple', en: 'simple network' },
        { v: '76 %', ven: '76%', fr: 'convolutif', en: 'convolutional' },
        { v: '78 %', ven: '78%', fr: '+ augmentation', en: '+ augmentation' },
        { v: '0,53', ven: '0.53', fr: 'MAE vins', en: 'wine MAE' },
      ],
      fr: {
        title: 'Deep learning : des vins aux images',
        problem: 'Deux études : prédire la note de 4 898 vins blancs à partir de 11 mesures physico-chimiques, puis reconnaître 10 types d’images (CIFAR-10).',
        did: 'Construit et comparé plusieurs réseaux de neurones avec Keras : réseau simple, couches Dropout, réseau convolutif, augmentation des données.',
        result: 'Vins : un réseau simple fait une erreur moyenne (MAE) de 0,56 ; le meilleur modèle (deux couches avec Dropout) descend à 0,53. Images : 39 % de bonnes réponses pour un réseau simple, 76 % pour un réseau convolutif, 78 % avec augmentation des données.',
        limits: 'Gain modéré sur les vins (notes subjectives, concentrées sur 5 et 6) ; chats, chiens et oiseaux restent les plus confondus.',
      },
      en: {
        title: 'Deep learning: from wines to images',
        problem: 'Two studies: predict the quality score of 4,898 white wines from 11 physico-chemical measures, then recognise 10 image classes (CIFAR-10).',
        did: 'Built and compared several neural networks with Keras: simple network, Dropout layers, convolutional network, data augmentation.',
        result: 'Wines: a simple network has a mean absolute error (MAE) of 0.56; the best model (two layers with Dropout) reaches 0.53. Images: 39% accuracy for a simple network, 76% for a convolutional network, 78% with data augmentation.',
        limits: 'Modest gain on wines (subjective scores clustered around 5 and 6); cats, dogs and birds remain the most confused.',
      },
    },
  },
  {
    id: 'cadran',
    fr: {
      label: 'Cadran · Restitution',
      title: 'Restituer',
      text: 'Un bon tableau de bord se lit d’un coup d’œil, comme un cadran.',
    },
    en: {
      label: 'Dial · Reporting',
      title: 'Report',
      text: 'A good dashboard reads at a glance, like a dial.',
    },
    project: {
      meta: { fr: 'BUT 3 · Dataviz', en: 'BUT year 3 · Data visualisation' },
      media: [
        { src: 'media/nba-1.jpg', fr: 'Dashboard NBA : équipes et ratio victoires/défaites', en: 'NBA dashboard: teams and win/loss ratio' },
        { src: 'media/nba-2.jpg', fr: 'Dashboard NBA : comparaison d’équipes', en: 'NBA dashboard: team comparison' },
      ],
      fr: {
        title: 'Quatre dashboards, quatre sujets',
        list: [
          ['Bitcoin (Power BI)', '281 805 relevés toutes les 15 minutes de 2018 à 2025, trois pages : chiffres clés, dynamique du marché, risque et volatilité.'],
          ['Insertion professionnelle des masters (Power BI)', 'Données ouvertes du ministère, deux pages : indicateurs et détail.'],
          ['RATP 2020 (Streamlit)', '371 stations, trois pages dont une carte interactive avec géocodage.'],
          ['NBA (Power BI)', 'Comparaison d’équipes avec indicateurs (victoires, défaites, ratio) et carte.'],
        ],
        limits: 'Aucun rapport écrit ni conclusion dans les dossiers : cette fiche présente des réalisations visuelles, pas des résultats.',
      },
      en: {
        title: 'Four dashboards, four subjects',
        list: [
          ['Bitcoin (Power BI)', '281,805 readings every 15 minutes from 2018 to 2025, three pages: key figures, market dynamics, risk and volatility.'],
          ['Master graduates’ employment (Power BI)', 'Open ministry data, two pages: indicators and detail.'],
          ['RATP 2020 (Streamlit)', '371 stations, three pages including an interactive map with geocoding.'],
          ['NBA (Power BI)', 'Team comparison with KPIs (wins, losses, ratio) and a map.'],
        ],
        limits: 'No written report or conclusions in the folders, so this card shows built dashboards, not findings.',
      },
    },
  },
  {
    id: 'aiguilles',
    fr: {
      label: 'Aiguilles · Décision',
      title: 'Décider',
      text: 'Lire, puis décider. Sur 9 994 lignes de ventes, les remises de plus de 20 % font perdre 135 384 $.',
    },
    en: {
      label: 'Hands · Decision',
      title: 'Decide',
      text: 'Read, then decide. Across 9,994 sales rows, discounts above 20% lose $135,384.',
    },
    project: {
      meta: { fr: 'Master 1 EMLV · projet en équipe', en: 'Master 1 EMLV · team project' },
      figures: [
        { v: '2,30 M$', ven: '$2.30M', fr: 'ventes', en: 'sales' },
        { v: '12,5 %', ven: '12.5%', fr: 'marge', en: 'margin' },
        { v: '−135 k$', ven: '−$135k', fr: 'remises > 20 %', en: 'discounts > 20%' },
        { v: '+98–135 k$', ven: '+$98–135k', fr: 'gain réaliste', en: 'realistic gain' },
      ],
      fr: {
        title: 'Mission Superstore : où se perd la marge ?',
        problem: 'Tirer des enseignements des commandes d’un distributeur (2017–2020), anticiper 2021 et recommander des actions chiffrées.',
        did: 'Exploré 9 994 lignes (5 009 commandes) dans Tableau, identifié des sous-catégories déficitaires, mesuré l’effet des remises, prévu 2021, segmenté en clusters et construit un tableau de bord interactif.',
        result: 'Les ventes atteignent 2,30 M$ pour 286 k$ de profit (marge 12,5 %), mais les ventes remisées à plus de 20 % perdent 135 384 $, près de la moitié du profit. Trois recommandations, entre +22 k$ et +135 k$ de gain estimé.',
        limits: 'Corrélation n’est pas causalité (R² = 0,23) ; prévision à intervalles larges ; gains non additifs (fourchette réaliste 98–135 k$).',
      },
      en: {
        title: 'Mission Superstore: where is the margin lost?',
        problem: 'Draw lessons from a retailer’s orders (2017–2020), anticipate 2021 and recommend quantified actions.',
        did: 'Explored 9,994 rows (5,009 orders) in Tableau, found loss-making sub-categories, measured the effect of discounts, forecast 2021, segmented into clusters and built an interactive dashboard.',
        result: 'Sales reach $2.30M for $286k profit (12.5% margin), yet sales discounted above 20% lose $135,384, nearly half of profit. Three recommendations, from +$22k to +$135k estimated gain.',
        limits: 'Correlation is not causation (R² = 0.23); wide forecast intervals; gains are not additive (realistic range $98–135k).',
      },
    },
  },
  {
    id: 'boitier',
    fr: {
      label: 'Boîtier · Terrain',
      title: 'Le terrain',
      text: 'Une montre doit tenir hors de l’atelier. En alternance chez ITME (Groupement Mousquetaires), à la DRH Service d’Appui : outil de BI, déclarations sociales, CSRD.',
    },
    en: {
      label: 'Case · Field',
      title: 'In the field',
      text: 'A watch must hold up outside the workshop. Work-study at ITME (Groupement Mousquetaires), HR Support Services: BI tool, social filings, CSRD.',
    },
    parcours: {
      fr: {
        title: 'Parcours',
        timeline: [
          ['BUT Science des données', 'Statistiques, programmation, bases de données, visualisation, apprentissage automatique.'],
          ['Master 1 · EMLV', 'Big data, analyse de données, Python appliqué.'],
          ['Alternance · ITME, Groupement Mousquetaires', 'DRH Service d’Appui (DRH SA).'],
        ],
        goal: 'Objectif de l’année : développer mes compétences en systèmes d’information et en data au service de la transformation digitale de la fonction RH : qualité des données, automatisation des reportings, déploiement d’outils décisionnels.',
        missions: [
          ['Déploiement d’un nouvel outil de BI', 'supports de communication et de formation, gestion des tickets utilisateurs, recueil des besoins, webinaires de formation, requêtes modèles, pages personnalisées, enquête de satisfaction, refonte du design du bilan social, migration des requêtes de l’ancien outil.'],
          ['Déclarations sociales obligatoires', 'mise à jour, fiabilisation et automatisation (DARES, BDESE, index égalité H/F, bilan social).'],
          ['Reportings', 'contribution aux reportings réglementaires et internes.'],
          ['Campagnes CSRD', 'recueil du besoin, appropriation de la documentation légale, propositions de règles d’automatisation et d’harmonisation des calculs entre pays, sécurisation et accessibilité des données, coordination avec les équipes IT.'],
          ['Communauté et marque employeur', 'animation de la communauté des contrôleurs de gestion sociale, affiches de campagne.'],
        ],
      },
      en: {
        title: 'Background',
        timeline: [
          ['Bachelor in Data Science (BUT)', 'Statistics, programming, databases, visualisation, machine learning.'],
          ['Master 1 · EMLV', 'Big data, data analytics, applied Python.'],
          ['Work-study · ITME, Groupement Mousquetaires', 'HR Department, Support Services (DRH SA).'],
        ],
        goal: 'Goal for the year: build skills in information systems and data supporting the digital transformation of the HR function: data quality, reporting automation, decision-tool deployment.',
        missions: [
          ['Rollout of a new BI tool', 'communication and training material, user ticket handling, needs gathering, training webinars, template queries, custom pages, satisfaction survey, redesign of the social report, migration of queries from the old tool.'],
          ['Mandatory social filings', 'updating, securing and automating (DARES, BDESE, gender equality index, social report).'],
          ['Reporting', 'contribution to regulatory and internal reporting.'],
          ['CSRD campaigns', 'needs gathering, working through the legal documentation, proposing automation and cross-country calculation rules, securing and easing data access, working with IT teams.'],
          ['Community and employer brand', 'running the social management control community, campaign posters.'],
        ],
      },
    },
  },
  {
    id: 'fond',
    fr: {
      label: 'Fond gravé · Contact',
      title: 'Me contacter',
      text: 'La montre est terminée. Au dos, la signature.',
    },
    en: {
      label: 'Engraved caseback · Contact',
      title: 'Get in touch',
      text: 'The watch is finished. On the back, the signature.',
    },
  },
];

export const contact = {
  email: 'walmejustin@gmail.com',
  linkedin: 'https://www.linkedin.com/in/justin-walme-4ab0a62b7',
  cv: { fr: 'docs/CV_Justin_Walme_FR.pdf', en: 'docs/CV_Justin_Walme_EN.pdf' },
};

export const vitrine = [
  {
    id: 'spotify',
    video: 'media/spotify-film.mp4',
    poster: 'media/spotify-poster.jpg',
    fr: {
      title: 'Un film conceptuel pour Spotify',
      meta: 'Film conceptuel indépendant · Non commandité',
      text: 'Film de 48 secondes (1080p) imaginé comme un panorama des fonctionnalités d’un service de musique, avec voix off française générée par synthèse vocale. Scènes construites en code (HTML/Canvas) rendues localement, mixage son, puis contrôles qualité : transcription des prises, décodage complet, niveau sonore mesuré à −16,3 LUFS. Voix, musique, formes et textes sont synthétiques ou originaux.',
    },
    en: {
      title: 'A concept film for Spotify',
      meta: 'Independent concept film · Not commissioned',
      text: 'A 48-second (1080p) film imagined as a tour of a music service’s features, with a French voice-over generated by speech synthesis. Scenes are built in code (HTML/Canvas) and rendered locally, then sound mixing and quality checks: take transcription, full decode, loudness measured at −16.3 LUFS. Voice, music, shapes and text are synthetic or original.',
    },
  },
  {
    id: 'rx8',
    image: 'media/rx8.jpg',
    wip: true,
    fr: {
      title: 'Mazda RX-8 en 3D',
      meta: 'Projet personnel · Blender',
      text: 'Modélisation et mise en mouvement d’une RX-8 dans Blender : modèle suivi par 112 points de contrôle, moteur rotatif schématique de 75 pièces, film d’essai de 29,5 s. Le modèle n’est pas encore validé et le film est loin du résultat voulu : c’est un chantier ouvert, pas un produit fini.',
    },
    en: {
      title: 'Mazda RX-8 in 3D',
      meta: 'Personal project · Blender',
      text: 'Modelling and animating an RX-8 in Blender: a model tracked through 112 control points, a schematic rotary engine of 75 parts, a 29.5-second test film. The model is not validated yet and the film is far from the intended result: it is work in progress, not a finished product.',
    },
  },
];
