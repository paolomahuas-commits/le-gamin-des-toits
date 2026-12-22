/* Aucun passage impossible à trois : chaque niveau de la bande est comparé au niveau solo (sols, pièges, porte), au départ et après
   réapparition à chaque point de sauvegarde reçu d'un équipier. Usage : node tests/passages.js */
const {lance,URL,dors}=require('./outils');
(async()=>{const b=await lance(),fails=[];const ok=(n,c,d)=>{console.log((c?'OK     ':'ECHEC  ')+n+(!c&&d!==undefined?' : '+JSON.stringify(d).slice(0,900):''));if(!c)fails.push(n)};
  const errs=[],page=async()=>{const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await dors(300);
    await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const G=__G,C=G.CO;let tk=0;const W=window.OU={};
      W.graine=()=>{let s=7;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}};
      W.pair=(id,n,o)=>({presence:Object.assign({g:1,c:'T',id,nm:id,h:0,m:3,ph:1,lv:n,ds:0,cp:-1,cz:C.cz|0,go:0,gl:0,x:G.P?G.P.x-900:0,y:G.P?G.P.y:0,vx:0,vy:0,f:1,gd:0,al:1,hd:0,v:'x',tk:++tk,ev:[]},o)});
      W.solo=n=>{C.on=false;C.tri=false;C.mates={};W.graine();G.start(n);G.skip();G.setMode('play')};
      W.bande=n=>{C.room={presence(){},connected(){return true}};C.code='T';C.host=true;C.tri=true;C.sl=['u1','u2'];C.on=true;G.coPeers({peers:[W.pair('u1',n),W.pair('u2',n)]});W.graine();G.coBegin(n);G.skip();G.setMode('play');C.hold=false};
      W.geo=()=>{const L=G.L,o={};for(const k of ['solids','spikes','rollers','jets','statues','mdoors','slings','cps','trigs']){const v=L[k]||[];o[k]=v.filter(q=>q&&!(k=='solids'&&q.x==0&&q.y==0&&q.h==16)).map(q=>['x','y','w','h','n','kind','dir','on','lane','fake','closed'].map(f=>q[f]===undefined||typeof q[f]=='object'?'':typeof q[f]=='number'?Math.round(q[f]):q[f]).join())}
        o.porte=L.door?[[L.door.x|0,L.door.y|0,!!L.door.closed].join()]:[];o.sens=[[L.grav,L.jumps,!!L.mirror,L.flood?Math.round(L.flood.y)+'/'+Math.round(L.flood.v):''].join()];return o};
      W.ecart=(a,c)=>{const d=[];for(const k in a){const m=a[k].filter(x=>!c[k].includes(x)),q=c[k].filter(x=>!a[k].includes(x));if(m.length||q.length)d.push(k+' solo['+m.slice(0,2).join(' | ')+'] bande['+q.slice(0,4).join(' | ')+']')}return d}});return p};
  /* ajouts voulus à plusieurs, vérifiés à part : la herse et ses plaques, les faux sols et piques de Hors champ, le message des drones */
  const VOULU={'Le palais':/^(solids|spikes|trigs)/,'Hors champ':/^(solids|spikes)/,'Les drones':/^trigs/};
  const part=async(k,pas)=>{const p=await page();const r=await p.evaluate(([k,pas])=>{const G=__G,C=G.CO,W=OU,o=[];let nb=0,cps=0;
    for(let n=k;n<G.LEVELS.length;n+=pas){if(n==36)continue;const nom=G.LEVELS[n].name;try{W.solo(n);const a=W.geo(),nc=G.L.cps.map(c=>!c.fake);W.bande(n);nb++;for(const e of W.ecart(a,W.geo()))o.push([n,nom,'départ',e]);
      /* points de sauvegarde (les boss ont leurs propres reprises, voir boss.js) */
      if([35,46,51,56,61].includes(n))continue;
      for(let i=0;i<nc.length;i++){if(!nc[i])continue;cps++;const mort=()=>{G.god=false;G.L.life2=G.L.life3=false;G.setMode('play');G.L.fx=null;if(G.P.alive)G.die({t:'fall'});W.graine();for(let q=0;q<420&&!G.P.alive;q++)G.step(1/120);return G.P.alive};
        W.solo(n);if(nom=='La criée')G.flags.hold=1;if(G.L.drSec!==undefined)G.flags.drGo=1;const c=G.L.cps[i];G.god=true;for(let q=0;q<40&&!(G.cpSave&&G.cpSave.i==i);q++){G.P.x=c.x-9;G.P.y=c.y-32;G.P.vx=G.P.vy=0;G.step(1/120)}
        if(!(G.cpSave&&G.cpSave.i==i)){o.push([n,nom,'point '+i,'solo : non atteint']);continue}if(!mort()){o.push([n,nom,'point '+i,'solo : pas de réapparition']);continue}const s=W.geo(),sx=[G.P.x|0,G.P.y|0];
        W.bande(n);if(G.L.drSec!==undefined)G.flags.drGo=1;G.god=true;for(let q=0;q<520;q++)G.step(1/120);G.coPeers({peers:[W.pair('u1',n,{cp:i}),W.pair('u2',n)]});if(C.cp!=i){o.push([n,nom,'point '+i,'bande : non reçu '+C.cp]);continue}
        if(!mort()){o.push([n,nom,'point '+i,'bande : pas de réapparition']);continue}const t=W.geo(),tx=[G.P.x|0,G.P.y|0];if(Math.abs(sx[0]-tx[0])>20||Math.abs(sx[1]-tx[1])>40)o.push([n,nom,'point '+i,'endroit '+sx+' / '+tx]);
        for(const e of W.ecart(s,t))o.push([n,nom,'point '+i,e])}}catch(e){o.push([n,nom,'erreur',e.message])}}return{o,nb,cps}},[k,pas]);await p.close();return r};
  const R=await Promise.all([0,1,2].map(k=>part(k,3))),tout=R.flatMap(r=>r.o),nb=R.reduce((s,r)=>s+r.nb,0),cps=R.reduce((s,r)=>s+r.cps,0),mal=tout.filter(e=>!(VOULU[e[1]]&&VOULU[e[1]].test(e[3])));
  if(process.env.DETAIL)for(const e of tout)console.log('   ',e.join(' · '));
  ok(nb+' niveaux à trois identiques au solo au départ',!mal.some(e=>e[2]=='départ'||e[2]=='erreur'),mal.filter(e=>e[2]=='départ'||e[2]=='erreur').slice(0,6));
  ok(cps+' points de sauvegarde reçus d’un équipier : même niveau qu’en solo',!mal.some(e=>e[2].startsWith('point')),mal.filter(e=>e[2].startsWith('point')).slice(0,6));
  const p=await page();const S=await p.evaluate(()=>{const G=__G,C=G.CO,W=OU,o={},ix=n=>G.LEVELS.findIndex(l=>l.name==n),pas=n=>{for(let i=0;i<n;i++)G.step(1/120)};
    /* un sol qui s'effondre chez un équipier reste en place chez les autres */
    const f=ix('La faux');W.bande(f);G.god=true;pas(10);const k=G.L.trigs.findIndex(t=>t.sh&&t.re),t=G.L.trigs[k];G.coPeers({peers:[W.pair('u1',f,{ev:[[900,'tg',0,k,'']]}),W.pair('u2',f)]});pas(60);o.sol=k>=0&&!t.done&&!G.L.solids.some(s=>s.fall);
    /* sauts comptés : le point reçu d'un équipier recharge toujours les sauts quand on le touche */
    const j=G.LEVELS.findIndex(l=>l.scarf);W.bande(j);G.god=true;pas(520);const c=G.L.cps.find(q=>q.jumps),ci=G.L.cps.indexOf(c);G.coPeers({peers:[W.pair('u1',j,{cp:ci}),W.pair('u2',j)]});G.L.jumps=0;G.P.x=c.x-9;G.P.y=c.y-32;G.P.vy=0;pas(4);o.sauts=[C.cp==ci,G.L.jumps,c.jumps];
    /* la criée : la porte du fond existe après réapparition dans la cale */
    const q=ix('La criée');W.bande(q);G.god=true;pas(520);G.coPeers({peers:[W.pair('u1',q,{cp:0}),W.pair('u2',q)]});G.god=false;G.L.life2=G.L.life3=false;G.die({t:'fall'});for(let i=0;i<420&&!G.P.alive;i++)G.step(1/120);o.cale=[G.P.y>16*32,G.L.door&&G.L.door.x/32>50];
    /* le palais : resté seul, une seule plaque suffit ; trois joueurs avec un seul derrière aussi */
    const l=ix('Le palais');const seul=(m)=>{W.bande(l);G.god=true;pas(20);for(let i=0;i<150;i++){if(i%10==0)G.coPeers({peers:m()});G.P.x=60.6*32;if(G.P.y>14*32-30)G.P.y=14*32-30;if(i<3)G.P.y=14*32-32;G.step(1/120)}return!!G.flags.herse};
    o.devant=seul(()=>[W.pair('u1',l,{x:80*32}),W.pair('u2',l,{ph:2,x:80*32})]);o.derriere=seul(()=>[W.pair('u1',l,{x:80*32}),W.pair('u2',l,{x:20*32})]);return o});
  ok('Un sol tombé chez un équipier reste en place chez vous',S.sol,S);ok('Les sauts comptés se rechargent à un point reçu',S.sauts[0]&&S.sauts[1]>=S.sauts[2],S.sauts);
  ok('La criée : la cale a toujours sa porte de sortie',S.cale[0]&&S.cale[1],S.cale);ok('Le palais : le dernier derrière ouvre seul la herse',S.devant&&!S.derriere,S);
  ok('Aucune erreur',errs.length==0,errs.slice(0,4));await b.close();console.log(fails.length?'\n'+fails.length+' échec(s)':'\nTout est bon');process.exit(fails.length?1:0)})();
