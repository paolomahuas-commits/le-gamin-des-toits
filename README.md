Le gamin des toits

Jeu de plateforme en un seul fichier (index.html). Mode a deux en ligne par code, sans compte.

Piece piegee (dossier piece-piegee/)

Second jeu, independant du premier : plateforme piegee en soixante petites pieces closes, avec un pion sans visage.
- core.js : moteur ; niveaux.js : les douze chapitres (sans acces a la page, donc testables avec node)
- art.js : dessins ; son.js : bruitages et musique originale ; app.js : boucle, commandes, menus
- Confort : conseil par piece (AIDES dans niveaux.js) et reglages (REGL dans app.js : vitesse, dangers, traces, secousses, sons)
- Verification : node piece-piegee/tests/verif.js (un robot prouve que chaque piece est franchissable)
