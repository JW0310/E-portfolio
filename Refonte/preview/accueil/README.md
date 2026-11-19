# Accueil · Atelier du Trait

[Ouvrir l’aperçu local](http://127.0.0.1:8791/Refonte/preview/accueil/). Depuis la racine du dépôt, le serveur de prévisualisation se lance avec `python3 Refonte/motion/serve.py --port 8791`.

L’arrêt Accueil de l’Atlas ouvre la rue fictive des Calques. Le visiteur longe les façades de brique jusqu’à une placette et à la devanture bleu pétrole. La porte de l’Atelier du Trait s’ouvre au défilement. La caméra passe le seuil et se tourne vers la table lumineuse. Le trajet est réversible. Les six repères **Rue**, **Entrée**, **Sources**, **Préparer**, **Relier** et **Restituer** donnent également accès à chaque étape.

Sur la table, les calques coulissent et la ligne corail suit D-001 jusqu’au schéma. **Lire la démarche** et **Lire l’étape** donnent accès au même contenu en HTML. La dernière étape propose les liens vers les projets et le profil.

Les huit lignes de démonstration proviennent du [film de la première version](../../motion/accueil-voyage/scene/motion.mjs). Le script de l’aperçu en déduit les sept observations, le doublon, la valeur manquante et les agrégats. Les tableaux de lecture et les calques utilisent ces mêmes résultats.

[Raccord avec l’Atlas](http://127.0.0.1:8791/Refonte/#accueil). L’Atlas en direct et la rue partagent une horloge de 120 secondes dans le même onglet. Les boutons **Jour** et **Nuit** fixent l’éclairage pour l’inspection. **Cycle** reprend la phase courante. En mouvement réduit, sans WebGL ou avec l’économiseur de données, chaque arrêt dispose d’une vue fixe de jour et de nuit, avec un cadrage portrait dédié.

Les textures de bois peint et de calque ont été générées avec ImageGen d’après la maquette hybride. Les textures de brique et de pavés ont été générées avec ImageGen pour la rue des Calques puis compressées en WebP 1 024 × 1 024. Les arbres, le chêne du sol et les autres ressources partagées proviennent du pilote Projets. [Crédits de la rue](../projets/credits.html) · [Sources du chêne](../projets/assets/interior/SOURCES.md).
