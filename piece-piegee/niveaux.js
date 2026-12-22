/* Pièce piégée : les soixante pièces, douze chapitres de cinq.
   n nom, w largeur, h hauteur, s répliques, b construction, k règles à chaque pas, j à chaque saut, per période (pour le robot de test). */
const chap=(n,m,l)=>{CH.push({n,m});for(const o of l)LV.push(o)};
const essai=(...l)=>l[Z.tries%l.length];
const ALLU=[[172,222],[290,284],[352,222]];/* allumettes de la pièce 35 */
/* Lance quelque chose à intervalle régulier, en temps de la pièce, dès que le pion a bougé */
const tous=(d,f)=>{const v=Z.v;if(!Z.p.moved)return;if(v.nx===undefined)v.nx=Z.t+.25;if(Z.t>=v.nx){v.nx=Z.t+d;v.nb=(v.nb||0)+1;f(v.nb)}};

chap('La pièce vide','Trappes, clous et dés',[
{n:'Tout droit',h:170,s:['Quatre murs, un sol, une sortie. Marchez tout droit.','Le sol était presque entier. Je déplace la trappe entre deux essais.'],
 b(){const a=Z.v.aa=essai(215,140,290);fl(0,a);fl(a,a+74,'t',{tr:1});fl(a+74,480);pin(essai(365,290,170),40,'p');door(434)},
 k(){const c=cx();if(once('o',c>Z.v.aa-18))trap('t');if(once('q',c>E('p').x-26))up('p')}},
{n:'Trois dés',h:210,s:['Trois dés au plafond. Ils tiennent très bien.','Celui qui tombait ne tombe plus. Un autre a pris son tour.'],
 b(){fl(0,480);de(130,'a');de(240,'b');de(350,'c');door(434)},
 k(){const d=essai([75,-16,44],[-16,75,60],[44,60,75]);['a','b','c'].forEach((i,j)=>{if(once(i,cx()>[130,240,350][j]-d[j]))chute(i)})}},
{n:'Petit pont',h:190,s:['Une étagère, fixée par mes soins.','Mes soins ont des limites.'],
 b(){fl(0,120);fl(345,480);pt(195,278,72,'a');pin(390,34,'p');door(442)},
 k(){if(once('b',sur('a')))mv('a','y',500,.8,'i',.25),ev('craque',230,278);if(once('q',cx()>350))up('p')}},
{n:'Pas trop haut',h:115,s:['Ici, le plafond est bas. Sautez sans hésiter.','Un appui bref donne un petit saut.'],
 b(){fl(0,480);pin(150,28,'a',{up:1});hpin(120,90,'h');pin(300,28,'b');hpin(270,90,'i');door(434)},
 k(){const p=Z.p;if(once('h',p.g===null&&cx()>85))up('h',.06);if(once('b',cx()>268))up('b');if(once('i',cx()>255&&p.g===null))up('i',.06)}},
{n:'Le bouton',h:190,s:['La sortie est fermée. Le bouton est de l\'autre côté. Rien ne bougera entre-temps.','Quelque chose a bougé entre-temps.'],
 b(){Z.p.x=236;fl(0,150);fl(150,220,'t',{tr:1});fl(220,480);plate(36,36,'p');de(330,'d');door(434,{open:false})},
 k(){if(once('o',E('p').dn)){Z.dr.open=true;ev('ouvre',449,280)}if(once('t',Z.v.o&&cx()>128))trap('t');if(once('d',Z.v.o&&cx()>262))chute('d')}}]);

chap('La sortie s\'amuse','La sortie n\'a pas envie d\'être trouvée',[
{n:'Le trac',h:180,s:['La sortie est au bout. Elle ne bougera pas.','Elle finit toujours par revenir. Presque toujours.'],
 b(){fl(0,200);fl(200,268,'t',{tr:1});fl(268,480);pin(110,36,'p');pin(330,36,'q');door(434)},
 k(){const c=cx(),v=Z.v;if(once('f',c>370)){mv('door','x',16,.5);ev('fuite',440,270)}if(after('f',.4))trap('t');if(once('p',v.f&&c<180))up('p');
  if(once('g',v.f&&c<92)){mv('door','x',434,.6);ev('fuite',30,270)}if(once('q',v.g&&c>300))up('q')}},
{n:'Vraie ou fausse',h:170,s:['Trois sorties. Quelle générosité.','La lumière d\'une vraie sortie ne tremble pas.'],
 b(){fl(0,480);const t=essai(434,270,434);for(const x of[130,270,434])x===t?door(x):faux(x)}},
{n:'Ne la regardez pas',w:420,h:200,s:['Elle est timide. Dès que vous la regardez, elle monte au plafond.','Tournez-lui le dos et laissez-la venir.'],
 b(){fl(0,420);door(270);pin(380,40,'p')},
 k(){const D=Z.dr,d=D.x+15-cx();if(once('p',cx()>360))up('p');if(!Z.p.moved)return;if(Math.sign(d)===Z.p.face)D.y=Math.max(Z.c+4,D.y-300*DT);else{D.y=Math.min(G-42,D.y+190*DT);if(Math.abs(d)>2)D.x-=Math.sign(d)*85*DT}}},
{n:'La balance',w:460,h:230,s:['Quand vous montez, elle descend. Quand vous descendez, elle monte.','Il faudra vous rencontrer à mi-chemin.'],
 b(){fl(0,460);pt(105,250,62,'a');pt(293,250,62,'b');door(215)},
 k(){Z.dr.y=Z.c+2+(G-Z.p.y-PH)*1.15}},
{n:'Chaises musicales',h:180,s:['Elle change de place. Et quelqu\'un s\'assoit sur l\'ancienne.','Trois déplacements, puis elle se lasse.'],
 b(){fl(0,480);pin(220,40,'p0');pin(434,40,'p1');pin(12,40,'p2');door(225);Z.v.nn=0},
 k(){const v=Z.v,D=Z.dr;if(v.nn<3&&!Z.tw.some(w=>w.id==='door')&&Math.abs(D.x+15-cx())<80){const q='p'+v.nn;v.nn++;mv('door','x',[0,436,16,225][v.nn],.28);ev('fuite',D.x,270);up(q,.09,.4);mv(q,'up',0,.2,'l',1.5)}}}]);

