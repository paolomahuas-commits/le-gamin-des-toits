Le gamin des toits

Jeu de plateforme en un seul fichier (index.html). Mode a deux en ligne par code, sans compte.

Piece piegee (dossier piece-piegee/)

Second jeu, independant du premier : plateforme piegee en vingt petites pieces closes, avec un pion sans visage.
- core.js : moteur et pieces (sans acces a la page, donc testable avec node)
- art.js : dessins ; son.js : bruitages et musique originale ; app.js : boucle, commandes, menus
- Verification : node piece-piegee/tests/verif.js (un robot prouve que chaque piece est franchissable)
