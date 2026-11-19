# Mesures de fluidité et de chargement

Mesuré le 19 novembre 2026 avec `preview/perf-cdp.mjs` (Chrome pilotée par DevTools, fenêtre au premier plan, GPU actif).

Usage : `node Refonte/preview/perf-cdp.mjs <url> <dossier-captures> <arrêt>…`

**Configuration** : MacBook Apple M4, écran 120 Hz, Chrome 1440 × 810 px CSS, densité 1, serveur local `serve.py`, cache froid. Le délai de chargement va de la navigation à l’événement `load`. Chaque arrêt est mesuré sur 2,5 s, après 3,5 s de stabilisation.

| Aperçu | Chargement | Requêtes | Transfert | Arrêt | Images/s | p95 image | Pire image |
|---|---|---|---|---|---|---|---|
| Accueil | 11,3 s | 51 | 8,7 Mo | Rue | 120 | 9,3 ms | 9,4 ms |
| | | | | Entrée | 120 | 9,3 ms | 9,4 ms |
| | | | | Sources | 120 | 9,3 ms | 9,4 ms |
| | | | | Préparer | 120 | 9,3 ms | 9,4 ms |
| | | | | Relier | 120 | 9,3 ms | 9,4 ms |
| | | | | Restituer | 120 | 9,3 ms | 9,4 ms |
| Projets | 6,5 s | 46 | 12 Mo | Arrivée | 53,6 | 25,7 ms | 33,6 ms |
| | | | | Vitrine | 101,6 | 16,8 ms | 17,7 ms |
| | | | | Sas | 120 | 9,3 ms | 9,4 ms |

| Accueil, plongée et calques | 11,5 s | 67 | 26,3 Mo | Défilement continu de 30 s | 99 en moyenne | 16,8 ms | 116,7 ms (2 images au-delà de 33 ms) |

| Gare de La Défense | 10,7 s | 31 | 6,7 Mo | Défilement continu de 20 s | 120 | 9,3 ms | 9,4 ms (aucune image au-delà de 33 ms) |

**Lecture.** Sur cette machine, tout est fluide sauf l’arrivée de Projets (rue avec circulation et arbres) : environ 54 images par seconde. C’est le point de départ pour fixer un budget d’objets. Les intérieurs tiennent la cadence maximale de l’écran.

Note : deux premiers essais du défilement de la gare ont été faussés par une mise en veille de la fenêtre de test (une image de plusieurs minutes), alors que le 95e centile restait à 9,3 ms. Le troisième essai, sans veille, donne les valeurs ci-dessus.

**Limites.** Un seul ordinateur haut de gamme. Le chargement de l’Accueil (11 s à froid) est long et demande un écran d’attente ou un chargement progressif. Rien n’est mesuré sur ordinateur modeste, sur téléphone physique ni en défilement actif. Ces trois mesures restent à faire.