chap('Le second pion','Un second pion refait vos gestes, en retard',[
{n:'Il vous suit',h:180,s:['Vous n\'êtes plus seul. Il refait tout ce que vous faites. Ne le touchez pas.','Au retour, vous allez le croiser. Sautez.'],
 b(){Z.p.x=88;double(1.2);fl(0,122);fl(122,184,'t',{tr:1});fl(184,262);fl(320,480);plate(420,36,'p');door(14,{open:false})},
 k(){if(once('o',E('p').dn)){Z.dr.open=true;ev('ouvre',30,280)}if(once('t',Z.v.o&&cx()<228))trap('t')}},
{n:'Le bon poids',h:170,s:['La cloison ne reste levée que si l\'on pèse sur le bouton. Vous êtes deux.','Attardez-vous sur le bouton, puis partez. Il s\'y attardera aussi.'],
 b(){double(1.5);fl(0,480);plate(110,40,'p');gate(320,'h');pin(374,34,'q');door(434)},
 k(){cloison('h',E('p').dn);if(once('q',cx()>350))up('q')}},
{n:'Tête solide',w:440,h:230,s:['Trop haut pour vous seul. Mais sa tête, à lui, est très solide.','Retombez sur lui, il vous renverra plus haut.'],
 b(){double(1,{tete:1});fl(0,440);bloc(330,190,110,110);door(388,{y:148})}},
{n:'Trois fois vous',w:520,h:180,s:['Vous êtes maintenant trois.','Au retour, un saut pour chacun. Le trou n\'est pas un ami.'],
 b(){Z.p.x=112;double(1.1);double(2.5);fl(0,205);fl(262,520);plate(470,36,'p');door(14,{open:false})},
 k(){if(once('o',E('p').dn)){Z.dr.open=true;ev('ouvre',30,280)}}},
{n:'Relais',h:170,s:['Deux boutons, deux cloisons, et un associé en retard.','Il ouvre derrière vous ce que vous avez pressé devant lui.'],
 b(){double(1.3);fl(0,480);plate(78,34,'p');gate(190,'h');plate(246,34,'q');pin(308,30,'r');gate(366,'i');door(434)},
 k(){if(once('r',cx()>282))up('r');cloison('h',E('p').dn);cloison('i',E('q').dn)}}]);

chap('La pièce à deux faces','Chaque saut retourne la pièce',[
{n:'Recto, verso',h:180,s:['Chaque saut me retourne. Le rouge disparaît, le bleu apparaît.','Visez l\'étagère qui n\'existe pas encore.'],
 b(){Z.flipOn=true;fl(0,100);pt(140,276,60,'a',{set:1});pt(240,262,60,'b',{set:0});fl(345,480);pin(384,34,'p',{up:1,set:1});door(438)}},
{n:'Clous à deux faces',h:160,s:['Les clous aussi ont deux faces. Marchez là où ils ne sont plus.','La sortie n\'existe que côté bleu.'],
 b(){Z.flipOn=true;fl(0,480);pin(90,56,'a',{up:1,set:0});pin(190,56,'b',{up:1,set:1});pin(290,56,'c',{up:1,set:0});door(434,{set:1})}},
{n:'L\'escalier qui cligne',h:250,s:['La sortie est là-haut. Le sol reste disponible en cas de chute.','Disponible, et pointu.'],
 b(){Z.flipOn=true;fl(0,480);pt(90,246,66,'a',{set:1});pt(190,196,66,'b',{set:0});pt(290,146,66,'c',{set:1});pt(388,104,92,'d');pin(0,240,'p');pin(240,240,'q');door(436,{y:62})},
 k(){if(once('u',sur('b'))){up('p',.4);up('q',.4)}}},
{n:'Rouge puis bleu',h:170,s:['Une cloison rouge, une cloison bleue, et quelques fléchettes.','Sauter pour éviter, c\'est aussi me retourner.'],
 b(){Z.flipOn=true;fl(0,480);mur(170,0);mur(310,1);door(434)},per:1.7,
 k(){tous(1.7,()=>{dard(490,G-24,-215);ev('dard',470,280)})}},
{n:'Toute seule',h:170,per:1.9,s:['Je n\'ai pas besoin de vous pour me retourner.','Une seconde pour le rouge, une seconde pour le bleu.'],
 b(){fl(0,90);pt(118,284,58,'a',{set:0});pt(208,278,58,'b',{set:1});pt(298,284,58,'c',{set:0});fl(388,480);door(438)},
 k(){const f=(Z.t/.95|0)%2;if(f!==Z.flip){Z.flip=f;ev('flip',240,200)}}}]);

