/*
 * Contenu éditorial tiré du portfolio local index.html, relu le 6 novembre 2026.
 * Sources : accueil 73–95 ; profil 154–190 ; passions 196–229 ; valeur 236–297 ;
 * compétences 305–369 ; parcours 374–443 ; projets 452–578 ; contact 586–601.
 * Les liens relatifs partent de Refonte/motion/atlas-interface/index.html.
 * Texte brut uniquement : aucune qualification, mission ITME, disponibilité,
 * mesure de résultat ou relation client n’est ajoutée. Les niveaux chiffrés
 * de compétence et les CV à actualiser ne sont pas repris dans ces écrans.
 */
'use strict';

window.ATLAS_SECTIONS = [
  {
    id: 'accueil',
    label: 'Accueil',
    eyebrow: 'Justin Walme · Business Intelligence & SI',
    title: 'Des données à une lecture utile.',
    lead: 'Je conçois des tableaux de bord Power BI, structure les données et crée des indicateurs pour aider les équipes métier à piloter leur activité.',
    items: [
      {title: 'Préparer', text: 'Nettoyer et structurer les données pour construire une base fiable.'},
      {title: 'Visualiser', text: 'Mettre en forme les indicateurs dans des rapports Power BI lisibles.'},
      {title: 'Expliquer', text: 'Relier les résultats aux questions et aux usages métier.'}
    ],
    links: [
      {label: 'Voir les projets', href: '#projets'},
      {label: 'Entrer en contact', href: 'mailto:walmejustin@gmail.com'}
    ]
  },
  {
    id: 'profil',
    label: 'Profil',
    eyebrow: 'Entre technique et usages',
    title: 'Comprendre avant de construire.',
    lead: 'Après un BUT Science des Données, je poursuis un master MSID à l’EMLV et une alternance chez ITME, au sein du Groupement Les Mousquetaires.',
    items: [
      {title: 'Le besoin', text: 'Comprendre la question métier et ce que le reporting doit permettre de lire.'},
      {title: 'La donnée', text: 'Préparer les sources, travailler leur qualité et organiser leur structure.'},
      {title: 'La restitution', text: 'Construire des indicateurs, visualiser les résultats et les expliquer.'}
    ],
    links: [
      {label: 'Lire mon profil', href: '../../../index.html#profile'},
      {label: 'Me retrouver sur LinkedIn', href: 'https://www.linkedin.com/in/justin-walme-4ab0a62b7'}
    ]
  },
  {
    id: 'passions',
    label: 'Passions',
    eyebrow: 'Au-delà des données',
    title: 'Ce qui nourrit mon regard.',
    lead: 'Des centres d’intérêt qui entretiennent ma curiosité, ma régularité et mon ouverture.',
    items: [
      {title: 'Sneakers', text: 'Le design, la culture et l’attention portée aux détails.'},
      {title: 'Sport', text: 'Le tennis et l’entraînement en salle, pour la régularité et le dépassement de soi.'},
      {title: 'Voyage', text: 'Découvrir d’autres environnements, cultures et perspectives.'}
    ],
    links: []
  },
  {
    id: 'valeur',
    label: 'Valeur',
    eyebrow: 'Ce que je peux apporter',
    title: 'Rendre les données exploitables.',
    lead: 'De la préparation des données au tableau de bord, je relie le travail technique au besoin métier.',
    items: [
      {title: 'Fiabiliser les données', text: 'Nettoyer, structurer et automatiser les traitements avec Power Query.', meta: 'Préparation · Qualité · ETL'},
      {title: 'Construire les indicateurs', text: 'Modéliser les données et créer des mesures DAX cohérentes.', meta: 'Modélisation · DAX'},
      {title: 'Donner une lecture claire', text: 'Traduire une question métier en reporting Power BI lisible.', meta: 'Visualisation · Collaboration métier'}
    ],
    links: [
      {label: 'Échanger sur votre besoin', href: 'mailto:walmejustin@gmail.com'},
      {label: 'Voir les réalisations', href: '#projets'}
    ]
  },
  {
    id: 'competences',
    label: 'Compétences',
    eyebrow: 'Outils & méthodes',
    title: 'Les outils au service du besoin.',
    lead: 'La Business Intelligence s’appuie sur la préparation, l’analyse et la restitution des données.',
    items: [
      {title: 'Business Intelligence', text: 'Tableaux de bord, modélisation, indicateurs et préparation des données.', meta: 'Power BI · Power Query · DAX · Excel'},
      {title: 'Analyse & traitement', text: 'Préparation analytique, nettoyage et contrôle de la qualité des données.', meta: 'Python · SQL · R · Langage M'},
      {title: 'Communication métier', text: 'Restitution orale, rédaction de rapports et accompagnement des utilisateurs.', meta: 'Reporting · Gestion de projet'}
    ],
    links: [
      {label: 'Voir les compétences détaillées', href: '../../../index.html#skills'},
      {label: 'Les retrouver dans les projets', href: '#projets'}
    ]
  },
  {
    id: 'parcours',
    label: 'Parcours',
    eyebrow: 'Formation & expérience',
    title: 'Apprendre et mettre en pratique.',
    lead: 'Un parcours qui fait avancer ensemble la science des données, la BI et les systèmes d’information.',
    items: [
      {title: 'BUT Science des Données', text: 'IUT Paris Rives de Seine : statistiques, ETL, modélisation, visualisation et projets en Python, R et SQL.', meta: '2023–2026'},
      {title: 'Consultant Power BI · IMMO Mousquetaires', text: 'Alternance : tableaux de bord, schémas en étoile, Power Query, DAX et collaboration métier.', meta: 'Octobre 2024–septembre 2026'},
      {title: 'Master MSID & alternance ITME', text: 'Master Management des Systèmes d’Information et des Datas à l’EMLV, en parallèle d’une alternance chez ITME.', meta: 'Depuis septembre 2026'}
    ],
    links: [
      {label: 'Voir le parcours complet', href: '../../../index.html#timeline'},
      {label: 'Profil LinkedIn', href: 'https://www.linkedin.com/in/justin-walme-4ab0a62b7'}
    ]
  },
  {
    id: 'projets',
    label: 'Projets',
    eyebrow: 'Réalisations & livrables',
    title: 'Le travail, à travers ses projets.',
    lead: 'Trois études pour regarder la préparation des données, les indicateurs et la restitution dans leur contexte.',
    items: [
      {title: 'Analyse NBA', text: 'Nettoyage, modélisation et analyse comparative des équipes et joueurs.', meta: 'Power BI · ETL · DAX'},
      {title: 'Étude des incidents SNCF', text: 'Suivi des temps de résolution, analyse des défaillances du matériel roulant et indicateurs de pilotage.', meta: 'Power BI · Excel · ETL'},
      {title: 'Insertion professionnelle', text: 'Analyse de l’emploi des diplômés, des secteurs, des rémunérations et de la poursuite d’études.', meta: 'Power BI · DAX · Visualisation'}
    ],
    links: [
      {label: 'Tous les projets et leurs détails', href: '../../../index.html#projects'},
      {label: 'Rapport du projet NBA · PDF', href: '../../../document/Rapport%20SAE%20SID.pdf'},
      {label: 'Aperçu du rapport SNCF', href: '../../../Image/SNCF-p1.jpeg'}
    ]
  },
  {
    id: 'contact',
    label: 'Contact',
    eyebrow: 'Projet ou opportunité',
    title: 'La suite commence par un échange.',
    lead: 'Échangeons autour de la data, de la Business Intelligence et des systèmes d’information.',
    items: [
      {title: 'Un projet', text: 'Présentez votre contexte, votre besoin et les questions auxquelles vous souhaitez répondre.'},
      {title: 'Une opportunité', text: 'Parlons du rôle, de l’équipe et de la place des données dans votre activité.'}
    ],
    links: [
      {label: 'walmejustin@gmail.com', href: 'mailto:walmejustin@gmail.com'},
      {label: 'LinkedIn', href: 'https://www.linkedin.com/in/justin-walme-4ab0a62b7'}
    ]
  }
];
