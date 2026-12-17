/* Contenu commun aux quatre maquettes. Tout est réel (repris des fiches projets validées).
   Chaque maquette charge ce fichier avec <script src="contenu.js"></script> et lit window.CONTENU. */
window.CONTENU = {
  personne: {
    nom: "Justin Walme",
    accroche: "Je rends les données lisibles, pour que les équipes décident mieux.",
    presentation: "Étudiant en Master Management des Systèmes d'Information et des Données (MSID) à l'EMLV, alternant contrôleur de gestion sociale, axé data et IA, chez ITME au sein du Groupement Les Mousquetaires. Après un BUT Science des données, je relie la technique à la décision : nettoyer, structurer, mesurer, visualiser, puis expliquer.",
    vise: "Analyste people analytics, contrôleur de gestion sociale data ou consultant BI RH (SIRH décisionnel).",
    photo: "../../Image/justin-portrait-2026.jpg",
    cv: "../../document/CV_Justin_WALME.pdf",
    cvEn: "../../document/CV_Justin_WALME_Anglais.pdf",
    langues: "Français, anglais",
    passions: [
      { nom: "Sneakers", texte: "Le design, la culture et le souci du détail." },
      { nom: "Tennis et salle", texte: "La régularité et le dépassement de soi." },
      { nom: "Voyages & photo", texte: "Changer d'environnement et de point de vue." }
    ]
  },

  /* Parcours, du plus ancien au plus récent (c'est une vraie séquence). */
  parcours: [
    { quand: "Jusqu'en 2026", ou: "IUT Paris Rives de Seine", quoi: "BUT Science des données", detail: "Statistiques, programmation, bases de données, visualisation." },
    { quand: "2024 à 2026", ou: "IMMO Mousquetaires", quoi: "Alternance Business Intelligence", detail: "Tableaux de bord Power BI, flux ETL Power Query, modélisation de données, indicateurs en DAX." },
    { quand: "Depuis septembre 2026", ou: "EMLV", quoi: "Master MSID", detail: "Management des systèmes d'information et des données." },
    { quand: "Depuis septembre 2026", ou: "ITME, Groupement Mousquetaires, DRH Service d'appui", quoi: "Alternance contrôle de gestion sociale", detail: "Axé data et IA : déploiement d'un nouvel outil de BI, déclarations sociales, reportings, campagnes CSRD." }
  ],

  competences: [
    { groupe: "Business intelligence", outils: ["Power BI", "Power Query", "DAX", "Tableau", "Modélisation"] },
    { groupe: "Code et données", outils: ["Python", "pandas", "SQL", "R", "Streamlit", "SQLite"] },
    { groupe: "Pilotage et métier", outils: ["Recueil du besoin", "Formation des utilisateurs", "Reporting réglementaire", "Restitution orale"] }
  ],

  /* Projets. "chiffre" = le chiffre le plus parlant, toujours vrai. "image" = visuel existant (peut être null). */
  projets: [
    {
      id: "clubs", titre: "Ce qui fait performer un club sur les réseaux", cadre: "BUT 3, en équipe", date: "Mai 2026",
      outils: ["Python", "pandas", "Power BI"],
      probleme: "Qu'est-ce qui fait surperformer une publication de club de football sur TikTok, Instagram et X ?",
      fait: "J'ai nettoyé et croisé 11 140 publications de quatre clubs européens, modélisé le tout dans Power BI, comparé plateformes, formats et jours, puis formulé neuf recommandations.",
      resultat: "Sur TikTok, l'engagement atteint 10,5 % contre environ 3,6 % sur X et Instagram. La vidéo (9,5 %) devance largement l'image (3,1 %) et le texte (1,3 %).",
      limite: "Engagement calculable sur 29 % des publications seulement, sur trois mois.",
      chiffre: { valeur: 10.5, affiche: "10,5 %", legende: "d'engagement sur TikTok" },
      serie: [ { label: "TikTok", v: 10.5 }, { label: "X", v: 3.6 }, { label: "Instagram", v: 3.6 } ],
      image: null
    },
    {
      id: "superstore", titre: "Où se perd la marge d'un distributeur", cadre: "Master 1 EMLV, en équipe", date: "2026",
      outils: ["Tableau", "Prévision", "Clustering"],
      probleme: "Tirer des enseignements des commandes d'un distributeur (2017 à 2020), anticiper 2021 et recommander des actions chiffrées.",
      fait: "J'ai exploré 9 994 lignes de commandes dans Tableau, mesuré l'effet des remises, prévu 2021 et segmenté les clients.",
      resultat: "2,30 M$ de ventes pour 286 k$ de profit. Les ventes remisées à plus de 20 % perdent 135 384 $, près de la moitié du profit.",
      limite: "Corrélation n'est pas causalité (R² = 0,23).",
      chiffre: { valeur: 135384, affiche: "135 384 $", legende: "perdus sur les remises de plus de 20 %" },
      serie: [ { label: "Profit total", v: 286 }, { label: "Perdu par les remises", v: 135 } ],
      image: null
    },
    {
      id: "villes", titre: "Comparer deux villes en un clic", cadre: "BUT 3, en équipe", date: "2026",
      outils: ["Python", "Streamlit", "Open data"],
      probleme: "Permettre à quelqu'un qui n'est pas expert de comparer deux villes françaises de plus de 20 000 habitants.",
      fait: "J'ai collecté et nettoyé cinq sources ouvertes (INSEE, Open-Meteo, DVF), puis construit une application Streamlit de quatre pages avec un filtre global.",
      resultat: "Une application en ligne, avec mode d'emploi et démo vidéo.",
      limite: "Une seule année (2024), deux villes à la fois.",
      lien: "https://comparateur-villes.streamlit.app/",
      chiffre: { valeur: 5, affiche: "5", legende: "sources ouvertes réunies" },
      image: null
    },
    {
      id: "steam", titre: "Ce que pensent les utilisateurs de Blender, Krita et Aseprite", cadre: "Master 1 EMLV, seul", date: "Novembre 2026",
      outils: ["API Steam", "SQLite", "pandas", "Streamlit"],
      probleme: "Que recommandent les utilisateurs de trois logiciels créatifs, et de quoi parlent leurs avis ?",
      fait: "Collecte via l'API Steam, base SQLite, comparaison de deux méthodes d'analyse de sentiment, classement en neuf thèmes et tableau de bord de sept pages.",
      resultat: "96,4 % des 360 avis recommandent le logiciel. L'analyse VADER s'accorde avec Steam dans 71,3 % des cas, contre 53,8 % pour une méthode naïve.",
      limite: "Très peu d'avis négatifs (13).",
      chiffre: { valeur: 96.4, affiche: "96,4 %", legende: "des avis recommandent le logiciel" },
      serie: [ { label: "VADER", v: 71.3 }, { label: "Méthode naïve", v: 53.8 } ],
      image: null
    },
    {
      id: "dashboards", titre: "Quatre dashboards, quatre sujets", cadre: "BUT 3, dataviz", date: "2025 à 2026",
      outils: ["Power BI", "Streamlit"],
      probleme: "Montrer qu'un même savoir-faire s'adapte à des sujets très différents.",
      fait: "Bitcoin (relevés toutes les 15 minutes de 2018 à 2025), insertion des diplômés de master, 371 stations RATP avec carte interactive, comparaison d'équipes NBA.",
      resultat: "Quatre tableaux de bord livrés.",
      limite: "Ce sont des réalisations visuelles, sans conclusions écrites.",
      chiffre: { valeur: 281805, affiche: "281 805", legende: "relevés Bitcoin traités" },
      image: "../../Image/BTC page 1.png", images: ["../../Image/BTC page 1.png", "../../Image/nba_dashboard2.JPG", "../../Image/Inser pro page 1.png", "../../Image/SNCF-p1.jpeg"]
    },
    {
      id: "deep", titre: "Deep learning, des vins aux images", cadre: "BUT 3, en équipe", date: "2026",
      outils: ["Python", "Keras"],
      probleme: "Prédire la note de vins blancs, puis reconnaître dix types d'images.",
      fait: "Comparé des réseaux simples, avec Dropout, puis convolutifs, avec et sans augmentation des données.",
      resultat: "Sur les images, on passe de 39 % de bonnes réponses avec un réseau simple à 76 % avec un réseau convolutif, puis 78 % avec augmentation.",
      limite: "Chats, chiens et oiseaux restent les plus confondus.",
      chiffre: { valeur: 78, affiche: "78 %", legende: "de bonnes réponses sur CIFAR-10" },
      serie: [ { label: "Réseau simple", v: 39 }, { label: "Convolutif", v: 76 }, { label: "Avec augmentation", v: 78 } ],
      image: null
    }
  ],

  creation: {
    titre: "Un film conceptuel de 48 secondes",
    texte: "Projet personnel non commandité : un film motion construit en code (HTML et Canvas), avec voix off de synthèse, mixage et contrôles qualité."
  },

  contact: {
    phrase: "Un projet, une question ? Écrivez-moi.",
    email: "walmejustin@gmail.com",
    linkedin: "https://www.linkedin.com/in/justin-walme-4ab0a62b7"
  }
};