chap('Haut et bas','La pesanteur change d\'avis',[
{n:'Tête en bas',h:170,s:['Ce rayon inverse le haut et le bas. Le plafond est très propre.','Il était propre.'],
 b(){fl(0,150);fl(330,480);Z.ry.push({x:110},{x:372});hpin(228,40,'p');door(434)},k(){if(once('p',cx()>198))up('p')}},
{n:'Sauter, c\'est tomber',h:150,s:['Ici, on ne saute plus. On tombe de l\'autre côté.','Sol, plafond, sol. Choisissez vos chutes.'],
 b(){Z.gj=1;fl(0,480);pin(100,40,'a',{up:1});hpin(185,64,'b',{up:1});pin(290,64,'c',{up:1});hpin(376,34,'d');door(438)},k(){if(once('d',cx()>345))up('d')}},
{n:'La sortie au plafond',h:190,s:['La sortie est au plafond. Le rayon est au fond, et ne sert qu\'une fois.','Quand vous marchez au plafond, les dés tombent vers vous.'],
 b(){fl(0,205);fl(262,480);Z.ry.push({x:405,seul:1});de(234,'d',{y:G+10,gd:-1});door(60,{y:Z.c,inv:true})},k(){if(once('d',Z.gv<0&&cx()<305))chute('d')}},
{n:'Yoyo',h:190,s:['Quatre rayons. Je me suis un peu emportée.','Ralentir, c\'est choisir où l\'on atterrit.'],
 b(){fl(0,480);Z.ry.push({x:100},{x:190},{x:280},{x:365});hpin(150,40,'a',{up:1});pin(236,44,'b',{up:1});hpin(326,40,'c',{up:1});pin(392,34,'d',{up:1});door(440)}},
{n:'Entre deux',h:160,per:1.8,s:['Des fléchettes au sol, des fléchettes au plafond. À vous de choisir.','Jamais toutes les deux en même temps. Presque.'],
 b(){Z.gj=1;fl(0,480);pin(215,60,'a',{up:1});hpin(325,40,'b',{up:1});door(438)},
 k(){tous(.9,i=>{dard(490,i%2?G-24:Z.c+6,-200);ev('dard',470,i%2?280:150)})}}]);

chap('La pièce rétrécit','Les murs et le plafond se rapprochent',[
{n:'Les murs avancent',h:170,s:['Je me sens à l\'étroit. Pas vous ?','Ne reculez pas. Il n\'y a plus de derrière.'],
 b(){fl(0,150);fl(150,216,'t',{tr:1});fl(216,480);pin(290,34,'p');pin(372,34,'q');door(436)},
 k(){const c=cx();if(Z.p.moved&&Z.rt-Z.p.moved>.4)Z.l=Math.min(400,Z.l+112*DT);if(once('t',c>132))trap('t');if(once('p',c>262))up('p');if(once('q',c>346))up('q')}},
{n:'Chaque saut compte',h:148,s:['À chaque saut, je descends un peu. N\'en gaspillez pas.','Quatre rangées de clous, donc quatre sauts, et un de réserve.'],
 b(){fl(0,480);[84,174,264,354].forEach((x,i)=>pin(x,30,'p'+i,{up:i<3?1:0}));door(436);Z.v.cc=Z.c},
 j(){Z.v.cc+=18;ev('presse',240,Z.c)},k(){if(Z.c<Z.v.cc)Z.c=Math.min(Z.v.cc,Z.c+160*DT);if(once('q',cx()>325))up('p3')}},
{n:'Respirez',h:140,s:['Je descends quand vous bougez. Je remonte quand vous attendez.','Marchez, respirez, marchez.'],
 b(){Z.calme=1;fl(0,480);pin(205,30,'p',{up:1});pin(340,30,'q');door(436)},
 k(){const p=Z.p;if(!p.moved)return;Z.c=Math.abs(p.vx)<12&&p.g!==null?Math.max(Z.c0,Z.c-150*DT):Z.c+92*DT;if(once('q',cx()>312))up('q')}},
{n:'L\'étau',h:250,s:['La sortie est trop haute. Mes murs, eux, ont des marches.','Attendez que les marches se rapprochent. Pas trop.'],
 b(){Z.calme=1;fl(0,480);pt(0,250,44,'a',{al:0});pt(436,200,44,'b',{ar:0});pt(0,152,44,'c',{al:0});pt(210,132,60,'d');door(225,{y:90})},
 k(){if(Z.p.moved){Z.l+=36*DT;Z.r-=36*DT}}},
{n:'La presse',h:170,per:2.4,s:['Je ferme la bouche de temps en temps. Les creux sont confortables.','Quand la poussière tombe, il est temps de descendre.'],
 b(){fl(0,72);fl(72,122,0,{y:G+FOND});fl(122,218);fl(218,268,0,{y:G+FOND});fl(268,362);fl(362,412,0,{y:G+FOND});fl(412,480);door(440)},
 k(){if(!Z.p.moved)return;const t=(Z.rt-Z.p.moved+.75)%2.4,b=G-13,a=Z.c0;Z.v.po=t>1.15&&t<1.6?1:0;
  const y=t<1.6?a:t<1.72?a+(b-a)*((t-1.6)/.12)**2:t<2.02?b:b+(a-b)*(t-2.02)/.38;if(y>=b&&Z.c<b)ev('presse',240,b);Z.c=y}}]);

