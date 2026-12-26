# Le gamin des toits : notice technique du projet

Jeu de plateforme troll, original, en un seul fichier (index.html, Canvas 2D). Ce fichier est lu automatiquement au début de chaque session. Il ne contient que du technique : aucune donnée personnelle ni commerciale (le dépôt GitHub est public).

## Fichiers
- /home/user/cube/index.html : le jeu (source de vérité). Copie publiée : /home/user/le-gamin-des-toits/index.html (dépôt GitHub paolomahuas-commits/le-gamin-des-toits, GitHub Pages).
- tests/verif.js : vérifications automatiques (démarrage des 57 niveaux, duo, manette/souris/clavier, corde, Forain en duo). Lancer : node tests/verif.js (code 0 = tout va bien).
- .claude/settings.json : hook qui relance tests/verif.js après chaque modification de index.html.
- manifest.webmanifest, sw.js, icon-*.png (dans le dépôt GitHub seulement) : installation sur téléphone et hors ligne, activés seulement sur github.io.

## Moteur
- Pas fixe 1/120 s, écran 960x544, case T=32, zoom Z=1.4. LEVELS[] commence à 0 ; le numéro affiché est index+1 (ROM[] donne les libellés).
- Mondes : 0-9 vieille ville, 10-19 la ville qui triche, 20-29 l'immeuble, 30-35 la foire (35 = Le Forain, boss), 36 le chantier (bonus solo, exclu du duo), 37-41 Toits-Rails, 42-46 le marais (volume 2), 47-50 le monde aquatique (3-1 à 3-4, nage avec jauge d'air), 51 = 3-5 « Le Capitaine » (boss : voilier à trois ancres puis duel), 52-56 = 3-6 à 3-10, cinq univers de design court sans mécanique (horloge, boîte à musique, boule à neige, laverie, station).
- Crochets de test : window.__G (start, skip, step, keys, L, P (getter : relire après start), mode, cam, god, stEnd, CO, coBegin...).
- Entrées : clavier, souris et manette écrivent dans les mêmes touches (bloc vers la ligne 397).

## Duo (cordée)
- CO = état du duo. Chaque joueur simule son niveau ; événements partagés via CO.evq (16 événements, renvoyés jusqu'à accusé de réception `ak`, 15 s maximum ; message de présence limité à 4096 caractères). L'hôte décide des attaques du Forain (événements f***), L.t est recalé sur celui de l'hôte.
- DUOADD (juste avant startLevel) : mécaniques réservées à la cordée, ajoutées à build() seulement quand CO.on. Événements dont le nom commence par d (dgv, dsw, dvt, dnr) traités par L.duoEv ; mis en attente (CO.dq) si le niveau n'est pas encore actif. IDEADD : surprises de gameplay valables en solo et en duo.
- Version de protocole CO_VER : à changer quand le format des messages change.

## Routine après chaque modification
1. node tests/verif.js (doit finir par "Tout est bon").
2. Copier index.html vers le dépôt GitHub et publier (artifact e160a789-68e3-415d-af74-3cbc33242622, public, titre "Le gamin des toits").
3. Commit sans identifiant de modèle ni donnée personnelle.

## Règles de conception
- Jeu original : aucun personnage, nom, texte ou musique existants.
- Pour chaque nouveau niveau ou suite du volume 2 : proposer d'abord bonus, malus, silhouettes, easter eggs, faux pièges, pièges mobiles et poursuivants ; les faux pièges doivent faire vraiment peur (effet de surprise).
- Toute nouveauté doit exister en solo ET en duo.
- Ne jamais prétendre avoir testé le son, le ressenti, une vraie manette, un vrai téléphone ou un vrai second joueur.

## Monde aquatique (47-50)
- Sources dans aqua3/ : part_a.js, part_b.js, part_c.js, ported.js, lambdas.json, levels.js ; `python3 aqua3/splice.py` réassemble index.html à partir de aqua3/index.pre_aqua.html (ne pas éditer index.html à la main pour ce monde).
- Niveaux d:'aqua', swim:true ; nage dans aqSwim, créatures AQK, init aqInit, ajout de test __G.aqAdd, décor aqBack/aqWorldBack, HUD aqHud. CO_LAST=56.
- Silhouettes : aqSil(type,x,opts) dans levels.js (2 par niveau, dessinées dans aqWorldBack). Bonus et malus : palmes, branchies, lest, trouble, courant (ajoutés à BONUSES par splice.py) ; secrets FIXED[47..50] : coquille, amphore, ancre, bouteille.
- Poissons de couloir (aqStep, a.lane) : rester 3 s au fond ou en haut déclenche une alerte puis 2 piranhas noirs en travers. Désactivables dans un test par G.L.aq.lane=false.
- Faux pièges et pièges mobiles (aqXStep/aqXDraw, dans part_b.js) : lure (perle-appât), decoy (faux banc), camo (rocher qui respire), fakesurf (fausse surface), net (filet), drift (mines dérivantes), eel (anguille). Jauge d'air : 5 bulles, 19,2 s.

## Niveau 51 : Le Capitaine (boss)
- levels.js : aqInit({boss:1}) crée a.bs ; un checkpoint virtuel (virt:true, non dessiné par aqCp), posé seulement à la chute du voilier. Le hook a.onCp(c) est appelé par respawn() pour restaurer l'état du boss (respawn reconstruit le niveau).
- part_b.js : aqBossInit, aqBossGuards (ancre 1 : hameçons et piranha ; ancre 2 : requin-marteau et filets ; ancre 3 : garde du Capitaine et mines), aqCapStep (états : nage, télégraphie, charge, étourdi, récupération, mort), aqCapHit, aqBossMine, aqBossStep, aqBossBack/Front/Hud.
- Déroulé : couper les 3 ancres dans l'ordre (contact, après 10 s passées dans la zone de l'ancre : bs.zt, constante ZN), le voilier coule, duel : le Capitaine (avec son cavalier, aqRider) charge ; mur ou mine = un galon en moins (3 galons) ; à 0 la porte s'ouvre. Sauvegardes virtuelles : cps[1] après l'ancre 1, cps[2] après l'ancre 2 (onCp restaure bs.an et les gardes de l'étape suivante), cps[0] à la chute du voilier (duel). Étapes 1 et 2 deux fois plus dures : poissons toutes les 2,3 s / 1,9 s, la moitié visant la hauteur du joueur, plus d'hameçons, second piranha, second requin-marteau, filets plus fréquents ; un poisson rase le fond (sous le joueur) toutes les 2 s tant qu'il reste des ancres à couper en dessous de la 3e (bs.tg). Le boss n'est pas synchronisé en duo (chaque joueur simule le sien).

- Cinématiques du Capitaine (aqCinDraw dans part_b.js, bs.cin) : 2,4 s au centre de l'écran, jeu figé (hook au début de update(), splice.py), à la chute du voilier (le Capitaine furieux arrive) et à sa défaite (les plantes s'écartent). À la défaite, les props entre x=54 et 62 cases sont retirés pour dégager la porte.

## Univers 3-6 à 3-10 (niveaux 52-56)
- aqua3/univ.js (décors UVB[d], matières univSolid) et aqua3/univlevels.js, assemblés par splice.py. d = horloge, boite, boule, laverie, station (liste UVN). BGC[n].uv déclenche univBack() ; univSolid dessine sols et plateformes (kind 'plat' si h<T).
- Les panneaux de ces niveaux sont à y=6,8 avec pastille sombre (splice.py). Le duo ne joue aucune animation d'introduction (coBegin passe directement en jeu).
- Niveaux de 140 cases (cinq à six points de sauvegarde, pièges cachés/tombants, rouleaux, plateformes mobiles), mélange de pièges des mondes 0-9 (sols qui s'effondrent, plateformes mobiles, piques cachés, piques qui tombent, rouleaux, porte qui fuit) et une rotation visuelle propre à chaque monde (uvSpin(kind) dans univ.js ; les touches ne changent jamais) : horloge 'perm' (rotation permanente), boîte 'jump' (rotation au saut, amplitudes 0,2 / 0,15 / 0,75 tour), boule 'surge' (rapide/doux sans prévenir), laverie 'still' (tour en boucle à l'arrêt), station 'hop' (le monde saute : L.hopY, géré dans drawWorld). prefers-reduced-motion réduit les amplitudes. Portes thématiques : uvDoor(kind) dans univ.js (horloge : tourne et tue ; boîte : couvercle qui claque ; boule : tombe comme un arbre ; laverie : roule aller-retour ; station : saute vers le joueur) ; L.door.pre() bloque l'entrée pendant l'animation. Pics thématiques : uvSpike dans univ.js (horloge : lames dorées ; boîte : croches ; boule : éclats de verre ; laverie : ciseaux ; station : isolateurs à étincelle). Test : robot au hasard fixé dans tests/verif.js (bloc 8).

- Silhouettes qui surgissent (uvScare(x,kind) dans univ.js, appelé en fin de chaque niveau de univlevels.js) : un déclencheur par niveau (52 ombre, 53 masque, 54 oeil, 55 ombre, 56 masque), plein écran 1,3 s via L.hud, sans danger, avec un accord dissonant fort (uvScareSnd). Secrets 3-6 à 3-10 (FIXED dans splice.py) : rouage (niveau 52, bonus ressort), bille (54, malus lent), valise (56, bonus porte) ; dessinés par des reps dans splice.py, listés par OBJU/REWU.