/* Pages de détail (projet.html?id=...). Chaque chiffre vient des fiches sourcées de l'ancienne refonte
   (Refonte/contenu/projets.md, commit 8bc1b12) : rien n'est inventé. */
window.CONTENU.details = {
  clubs: {
    contexte: "Audit des comptes de quatre clubs européens (PSG, Inter, Bayern, Manchester United), de janvier à mars 2026.",
    etapes: [
      "Nettoyé et croisé 11 140 publications avec Python et pandas.",
      "Modélisé l'ensemble dans Power BI.",
      "Comparé plateformes, formats, jours, durées et thèmes.",
      "Formulé neuf recommandations."
    ],
    chiffres: [
      { affiche: "11 140", legende: "publications analysées" },
      { affiche: "10,5 %", legende: "d'engagement sur TikTok" },
      { affiche: "9,5 %", legende: "d'engagement pour la vidéo" },
      { affiche: "+65 %", legende: "pour les collaborations du PSG sur Instagram" }
    ],
    resultats: [
      "Sur TikTok, l'engagement atteint 10,5 % contre environ 3,6 % sur X et Instagram.",
      "La vidéo (9,5 %) devance largement l'image (3,1 %) et le texte (1,3 %).",
      "Sur Instagram, les publications du PSG en collaboration ont un engagement médian de 85 564, contre 51 940 sans collaboration."
    ],
    limites: [
      "Le taux d'engagement n'est calculable que sur 3 237 publications sur 11 140 (29 %).",
      "Trois mois de données seulement.",
      "L'effet collaboration ne concerne que le PSG sur Instagram."
    ],
    visuels: []
  },
  superstore: {
    contexte: "Mission d'analyse sur le jeu de données pédagogique d'un distributeur, commandes de 2017 à 2020.",
    etapes: [
      "Exploré 9 994 lignes (5 009 commandes) dans Tableau.",
      "Identifié les sous-catégories déficitaires et mesuré l'effet des remises.",
      "Prévu les ventes de 2021.",
      "Segmenté les clients en groupes et construit un tableau de bord interactif."
    ],
    chiffres: [
      { affiche: "2,30 M$", legende: "de ventes" },
      { affiche: "286 k$", legende: "de profit, soit 12,5 % de marge" },
      { affiche: "135 384 $", legende: "perdus sur les remises de plus de 20 %" },
      { affiche: "3", legende: "recommandations chiffrées" }
    ],
    resultats: [
      "Les ventes remisées à plus de 20 % perdent 135 384 $, près de la moitié du profit.",
      "Trois recommandations, de 22 k$ à 135 k$ de gain estimé chacune.",
      "Les gains ne s'additionnent pas : la fourchette réaliste est de 98 à 135 k$."
    ],
    limites: [
      "Corrélation n'est pas causalité (R² = 0,23).",
      "La prévision a des intervalles larges."
    ],
    visuels: []
  },
  villes: {
    contexte: "Outil d'aide à la décision pour quelqu'un qui n'est pas expert : comparer deux villes françaises de plus de 20 000 habitants.",
    etapes: [
      "Collecté et nettoyé cinq sources ouvertes : équipements (INSEE), météo (Open-Meteo), logement (DVF), emploi (INSEE) et population.",
      "Construit des tables prêtes à l'analyse.",
      "Développé une application Streamlit de quatre pages (équipements, météo, logement, emploi) avec un filtre global.",
      "Rédigé un mode d'emploi et tourné une démo vidéo."
    ],
    chiffres: [
      { affiche: "5", legende: "sources ouvertes réunies" },
      { affiche: "4", legende: "pages dans l'application" }
    ],
    resultats: [
      "Une application en ligne, accompagnée d'un mode d'emploi et d'une démo vidéo."
    ],
    limites: [
      "Une seule année (2024) et deux villes à la fois.",
      "Des agrégations approximatives.",
      "Les gros fichiers et les limites des API ont été les principales difficultés.",
      "Pistes : un score global, le transport, la sécurité."
    ],
    visuels: [
      { src: "../../Image/projets/villes-comparaison.jpg", alt: "Application de comparaison de villes : page Comparaison, Abbeville face à Agde" },
      { src: "../../Image/projets/villes-logement.jpg", alt: "Application de comparaison de villes : page Logement, évolution du prix au mètre carré" }
    ]
  },
  steam: {
    contexte: "Projet fil rouge du cours de Python, réalisé seul en novembre 2026.",
    etapes: [
      "Collecté les avis via l'API Steam et les ai stockés dans une base SQLite.",
      "Analysé les données avec pandas.",
      "Comparé deux méthodes d'analyse de sentiment (VADER et une méthode naïve).",
      "Classé les avis en neuf thèmes.",
      "Construit un tableau de bord Streamlit de sept pages, avec des tests automatiques."
    ],
    chiffres: [
      { affiche: "360", legende: "avis, 120 par logiciel" },
      { affiche: "96,4 %", legende: "des avis recommandent le logiciel" },
      { affiche: "71,3 %", legende: "d'accord entre VADER et Steam" },
      { affiche: "9", legende: "thèmes de discussion" }
    ],
    resultats: [
      "Sur l'échantillon de soutenance, 96,4 % des avis recommandent le logiciel.",
      "L'analyse VADER s'accorde avec la recommandation Steam dans 71,3 % des cas, contre 53,8 % pour une méthode naïve."
    ],
    limites: [
      "Très peu d'avis négatifs (13).",
      "Les thèmes viennent de règles lexicales.",
      "Les périodes couvertes diffèrent selon le logiciel.",
      "J'ai utilisé un assistant IA comme aide au développement et comme second lecteur lors de l'audit des thèmes, en vérifiant et en expliquant chaque ligne."
    ],
    visuels: []
  },
  dashboards: {
    contexte: "Quatre tableaux de bord réalisés en dataviz, sur des sujets volontairement différents.",
    etapes: [
      "Bitcoin (Power BI) : 281 805 relevés toutes les 15 minutes de 2018 à 2025, trois pages (chiffres clés, dynamique du marché, risque et volatilité).",
      "Insertion professionnelle des diplômés de master (Power BI) : données ouvertes du ministère, deux pages (indicateurs, détail par discipline).",
      "RATP 2020 (Streamlit) : 371 stations, trois pages dont une carte interactive avec géocodage.",
      "NBA (Power BI) : comparaison d'équipes avec indicateurs (victoires, défaites, ratio) et carte, sur la base historique de la NBA."
    ],
    chiffres: [
      { affiche: "281 805", legende: "relevés Bitcoin traités" },
      { affiche: "371", legende: "stations RATP cartographiées" },
      { affiche: "4", legende: "tableaux de bord" }
    ],
    resultats: [
      "Quatre tableaux de bord livrés, chacun pensé pour son sujet."
    ],
    limites: [
      "Ce sont des réalisations visuelles : aucun rapport écrit ni conclusion ne les accompagne.",
      "Le tableau de bord Bitcoin n'est pas un conseil financier."
    ],
    visuels: [
      { src: "../../Image/projets/bitcoin-1.jpg", alt: "Tableau de bord Bitcoin, page Chiffres clés" },
      { src: "../../Image/projets/bitcoin-3.jpg", alt: "Tableau de bord Bitcoin, page Risque et volatilité" },
      { src: "../../Image/projets/insertion-1.jpg", alt: "Tableau de bord Insertion professionnelle post master, page Chiffres clés" },
      { src: "../../Image/projets/insertion-2.jpg", alt: "Tableau de bord Insertion professionnelle post master, détail par discipline" },
      { src: "../../Image/projets/nba-1.jpg", alt: "Tableau de bord NBA, analyse des équipes et carte des ratios victoires sur défaites" },
      { src: "../../Image/projets/nba-2.jpg", alt: "Tableau de bord NBA, comparaison de deux équipes" }
    ]
  },
  deep: {
    contexte: "Deux études d'apprentissage profond menées en équipe avec Keras.",
    etapes: [
      "Étude 1 : prédire la note de 4 898 vins blancs à partir de 11 mesures physico-chimiques.",
      "Étude 2 : reconnaître dix types d'images (CIFAR-10).",
      "Comparé des réseaux simples, avec Dropout, puis convolutifs, avec et sans augmentation des données."
    ],
    chiffres: [
      { affiche: "0,53", legende: "d'erreur moyenne sur les vins (contre 0,56)" },
      { affiche: "39 %", legende: "de bonnes réponses, réseau simple" },
      { affiche: "78 %", legende: "de bonnes réponses, réseau convolutif avec augmentation" }
    ],
    resultats: [
      "Sur les vins, un réseau simple fait une erreur moyenne (MAE) de 0,56 ; le meilleur modèle, deux couches avec Dropout, descend à 0,53.",
      "Sur les images, on passe de 39 % de bonnes réponses avec un réseau simple à 76 % avec un réseau convolutif, puis 78 % avec augmentation des données."
    ],
    limites: [
      "Gain modéré sur les vins : les notes sont subjectives et concentrées sur 5 et 6.",
      "Chats, chiens et oiseaux restent les plus confondus."
    ],
    visuels: []
  }
};