chap('Sans lumière','Ce qui n\'est pas éclairé n\'existe pas',[
{n:'Sous la lampe',h:180,s:['Ce que la lampe n\'éclaire pas n\'existe pas. Le sol compris.','Elle hésite toujours au milieu. Hésitez avec elle.'],
 b(){Z.calme=1;fl(0,90);lit(90,390);fl(390,480);Z.lt={x:60,y:G-22,r:72};Z.v.ss=0;door(436)},
 k(){const L=Z.lt,v=Z.v;if(!Z.p.moved||Z.rt-Z.p.moved<.3)return;
  if(v.ss===0){L.x+=104*DT;if(L.x>262){v.ss=1;ev('lampe',L.x,200)}}else if(v.ss===1){L.x-=135*DT;if(L.x<195){v.ss=2;ev('lampe',L.x,200)}}else L.x=Math.min(430,L.x+150*DT)}},
{n:'La lampe curieuse',h:170,s:['Cette lampe vous suit. Elle éclaire aussi les clous.','Semez-la pour les clous, attendez-la pour le sol.'],
 b(){Z.calme=1;fl(0,255);lit(255,350);fl(350,480);pin(74,30,'a',{up:1,lit:true});pin(136,92,'b',{up:1,lit:true});pin(384,32,'c',{up:1,lit:true});Z.lt={x:40,y:G-20,r:60};door(438)},
 k(){if(!Z.p.moved||Z.rt-Z.p.moved<.4)return;const m=74*DT;Z.lt.x+=Math.max(-m,Math.min(m,cx()-Z.lt.x))}},
{n:'L\'ampoule',w:520,h:210,s:['L\'ampoule est bien vissée.','Suivez-la de près. Quand elle revient, sautez-la et courez.'],
 b(){Z.calme=1;fl(0,140);lit(140,420);fl(420,520);add('hz',{k:'ampoule',x:205,y:Z.c+42,w:0,h:0,r:21,on:true,rot:0},'m');Z.lt={x:205,y:Z.c+60,r:112};Z.v.ss=0;Z.v.vy=0;door(474)},
 k(){const q=E('m'),v=Z.v;if(v.ss===0&&cx()>92){v.ss=1;ev('corde',q.x,q.y)}
  if(v.ss>=1){v.vy+=1500*DT;q.y+=v.vy*DT;if(q.y>G-21){q.y=G-21;if(v.vy>90)ev('boum',q.x,G);v.vy=v.vy>90?-v.vy*.3:0;if(v.ss===1)v.ss=2}}
  if(v.ss===2){q.x+=112*DT;q.rot+=112*DT/21;if(q.x>372){v.ss=3;ev('lampe',q.x,q.y)}}
  if(v.ss===3){q.x-=125*DT;q.rot-=125*DT/21;if(q.x<-40)q.on=false}Z.lt.x=q.x;Z.lt.y=q.y+(v.ss?0:18)}},
{n:'Faux contact',h:160,per:2.1,s:['Un petit faux contact. Le sol clignote, rien de grave.','Soyez sur un îlot quand la lumière s\'éteint, et ailleurs quand elle revient.'],
 b(){fl(0,100);lit(100,200);fl(200,250);lit(250,360);fl(360,480);pin(200,50,'a');Z.lt={x:240,y:G,r:3000,all:true};Z.v.oo=1;door(436)},
 k(){const c=(Z.t+.1)%2.1,o=c<1.2;Z.lt.warn=o&&c>.9;if(o!==!!Z.v.oo){Z.v.oo=o?1:0;ev('lampe',240,150)}Z.lt.r=o?3000:0;const q=E('a'),to=o&&c>.4?1:0;q.up+=Math.max(-DT*9,Math.min(DT*9,to-q.up))}},
{n:'Allumettes',h:180,s:['La lumière, c\'est vous. Elle ne durera pas.','Chaque allumette vous redonne un peu de sol.'],
 b(){fl(0,60);lit(60,480);pt(150,238,44,'a');pt(330,238,44,'b');pin(228,32,'p',{up:1,lit:true});pin(392,30,'q',{up:1,lit:true});Z.lt={x:40,y:G-15,r:118,moi:true};Z.v.a1=1;Z.v.a2=1;Z.v.a3=1;door(442)},
 k(){const L=Z.lt,p=Z.p,v=Z.v;L.x=cx();L.y=p.y+15;if(p.moved)L.r=Math.max(0,L.r-58*DT);
  ALLU.forEach(([x,y],i)=>{const q='a'+(i+1);if(v[q]===1&&Math.abs(cx()-x)<18&&Math.abs(p.y+15-y)<24){v[q]=2;L.r=118;ev('allume',x,y)}})}}]);