## Commandes de la manette
- Page « Commandes » (helpCmd, index.pre_aqua.html) : ligne fixe « Bouger » (stick gauche ou croix), bouton « Ajouter une case » (jusqu'à 2 cases : nom saisi au clavier, action choisie en cliquant sur la pastille, bouton de la manette capturé), « Vibration » dessous, « Enregistrer » en bas à droite. Stockage : BIND.padx = [{l,a,b}] (nom, action left/right/jump/down/restart/pause, indice de bouton), brouillon HP.draft ; lu par poll() (fonction px). Clavier inchangé. Non testé avec une vraie manette (manette simulée).

## Son
- Volume général : MASTERV=.75 (25 % plus bas que l'origine). Musiques d'ambiance du volume 2 (vNote, vKind, VBPM dans index.pre_aqua.html) : 0 néon (2-1 à 2-5), 1 marais (2-6 à 2-10), 2 aquatique (3-1 à 3-5), 3 univers (3-6 à 3-10) ; compositions originales synthétisées, gain de piste 1,125. Jamais écoutées par Claude (seulement rendues hors ligne : pas d'erreur, pas d'écrêtage).

## Animations de mort
- aqua3/death.js (inséré par splice.py) : une animation par cause, via DKK (table cause -> type) : chute 'stretch' (s'étire vers le bas, sort par le bas de l'écran), pics 'puff' (embroché puis dégonflé ; en néon et station : 'pixel'), obstacles 'slice' (tranches de pain : door, roll, boulder, crush, statue, flatroll), poisson 'gulp' (gueule qui se referme), mine/bombe/drone/boss 'launch' (propulsé hors écran), brûlure 'inflate' (rougit, gonfle, s'envole), eau 'float' (flotte face en haut), électricité 'pixel' (clignote et se désintègre en carrés), fumée 'mush' (champignon), lames/ciseaux/hameçon (t:'hook') 'cut' (coupé en deux), porte tueuse des univers (t:'book') 'book' (claquée comme un livre). Les gags (toad, mole, toast, cement, tool, sack, pot, pile) restent 'flat'.
- Habillage par monde (dkWorld, DK_SK, dkShape) : poussière, carton, plumes, confettis, feuilles, bulles, engrenages, notes, flocons, mousse, étincelles. Hooks dans splice.py : deathFx (dkInit), dkStep (dkStepX), drawDeath (dkDrawX), boucle des particules (p.sh). death.js a son propre générateur dkR pour ne pas perturber le hasard fixé des tests. Test : « Animations de mort » dans tests/verif.js. Captures : mondes/dk.js (boucle rAF pilotée à la main) et mondes/sheet.py. Jamais jugées au ressenti.

## Lianes du marais
- Vitesse tangentielle maximale d'une liane : VNW=450 (avant : 900). Portée maximale d'atterrissage depuis l'ancre : environ 297 px (avant : 586 px). En dessous de 350, la traversée 42A (11,7 cases de vide) devient impossible. Le test « Lianes » rejoue 8 traversées (42A à 46A) ; setVNW(v) est exposé dans __G pour mesurer.

## À rappeler à le concepteur (demandes différées)
- Fait : portes par monde (aqua3/doors.js).
- Volume 2 : prévoir une animation spéciale à l'arrivée dans le volume 2 (vidéo d'environ 10 secondes montrant les niveaux à venir, ou explication de l'absence de l'ancien boss). À discuter plus tard.
- Fait : fin du monde aquatique, scène vidéo 18 « boussole de marin » (objet de la famille n°3, objBegin(18) à la sortie du niveau 51, solo seulement comme les objets 15 et 16).
- Fait : fin de la station (niveau 56), scène vidéo 19 « lanterne de chef de gare » (objet de la famille n°4, objBegin(19)).
- Duel : annonce de charge 1,2 / 1,05 / 0,9 s avec piste rouge visible, suivi vertical arrêté 0,62 s avant la charge, zone de contact du Capitaine hw=178 hh=40.

## Lot de réglages (drones, Jardinier, aquatique, Capitaine, silhouettes)
- Niveau 40 : les drones démarrent seulement après la montée du mur (droneZone(...,manual) renvoie go). Le portail (41) : porte fermée 4 s (compte à rebours 3, 2, 1). Lucioles : le troll « Retour au niveau 1-1 » joue 5 s réelles dans le niveau 1 puis restaure l'état (hors duo).
- Le Jardinier : arène réduite de 25 % (x 97 à 155, porte en 156, ww 165). Escargot « drop » : disparaît en bas après sa chute (le sol manque).
- Niveaux 47-48 : cinq poissons supplémentaires en haut. Requins (49-50) : vitesses +25 %, marteau amp 3,4 et hh 20. Capitaine : x borné pendant charge, recul et étourdissement.
- Silhouettes : les cinq niveaux 52-56 en ont une, au thème du monde (52 coucou géant, 53 clown à ressort, 54 Père Noël, 55 chemise, 56 locomotive) ; durée 1,9 s, son plus fort et plus long, flash rouge, tremblement. Captures : mondes/sc.js.
- Deux secrets de plus dans le volume 1 (FIXED dans index.pre_aqua.html) : niveau 22 (index) tabouret sur la plateforme à x=47,2 (bottes ou lunettes), niveau 26 vase sur la plateforme haute à x=50,4 (écharpe ou ressort). Concepts de fonds du monde animal : mondes/zoo2.js (a2 à e2.png), à valider avant de construire 3.11 à 3.15.

## Monde animal 3-11 à 3-15 (niveaux 57 à 61)
- Sources : aqua3/bestiaire.js (mécaniques, sprites, fonds UVB, matières bsSolid, pics UVSP) et aqua3/animallevels.js ; assemblés par splice.py. Les d (potager, maison, zoo, savane, vallee) sont dans UVN (cadre des univers). CO_LAST=61. Fonds de référence : mondes/zoo2.js.
- Poursuivants : bsAnts (file de fourmis qui rejoue votre trajet avec 2 s de retard), bsCatM (chat : dort, vise, bondit en ligne droite, glisse ; inoffensif si on est à plus de 2,2 cases de haut), bsDogL (chien au piquet, laisse de R cases), bsBees (essaim qui suit avec retard), bsEleph (éléphant qui longe le sol ; sûr au-dessus de 3,6 cases).
- Pièges et décors : bsWeb (toile qui limite la vitesse, araignée après ~2 s), bsFly (papillon-ressort, rebond 860), bsCroc (plateforme-crocodile qui s'ouvre), bsMud (boue sans saut, non utilisée pour l'instant), bsGiraffe (cou-plateforme mobile), bsTurtle (tortue-plateforme), bsStomp (pied de dinosaure qui écrase), bsPlush (fausse peluche qui fait peur).
- Chaque mécanique est locale à chaque joueur (comme les pièges mobiles), donc valable en solo et en duo. Test : robot de verif.js étendu aux niveaux 52 à 61. Captures : mondes/bs.js. Pas encore faits : silhouettes, bonus/malus et easter eggs de ce monde.

## Monde animal : lot de durcissement (niveaux 57 à 61)
- Niveaux de 190 cases, nettement plus difficiles. Nouvelles mécaniques dans bestiaire.js : bsAnts avec option front (colonne de face), bsCatA (chat à bond parabolique visant votre position, marque rouge au sol), bsDogRun (chien libre en allers-retours), bsHerd (troupeau de bébés éléphants à sauter), bsShock (éléphant qui tape du pied, onde de choc au sol), bsPlush (la peluche tue quand elle est grosse), abeilles plus rapides (sp 205-210).
- Animation de mort 'maul' (death.js) pour toutes les morsures d'animaux : deux mâchoires se referment sur le gamin.
- Boules qui roulent : un dessin par monde (rollerSkin dans bestiaire.js, branché par splice.py dans drawRoller0).
- Pics du zoo retournés (capuchon doré à la pointe), fond de la savane refait (acacias en couches, montagnes, oiseaux, herbes), girafe dessinée (corps, cou courbe tacheté, tête, ossicônes).
- Silhouettes du monde animal : chat (niveau 58, sur le chemin), éléphant (60, sur le chemin), tyrannosaure (61, plateforme cachée hors chemin à x=97). uvScare(x,kind,y,h) accepte une zone verticale.
- Robot de test des niveaux 57 à 61 : saute aussi au hasard (probabilité 0,012 par pas au sol).

## Monde animal : bonus, malus, easter eggs et durcissement léger
- Secrets (FIXED dans splice.py, OBJZ/REWZ, 2 choix chacun, plateforme haute presque cachée) : 57 citrouille (ressort ou lent), 58 pelote (lunettes ou brume), 59 gamelle (bouclier ou boue), 60 os (gants ou vite), 61 oeuf (porte ou grands). Dessinés par des reps dans splice.py.
- Easter eggs : bsEgg({x,gy,k,msg}) dans bestiaire.js (coccinelle, canard, souris, chaussette, escargot), deux par niveau, message à la première approche.
- Durcissement léger : fourmis plus serrées, abeilles à 225-230, chats plus rapides à viser, crocodiles per 2,8, ondes de choc plus fréquentes, pieds de dinosaure et boules plus rapides.
- Vidéo des silhouettes : script /tmp/scr.js (non conservé) : rAF neutralisé, OfflineAudioContext injecté par __G.setAC, images par screenshot, ffmpeg.

## Portes par monde (aqua3/doors.js)
- doorSkin(d) (appelé par drawDoor via splice.py) renvoie un style par monde : vieille ville (bois, lanterne), ville qui triche (damier, point d'interrogation), immeuble (peinture, plaque de laiton, judas), foire (chapiteau, rideau rayé, ampoules), chantier (bandes jaunes et noires), néon, marais, horloge (cadran), boîte à musique (peigne), boule à neige (neige, couronne), laverie (hublot), station (lampe, signal), potager (portillon, fleurs), maison (chatière, tapis), zoo (barreaux dorés), savane (chaume), vallée (os croisés, fissures de lave). Chaque porte porte une plaque au numéro du niveau (ROM). Le monde aquatique (aqDoor), les portes à d.draw (néon, marais, chantier) et les décors d'intro gardent leur dessin propre. Variation de couleur selon lvl%3 dans certains mondes. Jamais jugé au ressenti.
- Portes : plaque au numéro du niveau et petit emblème propre à chaque niveau (doorEmblem : forme lvl%6, couleur lvl%7) sur toutes les portes, y compris monde aquatique (aqDoor) et portes à dessin propre (niveau 24, faux portes xd) via doorExtra. Le niveau 36 (lanterne), le boss 35 (aucune porte) et les miroirs mdoor ne sont pas concernés. Décors d'intro (histoires) inchangés.

## Mini-boss et portails cachés (volume 2)
- bsBoss({kind:'board'|'rex',xl,xr,gy,tx,lev:[{lx,ly,bx}],msg}) dans bestiaire.js (v2, refonte demandée par le concepteur) : 3-10 tableau des départs géant (arène x 119-131), 3-15 tyrannosaure adulte (x 169-183,5). 3 points de vie = 3 phases (L.bsb.hp ; pp()=4-hp). Le boss ne se blesse PAS en lui sautant dessus : chaque levier (lx,ly = pied du joueur sur la plateforme) lâche un contrepoids au plafond (bx) ; si le centre du boss (rex : c.x+dir*34 ; tableau : c.x) est à moins de HR (rex 112, tableau 110) quand il franchit hitY, -1 PV (étourdi 1,5 s puis rugissement). Levier réarmé après 5,5 s ; chute après 0,5 s de secousse. Un contrepoids qui rate écrase ce qui est dessous.
- Rex : attaques charge (le mur se heurte : fenêtre de tir de 1,35/1,05/0,75 s), morsure (zone y > sol-92 : la plateforme est sûre), queue (ondes au sol), pluie de roches (colonnes marquées, tombent à travers les plateformes), geysers de lave (phase 3, par parité). Tableau : lettres qui tombent (marques au sol), rails électrifiés (segments de 100 px), wagon (signal « VOIE LIBRE ? », deux wagons opposés en phase 3) ; il patrouille sur son rail en sinus (c.th). Séquences SQ[phase]. Barre de vie en haut de l'écran. Local à chaque joueur (solo et duo). Tests : bloc 10 de verif.js (robot invincible qui téléporte sur les leviers au bon moment ; joueur immobile sans invincibilité meurt). Jamais éprouvé par un vrai joueur : difficulté et ressenti à valider.
- Les screamers uvScare ne se déclenchent qu'une fois par partie et par niveau (flags['sc'+lvl+'_'+kind]). Niveau 56 : plus de pics tombants au-dessus du dernier point de sauvegarde.
- bsWarp({x,gy,tx,tgy,msg}) : portail caché (anneau violet) qui téléporte vers (tx,tgy). Trois raccourcis : 3-10 (plateforme haute x 55,7 vers x 104), 3-12 (x 27,5 vers 55), 3-14 (x 98,7 vers 121,5).
- Le robot du bloc 8 considère les niveaux 56 et 61 réussis dès l'entrée dans l'arène.

## Cohérence thématique et apparitions (lot suivant)
- Chaque univers 3-6 à 3-9 a un bondisseur à son thème (bsLeap dans bestiaire.js : horloge = aiguille d'horloge, boîte à musique = note maléfique, boule à neige = bonhomme de neige, laverie = pince à linge). Il vise votre position (marque rouge 0,8 s), bondit en arc, se repose puis rentre. Un par niveau, placé hors des autres pièges. Causes de mort : shears (aiguille, pince) ou bite (note, bonhomme).
- Le drone plongeur de chaseTrap('dive') est remplacé par un oiseau de proie dans les mondes animaux (bsDiveSkin, branché par splice.py).
- Silhouettes aquatiques (aqSil) : une seule fois par niveau et par partie (flags['aqs'+lvl+'_'+tx]). Volume 1 : APPSEEN le faisait déjà. Niveau 37 : pic tombant reculé de 4 cases (x 82) pour ne plus se déclencher dès la réapparition au point de sauvegarde 76.

## Station 3-10 : relais des dix départs ; portails cachés
- Le combat contre le tableau est remplacé (bsRelay dans bestiaire.js, niveau 56 : arène x 118-131, levier à chaque bout). Dix activations alternées (gauche, droite, ...). Chaque activation : compteur n (flags.relayN, conservé à la réapparition), mode de rotation suivant (uvSpin('multi') lit L.spinK : perm, jump, surge, still, hop, puis encore une fois à vitesse x1,4 : L.spinI), nouveaux petits pics (1 case, 5 emplacements, 1 à 4 pics, marque rouge 1 s avant), et à partir du 6e départ un second changement de pics à mi-chemin. Le tableau affiche DÉPART n/10 et le monde actif. À 10 : porte ouverte, rotation arrêtée. Le tableau géant attaquant (kind 'board' de bsBoss) n'est plus utilisé. Test : bloc 10a de verif.js.
- Portails bsWarp : l'anneau n'apparaît que lorsque le joueur est à moins d'environ 4 cases (quelques scintillements discrets sinon) ; la sortie n'est visible que de près.

## Bonus du monde animal, choix équilibrés, boss aux œufs (3-15)
- Nouveaux bonus/malus thématiques (splice.py, BONUSES + BONALIAS pour réutiliser les effets existants) : carapace (absorbe une morsure/un écrasement, une fois par niveau, effet propre), ventouse (= gants), nectar (= bottes), plumes (= ressort), malus toile (= lent), fourmiliere (= vite), rugissement (= grands). Le bouclier holographique (drones) n'est plus offert dans le monde animal.
- Règle de répartition des secrets à deux choix : environ trois quarts deux bonus ou deux malus, un quart un bonus et un malus. Monde animal : 57 nectar+lunettes, 58 toile+brume (deux malus), 59 carapace+ventouse, 60 plumes+fourmiliere (mixte), 61 rugissement+boue (deux malus). 49 (ancre) reste mixte.
- Niveau 61 : le tyrannosaure ne se blesse plus ; bsBoss({eggs:1,nx,dx}) : trois œufs à rapporter un par un du nid (droite) à la pierre (gauche), pendant qu'il rôde (mêmes attaques et phases : phase = nombre d'œufs déjà rendus ; progression conservée à la réapparition : flags.eggN). Porter un œuf raccourcit ses pauses. Les contrepoids/leviers ne servent plus à 3-15 (code conservé pour le mode lev). Test : bloc 10b de verif.js.
- Station : la silhouette du train est remplacée par un chef de gare (uvScare 'chef', niveau 56) ; plus aucun train dans le niveau (le concepteur ne veut pas de train). Tableau du relais remonté (centre à 6,4 cases au-dessus du sol). Boss aux œufs durci : pauses plus courtes (0,65/0,4/0,18 s), charges plus rapides (470/560/650), pluie de roches +1 (+1 si l'on porte un œuf), geysers dès la phase 2.
- Fin du jeu (niveau 61) : scène objet n°20, « Un œuf de géant » (objBegin(20), objScene(20), kind 20 dans objDraw : œuf tacheté, fissures, bébé qui sort la tête ; fond de vallée au crépuscule avec tyrannosaure endormi). OBJGOT.oeuf ; solo seulement, comme les scènes 15, 16, 18 et 19 ; la scène mène à l'écran de fin (stEnd, v>=15).
- Relais de la station : à chaque mort, la progression est divisée par deux (arrondi inférieur : 8 devient 4, 4 devient 2), message à la réapparition (bsRelay, flags.relayN).

## Duo des niveaux 56 et 61 (synchronisation)
- Relais de la station (bsRelay) : compteur partagé par événements dRL (n absolu), dRH (moitié perdue à la mort d'un joueur, appliquée aux deux), dRM (changement de pics à mi-chemin). Motifs de pics déterministes (RNG à graine n*977+phase*131+7) : identiques sans transmission.
- Rotations des mondes 52-56 (uvSpin) : l'hôte calcule, champs de présence rt et hy ; l'invité s'aligne. Les sauts du partenaire comptent pour l'hôte (modes jump/hop) ; mode 'still' : les deux doivent être immobiles.
- Tyrannosaure aux œufs (bsBoss eggs) : l'hôte simule le boss (cible = joueur vivant le plus proche, fonction ax) et publie un instantané JSON compact (champ bb, méthode c.snap) ; l'invité le rejoue (slaveTick) et teste les morts localement. Œufs rendus : événement dbE (n absolu). Le boss démarre dès que l'un des deux franchit tx. Si l'hôte meurt, le boss repart de zéro (nouvelle construction).
- Tests : bloc 11 de tests/verif.js (deux pages qui échangent coState et événements).
- Perte à la mort dans le relais : moitié arrondie au supérieur (5 devient 3, 6 devient 3, 1 reste 1).

## Faux pièges et poursuivants du volume 2 (aqua3/wtraps.js)
- wt({k,...}) : fonction générique, branchée par WTADD[niveau] (appelée après DG[n] dans build). Niveaux : 47 (3-1) poisson-lanterne faux, raie poursuivante, oursins faux ; 49 (3-3) méduse fausse, murène poursuivante, fausse bulle ; 52 (3-6) aiguille poursuivante, balancier faux, cloche fausse ; 54 (3-8) boule de neige poursuivante, bonhomme faux, pic de glace faux ; 55 (3-9) mousse poursuivante, hublot faux ; 58 (3-12) chat noir poursuivant, aspirateur faux ; 59 (3-13) singe poursuivant, cage fausse, lion derrière une vitre.
- Chaque joueur simule ses pièges (mort partagée par la corde). Les poursuivants se déclenchent quand px dépasse tx : ne pas les mettre au départ (le robot immobile des tests serait tué).

## Niveaux à copies 3-16 à 3-19 (indices 62 à 65, monde 'ecrans', aqua3/lanes.js et lanelevels.js)
- Principe : une seule simulation (un seul joueur P, un seul sol). L.lanes = 2, 4, 6 ou 8 écrans. drawLanes() dessine drawWorld() une fois par écran (Z, VW, VH, cam échangés temporairement ; CURLANE = écran courant). Les pièges portent s.lane / r.lane (BUILDLANE au moment de la construction) : dessinés seulement dans leur écran, mais ils tuent le joueur partout, donc toutes les copies meurent ensemble.
- lnLevel({n, ww, seed, start, amp, nmax, gap, jit, gaps}) génère les créneaux de pièges. Avant x=start tous les écrans sont identiques ; après, décalages (OFFS*amp), pièges absents de certains écrans, échange pic fixe / pic caché. Contrainte : la largeur de l'union des pièges d'un créneau reste inférieure ou égale à 4 cases (le saut maximal fait 5,8 cases, durée 0,71 s). Rollers identiques dans tous les écrans, jamais près d'un trou.
- Couleurs : LTINT (ambre 3-16, vert 3-17, bleu 3-18, rouge 3-19). Le HUD est dessiné une fois, après les écrans (CURLANE==null dans drawWorld).
- Duo : chaque joueur simule son niveau ; la corde existante agit sur le joueur principal ; la mort partagée est inchangée. CO_LAST=65. Le 3-20 (mini-boss) reste à faire.
- Test : bloc 12 de tests/verif.js (robot qui saute avant chaque zone de pièges, termine les 4 niveaux ; un pic d'un écran tue).

### Mécaniques des niveaux à copies (mise à jour)
- lnLevel choisit pour chaque créneau l'un des genres : spk (pics fixes), hs (pics cachés qui jaillissent au passage), fall (pics suspendus à une poutre commune, qui tremblent 0,35 s puis tombent quand le joueur franchit un déclencheur placé FTX cases avant, puis se posent et deviennent inoffensifs), patrol (un pic qui glisse sur le sol, mouvement cosinus piloté par L.t dans L.tick), pulse (pics à battement piloté par L.t, mortels quand out>=.5), roll (rouleau qui part de loin vers le joueur à l'approche, déclencheur à 9 cases).
- Après la phase commune (o.start), chaque écran peut changer de genre (o.pch, 0,7 pour 2 et 4 écrans, 0,4 au-delà), manquer le piège (o.pabs) ou avoir une largeur différente. Un créneau de rouleaux n'est jamais mélangé à un autre genre. 3-16 diverge dès x=100, 3-17 dès x=70.
- Poutre : Pl avec fake:true (pas de collision, sinon elle bloque le saut). Hauteur FY selon le nombre d'écrans (9, 8, 6) pour rester visible dans les petits écrans ; FTX est calculé pour que, sans réagir, on arrive sous les pics au moment où ils tombent. Si on attend, ils se posent et le passage est libre.
- Robot de test (bloc 12) : zones de pièges 'up' (patrol : élargies de zw), il attend quand des pics tremblent ou tombent, saute quand un rouleau est à moins de 2,4 cases devant. Le saut réel couvre 5,82 cases en course pleine ; la largeur d'union d'un créneau reste inférieure ou égale à 4 cases.

### Niveaux à copies : easter eggs, silhouettes, musique ; duo : réapparition ensemble et vies d'aide
- Easter eggs (o.eggs dans lanelevels.js, traités par lnLevel) : 'fake' = faux pic inoffensif (spk avec fake:true, identique aux vrais, présent dans certains écrans seulement, message à la première touche), 'idle' = immobile 7-8 s, 'back' = retour au départ après avoir dépassé x=30. Placés par freeX() à distance des créneaux et des trous. Deux par niveau.
- Silhouettes (uvScare, deux seulement dans le monde) : 3-17 kind 'moi' (le gamin en géant face caméra, yeux blancs, sourire cousu, REC et bruit), 3-19 kind 'moi2' (même figure 1,55 fois plus grande, 2,6 s, double son, secousse plus forte, silhouettes en fond). Aucune en 3-16, 3-18 ; rien prévu pour 3-20.
- Musique : vKind() renvoie 4 pour le monde 'ecrans' ; vNote branche kd==4, VBPM[4]=76 (bourdonnement, bips de moniteur plus nombreux selon L.lanes, grésillement). Le futur 3-20 de ce monde l'utilisera aussi.
- Duo, réapparition ensemble : coDied pose CO.dw ; respawn() (si CO.on et CO.dw) incrémente CO.rs, met CO.hold, CO.rw et efface le fantôme ; coFreeze libère quand le partenaire est au même niveau, vivant, avec p.rs >= CO.rs (ou après 3,5 s). rs circule dans coState/coPeers. coBegin remet rs/dw/rw à zéro. Test : bloc 11 de verif.js (celui qui réapparaît le premier attend sans bouger).
- Duo, vies d'aide : L.life2/L.life3 ne sont plus coupées par CO.on. La vie sauve seulement celui qui l'utilise (le partenaire n'est pas informé) ; une mort induite par la corde (manual) ne consomme pas de vie. Test : bloc 13.
- Duo, compteur individuel : die() n'incrémente CO.myD que si la mort ne vient pas du partenaire (CO.fromPartner faux). Le total (CO.falls) monte pour les deux. Libellé : « morts » (total) et « morts en premier » (individuel). Test dans le bloc 11 (myD 1 / 0, falls 1 / 1).

## Niveau 3-20 « Le zapping » (indice 66, aqua3/zap.js, lanes.js, lanelevels.js)
- lnZap(o) : paliers L.pals {x0,x1,n,tint,zoom,mode,nmax,amp,gap,jit,first,off}. Séquence : 1 écran (ambre, solo), 5 écrans (vert, mode four : un genre de piège par écran, 4 cases dont la dernière divisée en deux demi-écrans), 2 écrans (bleu, mix avec rouleaux), 8 écrans (rouge, fast), puis les écrans s'éteignent un par un (L.offN, « AUCUN SIGNAL »), 1 écran blanc en gros plan avec la porte. L.tick change L.lanes, L.tintNow, L.zoomNow, L.offN au passage (glitch « RECONNEXION… », sfx zap).
- Faux piège « alerte générale » (o.alert.x, L.alrt) : rouge clignotant, mur de pics balayant, ne tue pas, message « Faux positif. », flag flags.zapAl. Faux poursuivant « caméra photographe » (écran 3 du palier à 5 écrans seulement) : ne tue jamais, flash et message « Photo enregistrée. Elle est dans le dossier. » si le joueur reste immobile plus de 1,1 s.
- Easter eggs : faux pics sur certains écrans, textes d'inactivité. Aucune silhouette (deux seulement dans le monde : 3-17 et 3-19).
- Objet final n°21 « télécommande » : scène objBegin(21) (écrans qui s'éteignent un par un, portrait du gamin), appelée par finishWin pour le niveau 66 en solo. ROM étendue à '3-20'. CO_LAST=66 (duo jusqu'au 3-20).
- Test : bloc 12 de tests/verif.js inclut 66 (séquence de paliers 1,5,2,8,éteints,1 vérifiée).
- A FAIRE PLUS TARD (demande de le concepteur) : tester la manette ; refondre l'écran de réglage des commandes (remplacer le champ central par une liste préchoisie d'actions : sauter, reculer, avancer, recommencer, etc., présentée joliment). Rappel programmé (send_later).

## Écran Commandes refondu (variante A) et nouvelles actions
- Liste ACTS (aqua3/index.pre_aqua.html) : Avancer, Reculer, Pointe des pieds ; Sauter, Sauter en avançant (jr), Sauter en reculant (jl), Saut maintenu (jhi : touche maintenue 0,42 s), Saut court (jlo : jumpPressed sans maintien, donc coupé par la règle existante) ; Recommencer, Pause, Menu des niveaux, Son ; animations Grimace (grim) et Saluer (wave).
- Cases personnalisées : BIND.xs = [{s:'k'|'p', a:action, c,l (clavier) ou b (bouton manette)}], 3 par côté au maximum (XMAX). Ancien BIND.padx migré automatiquement. Enregistrement automatique (bindSave à chaque changement), bouton Enregistrer supprimé. « Ajouter une case » demande clavier ou manette, ouvre la liste (HP.menu), puis capte la touche ou le bouton. Réinitialiser et Ajouter sont sous les lignes (lignes de 32 px au lieu de 40).
- Exécution : cAct(row,down) ; clavier via écouteur keydown/keyup en capture (désactivé quand l'écran Commandes est ouvert) ; manette via détection de front dans poll().
- Animations : P.em {k,t} (durée 1,6 s grimace, 2,2 s salut ; annulée au mouvement, au saut ou à la mort), dessinées par kidShape/kidFace (option emo). Duo : champ em de coState (1 grimace, 2 salut), lu dans coGhost (G._em, G.et) et dessiné sur le partenaire.
- Test : bloc 14 de tests/verif.js.
- Non vérifié : vraie manette, ressenti, affichage mobile, duo réseau réel pour les animations.
- Reste à faire plus tard (le concepteur) : tester la manette. Idées non retenues : plein écran, capture, vibration en action.

## Retouches du 20/12 (crochet, panneau, bande-annonce, fin du tutoriel)
- Les quais : le crochet (chaseTrap type hook, paramètre k:1.5) est 50 % plus rapide (suivi, attente, avertissement, chute, remontée).
- La criée : panneau « Enfin un niveau facile. » déplacé à x=23,6.
- Bande-annonce : le plan de mort sur le pic (DS) est remplacé par un plan noir ; l'impact sonore est conservé.
- Fin du tutoriel : tutoEnd() ouvre « Comment jouer » (HP.afterTuto) ; closeHelp() repart ensuite en jeu. Un point d'exclamation et une bulle « Cliquez à droite pour régler les touches et la manette » s'affichent sur la page 1 tant que la page Commandes n'a pas été ouverte (localStorage gamin.cmdseen).
- En attente de précision (le concepteur) : « le streamer à gauche quand on prend la porte » (écharpe ? ruban ?).
- La criée : la marionnette (APPS[5], pantin) apparaît désormais à 3,4 cases derrière le joueur (fd:3.4, al .8) au lieu de 6,5, pour ne plus être coupée au bord gauche de l'écran.

## Niveaux à copies et zapping : plus de complexité (20/12)
- lnVersus(x,la,lb,ty,rn) (lanes.js) : créneau « versus » : un écran a un piège au sol (pics fixes, cachés ou à battement, placés 4 cases avant x), un autre écran a un rouleau qui part à x+14 (déclenché à x-8), les autres écrans sont vides. Marge calculée pour que le robot et le joueur aient le temps de retomber avant le rouleau ; 6 cases supplémentaires après un créneau versus.
- lnLevel : après la phase commune (o.start), chaque créneau est « solo » (24 % : un seul écran, deux au-delà de six, a le piège, genre au choix y compris rouleau), « versus » (22 %) ou normal ; PABS relevé (0,4 et 0,3).
- zap.js : palier à 1 écran : enchaînements (deuxième piège 6 à 7 cases après le premier) et rouleaux seuls ; palier à 5 écrans : écrans vides (22 %) et créneaux versus (32 %) ; palier à 2 écrans : créneaux versus (40 %) en plus des rouleaux.
- Robot de test (bloc 12) : passe toujours les cinq niveaux 62 à 66. Non vérifié : difficulté ressentie.

## Niveaux à caméras : fosses et plateformes (20/12)
- Solides par écran : un solide porte `lane` (BUILDLANE) ; solide partout, dessiné seulement dans son écran (drawSolid ignore si lane!==CURLANE). Rep dans splice.py.
- lnPit(p,pi,N,rn) (lanes.js) : option `pits:[{x,w,t}]` de lnLevel/zap.js (remplace `gaps`). 't:ghost' : pierres de 2 cases, la pierre i visible dans l'écran (i+pi)%N, celle du milieu mobile, la dernière s'effrite (L.crumb). 't:move' : deux plateformes mobiles de 3 cases, un seul pic passager chacune (L.riders). lnPitTick(dt) dans L.tick.
- `hard:true` : patrouilles et battements plus rapides ; créneaux gap 10-11.
- Robot de test (bloc 12) : calibre le saut (table CAL), recalcule les zones de pics à chaque image, choisit la durée de maintien exacte (off-by-one = double coupure de vy). Passe 62 à 66.
- Non fait : mécanique « lune ». Non vérifié : difficulté ressentie, fosses en duo réel, lisibilité sur 8 écrans.

## Fausses pierres et zapping allongé (20/12)
- Règle : si le personnage est sur une pierre visible dans un seul écran, il est dans le vide dans les autres : il tombe. lnPit 'ghost' : pierres réelles communes à tous les écrans (une mobile, la dernière s'effrite) + fausses pierres (`fake:true`, lane) visibles dans un seul écran, qu'on traverse (nécessite N>=2 ; en N=1 il n'y a que les pierres réelles). Test bloc 12 : res.decoy.
- 3-20 : ww 570, paliers 1 (0-108) / 5 (108-240) / 2 (240-350) / 8 (350-440) / transition / 1 zoom (480-571, mode solo, stop:22 pour laisser la porte libre), 9 fosses (ghost, move, ghost 17 cases), gap 10-11. zap.js : option de palier `stop` (marge avant la fin).
- Non vérifié : difficulté ressentie, lisibilité des fausses pierres sur 8 écrans.

## Duo : enchaînements après un niveau, présentation, note (20/12)
- finishWin : en duo, les niveaux 0 à 34 (hors Volume 2, bonus et boss 35) suivent les mêmes enchaînements qu'en solo (récapitulatif de monde, bêtisier avec les morts du joueur, histoires famille et écharpe) ; storyNext appelle coFinish() au lieu de l'écran « clear » ; le partenaire attend en coWait. Chaque joueur voit son propre bêtisier. Les conseils collection (écharpe) et bonus s'affichent aussi en duo (fin : coNext).
- coBegin(0) : mode 'tuto' (livre de 4 pages, puis « Comment jouer » via tutoEnd) sans cinématique ni exercice ; tutoKey appelle tutoEnd si CO.on.
- CO.note dessinée à y=112 quand un texte de niveau (L.msg) est affiché (superposition au niveau 10).
- Tests : bloc 15. Non vérifié : vies d'aide en duo réel (symptôme non reproduit en simulation : flags.help apparaît bien après 20 morts), durée d'attente du partenaire pendant le bêtisier.

## Duo : mort partagée robuste, vies partagées (20/12)
- coPartnerDied : si la mort du partenaire ne peut pas s'appliquer tout de suite (effet L.fx, entrée, mode autre que play), CO.pdPend la garde et update() réessaie à chaque image ; ignorée si déjà mort, en attente (CO.hold) ou niveau fini. Attente de réapparition ensemble : 8 s au lieu de 3,5 s (évite d'avancer seul et d'être tiré par la corde).
- Présence : champ ld (morts du niveau) ; le seuil des vies d'aide (20 / 30 morts) utilise le maximum des deux joueurs, donc les deux reçoivent la vie en même temps. CO_VER 2026-12-20b.
- Message de vie (2e et 3e) : 6 s puis 7 s, jingle bonwin au moment du texte. Note de duo à y=112 si un texte de niveau est affiché. Test bloc 16.

## Lot de corrections du 20/12 (soir)
- Texte : lignes d'état empilées (sY/stk dans le HUD : statue, « À l'envers », « Elle regarde », « Commandes inversées »), la note de duo passe dessous (HUDY).
- Troll « Progression effacée » : chargement 2,4 s, puis retour au niveau 1-1 pendant 5 s, puis « Haha, c'était une blague » à la reprise. Plus de texte de blague pendant le chargement.
- Écharpes : une tous les 10 niveaux (indices 9, 19, 29, 39, 49, 59, 66 : nuit, rayée, pois, dorée, arc-en-ciel, foire, néon) ; la menthe est retirée (SCARVES et MEM). winContinue sert aussi aux niveaux du Volume 2 avec écharpe (sauf objets 41, 46, 51, 56, 61, 66). Casque de chantier retiré des chapeaux (bonus : plus de tenue).
- Drones : cibles étendues de 1,6 case au-delà de la zone (le bord du mur est atteint). Jardinier : plus de texte « Tenez 30 secondes » (reste le compte à rebours), déplacement latéral 25 % plus rapide (.765 -> .956).
- Aquatique : plafond de la grotte jusqu'au haut du monde (on pouvait nager au-dessus) ; piranhas noirs avec fenêtre de déclenchement (win:8) pour ne plus tuer à la réapparition ; mouette sombre ; Capitaine : 5 galons (seuils 4 / 2), pas de cavalier sur le requin de l'ancre 3.
- Univers : horloge et autres : la rotation est conservée après une mort (flags.uvLast) ; laverie : le tambour tourne quand on avance (plus à l'arrêt).
- Monde animal : taunts adaptés (éléphant, pied de géant) ; crocodiles du zoo plus lents (per 4,4). Parking du volume 1 : toutes les voitures ont leur fonction à chaque essai (wild=true).
- Non vérifié : fond de la scène de l'œuf (la scène a bien un fond en solo), iguane (supposé : crocodiles du zoo), 10 s d'attente avant le duel du Capitaine.

## Retouches suivantes (20/12, soir)
- Scènes d'objets (niveaux 41, 46, 51, 56, 61, 66) jouées aussi en duo : finishWin ne court-circuite plus vers coFinish pour ces niveaux ; stEnd (ST.v>=15) appelle coFinish() si CO.on.
- Niveau 2-7 : l'ombre qui suit le joueur est retirée (IDEADD 43 vide). Crocodiles du zoo : valeurs d'origine rétablies (l'« iguane » de le concepteur est le singe en peluche, à laisser tel quel).
- Faux pics mobiles (lanes.js lnFakeMv, option fk, défaut 3 par niveau ; zap.js option fakeMv, 5 positions) : un pic inoffensif (fake) qui change d'écran toutes les 2,4 à 4 s ; lane mise à jour dans lnPitTick. Le robot de test ignore les pics fake.

## Entraide en duo (tous niveaux)
- duoAid() (index.pre_aqua.html, appelée dans build() quand CO.on, sauf « La crue » qui a sa propre marche) : un partenaire immobile au sol pendant 1 s devient une marche (plateforme à hauteur de sa tête, masquée si le joueur est en train de la chevaucher, pour éviter un écrasement). Depuis cette marche, le saut est renforcé (vy x1,3, une fois par saut : courte échelle).
- duoRescue() : une chute dans le vide est rattrapée par la corde (le joueur est replacé au-dessus du partenaire) si le partenaire est au sol ; une fois toutes les 25 s (L.rescT) ; inactif si L.noRope, L.smoke, L.flood, L.noAid.
- Test : bloc 18 de tests/verif.js. Message d'explication affiché une seule fois par partie (CO.aidSaid).

## Entraide en duo : marche agrandie et explication
- La marche (duoAid et La crue) mesure 1,62 case de large (+35 %), avec halo pulsant, bord lumineux et chevron au-dessus quand le joueur n'est pas dessus.
- Explication au bon moment (une seule fois par partie) : à l'apparition de la marche si le partenaire est à moins de 260 px (« Partenaire immobile : une marche. Montez dessus. »), puis quand le joueur monte dessus (« Courte échelle : sautez, le saut est renforcé. », CO.aidHint). La courte échelle est donc expliquée avec la marche.
- Vidéo de démonstration : entraide-en-duo.mp4 (scripts jetables dans /tmp/vid, non conservés).

## Entraînement 2 (duo) ; rattrapage retiré
- Le rattrapage par la corde (duoRescue) est retiré : il ne reste que la marche et la courte échelle (duoAid).
- En duo, le livre (4 pages) mène maintenant à l'Entraînement habituel (tryInit), puis, après la porte qui s'enfuit, à l'Entraînement 2 (try2Init / try2Update / drawTry2 / try2Cap), puis à « Comment jouer » (tutoEnd). En solo, rien ne change.
- Entraînement 2 : un partenaire de démonstration (mannequin, x=150 vers 330, 70 px/s) s'arrête ; après 1 s, une marche (52 px) apparaît à hauteur de sa tête (GY-36). Rebord à GY-165 (x 440-760), hors de portée seul (saut 104 px), atteignable depuis la marche avec le saut renforcé x1,3 (177 px). Sur le rebord : un piquant (x 630) puis la porte (x 720). Légende en bas de l'écran selon l'étape (try2Cap). À la fin, CO.aidSaid=CO.aidHint=1 (plus de rappel en jeu).
- Export de test : __G.TU, try2Init, try2Update, tryInit. Test 19 de tests/verif.js.

## Marche : réglages finaux
- duoAid : largeur 2,025 cases (64,8 px, +25 %), posée 10 px AU-DESSUS de la tête du partenaire (y = g.y-10). Si le joueur a posé le pied dessus (used), la marche reste 1,5 s sur place après le départ du partenaire (keep) ; sinon elle disparaît aussitôt. Si le partenaire se réimmobilise pendant ce délai, elle le suit de nouveau. « La crue » utilise désormais le même module (entrée DUOADD supprimée).
- Entraînement 2 : mêmes règles (T2.MW=65, T2.MH=46). Le partenaire de démonstration part dès que le joueur est resté 0,5 s sur la marche ; elle reste 1,5 s ; il revient si le joueur retombe sans avoir atteint le rebord.
- Tests : blocs 18 (jeu réel : hauteur, persistance, pas de persistance sans saut) et 19 (entraînement) de tests/verif.js ; test « crue » adapté (g.y-10).

## Marche : correction du maintien (pas de téléportation)
- Pendant le maintien de 1,5 s (keep), la marche reste gelée sur place : si le partenaire se réimmobilise ailleurs, elle ne le suit plus (elle emportait le joueur avec elle). Le délai démarre dès que le partenaire n'est plus immobile ; tolérance de bougé réduite à 0,15 s. Après expiration, il faut de nouveau 1 s d'immobilité.
- Vidéo récapitulative : entraide-possible-impossible.mp4 (deux fenêtres reliées, niveau La criée avec un rebord ajouté pour la démonstration).

## Touches, machine à écrire et nouveau trailer (2026-12-20)
- Une touche quelconque (hors modificateurs, Échap, F1-F12, M) fait avancer : histoires (`stAck`, auditeur en capture, `ANYK`) et panneau de fin de niveau (`mode=='end'`, hors chiffres qui choisissent un niveau). Libellés : « Appuyez sur une touche ▸ », « Une touche : niveau suivant / retour au menu ». Les choix à deux options restent sur 1/2, flèches, Entrée, Espace.
- Effet machine à écrire : `twN(id,total,cps,slow)` et `ttext(n,str,x,y,font,col,align)` (près de `stCard`). `TW` est remis à zéro par `stBegin` et `outBegin` ; `TWF/TWDT` sont mis à jour en tête de `stFrame` et `outFrame`. Bulles `stBub` : 32 caractères par seconde, la scène ralentit (`ST.t-=dt*.6`) tant que la bulle s'écrit ; cartes `stCard` : 40 c/s sans ralentissement ; choix (libération, maison, outro `outAsk`) : question puis libellés avec décalage. Mode `ST.test` : texte entier.
- Trailer : MT=5.0 (ouverture de 5 scènes : Une ville, Des toits, Des abysses (n50), Des jouets (n53), Des écrans (n65)), `MONT` réduit à 6 scènes du Volume 1 (MD=.3), `MONT2` = 12 scènes du Volume 2 (V2D=.4 : 47, 50, 43, 59, 60, 54, 56, 63, 65, 55, 64, 66 ; 63 et 65 déclenchent le screamer par `uvScareSnd`), `TROLLS` réduit à 2 (ZONE SÛRE ?, FAUSSE PORTE ; FAUX SOL et FAUSSE SAUVEGARDE retirés). Durée totale ≈ 26,6 s (avant ≈ 24 s). `trlFrame` dessine `drawLanes()` si `L.lanes`. `__G` expose TRL, trlBegin, SHOTS, L, P, mode, LEVELS, build (aperçus).

## Réglages Forain, parking, boîte (2026-12-20)
- Le parking : murs écrasants 105 -> 131 (+25 %).
- Niveau 12 : « Ne touchez pas à la boîte » (texte de la peluche remplacé).
- Forain : `flags.fd` = morts depuis le dernier numéro réussi (incrémenté dans `L.onDie`, remis à 0 dans `adv` quand la phase change). `SPD()` = 1 jusqu'à 19 morts, puis 0,9 à 20, 0,8 à 25... plancher 0,5 ; appliqué à la cadence de lancer (`bo.th`) et au temps des projectiles non-fusées.
- Bannière du numéro : pour les réapparitions (levelDeaths>0, hors phase finale), elle disparaît 0,1 s après le premier mouvement. Phase finale : bannière 5,6 s, et plus aucun autre texte (L.msg, moqueries) tant qu'elle s'affiche.

## Première découverte d'un bonus ou malus (2026-12-21)
- Fin de niveau : à la première découverte (BONFLAG, BTIPSEEN), le jeu ouvre la vraie Collection sur l'onglet « Bonus et malus » (`openColl();COLL.pg=1`, comme pour les écharpes) au lieu de l'ancienne carte plein écran `drawTipBon` (conservée pour le mode 'ibon'). La fermeture ramène à l'écran de fin, puis au niveau suivant.
- Collection ouverte à la première découverte : `COLL.newB` (id du bonus/malus) affiche « Vous venez de découvrir : <nom> (bonus|malus). Il est ajouté ci-dessous. » à la place du sous-titre ; remis à null par `openColl`.
- Première écharpe (TIPSEEN) et premier chapeau (HATSEEN, `gamin.tiphat`, `NEWHAT` posé par `hatEarn`) : la Collection s'ouvre sur « Tenues » avec `COLL.newT={k:'sc'|'hat',id}` et la phrase « Vous venez de découvrir : <nom> (écharpe|chapeau). Il est ajouté à votre collection. ». Si les deux arrivent ensemble, l'écharpe passe d'abord, puis le chapeau. `__G.testBon/testHat` servent aux vidéos de contrôle.
- Records (`RECS`) : 1. Enzo_fsna, le plus long, 3 h ; 2. Enzo_fsna, premier à finir le jeu (1er) ; 3. Lévi, le plus de morts (800+). La case « Prochain record » est retirée (la page tient à trois lignes).
- Records : les petites lignes descriptives (`ds`) sont vides ; le nom est centré verticalement quand `ds` est vide.

## Fiche de référence : concevoir un bon screamer (recherche du 2026-12-21)
Sources : conseils de praticiens (Game Developer, PC Gamer, billets de sound design, W3C). Aucune source ne donne de durées mesurées pour un screamer : les valeurs chiffrées de la grille ci-dessous sont des PROPOSITIONS à tester, pas des faits sourcés. Ne jamais présenter une durée ou un volume comme « scientifiquement optimal ».

Principes retenus (sourcés, avis de praticiens)
1. La menace compte plus que le coup : les joueurs qui s'attendent à un screamer restent tendus même quand il ne vient pas (Frictional, Red Barrels). Faire monter la tension assez longtemps pour que le joueur « veuille presque » que ça arrive.
2. Silence avant, silence après : calme ou drone bas avant ; un impact fort au point le plus haut ; une queue sonore courte, puis le silence laisse « sonner » l'effet. Une queue trop longue étouffe le temps suivant.
3. Les couches sonores ont chacune un rôle : montée/riser ou drone grave, impact avec sous-basse (vibration physique), cri ou stridence moyenne-haute, bruit blanc ; varier les stingers pour que le moment soit imprévisible.
4. Image et son doivent tomber sur la même image : un visuel effrayant sans le son ne marche pas, et un décalage fait retomber le moment (FNAF : secousse d'écran violente + cri strident).
5. Rompre ce que le joueur croit savoir une fois qu'il se sent à l'aise ; détourner l'attention puis frapper ; la fausse alerte (le « dummy scare ») détend le joueur et prépare le suivant.
6. Usure : on s'habitue (les experts de jeux d'horreur le répètent) ; la réponse de sursaut diminue avec la répétition d'un même stimulus et ne revient qu'après plusieurs minutes sans stimulation (littérature sur le réflexe de sursaut, qui est spécifique au stimulus). Donc : varier le type, espacer, ne jamais empiler deux screamers d'affilée.
7. Équité : un screamer non justifié frustre ; il doit venir d'un décor, d'un indice ou d'un thème. Les meilleurs naissent des règles du jeu plutôt que d'une embuscade scriptée.
8. Un screamer précoce use les suivants ; garder le plus fort pour la fin d'un monde.
9. Sécurité : éviter plus de 3 flashs par seconde et les alternances rouge saturé (WCAG 2.3.1/2.3.2) ; aucun bouton pour couper le son des screamers (règle de le concepteur), donc rester sur un flash unique ou lent, jamais stroboscopique.

Grille de montée en puissance PROPOSÉE pour ce jeu (à valider par le concepteur, jamais testée sur des joueurs)
| Palier | Quand | Arrivée à l'écran | Son | Durée |
|---|---|---|---|---|
| 1 | début de monde | petit, en périphérie, avec indice visuel (ombre, œil) | note grave seule, pas de cri | 0,6 à 1 s |
| 2 | milieu de monde | ombre ou visage qui grandit en 0,25 s, léger tremblement | drone bas puis impact avec sous-basse | 1,2 à 1,5 s |
| 3 | fin de monde | plein écran en 0,15 à 0,25 s, tremblement fort, silhouette de face | silence 1 à 2 s avant ; impact + cri + bruit blanc | 1,9 à 2,6 s (valeurs actuelles du jeu : 1,9 s / 2,6 s) |
| 4 | dernier niveau | fausse alerte d'abord, vrai screamer ensuite, plus tard que prévu | stinger différent des précédents | 2,6 s |
Règles d'application : un seul screamer par niveau ; au moins un niveau sans screamer entre deux ; jamais juste après un point de sauvegarde ; le joueur doit pouvoir rejouer sans que ça casse la tension (déclencheur à usage unique par partie, déjà le cas : `flags['sc'+lvl+'_'+kind]`) ; le tremblement `shake(9)` à `shake(14)` du moteur est le repère actuel.
Moteur actuel : `uvScare(x,kind)` (univ.js), `uvScareSnd()` couches grave/medium/aigu + bruit, `uvScareDraw(sc)` : grossit en 0,25 s puis tremble, durée 1,9 s (« moi ») ou 2,6 s (« moi2 », double impact à +0,38 s, shake 14). Pour ajouter un palier : créer un `kind`, régler D, le son et le tremblement, ne pas toucher aux silhouettes 3-17 et 3-19.
À dire honnêtement à le concepteur : je ne peux ni entendre le son ni mesurer l'effet sur un vrai joueur ; je peux régler les paramètres, vérifier les images et les durées, et proposer des variantes à tester.

## Prototype death run « La faux » (non publié, non enregistré dans le jeu)
- aqua3/usine.js : décor 'usine' (UVN/UVB/univSolid enveloppé, DN), pales `rotor`, `laser`, `piston`, `glassPair` (pont de verre : crumble .05), `pad` (tremplin, pose P.full pour éviter la coupure de saut), `runKit` (compte à rebours 3 s, portes de section, HUD de course : section, échecs, chrono, barre de progression ; flags.drGo, flags.drT). splice.py : variable d'environnement PROTO=1 ajoute aqua3/deathlevels_proto.js à LEVELS (indice 67) pour les tests ; sans PROTO, le niveau n'est pas dans le jeu. Taunts de mort rotor/laser/piston ajoutés dans TT.
- Vérifié : géométrie atteignable par robot en mode dieu (sections 1, 3, 4, 6 ; section 2 verre et section 5 dalle non couverts par le robot), respawn sans recompte. Non vérifié : difficulté, ressenti, duo, son. Nom de monde, numéro (3-21), ROM, menu, tests à 67 niveaux : non faits.
- « Le fil » (aqua3/deathlevels_fil.js, indice 68 avec PROTO=1) : mécaniques `blink` (plateforme à battement qui clignote avant de disparaître) et `wind` (rafales qui poussent le joueur) dans usine.js ; sections : fil tendu, rails mobiles, battements, vent, fil de fer + tremplin, dernier fil. PROTO=1 charge les deux prototypes ; PROTO=<fichier> n'en charge qu'un.
- PORTÉE DE SAUT MESURÉE (course pleine vitesse, même niveau) : maintien 3 images = 2,2 tuiles de long / 0,9 de haut ; 6 = 2,7 / 1,4 ; 10 = 3,3 / 2,0 ; 15 = 4,3 / 3,0 ; 20 = 4,7 / 3,4 ; 30 et plus = 5,8 de long / 4,35 de haut (0,71 s en l'air). Les chiffres « 3,2 de haut / 4,7 de long » donnés plus tôt étaient trop bas. Le saut est coupé de moitié si la touche est relâchée (sauf P.full=true).
- Niveaux death run : objectif par section (`ob` = échecs permis, sans pénalité), carte de résultat au premier passage à la section suivante (temps de la section, échecs, objectif atteint ou manqué), résumé « Arrivée » ; textes au centre de l'écran (L.msg à H*.62, toast à H*.7 quand L.def.dr), carte de titre du niveau supprimée pour L.def.dr (le compte à rebours la remplace). Suivi dans flags.drS / drTs / drCard.
- Retour de le concepteur : la pale à deux bras avant le 2e point de sauvegarde de « La faux » était infranchissable (0 départ sur 28 au robot non invincible). Remplacée par `saw` (scie sur rail à sauter, usine.js) : 18 sur 28 (il suffit d'attendre). Page de test : `python3 aqua3/mk_test.py`. ATTENTION : un robot en mode invincible ne prouve rien (il tombe sans fin) ; toujours vérifier sans invincibilité.
- Death run v3 : « La faux » et « Le fil » refaits, plus durs. Objectif = échecs permis PAR SECTION (10, dernière 15) ; dépassement = tout le niveau recommence (L.onDie dans runKit : cpSave=null, chrono à zéro). Pas de « deuxième vie » d'aide dans ces niveaux (helpOk exclut L.def.dr). Les 12 sections ont été franchies par un robot explorateur sans invincibilité (rejoue des suites de touches depuis le point de sauvegarde, décisions tous les 1/12 s) ; cela prouve la faisabilité, pas la difficulté ressentie.
- Page de test sans panneau de sélection (demande de le concepteur) : 3-21 et 3-22 se lancent par le menu normal (Volume 2). mk_test.py mis à jour.

## Projet de niveau « poutres » (images seulement, rien de jouable)
- Dossier poutres/ : plan.py (17 poutres relevées sur une photo de crayons fournie par le concepteur, croisements, ordre passant une fois par chaque poutre), ordre.json, scene.html + render.js (rendu three.js hors du jeu, three installé dans /tmp/dr/three). Idée : décor précalculé en 3D, jeu et collisions en 2D. Ordre secret, porte invisible au bas de la dernière poutre. 9 poutres sur 17 dépassent 50° : il faut une mécanique d'escalade et de glissade, absente du moteur. En attente des choix de le concepteur.
- « Les poutres » (3-23, indice 69 avec PROTO=1, mini-test jouable des 6 premières poutres) : aqua3/poutres.js (beamStep, beamLand, ptTick, ptDraw, ptHud ; crochets ajoutés par splice.py), aqua3/deathlevels_poutres.js, images et coordonnées dans poutres/assets.js (généré par poutres/render_assets.js depuis scene2.html, injecté seulement dans la page de test). Poutres raides : monter lentement, descendre vite, glisser un peu à l'arrêt ; poutres douces : marcher ; bas = se laisser tomber. Mauvaise poutre : cède après 0,95 s. Indice : poussière sous la poutre suivante toutes les 1,5 s. Porte invisible au bout de la dernière. Mort = retour au départ. Un objet repère par poutre (DEC). Chaque poutre franchie séparément par un robot sans invincibilité ; pas de duo.
- « Les poutres » v2 (retour de le concepteur : aucune planche ne doit tomber, le gamin doit être DEBOUT SUR les poutres, pas dedans ; il faut de l'espace et de la précision). Remplace la mécanique v1 ci-dessus : marche sur la face du dessus (inclinaison = 0,62 x angle de la poutre), rendu en projection oblique (poutres/scene3.html, SH=.45) pour voir cette face, photo étirée en largeur (pentes 0 à 62°), poutres coupées en morceaux (SEG) avec vides entre elles, 7 poutres praticables (6 + la fausse n°4), les 10 autres floues et sombres dans le fond (non praticables). Équilibre P.bw (0 à 1) : monte en courant (~1,8 s à pleine vitesse), redescend en ralentissant ; à 1 le gamin tombe ; bas = marche prudente. Aiguille au-dessus de la tête. Les mauvaises poutres ne font rien (pas de compteur). Butée contre une poutre de l'ordre (il faut sauter dessus). Robot sans invincibilité : parcours complet d'une traite, environ 16 à 19 s (script jetable /tmp/dr/full.js, 2 s de calcul).
- « Les poutres » v3 (retour de le concepteur : poutres entières comme sur la photo, aucune glissade, atterrissage fiable, gravité plus faible) : remplace les points contraires de la v2. Les 17 poutres sont entières, au premier plan et praticables (plus de SEG ni de fond flou). L.grav=.6 dans ce niveau seulement, saut vy=-620. beamLand teste trois points sous les pieds, à la montée comme à la descente (l'ancienne condition de vitesse faisait traverser les poutres). Saut permis 0,16 s après avoir quitté un bout. Équilibre : environ 6 s de course continue. Pas de butée. La poutre où se tient le gamin est redessinée devant les autres. Vérifié : 522 atterrissages sur 522 (17 poutres isolées, 9 endroits, plusieurs vitesses), immobile ensuite ; parcours complet au robot sans invincibilité, 24,6 s. Compteur et porte : toujours les six premières poutres.
- « Les poutres » v4 : parcours étendu aux 17 poutres (PT_ORD complet dans poutres.js, ordre 1,2,3,10,8,5,17,13,6,7,12,16,4,14,11,9,15), porte au bas de la dernière (PT_END=.06). La poussière tombe désormais de la partie de la poutre suivante la plus proche du joueur. Mort = retour au départ, aucun point de sauvegarde (choix provisoire de le concepteur). Preuve de faisabilité : poutres/robot_parcours.js (recherche poutre par poutre avec état sauvegardé, puis rejeu complet des touches depuis le départ, sans invincibilité) : 83,5 s.
- « Les poutres » v5 : deux parties dans le même niveau (flags.ptPart 1 puis 2, remis à zéro par startLevel). Porte cachée à l'extrémité de la dernière poutre : visible à moins de PT_SEE=96 px (trois tailles du gamin) ; à demi visible et fermée (« Il manque n poutres ») si l'ordre n'est pas fini. Entrer dans la porte de la partie 1 : L.tr2 (cercle qui se ferme), respawn() avec ptPart=2. Mort en partie 2 = retour au début de la partie 2. Partie 2 « bureau et crayons » : plan2.py (tracé, 34 crayons dans l'ordre + 10 fausses pistes, 15 387 px contre 8 163), scene_crayons.html + render_crayons.js -> assets2.js (window.POUTRES2 : ord, end, W, H, tip, cone, col), taille L.ww/L.wh changée dans ptInit. Pointes taillées praticables (ptSh). Indice = copeaux de la couleur du crayon suivant.
- Vérifié sans invincibilité par rejeu complet : partie 1 en 107 s, partie 2 en 136 s (poutres/robot_parcours.js 1|2). poutres/robot_debout.js : 1075 atterrissages sur 1078 sur les 44 crayons (3 ratés tout au bout d'une mine, à pleine vitesse).
- « Les poutres » v6 (demandes de le concepteur) : aucun compteur à l'écran (partie, poutre, échecs, chrono retirés, dans ce niveau seulement). Univers 2 = monde gourmand (choix de le concepteur, remplace les crayons) : poutres/scene_gourmand.html + render_gourmand.js -> assets_gourmand.js (window.POUTRES2, même tracé plan2.json, 8 familles de friandises, door = porte en pain d'épices). Passage : la porte s'illumine, puis le nouvel univers s'étend depuis le gamin par-dessus une copie de l'ancien (PTS, L.tr2, bord de crème). Images préchargées pendant la partie 1 (ptPre). La page de test s'ouvre directement sur le niveau ; touches 1 = château, 2 = monde gourmand (page de test seulement).
- Indice : part d'un point visible de la poutre suivante quand il y en a un (robot_indice.js : 49 étapes sur 49 ont un indice visible, environ 60 % des positions).

## La bande (trois joueurs, sans corde)
- Salon créé en mode « bande » (CO.tri, annoncé par l'hôte dans sa présence : `m:3`) ; lien d'invitation `#bande-CODE`. La cordée à deux garde son propre chemin : `coTwo()` est vrai seulement à deux, avec la corde.
- Places : l'hôte (0) et deux invités (`sl`, liste envoyée par l'hôte). Une place se libère quand son joueur quitte, ou après 8 s d'absence si quelqu'un la demande. Le départ à deux est possible ; un ami peut entrer en cours de partie avec le même code.
- CO.mates[id] : un contexte par équipier (np : dernière présence, G : silhouette lissée, cx : compteurs lus par coSync, pAk : accusé). CO.partner et CO.G désignent l'équipier le plus proche, ou celui que l'on regarde. Accusés de réception par joueur : `aks`.
- Règles : chacun sa mort (pas de CO.dw ni de coPartnerDied) ; points de sauvegarde partagés, sauf boss ; la porte est validée quand tous les présents y sont (coDone3) ; un joueur absent plus de 3,5 s ne bloque personne (`gone`) et rejoint le niveau des autres à son retour (coWatch3).
- Attente à la porte : coSpec3 fait vivre le niveau autour du joueur regardé (update() s'arrête à coSpecTrig ; die, win, finishWin et coEv sont neutralisés par CO.spec). Flèches ou toucher : changer de joueur.
- Boss : un seul combat pour toute la bande (voir plus bas).
- Seuls les événements dsw, dvt et dop (herse du palais) des mécaniques à plusieurs circulent ; « Le portail » et « L'étage à l'envers » n'ont pas de mécanique commune à trois. Bruit, mèche, écho et narrateur : individuels.
- Tests : `node tests/bande.js` (vraies pages reliées par un faux relais MQTT local, environ une minute). `SHOTS=dossier` enregistre des captures.
- Sources : aqua3/trio.py et trio.js (mode à trois), puis aqua3/boss3.py et boss3.js (boss communs, passages impossibles, death runs en ligne), appliqués dans cet ordre par splice.py. La version publique est exactement la sortie de splice.py, avec poutres1.js et poutres2.js à côté.
- Corrigés en même temps : niveaux 61-66 en duo (lv et gl plafonnés à 60), animations saluer/grimace invisibles pour l'autre joueur (champ em non lu), accueil figé si le démarrage dépasse 1,5 s (dt négatif dans loop).

## Boss communs à trois (aqua3/boss3.js, boss3.py)
- CO_BOSS = 35, 46, 51, 56, 61. Un meneur (place la plus basse présente, priorité à qui est là depuis plus de 3 s) simule le boss et publie un instantané compact (champ `bb`, L.cb.snap) ; les autres le rejouent (L.cb.sync) et testent leurs propres coups. Si le meneur part, le suivant reprend.
- Un joueur à terre est relevé au bout de 5 s près d'un équipier debout. Si toute la bande est à terre : reprise générale (compteur `wp`). Le combat commence quand toute la bande est dans l'arène, ou 25 s après le premier (retardataires appelés).
- La cordée à deux garde ses propres règles.

## Death runs dans le jeu : 3-21, 3-22, 3-23 (niveaux 67, 68, 69)
- Toujours inclus par splice.py (plus de variable PROTO ; mk_test.py et test-deathrun.html ne servent plus). CO_LAST=69. Menu du Volume 2 : six rangées de 33 px.
- « Les poutres » : tracés dans aqua3/poutres_geo.js (dans le jeu), images dans poutres1.js et poutres2.js (à côté de index.html, chargées à la demande par ptLoad). Les deux sont fabriqués par `node aqua3/mk_poutres.js` à partir de poutres/assets*.js. Sans images, les poutres sont dessinées simplement (ptRaw).
- En ligne : objectif dépassé = retour au départ des deux joueurs avec la corde, du seul joueur concerné à trois (compteur `cz` : les points de sauvegarde ne se partagent qu'entre joueurs au même `cz`) ; plus de retour au départ dès qu'un équipier est à la porte. « Les poutres » : pas de corde ; champ `pt` = univers x 100 + poutre atteinte ; à deux, la porte cachée emmène les deux ; à trois, un joueur rejoint l'univers ouvert après une chute. `ba` = inclinaison du fantôme. Pas de marche d'entraide (duoAid) dans 3-21 et 3-22.

## Passages impossibles à plusieurs (corrigés)
- La criée : un point de sauvegarde reçu d'un équipier faisait réapparaître dans la cale sans porte de sortie. build() impose flags.hold si cpSave existe.
- Bande : pièges individuels (événement `tg` ignoré à trois). Un point de sauvegarde reçu reste à toucher s'il recharge les sauts ou règle l'eau. Reprise en cours de niveau : le niveau est reconstruit. Hors champ : on voit tout quand il ne reste aucun équipier en jeu.
- RÈGLE : tout état qui change un niveau et vit dans `flags` doit être restauré quand cpSave vient d'un équipier.

## Tests
- `node tests/verif.js` (solo et duo, 70 niveaux), `tests/bande.js` (trois pages), `tests/boss.js [35 46 51 56 61]`, `tests/courses.js [seul deux trois]`, `tests/passages.js` (chaque niveau à trois comparé au solo, au départ et à chaque point de sauvegarde). tests/outils.js : faux relais et salon communs. SHOTS=dossier enregistre des captures.

## Appui au bord : un pied suffit, deux pieds dans le vide font tomber
- aPied(p,s,bas) et PIED=3.5 (index.pre_aqua.html, près de ov) : une plateforme ne porte le gamin que si ses pieds (milieu +/- PIED) la touchent ; avant, toute la boîte de 18 px portait (milieu jusqu'à 8,5 px au-delà du bord). Sert au sol, au plafond (gravité inversée), au jumeau, aux tremplins (usine.js) et aux poutres (ptIn, beamLand). À cheval sur une fente plus étroite que la boîte (7 à 18 px, niveaux 4, 20, 26) : il tient.
- Le palais : seconde plaque à 66 (et non 65, où elle flottait au-dessus du trou).
- Tests : un point de sauvegarde reçu dans les 4 premières secondes déplace le joueur (retardataire), attendre avant de téléporter ; robot des niveaux 52-61 : plusieurs tirages.

## Mise en ligne : accord permanent (23/12)
- Après chaque changement du jeu, une fois les contrôles réussis, le mettre en ligne sans redemander : dépôt GitHub (index.html, poutres1.js, poutres2.js, tests, ARCHITECTURE.md) et artifact (index.html, poutres1.js, poutres2.js). Cet accord ne vaut que pour le jeu.

## Boucle de jeu et erreurs (blocage du 23/12)
- « Les poutres » figeait quand le gamin vacillait (variable hors portée dans ptDraw). loop() demande désormais l'image suivante en premier : une erreur ne fige plus tout le jeu. Contrôle dans tests/verif.js (les poutres). Vérifier les variables non définies avec eslint (règle no-undef) après un gros changement.

## Accès direct d'essai aux poutres
- Ajouter #poutres (première partie) ou #poutres2 (monde gourmand) à l'adresse ouvre le niveau 3-23 directement (copie GitHub Pages).

## Les poutres : porte ouverte dès le départ (23/12)
- Aucune poutre obligatoire : la difficulté est de trouver la porte (toujours visible seulement de près). Remplace « à demi visible et fermée » et « Il manque n poutres ». L'indice de poussière suit toujours PT_ORD.
- Au bout d'une poutre, on la quitte 0,3 s (cd) : sinon le talon se raccrochait et le gamin tremblait sur place.

## Écran Commandes : navigation et nouvelles actions (24/12)
- Deux colonnes (hpNav) : gauche/droite changent de colonne ; les boutons du bas sont sélectionnables (Réinitialiser ; Ajouter une case puis Vibration). Gauche depuis la colonne clavier : page Aide.
- Actions ajoutées aux cases : Comment jouer, Collection. La croix « haut » ne valide plus hors jeu. Non testé avec une vraie manette.

## Manette dans les écrans (24/12)
- Les touches simulées sont envoyées à document.body, pas à window : sinon la règle générale passe avant les écrans qui capturent (A fermait « Comment jouer »).
- Hors jeu : A/B = valider, X/Y = Entrée, stick haut actif. HP.hold : attendre le relâchement après une capture de bouton.
- UIF (uiSet) : boutons du bas et onglet des volumes au curseur ; collection : collMove/collOk (onglets, objets, Retour). Vraie manette non testée.
- Raccourci « trois Espace en 2 s = menu » (SPX) : coupé sur la page Commandes et quand un bouton du bas est visé.
- Accueil : dernière ligne de niveaux, puis « Jouer à deux ou à trois » (UIF='duo'), puis barre du bas ; fenêtre duo pilotable à la manette (flèches, A, Start). Sur ordinateur ce bouton est en bas à gauche pour ne plus recouvrir les niveaux.
- Parité clavier / manette : Y = recommencer en jeu (si libre) et supprimer la case visée (page Commandes) ; vote X/Y/B = 1/2/3 ; fenêtres coEnd/coMenu/duo et saisie lettre par lettre (PSAI) ; bouton Cordée dans la barre. Restent hors manette : coller un code ou un lien (mode sans compte), outil caché F2.
- Bêtisier : le commentaire sous les trois notes reste 3,2 s (phase 'dead' jusqu'à t=3,9).