chap('Les pions perdus','Vos anciens pions restent sur place',[
{n:'Marcher sur soi-même',h:170,s:['Trop large pour un saut. Je ne vois qu\'une solution, et elle va vous déplaire.','Voilà. Vous venez de fabriquer une marche.'],
 b(){Z.wr=true;fl(0,480);pin(110,232,'p',{up:1});door(434)}},
{n:'Il faut un poids',h:170,s:['Un bouton réclame un poids. Même le vôtre.','Le bouton est sous les clous. Vous savez déjà ce que cela veut dire.'],
 b(){Z.wr=true;fl(0,480);pin(150,104,'p',{up:1});plate(186,34,'q');gate(320,'h');door(434)},k(){cloison('h',E('q').dn)}},
{n:'L\'escalier de vous',h:230,s:['Une marche ne suffira pas. Il en faut une sur l\'autre.','Restez donc debout sur vous-même. J\'ai un dé pour vous.'],
 b(){Z.wr=true;fl(0,480);bloc(330,194,150,106);pin(262,66,'p',{up:1});de(296,'d',{tmp:.3});door(430,{y:152})},
 k(){const s=E(Z.p.g);if(once('d',s&&s.k==='use'))Z.v.dd=Z.t;if(after('dd',.12))chute('d')}},
{n:'Contrepoids',h:240,s:['L\'ascenseur monte quand le bac de gauche s\'alourdit.','Deux pions dans le bac. Vous en avez justement plusieurs.'],
 b(){Z.wr=true;Z.p.x=210;fl(0,480);pin(20,120,'p',{up:1});bloc(400,168,80,132);pt(306,284,60,'l');door(436,{y:126})},
 k(){const s=E('l'),n=Math.min(2,Z.so.filter(q=>q.k==='use'&&q.x<150).length),y=sur('l')?284-n*42:284;if(s.y!==y)s.ny=y<s.y?Math.max(y,s.y-120*DT):Math.min(y,s.y+120*DT)}},
{n:'Merci à l\'ancien',h:170,fan:1,s:['Un bouton, une cloison, et personne pour vous aider. Pour l\'instant.','Votre essai précédent se rejoue devant vous. Il vous doit bien cela.'],
 b(){Z.p.x=200;if(Z.gh)Z.db.push({fan:1,on:false,x:200,y:G-PH,f:1});fl(0,480);plate(56,36,'q');de(74,'d',{tmp:.5});gate(310,'h');door(434)},
 k(){cloison('h',E('q').dn);const c=cx();if(once('w',c>50&&c<98&&sur(Z.p.g)&&Z.p.y>G-PH-2))Z.v.ww=Z.t;if(after('ww',.35)&&c<110)chute('d')}}]);

chap('Le temps s\'arrête avec vous','Rien ne bouge quand vous ne bougez pas',[
{n:'Ne bougez plus',h:150,per:1,s:['Quand vous vous arrêtez, tout s\'arrête. Prenez votre temps.','Une fléchette basse, une fléchette haute. Regardez avant de sauter.'],
 b(){Z.slow=1;fl(0,480);door(434)},k(){tous(.56,i=>{dard(492,i%3?G-22:G-56,-230);ev('dard',470,280)})}},
{n:'Averse de dés',h:190,s:['Il va pleuvoir. Seulement si vous avancez.','Les dés visent l\'endroit où vous serez.'],
 b(){Z.slow=1;fl(0,480);door(434)},k(){tous(.5,i=>{const x=Math.max(20,Math.min(415,cx()+(i%2?74:30)));de(x,0,{go:true,tmp:.28});ev('corde',x,Z.c)})}},
{n:'Pour attendre, agitez-vous',h:180,per:4.2,s:['L\'étagère n\'avance que si vous bougez. Vous, vous ne devez pas tomber.','Sautillez sur place.'],
 b(){Z.slow=1;fl(0,100);pt(108,288,62,'a',{bx:209,ax:104,om:1.5,ph:-1.57});fl(380,480);door(436)}},
{n:'Trois cloisons',h:160,per:1.6,s:['Trois cloisons qui montent et descendent. Figez-les au bon moment.','Un pas, un regard. Un pas, un regard.'],
 b(){Z.slow=1;fl(0,480);gate(130,'a');gate(235,'b');gate(340,'c');door(434)},
 k(){['a','b','c'].forEach((i,j)=>{const s=E(i),f=Math.max(-.25,Math.min(1,Math.sin(Z.t*3.93+j*2.1)*1.3));s.ny=Z.c0-(f+.25)*.8*(G-Z.c0)})}},
{n:'L\'horloge des pas',h:170,s:['Marcher à droite fait avancer l\'heure. À gauche, elle recule. En l\'air, elle s\'arrête.','La cloison s\'ouvre à trois heures. Marchez à droite, revenez en sautant.'],
 b(){Z.slow=2;fl(0,480);gate(300,'h');door(434)},k(){cloison('h',Z.t>2.25)}}]);

chap('Les murs se touchent','Sortir d\'un côté, revenir de l\'autre',[
{n:'Par le mur',h:170,s:['La sortie est derrière ce mur. Il n\'y a aucun passage à droite.','Avez-vous essayé à gauche ?'],
 b(){Z.wx=1;Z.p.x=150;fl(0,480);bloc(372,Z.c0,16,170);pin(24,34,'p');door(406)},k(){if(once('p',cx()<88))up('p')}},
{n:'Tomber vers le haut',h:220,s:['La sortie est trop haute. Le trou, lui, est très profond.','Si profond qu\'il ressort au plafond. Visez à gauche.'],
 b(){Z.wy=1;fl(0,190);fl(250,480);pt(52,190,118,'a');door(66,{y:148})}},
{n:'Fléchettes éternelles',h:170,s:['Deux fléchettes. Elles ne s\'arrêtent jamais.','Elles font le tour. Vous aussi, vous pouvez.'],
 b(){Z.wx=1;Z.p.x=60;fl(0,200);fl(262,480);plate(400,34,'p');dard(300,G-24,-190,{loop:1});dard(60,G-62,-190,{loop:1});door(120,{open:false})},
 k(){if(once('o',E('p').dn)){Z.dr.open=true;ev('ouvre',135,280)}}},
{n:'La boîte sans porte',h:230,s:['La sortie est dans une boîte fermée de tous les côtés. Sauf un.','Tombez juste.'],
 b(){Z.wy=1;fl(0,210);fl(270,480);pin(160,40,'a',{up:1});pin(280,40,'b',{up:1});bloc(194,126,8,62);bloc(278,126,8,62);pt(194,188,92,'c');pin(202,26,'q',{y:188});door(248,{y:146})},
 k(){if(once('q',Z.p.y<158&&cx()>200&&cx()<280&&Z.t>.5))up('q',.09,.5)}},
{n:'Chute libre',w:420,h:250,s:['Il n\'y a plus de sol. Cela simplifie les choses.','Vous tombez en boucle. Choisissez votre moment pour dévier.'],
 b(){Z.wy=1;Z.vm=300;Z.p.x=30;Z.p.y=Z.c;pt(70,190,110,'a');pin(70,110,'p',{y:190,up:1});pt(236,150,74,'b');pin(236,74,'q',{y:150,up:1});pt(330,240,90,'c');pin(330,90,'r',{y:240,up:1});door(262,{y:206})}}]);

chap('Les mots','Chaque mot fait ce qu\'il dit',[
{n:'Lisez avant de marcher',h:180,s:['Un mot est toujours ce qu\'il dit. Au moment où il le dit.','Les mots changent quand vous leur montez dessus.'],
 b(){fl(0,90);mot(112,282,54,'SOL','a');mot(192,282,58,'CLOU','b');mot(272,282,54,'SOL','c');fl(352,480);door(434)},
 k(){if(once('x',sur('a'))){E('b').txt='SOL';E('c').txt='CLOU';ev('mot',220,282)}if(once('y',sur('b'))){E('c').txt='VIDE';ev('mot',300,282)}}},
{n:'Ressort',h:260,s:['Celui-ci vous veut du bien. Une seule fois.','Prenez votre élan avant de lire la suite.'],
 b(){fl(0,480);mot(170,278,66,'RESSORT','a');bloc(330,176,150,124);pin(372,30,'p');door(434,{y:134})},
 k(){if(once('x',E('a').hit))Z.v.xx=Z.t;if(after('xx',.15)){E('a').txt='CLOU';ev('mot',200,278)}E('p').y=176;if(once('p',cx()>330))up('p')}},
{n:'Fragile',h:150,s:['Fragile, fragile, ressort, fragile. Ne lisez pas trop vite.','Le ressort est sincère. Le plafond aussi.'],
 b(){fl(0,80);mot(98,284,58,'FRAGILE','a');mot(174,284,58,'FRAGILE','b');mot(250,284,58,'RESSORT','c');mot(326,284,58,'FRAGILE','d');hpin(200,160,'p',{up:1});fl(404,480);door(438)}},
{n:'Le mot de passe',h:170,s:['La sortie de droite est une image. Le mot, lui, est exact.','Les mots tournent à chaque saut. Attrapez le bon.'],
 b(){fl(0,480);['CLOU','VIDE','SORTIE'].forEach((t,i)=>mot(120+i*90,208,62,t,'m'+i));faux(434);Z.v.rr=0},
 j(){Z.v.rr=(Z.v.rr+1)%3;for(let i=0;i<3;i++)E('m'+i).txt=['CLOU','VIDE','SORTIE'][(i+Z.v.rr)%3];ev('mot',240,208)}},
{n:'Les mots mentent',h:170,s:['Dans cette pièce, les mots mentent.','Le sol pique, les clous portent. Et le vide ?'],
 b(){Z.ment=1;fl(0,80);mot(100,284,56,'CLOU','a');mot(172,284,54,'SOL','b');mot(242,284,56,'VIDE','c');mot(314,284,54,'SOL','d');fl(386,480);door(436)}}]);

chap('Tout à la fois','La dernière porte',[
{n:'Le revers du double',h:180,s:['Deux faces, deux pions, et une sortie timide. Dans la même pièce.','Au retour, les étagères seront du bon côté. Vous aussi, je l\'espère.'],
 b(){Z.flipOn=true;double(1.7);fl(0,95);pt(126,278,62,'a',{set:1});pt(216,266,62,'b',{set:0});fl(312,480);door(434)},
 k(){if(once('f',cx()>378)){mv('door','x',14,.5);ev('fuite',434,270)}}},
{n:'Plafond obscur',h:170,s:['Le sol a disparu, le plafond pique, et la lampe vous suit.','Le plafond ne pique que sous la lumière.'],
 b(){Z.gj=1;Z.calme=1;fl(0,95);fl(372,480);hpin(165,96,'a',{up:1,lit:true});hpin(320,30,'b',{up:1});Z.lt={x:36,y:215,r:92};door(436)},
 k(){if(!Z.p.moved||Z.rt-Z.p.moved<.35)return;const m=82*DT;Z.lt.x+=Math.max(-m,Math.min(m,cx()-Z.lt.x))}},
{n:'Le temps presse',h:170,per:1.7,s:['Le mur n\'avance que si vous bougez. Le bouton est contre le mur.','Pas un geste de trop.'],
 b(){Z.slow=1;Z.p.x=236;fl(0,480);plate(44,36,'p');pin(150,32,'q');door(434,{open:false})},
 k(){Z.l+=(Math.abs(Z.p.vx)>12||Z.p.g===null?1:0)*20*DT;if(once('o',E('p').dn)){Z.dr.open=true;ev('ouvre',449,280)}if(once('q',Z.v.o&&cx()>122))up('q');tous(.85,()=>{dard(492,G-23,-215);ev('dard',470,280)})}},
{n:'Le mot de la chute',h:230,s:['Le trou mène au plafond. Le plafond mène aux mots.','Déviez avant de lire.'],
 b(){Z.wy=1;const g=Z.tries%2?0:1;fl(0,190);fl(250,480);mot(g?186:196,158,56,'CLOU','a');mot(g?118:262,158,60,'SORTIE','b');mot(g?262:118,158,56,'CLOU','c')}},
{n:'La dernière pièce',h:210,s:['Trois cordons. Je vous déconseille de les tirer.','Un cordon tiré reste tiré, même si vous vous brisez.','Arrêtez. Je commence à m\'ouvrir.'],
 b(){Z.calme=1;const f=Z.mem.phase;Z.v.ph=f;fl(0,110);fl(110,370,'t',{tr:1});fl(370,480);fl(110,370,'l',{lit:true,on:false});
  pt(302,278,56,'a',{set:1,on:false});pt(212,266,56,'b',{set:0,on:false});pt(122,278,56,'c',{set:1,on:false});if(f===1){Z.p.x=424;Z.p.face=-1}
  if(f<3)door(225,{y:-60,open:false});else door(225);etape()},
 k(){const v=Z.v,c=cx(),p=Z.p;
  if(v.ph<3&&Math.abs(c-v.cd)<14&&p.y>G-110&&Z.rt>.2){v.ph++;Z.mem.phase=v.ph;ev('tire',c,p.y);etape()}
  if(v.ph===0)tous(.8,i=>{const x=Math.max(24,Math.min(420,c+p.vx*(i%2?.12:.42)));de(x,0,{go:true,tmp:.3});ev('corde',x,Z.c)});
  if(v.ph===2){const L=Z.lt;if(Z.t>v.l0+.5)L.x+=(v.di>0?112:-150)*DT;if(v.di>0&&L.x>285&&!v.bk){v.di=-1;v.bk=1;ev('lampe',L.x,200)}if(v.di<0&&L.x<215)v.di=1;L.x=Math.min(440,L.x)}
  if(v.ph===3&&once('z',Math.abs(c-240)<72))trap('t')}}]);
/* Étapes de la dernière pièce */
function etape(){
  const f=Z.v.ph;Z.v.cd=[452,28,452,0][f];Z.flipOn=f===1;Z.flip=0;Z.lt=null;
  for(const i of['a','b','c'])E(i).on=f===1;E('l').on=f===2;
  if(f===1||f===2)trap('t');
  if(f===2){Z.lt={x:62,y:G-22,r:76};Z.v.l0=Z.t;Z.v.di=1;Z.v.bk=0}
  if(f===3){const t=E('t');t.on=true;t.op=0;Z.hz=Z.hz.filter(h=>h.k!=='de');mv('door','y',G-42,.9,'o');Z.dr.open=true;ev('ouvre',240,200)}
}

/* Un conseil par pièce, donné seulement si le joueur le demande (bouton Aide) */
const AIDES=[
'Les fentes dans le sol signalent une trappe : sautez juste avant. Des clous sortent aussi à votre approche, et leur place change d\'un essai à l\'autre.',
'Approchez doucement de chaque dé, laissez-le tomber, puis sautez par-dessus. L\'un d\'eux attend que vous soyez passé : ne vous arrêtez pas juste après lui.',
'L\'étagère tombe dès que vous la touchez : ressautez aussitôt. À l\'arrivée, sautez encore, car des clous sortent.',
'Appuyez brièvement : un petit saut passe entre les clous du sol et ceux du plafond.',
'Pressez le bouton à gauche. Au retour, sautez la trappe qui s\'ouvre, puis arrêtez-vous pour laisser tomber le dé.',
'Suivez la sortie à gauche, puis de nouveau à droite. À chaque trajet, sautez la trappe, puis les clous.',
'La vraie sortie brille sans trembler. Les fausses se franchissent en sautant par-dessus.',
'Faites un pas vers la gauche, puis attendez. Dos tourné, la sortie descend et vient jusqu\'à vous.',
'Montez sur une étagère, puis sautez vers la sortie : elle descend pendant que vous montez.',
'Dès que la sortie s\'échappe, arrêtez-vous : des clous sortent à la place qu\'elle vient de quitter. Après trois fuites, elle ne bouge plus.',
'Pressez le bouton à droite, puis revenez à la sortie. En chemin, sautez par-dessus le second pion, puis par-dessus la trappe.',
'Restez une seconde sur le bouton, pas davantage, puis courez vers la cloison : le second pion pèsera à votre place. Sautez les clous qui sortent derrière.',
'Arrêtez-vous à un pas du mur, puis sautez sur place juste avant que le second pion n\'arrive. Retombez sur sa tête et visez la corniche.',
'Pressez le bouton à droite, puis revenez. Il faut un saut pour chaque pion et un saut pour le trou.',
'Passez sur un bouton, puis attendez devant la cloison : elle se lève quand le second pion y passe à son tour. Sautez les clous avant la seconde cloison.',
'Sautez vers l\'étagère en pointillé : elle devient solide pendant le saut. À l\'arrivée, un saut de plus efface les clous bleus.',
'Un saut avant chaque rangée la fait disparaître : sautez, puis marchez au travers. Trois sauts en tout.',
'L\'étagère visée doit être en pointillé au moment où vous sautez. Si elle ne l\'est pas, sautez d\'abord une fois sur place.',
'Un saut efface la cloison rouge, un autre efface la bleue. Sauter une fléchette compte aussi.',
'La pièce se retourne à un rythme régulier. Sautez juste avant que l\'étagère suivante n\'apparaisse : rouge, bleu, rouge.',
'Au plafond, le saut vous éloigne du plafond. Sautez les clous qui sortent au milieu, puis traversez le second rayon.',
'Changez de côté avant chaque rangée de clous : plafond, sol, plafond, puis sol.',
'Sautez le trou, touchez le rayon à droite, puis revenez par le plafond. Un dé monte vers vous au milieu : laissez-le passer, puis sautez-le.',
'Réglez votre vitesse entre deux rayons : ralentir ou accélérer change l\'endroit où vous touchez le sol ou le plafond.',
'Les fléchettes alternent, une au sol, une au plafond. Changez de côté juste après le passage de l\'une d\'elles.',
'Ne vous arrêtez pas. Sautez la trappe, puis les deux rangées de clous qui sortent devant vous.',
'Un seul saut par rangée de clous, et le plus court possible : le plafond descend à chaque fois.',
'Arrêtez-vous quand le plafond approche : il remonte tant que vous êtes immobile. Sautez les clous lorsqu\'il est au plus haut.',
'Attendez en bas que les murs se rapprochent, puis grimpez : à gauche, à droite, à gauche, et enfin au centre.',
'Descendez dans un creux quand la poussière tombe. Dès que le plafond remonte, courez au creux suivant.',
'Restez au centre de la lumière et suivez-la, même quand elle recule.',
'Courez devant la lampe : dans l\'ombre, les clous n\'existent pas. Attendez-la ensuite au bord du vide pour que le sol apparaisse.',
'Suivez l\'ampoule de près quand elle roule vers la droite. Quand elle revient, sautez par-dessus et courez.',
'Traversez quand la lumière est allumée. Quand elle s\'éteint, soyez sur l\'îlot du milieu, et repartez dès qu\'elle revient.',
'La lumière s\'éteint en deux secondes. Passez par les trois allumettes : sur l\'étagère, au sol, puis sur l\'étagère.',
'Laissez-vous tomber sur les clous : votre pion perdu reste sur place et sert de marche à l\'essai suivant.',
'Perdez un pion sur le bouton, au milieu des clous. Son poids garde la cloison levée, et vous pouvez marcher dessus.',
'Perdez un premier pion au pied du mur. Montez dessus et laissez le dé vous écraser : vous aurez deux marches.',
'Perdez deux pions dans les clous de gauche : leur poids fait monter l\'étagère de droite. Montez dessus, puis sautez.',
'Allez d\'abord vous faire écraser sur le bouton de gauche. À l\'essai suivant, votre ancien pion y retourne : attendez devant la cloison.',
'Arrêtez-vous dès qu\'une fléchette approche et regardez sa hauteur. Sautez les basses ; les hautes passent au-dessus de vous.',
'Les dés visent l\'endroit où vous seriez en courant tout droit. Changez d\'allure, ou reculez d\'un pas quand l\'un d\'eux tombe devant vous.',
'Marchez de long en large pour faire venir l\'étagère. Une fois dessus, continuez à petits pas pour qu\'elle avance encore.',
'Avancez par petits pas : les cloisons ne bougent qu\'avec vous. Franchissez chacune quand elle commence à se lever.',
'Marchez vers la droite, puis revenez à gauche uniquement en sautant : l\'heure ne recule pas en l\'air. Recommencez jusqu\'à trois heures.',
'Partez à gauche, sautez les clous et traversez le mur : vous ressortirez à droite, près de la sortie.',
'Tombez dans le trou : vous réapparaissez au plafond. Dirigez-vous vers la gauche pendant la chute.',
'Pressez le bouton à droite, puis revenez par le côté de votre choix : les murs se traversent. Sautez la fléchette basse ; la haute vous manque si vous restez au sol.',
'Sautez les clous et tombez dans le trou : vous retomberez du plafond dans la boîte. Allez aussitôt à droite.',
'Vous pouvez tomber en boucle autant de fois que nécessaire : avancez un peu à droite à chaque tour. Passez enfin sous l\'étagère du milieu.',
'Le deuxième mot devient SOL quand vous êtes sur le premier. Depuis le deuxième, sautez par-dessus le troisième.',
'Sautez sur RESSORT et poussez à droite. N\'y retombez pas, il se change en clou ; d\'autres clous sortent sur la corniche.',
'Sautez de FRAGILE en FRAGILE sans vous attarder. Évitez RESSORT : il vous projette dans les clous du plafond.',
'Placez-vous sous le mot situé à gauche de SORTIE, puis sautez : SORTIE s\'y déplace au même instant.',
'Marchez sur CLOU et sur VIDE, jamais sur SOL.',
'La sortie s\'enfuira à gauche. Au retour, l\'étagère visée doit être en pointillé quand vous sautez ; sinon, sautez d\'abord sur place.',
'Passez au plafond et courez devant la lampe : dans l\'ombre, les premiers clous n\'existent pas. Laissez-vous tomber juste avant les seconds.',
'Arrêtez-vous pour réfléchir : tout se fige. Allez au bouton sans détour, puis sautez les clous au retour.',
'Regardez d\'abord où se trouve SORTIE. Tombez ensuite dans le trou et dirigez-vous vers ce mot pendant la chute.',
'Tirez les trois cordons l\'un après l\'autre ; un cordon tiré le reste, même après une perte. À la fin, le sol s\'ouvre sous la sortie : arrivez-y en sautant.'];
