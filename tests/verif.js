/* Vérifications automatiques du jeu. Usage : node tests/verif.js  (code de sortie 0 = tout va bien) */
const path=require('path');
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node_modules/playwright')}
const URL='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{
  const b=await pw.chromium.launch();const fails=[];const ok=(n,c,d)=>{console.log((c?'OK     ':'ECHEC  ')+n+(d?' : '+d:''));if(!c)fails.push(n)};
  const page=async()=>{const p=await (await b.newContext({viewport:{width:960,height:544}})).newPage();p.__e=[];p.on('pageerror',e=>p.__e.push(e.message));await p.goto(URL);await p.waitForTimeout(300);return p};
  /* 1. les 70 niveaux démarrent sans erreur */
  {const p=await page();await p.evaluate(()=>{const G0=__G.LEVELS.length;for(let n=0;n<G0;n++){const G=__G;G.start(n);G.skip();G.god=true;for(let i=0;i<150;i++)G.step(1/120)}});ok('Démarrage des 70 niveaux',p.__e.length==0,p.__e.slice(0,2).join(' | '))}
  /* 2. duo : mort puis réapparition sur tous les niveaux (sauf 36, bonus solo) */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,bad=[];G.CO.code='TEST';for(let n=0;n<=69;n++){if(n==36)continue;G.coBegin(n);if(n==0&&G.mode!='tuto')bad.push('tuto');if(G.mode=='tuto')G.setMode('play');G.CO.hold=false;for(let i=0;i<500;i++)G.step(1/120);G.CO.hold=false;G.CO.rw=false;G.die({t:'fall'});for(let i=0;i<240;i++)G.step(1/120);if(!(G.mode=='play'&&G.P.alive))bad.push(n)}return bad});ok('Duo : mort et réapparition (69 niveaux)',r.length==0&&p.__e.length==0,r.join(',')||p.__e[0])}
  /* 3. duo : manette simulée, souris, clavier font avancer le joueur (L'écho, Le jumeau) */
  for(const n of [12,19])for(const mode of ['manette','souris','clavier']){
    const p=await (await b.newContext({viewport:{width:960,height:544}})).newPage();p.__e=[];p.on('pageerror',e=>p.__e.push(e.message));
    await p.addInitScript(()=>{window.__pad={buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0],connected:true,id:'pad',index:0,mapping:'standard'};navigator.getGamepads=()=>[window.__pad]});
    await p.goto(URL);await p.waitForTimeout(300);
    await p.evaluate(n=>{const G=__G;G.CO.code='T';G.coBegin(n);G.CO.hold=false;for(let i=0;i<400;i++)G.step(1/120);G.L.crush=null;G.god=true},n);
    const x0=await p.evaluate(()=>__G.P.x);
    if(mode=='manette')await p.evaluate(()=>{__pad.buttons[15].pressed=true;__pad.buttons[15].value=1});
    if(mode=='souris'){await p.mouse.move(700,300);await p.mouse.down()}
    if(mode=='clavier')await p.keyboard.down('ArrowRight');
    await p.waitForTimeout(1200);const x1=await p.evaluate(()=>__G.P.x);
    ok(`Duo niveau ${n} : ${mode} avance`,x1-x0>100&&p.__e.length==0,'dx='+Math.round(x1-x0))}
  /* 4. corde : tire le joueur quand le partenaire est loin (L'écho, Le jumeau) */
  for(const n of [12,19]){const p=await page();const r=await p.evaluate(n=>{const G=__G;G.CO.code='T';G.coBegin(n);G.CO.hold=false;G.god=true;for(let i=0;i<400;i++)G.step(1/120);G.L.crush=null;const x0=G.P.x;for(let i=0;i<240;i++){G.CO.partner={lv:n,ph:1,x:x0+500,y:G.P.y,vx:0,vy:0,gd:true,al:true,f:1,t:performance.now(),hd:0,nm:'B'};G.step(1/120)}return{d:G.P.x-x0,alive:G.P.alive}},n);ok(`Corde niveau ${n}`,r.d>100&&r.alive&&p.__e.length==0,'tirée de '+Math.round(r.d))}
  /* 5. Forain en duo : l'hôte envoie des attaques, l'invité les reproduit */
  {const mk=async h=>{const p=await page();await p.evaluate(h=>{const G=__G;G.CO.code='T';G.CO.host=h;G.god=true;G.coBegin(35);G.CO.hold=false;G.CO.partner={lv:35,ph:1,x:0,y:0,vx:0,vy:0,gd:1,al:1,f:1,t:performance.now(),hd:0,nm:'X'}},h);return p};
    const A=await mk(true),B=await mk(false);let seen=0,n=0;
    for(let k=0;k<40;k++){const evs=await A.evaluate(()=>{const G=__G;G.CO.G.ok=true;G.CO.G.al=1;G.CO.G.x=G.P.x+60;G.CO.G.y=G.P.y;for(let i=0;i<30;i++)G.step(1/120);return G.CO.evq.map(q=>q.e)});
      const f=evs.filter(e=>e[0]>seen);if(f.length)seen=Math.max(...f.map(e=>e[0]));n+=f.length;
      await B.evaluate(f=>{const G=__G;G.CO.G.ok=true;G.CO.G.al=1;G.CO.G.x=G.P.x+60;G.CO.G.y=G.P.y;for(const e of f)G.L.fnEv(e);for(let i=0;i<30;i++){G.step(1/120);window.__mx=Math.max(window.__mx||0,G.L.proj.length)}},f)}
    const pb=await B.evaluate(()=>window.__mx||0);ok('Forain duo : événements transmis et reproduits',n>0&&pb>0&&A.__e.length+B.__e.length==0,n+' événements, '+pb+' projectiles max côté invité')}

  /* 6. idées de gameplay : chaque surprise se déclenche quand on entre dans sa zone */
  const idee=async(n,nom,fn,chk)=>{const p=await page();const r=await p.evaluate(([n,fn])=>{const G=__G;G.start(n);G.stEnd&&G.stEnd();for(let i=0;i<150;i++)G.skip&&G.skip();G.god=true;for(let i=0;i<60;i++)G.step(1/120);
    const tp=(x,gy)=>{const P=G.P;P.x=x*32;P.y=gy*32-P.h;P.vx=0;P.vy=0;G.cam.x=Math.max(0,P.x-400);G.cam.y=0;G.L.crush=null},st=k=>{for(let i=0;i<k;i++)G.step(1/120)};
    return eval('('+fn+')')({G,tp,st})},[n,fn]);ok(`Idée niveau ${n} : ${nom}`,chk(r)&&p.__e.length==0,JSON.stringify(r).slice(0,90))};
  await idee(0,'trou et planche',"({G,tp,st})=>{tp(43.5,14);st(400);return G.L.solids.some(q=>q.kind=='plat'&&q.on&&Math.abs(q.x/32-45)<1.5)}",r=>r);
  await idee(4,'faux boss mouette',"({G,tp,st})=>{tp(57,14);st(700);return G.L.msg&&G.L.msg.text}",r=>/mouette/.test(r));
  await idee(5,'faux point de sauvegarde annulé',"({G,tp,st})=>{tp(52,31);st(600);return G.L.toast&&G.L.toast.text}",r=>/annulée/.test(r));
  await idee(9,'plafond illusoire',"({G,tp,st})=>{tp(61,31);st(500);return G.L.msg&&G.L.msg.text}",r=>/théâtraux/.test(r));
  await idee(21,'fausse mort',"({G,tp,st})=>{tp(41.5,15);st(60);return G.L.frz>0}",r=>r);
  await idee(25,'faux ralenti',"({G,tp,st})=>{tp(60.3,14);st(80);return G.L.msg&&G.L.msg.text}",r=>/ralentit/.test(r));
  await idee(29,'avertissement qui dit vrai',"({G,tp,st})=>{tp(24.3,14);st(40);const P=G.P;P.vy=-400;P.ground=false;P.x=26*32;st(10);return G.L.spikes.some(s=>s.hidden&&s.out>.5)}",r=>r);
  await idee(39,'zone aux commandes inversées',"({G})=>G.L.zones&&G.L.zones.length",r=>r>=1);
  await idee(13,'porte sourde ouverte par le bruit',"({G,tp,st})=>{tp(70,13);G.L.noise=35;st(30);const g=G.L.solids.find(q=>q.kind=='wall'&&Math.abs(q.x-74.4*32)<2);st(150);return !g.on}",r=>r);
  await idee(14,'lune qui fuit',"({G,tp,st})=>{tp(10,14);st(200);return G.L.msg&&G.L.msg.text}",r=>/lune/.test(r));
  await idee(37,'double et interrupteur',"({G,tp,st})=>{tp(106.5,14);st(600);return G.L.jets.filter(j=>j.kind=='laser'&&j.x>111*32&&j.x<121*32).every(j=>j.on==0)}",r=>r);
  await idee(38,'rails : aller simple',"({G,tp,st})=>{tp(33.5,9);st(40);const f=G.L.solids.find(q=>q.fall&&q.fake&&Math.abs(q.x-28*32)<200);return !!f}",r=>r);
  await idee(42,'panneau qui change d’avis',"({G,tp,st})=>{tp(135,14);st(30);return G.L.signs.some(s=>/demi-tour/.test(s.text))}",r=>r);
  /* 7. mécaniques réservées au duo : chaque niveau est lancé en cordée avec un faux partenaire */
  const duo=async(nom,n,host,fn,chk)=>{const p=await page();const r=await p.evaluate(([n,host,fn])=>{const G=__G;G.CO.code='T';G.CO.host=host;G.god=true;G.coBegin(n);G.CO.hold=false;
    const gh=(x,gy,vx)=>{const q=G.CO.partner={lv:n,ph:1,x:x*32-9,y:gy*32-30,vx:vx||0,vy:0,gd:1,al:1,f:1,t:performance.now(),hd:0,nm:'Test',ds:0,pl:0};Object.assign(G.CO.G,{ok:true,al:1,init:true,x:q.x,y:q.y,vx:q.vx,vy:0,gd:1,hd:0,f:1})};
    const me=(x,gy)=>{const P=G.P;P.x=x*32-9;P.y=gy*32-P.h;P.vx=0;P.vy=0;G.cam.x=Math.max(0,P.x-400);G.cam.y=Math.max(0,P.y-250);G.L.crush=null};
    const st=k=>{for(let i=0;i<k;i++){G.CO.partner&&(G.CO.partner.t=performance.now());G.step(1/120)}};
    return eval('('+fn+')')({G,gh,me,st})},[n,host,fn]);ok(`Duo ${nom}`,chk(r)&&p.__e.length==0,JSON.stringify(r).slice(0,100)+(p.__e.length?' ERREUR '+p.__e[0]:''));return p};
  const gate=G=>G.L.solids.find(q=>q.kind=='wall'&&Math.abs(q.x-71*32)<2&&q.w<40);
  await duo('palais : une seule plaque, la herse reste',8,true,"({G,gh,me,st})=>{gh(40,14);me(60.8,14);st(300);const g=gate(G);return g&&g.on}".replace('gate(G)','G.L.solids.find(q=>q.kind==\'wall\'&&Math.abs(q.x-71*32)<2&&q.w<40)'),r=>r);
  await duo('palais : deux plaques, la herse s’ouvre',8,true,"({G,gh,me,st})=>{gh(66.8,14);me(60.8,14);st(500);const g=G.L.solids.find(q=>q.kind=='wall'&&Math.abs(q.x-71*32)<2&&q.w<40);return !g||!g.on}",r=>r);
  await duo('crue : un partenaire immobile devient une marche',15,true,"({G,gh,me,st})=>{gh(6,57);me(15,50);st(260);const g=G.CO.G;return G.L.solids.some(q=>q.on&&q.kind=='plat'&&Math.abs(q.x+q.w/2-(g.x+9))<2&&Math.abs(q.y-(g.y-10))<2)}",r=>r);
  await duo('hors champ : l’hôte voit les faux sols',18,true,"({G,gh,me,st})=>{gh(5,16);me(3,16);st(30);return G.L.duoSee}",r=>r=='solids');
  await duo('hors champ : l’invité voit les piques',18,false,"({G,gh,me,st})=>{gh(5,16);me(3,16);st(30);return G.L.duoSee}",r=>r=='spikes');
  await duo('étage à l’envers : bascule reçue',27,false,"({G,gh,me,st})=>{gh(60,14);me(62,14);st(30);const g0=G.L.grav;G.L.duoEv([1,'dgv',0,-1,'']);return [g0,G.L.grav]}",r=>r[0]==1&&r[1]==-1);
  await duo('étage à l’envers : bascule émise',27,true,"({G,gh,me,st})=>{gh(60,14);me(62,14);st(30);G.L.grav=-1;st(5);return G.CO.evq.some(q=>q.e[1]=='dgv'&&q.e[3]==-1)}",r=>r);
  await duo('salle des fêtes : échange des commandes (hôte)',28,true,"({G,gh,me,st})=>{gh(20,14);me(4,14);let mx=0,ev=false;for(let k=0;k<4100;k++){G.CO.partner.t=performance.now();G.step(1/120);G.P.x=4*32;G.P.y=14*32-G.P.h;G.P.vy=0;mx=Math.max(mx,G.L.inv||0);ev=ev||G.CO.evq.some(q=>q.e[1]=='dsw')}return [mx,ev]}",r=>r[0]>4&&r[1]);
  await duo('salle des fêtes : échange reçu (invité)',28,false,"({G,gh,me,st})=>{gh(20,14);me(4,14);G.L.duoEv([1,'dsw',0,0,'']);let mx=0;for(let k=0;k<400;k++){G.CO.partner.t=performance.now();G.step(1/120);G.P.x=4*32;G.P.y=14*32-G.P.h;G.P.vy=0;mx=Math.max(mx,G.L.inv||0)}return mx}",r=>r>4);
  {const p=await duo('foire : choix d’un piège envoyé',30,true,"({G,gh,me,st})=>{gh(10,14);me(3,14);st(200);return 1}",r=>r);
   await p.keyboard.press('2');const ev=await p.evaluate(()=>__G.CO.evq.some(q=>q.e[1]=='dvt'&&q.e[3]==2));ok('Duo foire : touche 2 envoie le piège',ev&&p.__e.length==0)}
  await duo('foire : piège reçu (pot qui tombe)',30,false,"({G,gh,me,st})=>{gh(10,14);me(3,14);st(30);const n0=G.L.spikes.length;G.L.duoEv([1,'dvt',0,2,'']);return G.L.spikes.length-n0}",r=>r==1);
  await duo('drones : visent le joueur le plus proche',40,true,"({G,gh,me,st})=>{me(98,14);gh(92,14);st(30);const a=G.dzU({x:2900},G.P.x+9),b=G.dzU({x:3300},G.P.x+9);G.CO.G.ok=false;const c=G.dzU({x:2900},G.P.x+9);return [Math.round(a.x),Math.round(b.x),Math.round(c.x),Math.round(G.P.x+9)]}",r=>r[0]<3000&&r[1]==r[3]&&r[2]==r[3]);
  await duo('portail : la corde se détache cinq secondes',41,true,"({G,gh,me,st})=>{gh(80,14);me(99.8,14);st(60);const a=G.L.noRope,px=G.CO.px;st(700);return [a>0,px,G.L.noRope]}",r=>r[0]&&r[1]==0&&r[2]==0);
  /* 8. améliorations de synchronisation */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,C=G.CO;C.code='T';C.host=false;G.god=true;G.coBegin(30);C.hold=false;for(let i=0;i<30;i++)G.step(1/120);
    const np={id:'zz',lv:30,ph:1,bs:0,vq:0,nt:0,wk:0,ft:0,fs:0,ev:[[5,'dvt',0,2,'']]};C.partner=np;C.pId='zz';C.pEv=0;C.pBs=0;C.pVq=0;C.pNt=0;
    const n0=G.L.spikes.length;const ph=C.ph;C.ph=0;G.coSync(np);const buf=C.dq.length;C.ph=ph;G.coSync(np);return {buf,added:G.L.spikes.length-n0,left:C.dq.length}});
   ok('Événement duo reçu trop tôt : mis en attente puis appliqué',r.buf==1&&r.added==1&&r.left==0&&p.__e.length==0,JSON.stringify(r))}

  {const p=await page();const r=await p.evaluate(()=>{const G=__G;G.CO.code='T';G.coBegin(5);G.CO.hold=false;const C=G.CO;
    for(let i=0;i<14;i++)C.evq.length<20&&G.CO.evq.push({t:performance.now(),e:[++C.evn,'tg',i,i,'x'.repeat(64)]});
    const a=G.coState(),len=JSON.stringify(a).length;C.pAk=C.evn;const b=G.coState();
    C.partner={lv:5,ph:1,x:0,y:0,vx:0,vy:0,gd:1,al:1,f:1,t:performance.now(),hd:0,nm:'Léa',ds:3,pl:2};C.ds=2;C.ds0=0;C.pds0=0;C.pulls=1;C.p0=0;G.coEndTable();
    return {n:a.ev.length,len,n2:b.ev.length,cells:document.getElementById('ceG').children.length}});
   ok('Événements : accusé de réception',r.n>0&&r.n2==0&&r.len<3600,JSON.stringify(r));ok('Écran de fin : tableau à deux colonnes',r.cells==12&&p.__e.length==0,r.cells+' cases')}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G;G.CO.code='T';G.coBegin(9);G.CO.hold=false;G.god=true;for(let i=0;i<30;i++)G.step(1/120);const c=G.L.cps.findIndex(q=>q&&!q.fake);if(c<0)return null;G.coAdoptCp(c,true);const q=G.L.cps[c];return Math.abs(G.P.x+G.P.w/2-q.x)<2}); 
   ok('Reprise au point de sauvegarde du partenaire',r===true&&p.__e.length==0,String(r))}

  /* 7. monde aquatique (niveaux 47-50) : nage, air, noyade, créatures, accessibilité de la porte */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};G.start(47);G.skip();G.god=false;G.L.aq.lane=false;for(let i=0;i<60;i++)G.step(1/120);
    const y0=G.P.y;G.keys.jump=true;for(let i=0;i<150;i++)G.step(1/120);G.keys.jump=false;o.monte=y0-G.P.y;
    for(let i=0;i<120*8;i++){G.keys.jump=true;G.step(1/120)}G.keys.jump=false;o.air=G.L.aq.air;
    G.start(47);G.skip();G.L.aq.lane=false;for(let i=0;i<30;i++)G.step(1/120);let t=0;while(G.P.alive&&t<45*120){G.step(1/120);t++}o.noye=t/120;return o});
   ok('Nage : le saut fait monter, l’air se recharge à la surface',r.monte>60&&r.air>.95&&p.__e.length==0,Math.round(r.monte)+' px, air '+r.air.toFixed(2));
   ok('Nage : noyade au fond après environ 19 s',r.noye>16&&r.noye<23,r.noye.toFixed(1)+' s')}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G;G.start(47);G.skip();G.god=false;for(let i=0;i<60;i++)G.step(1/120);let t=0;const s=G.L.aq.sy;while(G.P.alive&&t<10*120){G.P.y=s-80;G.P.vy=0;G.step(1/120);t++}return {t:t/120,alive:G.P.alive}});
   ok('Surface : la mouette empêche de rester hors de l’eau',!r.alive&&r.t>1.8&&r.t<3,r.t.toFixed(1)+' s')}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};G.start(51);G.skip();G.god=true;for(let i=0;i<60;i++)G.step(1/120);const bs=()=>G.L.aq.bs;
    for(let k=0;k<3;k++){const ax=[22,44,56][k];
      for(let i=0;i<60;i++){G.P.x=ax*32-9;G.P.y=11.5*32-G.P.h/2;G.P.vx=0;G.P.vy=0;G.step(1/120)}if(k==0)o.verrou=bs().an==0;
      for(let i=0;i<120*11;i++){G.P.x=ax*32-6*32;G.P.y=8*32;G.P.vx=0;G.P.vy=0;G.step(1/120)}
      for(let i=0;i<60;i++){G.P.x=ax*32-9;G.P.y=11.5*32-G.P.h/2;G.P.vx=0;G.P.vy=0;G.step(1/120)}o['ancre'+(k+1)]=bs().an==k+1;if(k<2&&bs().an==k+1)o['cp'+k]=!!(G.cpSave&&G.cpSave.lvl==51&&G.cpSave.i>0)}
    for(let i=0;i<120*6;i++){G.P.x=6*32;G.P.y=9*32;G.P.vx=0;G.P.vy=0;G.step(1/120)}o.duel=bs().ph==2&&bs().hp>=1;
    let t=0,hpMin=3;while(!bs().win&&t<120*150){G.P.x=5*32;G.P.y=9*32;G.P.vx=0;G.P.vy=0;G.step(1/120);t++;hpMin=Math.min(hpMin,bs().hp)}
    o.degats=hpMin<3;o.victoire=!!bs().win;o.porte=G.L.door&&!G.L.door.closed;o.duree=Math.round(t/120);
    G.start(51);G.skip();G.L.aq.onCp({duel:1,hp:3,an:3});o.reprise=G.L.aq.bs.ph==2&&!!G.L.aq.bs.cap&&Math.abs(G.L.aq.bs.cap.x-G.P.x)<20*32;
    G.start(51);G.skip();G.L.aq.onCp({an:2});o.reprise2=G.L.aq.bs.an==2&&G.L.aq.bs.ph==1;
    return o});
   ok('Capitaine : ancres, duel, dégâts, victoire, porte, reprise',r.verrou&&r.ancre1&&r.ancre2&&r.ancre3&&r.cp0&&r.cp1&&r.reprise2&&r.duel&&r.degats&&r.victoire&&r.porte&&r.reprise&&p.__e.length==0,JSON.stringify(r))}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};
    const T=(nm,mk,secs,pinY)=>{G.start(47);G.skip();G.god=false;G.L.aq.lane=false;G.L.aq.sky=-99;for(let i=0;i<20;i++)G.step(1/120);G.P.x=20*32;G.P.y=pinY*32;for(const c of G.L.aq.cr)c.on=false;mk();let dead=false;for(let k=0;k<secs*120&&!dead;k++){G.P.x=20*32;G.P.vx=0;G.P.vy=0;G.P.y=pinY*32;G.step(1/120);if(!G.P.alive)dead=true}o[nm]=dead};
    T('perle-appât',()=>G.aqAdd('lure',21.5,10,{}),3,10);
    T('faux banc',()=>G.aqAdd('decoy',21,10,{}),4,10);
    T('rocher qui respire',()=>G.aqAdd('camo',21,10.5,{}),4,10);
    T('fausse surface',()=>G.aqAdd('fakesurf',20.5,10,{}),3,10);
    T('filet',()=>G.aqAdd('net',12,0,{trig:0,x1:60,sp:100}),5,4);
    T('anguille',()=>G.aqAdd('eel',0,0,{trig:0}),9,12);
    G.start(47);G.skip();G.god=true;for(let i=0;i<20;i++)G.step(1/120);for(const c of G.L.aq.cr)c.on=false;G.aqAdd('drift',20,10,{x1:60});G.P.x=21*32;G.P.y=10*32;let n=0;for(let k=0;k<120*8;k++){G.P.x=21*32;G.P.y=10*32;G.P.vx=0;G.P.vy=0;G.step(1/120)}o['courant de mines']=G.L.aq.cr.filter(c=>c.vxd).length>=4;
    return o});
   ok('Faux pièges et pièges mobiles : tous mortels ou actifs',Object.values(r).every(x=>x)&&p.__e.length==0,JSON.stringify(r))}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G;let o={};for(const [n,band] of [[47,'b'],[47,'h'],[48,'b'],[50,'h']]){G.start(n);G.skip();G.god=true;for(let i=0;i<30;i++)G.step(1/120);let seen=0;const gy=G.L.aq;
      G.P.x=8*32;G.P.y=(band=='b'?15:4.2)*32;
      for(let i=0;i<120*9;i++){G.P.vx=0;G.P.vy=0;if(band=='b')G.P.y=15.4*32-G.P.h;else G.P.y=4.5*32;G.step(1/120);if(G.L.aq.cr.some(c=>c.lane))seen=1}
      o[n+band]=seen}
    return o});
   ok('Couloirs gardés : des poissons surgissent si l’on reste au fond ou en haut',Object.values(r).every(x=>x),JSON.stringify(r))}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o=[];const it={47:[36,16],48:[80,18],49:[87,21],50:[75,24]};
    for(const n of [47,48,49,50]){G.start(n);G.skip();G.god=true;for(let i=0;i<30;i++)G.step(1/120);const [x,gy]=it[n];let m=null;
      for(let k=0;k<400&&!m;k++){G.P.x=x*32-9;G.P.y=gy*32-G.P.h-2;G.P.vx=0;G.P.vy=0;G.step(1/120);if(G.mode=='choose')m=1}
      o.push(!!m)}
    const sil=[];for(const n of [47,48,49,50]){G.start(n);G.skip();G.god=true;for(let i=0;i<30;i++)G.step(1/120);const S=G.L.aq.sil;let k=0;for(const s of S){G.P.x=s.tx+40;G.P.y=6*32;G.P.vx=0;G.P.vy=0;for(let i=0;i<120*(s.dl+2);i++){G.P.x=s.tx+40;G.P.y=6*32;G.P.vy=0;G.step(1/120)}if(s.st&&s.t>0)k++}sil.push(k+'/'+S.length)}
    return {o,sil}});
   ok('Bonus et malus aquatiques : objets cachés trouvables (4 niveaux)',r.o.every(x=>x)&&p.__e.length==0,JSON.stringify(r.o));
   ok('Silhouettes : 2 par niveau, déclenchées',r.sil.every(x=>x=='2/2'),r.sil.join(' '))}

  {const p=await page();const r=await p.evaluate(()=>{const G=__G,out={};let HY=384;
    const fresh=()=>{G.start(47);G.skip();G.god=false;const a=G.L.aq;a.cr.length=0;a.bu.length=0;G.L.solids.length=0;const P=G.P;P.x=20*32;P.y=384;P.vx=0;P.vy=0;G.keys.jump=G.keys.left=G.keys.right=G.keys.down=false;G.cam.x=Math.max(0,P.x-340);G.cam.y=0;HY=384;return P};
    const run=(sec,f)=>{for(let i=0;i<sec*120;i++){if(G.P.alive){G.P.y=HY;G.P.vy=0}if(f)f(i);G.step(1/120);if(!G.P.alive)return true}return false};
    const A=G.aqAdd,T=(nm,setup,sec,exp,f)=>{fresh();setup();out[nm]=run(sec,f)==exp};
    T('sardine',()=>A('sardine',32,12.5,{x1:8,y1:12.5,trig:10,sp:175}),6,true);T('lune',()=>A('moon',20.6,20,{y1:5,trig:10,sp:150}),6,true);T('bouche',()=>A('bouche',27,12.5,{}),8,true);T('ballon',()=>A('ballon',27,12.5,{}),8,true);
    T('guppy',()=>{const c=A('guppy',20.6,12.5,{});c.tm=1e9;c.tx=c.x;c.ty=c.y;c.sp=0},4,true);T('carpe',()=>{const c=A('carp',20.6,12.5,{});c.tm=1e9;c.tx=c.x;c.ty=c.y;c.sp=0},4,true);T('piranha rouge',()=>A('pir_r',29,12.5,{}),6,true);T('piranha vert',()=>{const c=A('pir_g',16,12.5,{x1:26});c.t=.396},6,true);
    T('requin gris',()=>A('sh_g',34,12.5,{z0:10,z1:60}),10,true);T('requin marteau',()=>A('sh_h',10,12.5,{x1:32,amp:0}),8,true);T('requin noir',()=>A('sh_k',34,12.8,{x1:38,z0:10,z1:45}),8,true);
    T('algue fouet',()=>{A('whip',20.6,15);HY=13*32},4,true);T('algue gueule',()=>{A('maw',20.6,15);HY=12.5*32},4,true);T('algue piège',()=>{A('trap',20.6,15);HY=13*32},4,true);
    T('algue piège : on se libère en appuyant vite',()=>{A('trap',20.6,15);HY=13*32},4,false,i=>{if(i>60&&i%12==0)G.keys.jump=!G.keys.jump});
    T('étoile suiveuse',()=>A('star_r',22,12.5,{}),8,true);T('étoile mine',()=>A('star_m',21.5,12.5,{}),5,true);T('huître piégée',()=>A('oyster',20.6,12.5,{}),3,true);
    T('étoile mine : on peut fuir',()=>A('star_m',21.5,12.5,{}),5,false,i=>{if(i==5)G.P.x-=200});
    {fresh();A('jel_f',20.6,12.5,{dr:0,dv:0});run(.3);out['méduse-fleur ralentit']=G.L.aq.slow>0&&G.P.alive}
    {fresh();A('jel_e',20.6,12.5,{dr:0,dv:0});run(.3);out['méduse électrique affaiblit']=G.L.aq.weak>0&&G.P.alive}
    {fresh();A('jel_g',20.6,12.5,{dr:0,dv:0});run(.3);out['méduse fantôme inoffensive']=G.P.alive}
    {fresh();A('pearl',20.6,12.5,{});G.L.aq.air=.2;run(.3);out['perle recharge']=G.L.aq.air>.95}
    {fresh();A('airb',20.6,12.5,{});G.L.aq.air=.2;run(.3);out['bulle d’air recharge']=G.L.aq.air>.5}
    return out});
   for(const k in r)ok('Créature : '+k,r[k]===true);ok('Créatures : aucune erreur',p.__e.length==0,p.__e.slice(0,2).join(' | '))}
  /* 8. univers et monde animal 3-6 à 3-15 : un robot maladroit (hasard fixé) parcourt chaque niveau jusqu'à la porte, malgré pièges et rotations */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,res={};let sd;Math.random=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
   for(let n=52;n<=61;n++)for(const graine of [12345,1,2,3,4,5]){if(res[n])break;sd=graine;G.start(n);G.skip();for(let i=0;i<150;i++)G.step(1/120);
    let won=false,edge=10,hold=.25,jt=0,wasG=false;
    for(let i=0;i<120*420&&!won;i++){const P=G.P,L=G.L;if(L.enter||(L.bsb&&L.bsb.st!='wait')){won=true;break}
     const sol=L.solids.filter(s=>s.on&&!s.fall),fx=P.x+P.w/2,fy=P.y+P.h,under=x=>sol.some(s=>x>=s.x&&x<=s.x+s.w&&s.y>=fy-6&&s.y<=fy+10);
     let dist=999;for(let d=0;d<120;d+=4)if(!under(fx+d)){dist=d;break}
     const wall=sol.some(s=>s.kind!='plat'&&s.h>20&&fx+22>s.x&&fx<s.x&&s.y<fy-8&&s.y+s.h>fy-30);
     const spkA=L.spikes.some(s=>s.out>.3&&s.dir=='up'&&Math.abs(s.x+s.n*16-fx-26)<s.n*16+16&&s.y>fy-60),rolA=L.rollers.some(q=>q.on&&q.x>fx-10&&q.x-fx<85);
     const dr=L.door;let dir=1;if(dr&&dr.x+dr.w/2<fx-4&&fx>dr.x-40)dir=-1;G.keys.right=dir>0;G.keys.left=dir<0;if(dr&&dr.pre&&dr.pre()){const dd=dr.x+dr.w/2-fx;if(dd>-60&&dd<6*32){G.keys.right=false;G.keys.left=dd>-60&&dd<5.5*32&&!(dr.x<dr.w)}else if(dd>=6*32&&dd<8*32){G.keys.right=false;G.keys.left=false}}
     if(!P.alive)G.keys.jump=false;else{if(P.ground&&!wasG){edge=Math.random()*30;hold=.12+Math.random()*.2}
      if(P.ground&&(dist<edge||wall||spkA||rolA||(n>=57&&Math.random()<.012))&&dir>0&&jt<=0){G.keys.jump=true;G.jump();jt=hold}else if(P.ground&&dir<0&&Math.random()<.02){G.keys.jump=true;G.jump();jt=hold}
      if(jt>0){jt-=1/120;if(jt<=0)G.keys.jump=false}wasG=P.ground}
     G.step(1/120)}
    G.keys.right=G.keys.left=G.keys.jump=false;res[n]=won}return res});
   for(const n in r)ok('Univers : la porte du niveau '+n+' est atteignable (robot)',r[n]===true&&p.__e.length==0)}
  /* 8a. univers 52-56 : chaque monde a sa rotation (visuelle seulement) */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};
    const run=(n,f)=>{G.start(n);G.skip();G.god=true;for(let i=0;i<150;i++)G.step(1/120);return f()};
    o.perm=run(52,()=>{for(let i=0;i<120*6;i++)G.step(1/120);return Math.abs(G.L.rot)});
    o.jump=run(53,()=>{let m=0;G.keys.jump=true;G.jump();for(let i=0;i<60;i++){G.step(1/120);m=Math.max(m,Math.abs(G.L.rot))}G.keys.jump=false;return m});
    o.surge=run(54,()=>{let m=0;for(let i=0;i<120*20;i++){G.step(1/120);m=Math.max(m,Math.abs(G.L.rot))}return m});
    o.still=run(55,()=>{G.keys.right=true;for(let i=0;i<120*2;i++)G.step(1/120);G.keys.right=false;return Math.abs(G.L.rot)});
    o.hop=run(56,()=>{let m=0;G.keys.jump=true;G.jump();for(let i=0;i<60;i++){G.step(1/120);m=Math.max(m,-G.L.hopY)}G.keys.jump=false;return m});
    return o});
   ok('Univers : horloge (rotation permanente)',r.perm>.5,JSON.stringify(r));ok('Univers : boîte à musique (rotation au saut)',r.jump>.2);ok('Univers : boule à neige (secousses)',r.surge>.4);ok('Univers : laverie (tour à l’arrêt)',r.still>.8);ok('Univers : station (le monde saute)',r.hop>20&&p.__e.length==0)}
  /* 8c. portes thématiques : chacune s'anime à l'approche, et tue le joueur sans mode dieu */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};
    for(const n of [52,53,54,55,56]){G.start(n);G.skip();for(let i=0;i<150;i++)G.step(1/120);const d=G.L.door,x0=d.x,y0=d.y;let moved=false,died=false;
      for(let i=0;i<120*4;i++){const P=G.P;if(P.alive&&!died){P.x=x0-3.2*32;P.y=13*32-P.h;P.vx=0;P.vy=0;P.ground=true}else if(!P.alive)died=true;G.step(1/120);if(d.rot||d.x!==x0||d.y!==y0||d.closed)moved=true}
      o[n]={moved,died}}
    return o});
   for(const n in r)ok('Porte thématique du niveau '+n+' : animation'+(r[n].died?' (mortelle)':''),r[n].moved&&p.__e.length==0,JSON.stringify(r[n]))}
  /* 8b. fin du monde aquatique : la scène de la boussole se déclenche à la sortie du niveau 51 */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G;G.start(51);G.skip();G.god=true;for(let i=0;i<60;i++)G.step(1/120);G.finish();const o={mode:G.mode,v:G.ST&&G.ST.v};G.stSeek(5);for(let i=0;i<5;i++)G.step(1/60);return o});
   ok('Fin du monde aquatique : scène de la boussole',r.mode=='story'&&r.v==18&&p.__e.length==0,JSON.stringify(r))}
  /* 8d. fin de la station : la scène de la lanterne se déclenche à la sortie du niveau 56 */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G;G.start(56);G.skip();G.god=true;for(let i=0;i<60;i++)G.step(1/120);G.finish();const o={mode:G.mode,v:G.ST&&G.ST.v};G.stSeek(5);for(let i=0;i<5;i++)G.step(1/60);return o});
   ok('Fin de la station : scène de la lanterne',r.mode=='story'&&r.v==19&&p.__e.length==0,JSON.stringify(r))}
  /* 10a. station (3-10) : le relais des dix départs (leviers aux deux bouts, pics, rotations enchaînées) ; un joueur non invincible meurt sur un pic levé */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G;G.start(56);G.skip();G.god=true;for(let i=0;i<200;i++)G.step(1/120);G.P.x=117*32;G.P.y=12*32;G.P.vx=0;G.P.vy=0;for(let i=0;i<60;i++)G.step(1/120);
   const modes=[];let last=-1;for(let i=0;i<120*200;i++){const c=G.L.bsb,P=G.P;if(c.n!=last){last=c.n;modes.push(G.L.spinK)}if(!G.L.door.closed)break;
    if(c.st=='run'){const v=c.lev[c.n%2];if(Math.abs(P.x+P.w/2-v.x)>10){P.x=v.x-P.w/2;P.y=12*32;P.vx=0;P.vy=0}}G.step(1/120)}
   const opened=!G.L.door.closed,n=G.L.bsb.n;
   G.start(56);G.skip();G.god=false;for(let i=0;i<200;i++)G.step(1/120);G.P.x=117*32;G.P.y=12*32;G.P.vx=0;G.P.vy=0;for(let i=0;i<60;i++)G.step(1/120);
   const c=G.L.bsb,v=c.lev[0];G.P.x=v.x-G.P.w/2;G.P.y=12*32;for(let i=0;i<30;i++)G.step(1/120);for(let i=0;i<150;i++)G.step(1/120);
   const q=c.sl.find(q=>q.on);G.P.x=q.x-G.P.w/2;G.P.y=12*32;G.P.vx=0;G.P.vy=0;let died=false;for(let i=0;i<240;i++){G.step(1/120);if(!G.P.alive){died=true;break}}
   return {opened,n,modes:modes.join(','),died}});ok('Station : dix départs, cinq rotations enchaînées, porte ouverte, pic mortel',r.opened&&r.n==10&&r.died&&p.__e.length==0,JSON.stringify(r))}
  /* 10b. tyrannosaure (3-15) : le robot rapporte les trois œufs (invincible, positions téléportées) ; sans lui le boss tue un joueur immobile */
  for(const [n,x0] of [[61,166]]){const p=await page();const r=await p.evaluate(([n,x0])=>{const G=__G;G.start(n);G.skip();G.god=true;for(let i=0;i<200;i++)G.step(1/120);G.P.x=x0*32;G.P.y=12*32;G.P.vx=0;G.P.vy=0;for(let i=0;i<30;i++)G.step(1/120);G.P.x=(x0+3)*32;
 let opened=false;
 for(let i=0;i<120*240;i++){const L=G.L,P=G.P,c=L.bsb;if(!L.door.closed){opened=true;break}
  if(c.st=='run'||c.st=='roam'||c.st=='atk'||c.st=='roar'){const tx=(c.carry?167.5:182.5)*32;if(Math.abs(P.x+P.w/2-tx)>12){P.x=tx-P.w/2;P.y=12*32;P.vx=0;P.vy=0}}
  G.step(1/120)}
 G.start(n);G.skip();G.god=false;for(let i=0;i<200;i++)G.step(1/120);G.P.x=(x0+2)*32;G.P.y=12*32;G.P.vx=0;G.P.vy=0;for(let i=0;i<30;i++)G.step(1/120);G.P.x=(x0+9)*32;
 let died=false;for(let i=0;i<120*60;i++){G.step(1/120);if(!G.P.alive){died=true;break}}
 return {opened,died}},[n,x0]);ok('Mini-boss du niveau '+(n+1)+' : trois œufs rapportés, porte ouverte ; un joueur immobile meurt',r.opened&&r.died&&p.__e.length==0,JSON.stringify(r))}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,res=[];for(const [n,x,gy,tx] of [[58,27.5,8.4,55],[60,98.7,7.6,121.5],[56,55.7,4.9,104]]){G.start(n);G.skip();for(let i=0;i<150;i++)G.step(1/120);const P=G.P;P.x=x*32-9;P.y=gy*32-45;P.vx=0;P.vy=0;for(let i=0;i<20;i++)G.step(1/120);res.push(Math.abs(G.P.x/32-tx)<2)}return res});ok('Portails cachés : trois raccourcis du volume 2 téléportent',r.every(Boolean)&&p.__e.length==0,JSON.stringify(r))}
  /* 9. lianes du marais : portée de lancer limitée (vitesse 450), mais chaque traversée reste possible (rejeu de trajets trouvés par un robot) */
  {const p=await page();const r=await p.evaluate((HOPS)=>{const G=__G,res={};for(const h of HOPS){G.start(h.lvl);G.skip();G.god=false;for(let q=0;q<150;q++)G.step(1/120);const L=G.L,P=G.P;L.mx.sp.length=0;L.mx.td.length=0;L.mx.ml.length=0;
      const q=h.q;P.x=q.jx*32;P.y=14*32-P.h;P.vx=0;P.vy=0;P.ground=true;G.keys.right=true;let stage=0,tA=0,jumped=false,ok=false;
      for(let i=0;i<120*16;i++){const t=i/120,m=L.mx;if(!jumped&&t>=q.jd){G.keys.jump=true;G.jump();jumped=true}if(jumped&&t>=q.jd+q.jh)G.keys.jump=false;
        if(m.att){const v=m.att;const k=q.pol[stage]==0?(Math.sign(v.w)||1):q.pol[stage]==1?1:q.pol[stage]==2?-1:0;G.keys.right=k>0;G.keys.left=k<0;if(tA==0)tA=t;if(t-tA>=q.trs[stage]){G.jump();stage++;tA=0;G.keys.right=true;G.keys.left=false}}
        G.step(1/120);if(!P.alive)break;if(!m.att&&stage>=h.n&&P.ground){const tx=(P.x+P.w/2)/32;ok=tx>=h.tg[0]&&tx<=h.tg[1];break}}
      G.keys.right=false;G.keys.left=false;G.keys.jump=false;res[h.id]=ok}
    return res},[{"id":"42A","lvl":42,"n":1,"tg":[65.4,80],"q":{"jx":50.3135,"jd":0.445,"jh":0.3121,"pol":[1,1],"trs":[2.1849]}},{"id":"42B","lvl":42,"n":1,"tg":[118.4,150],"q":{"jx":105.8195,"jd":0.2143,"jh":0.2755,"pol":[0,2],"trs":[0.6599]}},{"id":"43A","lvl":43,"n":2,"tg":[79.8,83],"q":{"jx":64.6251,"jd":0.2096,"jh":0.3094,"pol":[1,3],"trs":[2.3425,0.5508]}},{"id":"43B","lvl":43,"n":2,"tg":[98,109],"q":{"jx":80.5017,"jd":0.0114,"jh":0.1652,"pol":[0,2],"trs":[0.8044,1.8961]}},{"id":"44A","lvl":44,"n":1,"tg":[74.7,84],"q":{"jx":62.6652,"jd":0.1676,"jh":0.2749,"pol":[1,0],"trs":[0.3697]}},{"id":"44B","lvl":44,"n":1,"tg":[133.2,150],"q":{"jx":121.2753,"jd":0.1804,"jh":0.2382,"pol":[1,2],"trs":[1.0664]}},{"id":"45A","lvl":45,"n":2,"tg":[49.2,58],"q":{"jx":28.4642,"jd":0.2663,"jh":0.3241,"pol":[1,1],"trs":[0.5193,0.3599]}},{"id":"46A","lvl":46,"n":1,"tg":[43.7,53],"q":{"jx":31.7803,"jd":0.1676,"jh":0.2749,"pol":[1,0],"trs":[0.3697]}}]);
   for(const k in r)ok('Lianes : la traversée '+k+' reste possible',r[k]===true);ok('Lianes : aucune erreur',p.__e.length==0)}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,res={};const C=8,PW=18,PH=30;
    for(const n of [47,48,49,50,51]){G.start(n);G.skip();const L=G.L,P=G.P,sol=L.solids.filter(s=>s.on&&s.kind!='bones'),W=L.ww*32,H=L.wh*32,nx=Math.floor(W/C),ny=Math.floor(H/C);
      const free=(a,b)=>{const x=a*C,y=b*C;if(x<0||y<0||x+PW>W||y+PH>H)return false;for(const s of sol)if(x<s.x+s.w&&x+PW>s.x&&y<s.y+s.h&&y+PH>s.y)return false;return true};
      const sx=Math.round(P.x/C),sy=Math.round(P.y/C),d=L.door,gx=Math.round((d.x+d.w/2-PW/2)/C),gy=Math.round((d.y+d.h-PH)/C),seen=new Uint8Array(nx*ny),q=[[sx,sy]];seen[sy*nx+sx]=1;let f=false;
      while(q.length){const [x,y]=q.pop();if(Math.abs(x-gx)<=2&&Math.abs(y-gy)<=3){f=true;break}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=nx||Y>=ny||seen[Y*nx+X]||!free(X,Y))continue;seen[Y*nx+X]=1;q.push([X,Y])}}
      res[n]=f}
    return res});
   for(const n in r)ok('Aquatique : la porte du niveau '+n+' est atteignable',r[n]===true)}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G;let nan=0;for(const n of [47,48,49,50,51]){G.start(n);G.skip();G.god=true;for(let i=0;i<120*40;i++){G.keys.right=i%700<500;G.keys.jump=i%90<30;G.keys.down=i%400>300;G.step(1/120);if(!isFinite(G.P.x)||!isFinite(G.P.y))nan++}G.keys.right=G.keys.jump=G.keys.down=false}return nan});
   ok('Aquatique : 40 s de nage aléatoire par niveau sans erreur',r==0&&p.__e.length==0,p.__e.slice(0,2).join(' | '))}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,bad=[];const ts=['fall','spike','roll','bite','bomb','burn','water','whip','smoke','shears','hook','book','moon','toad'];for(const n of [0,15,25,32,40,45,50,52,54,56]){for(const t of ts){try{G.start(n);G.skip();for(let i=0;i<60;i++)G.step(1/120);G.god=false;G.L.life2=false;G.L.life3=false;if(t=='fall'){G.P.y=G.L.wh*32+60;G.step(1/120)}else G.die({t});for(let i=0;i<200;i++)G.step(1/120)}catch(e){bad.push(n+':'+t+':'+e.message)}}}return bad});ok('Animations de mort (14 causes, 10 niveaux)',r.length==0&&p.__e.length==0,r.slice(0,2).join(' | ')+p.__e.slice(0,2).join(' | '))}
  /* 11. duo des niveaux 56 et 61 : deux pages qui s'échangent présence et événements ; mêmes compteurs, mêmes motifs, mêmes œufs */
  {const duo=async(LV,fn)=>{const mk=async h=>{const p=await page();await p.evaluate(([h,n])=>{const G=__G;G.CO.code='T';G.CO.host=h;G.god=true;G.coBegin(n);G.CO.hold=false;G.CO.partner={lv:n,ph:1,x:0,y:0,vx:0,vy:0,gd:1,al:1,f:1,t:performance.now(),hd:0,nm:'X',ds:0,pl:0}},[h,LV]);return p};
    const A=await mk(true),B=await mk(false);
    const sx=async(f,t)=>{const r=await f.evaluate(()=>({s:__G.coState(),ev:__G.CO.evq.map(q=>q.e)}));await t.evaluate(r=>{const G=__G,s=r.s;G.CO.partner={lv:s.lv,ph:1,x:s.x,y:s.y,vx:s.vx,vy:s.vy,gd:s.gd,al:s.al,f:s.f,t:performance.now(),hd:0,nm:'X',ds:0,pl:0,bb:s.bb||'',rt:s.rt||0,hy:s.hy||0,rs:s.rs||0};window.__seen=window.__seen||0;for(const e of r.ev)if(e[0]>window.__seen){window.__seen=e[0];if(G.L.duoEv)G.L.duoEv(e)}},r)};
    const st=(p,n)=>p.evaluate(n=>{for(let i=0;i<n;i++)__G.step(1/120)},n);
    const tp=(p,x,y)=>p.evaluate(([x,y])=>{const G=__G;G.P.x=x*32;G.P.y=y*32;G.P.vx=0;G.P.vy=0},[x,y]);
    const run=async n=>{for(let k=0;k<n;k++){await st(A,6);await sx(A,B);await st(B,6);await sx(B,A)}};
    const r=await fn({A,B,tp,run});await A.close();await B.close();return[r,A.__e.length+B.__e.length]};
  {const [r,e]=await duo(56,async({A,B,tp,run})=>{const inf=p=>p.evaluate(()=>{const c=__G.L.bsb;return{n:c.n,pat:c.sl.map(q=>q.on?1:0).join(''),k:__G.L.spinK}});
    await tp(A,115,12);await tp(B,116.5,12);await run(40);let same=true,n5=0;
    for(let i=0;i<5;i++){await tp(i%2?B:A,i%2==0?119.2:129.8,12);await run(8);const a=await inf(A),b=await inf(B);if(a.n!=b.n||a.pat!=b.pat||a.k!=b.k)same=false;n5=a.n;await tp(i%2?B:A,124,12);await run(30)}
    await B.evaluate(()=>__G.rb());await run(10);await A.evaluate(()=>__G.rb());await run(20);const ha=await inf(A),hb=await inf(B);const half=ha.n==3&&hb.n==3;
    return{same,n5,half,ha:ha.n,hb:hb.n}});ok('Duo station : compteur, motifs et mode identiques chez les deux joueurs',r.same&&r.n5>=5&&r.half&&e==0,JSON.stringify(r)+' erreurs='+e)}
  {const [r,e]=await duo(61,async({A,B,tp,run})=>{const inf=p=>p.evaluate(()=>{const c=__G.L.bsb;return{st:c.st,hp:c.hp,eg:__G.flags.eggN||0,cl:__G.L.door&&__G.L.door.closed}});
    await tp(A,160,12);await tp(B,160,12);await run(20);await tp(B,166,12);await run(120);const a0=await inf(A),b0=await inf(B);
    await tp(B,182.5,12);await run(20);await tp(B,167.5,12);await run(30);const a1=await inf(A),b1=await inf(B);
    await tp(A,182.5,12);await run(20);await tp(A,167.5,12);await run(30);await tp(B,182.5,12);await run(20);await tp(B,167.5,12);await run(60);const a2=await inf(A),b2=await inf(B);
    return{a0,b0,a1,b1,a2,b2}});
    ok('Duo 3-15 : le boss démarre pour les deux, les œufs sont comptés en commun, la porte s’ouvre pour les deux',r.a0.st!='wait'&&r.b0.st!='wait'&&r.a1.eg==1&&r.b1.eg==1&&r.a1.hp==2&&r.b1.hp==2&&r.a2.st=='dead'&&r.b2.st=='dead'&&r.a2.cl===false&&r.b2.cl===false&&e==0,JSON.stringify(r).slice(0,200)+' erreurs='+e)}
  {const [r,e]=await duo(5,async({A,B,run})=>{
    for(const p of [A,B])await p.evaluate(()=>{__G.god=false});
    const st=(p,n)=>p.evaluate(n=>{for(let i=0;i<n;i++)__G.step(1/120)},n);
    const inf=p=>p.evaluate(()=>({al:__G.P.alive,hold:!!__G.CO.hold,rw:!!__G.CO.rw,rs:__G.CO.rs|0,myD:__G.CO.myD|0,fl:__G.CO.falls|0,x:Math.round(__G.P.x),y:Math.round(__G.P.y)}));
    await run(60);
    await A.evaluate(()=>__G.die({t:'fall'}));await run(6);
    await B.evaluate(()=>__G.coPartnerDied());                 /* B apprend la mort de A avec du retard */
    await st(A,200);const a1=await inf(A);await st(A,120);const a2=await inf(A);   /* A réapparaît seul : il doit attendre, sans bouger */
    await run(70);const a3=await inf(A),b3=await inf(B);
    return{a1,a2,a3,b3}});
    const okw=r.a1.al&&r.a1.hold&&r.a1.rw&&r.a1.x==r.a2.x&&r.a2.hold;
    const okc=r.a3.myD==1&&r.b3.myD==0&&r.a3.fl==1&&r.b3.fl==1;   /* compteur individuel : seul celui qui meurt en premier le monte ; le total monte pour les deux */
    const okr=r.a3.al&&r.b3.al&&!r.a3.hold&&!r.b3.hold&&r.a3.rs==1&&r.b3.rs==1&&Math.abs(r.a3.x-r.b3.x)<60;
    ok('Duo : celui qui réapparaît le premier attend, puis les deux repartent ensemble',okw&&okr&&okc&&e==0,JSON.stringify(r)+' erreurs='+e)}}
  /* 12. niveaux à copies (3-16 à 3-19) : le robot (un seul jeu de touches pour toutes les copies) termine chaque niveau ; un piège de n'importe quel écran tue */
  for(const n of [62,63,64,65,66]){const p=await page();const r=await p.evaluate(n=>{const G=__G,T=32;G.start(n);G.skip();G.god=false;for(let i=0;i<200;i++)G.step(1/120);
    const res={won:false,died:false,t:0,lanes:G.L.lanes,seq:[]};let ls='';
    let jh=0;const CAL=[];{for(let h=0;h<=32;h+=2){G.keys.right=false;G.keys.jump=false;G.start(n);G.skip();G.god=true;for(let i=0;i<200;i++)G.step(1/120);G.keys.right=true;for(let i=0;i<40;i++)G.step(1/120);const x0=G.P.x;G.jump();G.keys.jump=true;let k=0;while(!G.P.ground||k<3){if(k>=h)G.keys.jump=false;G.step(1/120);k++;if(k>400)break}CAL.push([h,(G.P.x-x0)/T,k])}G.keys.right=false;G.keys.jump=false;G.start(n);G.skip();G.god=false;for(let i=0;i<200;i++)G.step(1/120)}
    const qx=(q,dt)=>q.move?q.ax+q.move.dx*T*(.5-.5*Math.cos(2*Math.PI*(G.L.t+dt)/q.move.period+(q.move.phase||0))):q.x;
    let pitH=-1;
const zones=()=>{const z=[];for(const s of G.L.spikes){if(s.dir!=='up'||s.fake)continue;const x0=s.pa?s.pa.x0:s.x;z.push([x0,x0+s.n*T+(s.zw||0)])}z.sort((a,b)=>a[0]-b[0]);const m=[];for(const q of z){const l=m[m.length-1];if(l&&q[0]<=l[1]+10)l[1]=Math.max(l[1],q[1]);else m.push([...q])}
      const gr=G.L.solids.filter(s=>s.kind=='ground').map(s=>[s.x,s.x+s.w]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<gr.length-1;i++)if(gr[i+1][0]-gr[i][1]>20&&gr[i+1][0]-gr[i][1]<200)m.push([gr[i][1]-6,gr[i+1][0]]);m.sort((a,b)=>a[0]-b[0]);return m};
 for(let i=0;i<120*80;i++){const P=G.P;if(!P.alive){res.died=true;res.x=Math.round(P.x/T);break}if(G.mode!='play'||G.L.enter){res.won=true;break}
  const Z=zones();G.keys.right=true;const fx=P.x+P.w;let want=false;const onMv=P.ground&&P.on&&P.on.move;if(P.ground){const sup=G.L.solids.filter(q=>q.on&&q.alpha>0&&!q.fake&&Math.abs(q.y-13*T)<10&&!q.fall&&!(onMv&&q===P.on));const under=!onMv&&sup.some(q=>q.x<=fx+.5*T&&q.x+q.w>fx+.5*T);if(!under){let best=null;for(const q of sup)for(const [h,d,k] of CAL){const lf=fx+d*T,cb=lf-.28*T,x=qx(q,k/120),mg=q.move?.75*T:.35*T;if(cb>x+mg&&cb<x+q.w-mg&&!(G.L.riders||[]).some(r=>r.p===q&&Math.abs(qx(q,k/120)+r.off*T+.5*T-cb)<1.05*T)&&(!best||lf>best.lf))best={lf,h,q}}if(best){want=true;pitH=best.h}else G.keys.right=false}}
  if(!onMv)for(const [a,bb] of Z){if(P.x<bb&&fx<bb+2*T&&a-fx<.7*T&&fx>a-4.4*T)want=true}
  for(const r of G.L.rollers){if(r.on&&r.wait<=0){const g=r.x-(P.x+P.w);if(g>-.5*T&&g<2.4*T)want=true}}
  if(P.ground&&G.L.spikes.some(s=>s.wk>0||(s.fall&&s.out>.5)))G.keys.right=false;
  if(jh>0){jh--;G.keys.jump=true}else{G.keys.jump=false;if(want&&P.ground){G.jump();if(pitH>=0){G.keys.jump=pitH>0;jh=Math.max(0,pitH-1);pitH=-1}else{G.keys.jump=true;jh=95}}}
  G.step(1/120);res.t=Math.round(i/12)/10;if(n==66){const c=G.L.lanes+'/'+(G.L.offN|0);if(c!=ls){ls=c;res.seq.push(G.L.lanes+(G.L.offN?'o':''))}}}

    /* un piège d'un seul écran tue aussi : joueur placé sur un pic, sans mode dieu */
    G.start(n);G.skip();G.god=false;for(let i=0;i<200;i++)G.step(1/120);const sp=G.L.spikes.find(s=>s.dir=='up'&&!s.hidden&&!s.pa&&!s.pu&&!s.fake);G.P.x=sp.x+6;G.P.y=13*T-G.P.h-.5;G.P.vx=0;G.P.vy=0;for(let i=0;i<30;i++)G.step(1/120);res.spikeKills=!G.P.alive;{G.start(n);G.skip();G.god=true;for(let i=0;i<200;i++)G.step(1/120);const dc=G.L.solids.find(q=>q.fake&&q.lane!=null&&Math.abs(q.y-13*T)<10);if(dc){G.P.x=dc.x+.5*T;G.P.y=13*T-G.P.h-30;G.P.vx=0;G.P.vy=0;for(let i=0;i<120;i++)G.step(1/120);res.decoy=G.P.y>13*T;}else res.decoy=true}
    return res},n);
    const seqOk=n!=66||(r.seq.filter((v,i,a)=>!/o/.test(v)&&v!=a[i-1]).join(',')=='1,5,2,8,1'&&r.seq.some(v=>/o/.test(v)));
    ok(`Niveau à copies 3-${n-46} : ${r.lanes} écrans, terminé par le robot, un pic tue`,r.won&&!r.died&&r.spikeKills&&r.decoy&&seqOk&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))
    /* variété des mécaniques : pics suspendus (qui tombent puis se posent), pic qui patrouille, pics à battement, pics cachés, rouleaux */
    if(n<66){const q=await page();const m=await q.evaluate(n=>{const G=__G,T=32;G.start(n);G.skip();G.god=true;for(let i=0;i<200;i++)G.step(1/120);const L=G.L,sp=L.spikes;
      const k={fall:sp.filter(s=>s.stopY).length,patrol:sp.filter(s=>s.pa).length,pulse:sp.filter(s=>s.pu).length,hid:sp.filter(s=>s.hidden&&!s.pu).length,roll:L.rollers.length};
      const f=sp.find(s=>s.stopY),t=L.trigs.find(t=>/wk/.test(String(t.fn)));G.P.x=t.x+4;G.P.y=12.06*T;G.P.vx=0;G.P.vy=0;for(let i=0;i<20;i++)G.step(1/120);const shake=f.wk>0;
      for(let i=0;i<150;i++)G.step(1/120);k.fallsOk=shake&&f.out==0&&f.y>f.bx*0+11*T;
      const pa=sp.find(s=>s.pa),xs=[];for(let i=0;i<300;i++){G.step(1/120);xs.push(pa.x)}k.moves=Math.max(...xs)-Math.min(...xs)>20;
      const pu=sp.find(s=>s.pu),os=[];for(let i=0;i<400;i++){G.step(1/120);os.push(pu.out)}k.beats=Math.max(...os)>.9&&Math.min(...os)<.1;
      return k},n);
      ok(`Niveau à copies 3-${n-46} : variété (pics suspendus, patrouille, battement, cachés, rouleaux)`,m.fall>0&&m.patrol>0&&m.pulse>0&&m.hid>0&&m.fallsOk&&m.moves&&m.beats&&q.__e.length==0,JSON.stringify(m)+' '+q.__e.slice(0,2).join('|'))}}
  /* 13. duo : la deuxième vie d'aide fonctionne (le joueur est sauvé, le partenaire n'est pas touché) */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G;G.CO.code='T';G.coBegin(5);G.CO.hold=false;G.god=false;for(let i=0;i<300;i++)G.step(1/120);G.flags.help=1;G.respawn();G.CO.hold=false;G.CO.rw=false;for(let i=0;i<200;i++)G.step(1/120);
    const had=G.L.life2,ds0=G.CO.ds;G.die({t:'spike'});const alive=G.P.alive,used=!G.L.life2;return{had,alive,used,ds:G.CO.ds-ds0}});
    ok('Duo : la deuxième vie fonctionne (le joueur est sauvé, le partenaire n’est pas touché)',r.had&&r.alive&&r.used&&r.ds==0&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))}
  /* 15. duo : après un niveau, les mêmes enchaînements qu'en solo (récapitulatif de monde, bêtisier, histoires) puis attente du partenaire ; note de duo sous le texte du niveau */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};G.CO.code='T';
    G.coBegin(9);G.CO.hold=false;for(let i=0;i<200;i++)G.step(1/120);G.finishWin();o.w=G.mode;
    G.coBegin(4);G.CO.hold=false;for(let i=0;i<200;i++)G.step(1/120);G.finishWin();o.s=G.mode;G.coBegin(2);G.CO.hold=false;for(let i=0;i<200;i++)G.step(1/120);G.finishWin();o.n=G.mode;
    G.coBegin(0);o.t=G.mode;
    return o});
    ok('Duo : récapitulatif de fin de monde, attente du partenaire après un niveau, présentation au niveau 1',r.w=='recap'&&r.s=='coWait'&&r.n=='coWait'&&r.t=='tuto'&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))}
  /* 16. duo : la mort du partenaire est appliquée même si elle arrive pendant un effet ; message de vie plus long ; note sans superposition */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};G.CO.code='T';G.coBegin(5);G.CO.hold=false;G.god=false;for(let i=0;i<300;i++)G.step(1/120);
    G.L.fx={type:'x'};G.coPartnerDied();o.a=G.P.alive;o.pend=G.CO.pdPend;G.L.fx=null;for(let i=0;i<5;i++)G.step(1/120);o.dead=!G.P.alive;
    G.flags.helpMsg=1;G.flags.help=1;G.respawn();G.CO.hold=false;G.CO.rw=false;for(let i=0;i<60;i++)G.step(1/120);o.t=G.L.msg?G.L.msg.d:0;
    return o});
    ok('Duo : mort du partenaire reportée puis appliquée, message de vie de 6 s',r.a&&r.pend&&r.dead&&r.t>=6&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))}
  /* 17. écharpes tous les 10 niveaux, casque retiré, rotation conservée après une mort, brouillard de textes empilés */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};
    o.sc=[9,19,29,39,49,59,66].map(l=>{const q=G.scEarnLv?G.scEarnLv(l):null;return q?q.id:null});
    G.start(52);G.skip();G.god=false;for(let i=0;i<600;i++)G.step(1/120);const r0=G.L.rot;G.die({t:'spike'});for(let i=0;i<200;i++)G.step(1/120);G.respawn();for(let i=0;i<30;i++)G.step(1/120);o.rotKeep=Math.abs(G.L.rot-r0)<1.2&&r0>.3;
    return o});
    ok('Écharpes (sept, tous les 10 niveaux), rotation de l’horloge conservée après une mort',r.sc&&r.sc.every(Boolean)&&r.rotKeep,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))}
  /* 18. duo : marche sur le partenaire immobile (tous niveaux), 25 % plus large, au-dessus de la tête, qui reste 1,5 s après son départ si on a sauté dessus */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};G.CO.code='T';G.coBegin(5);G.CO.hold=false;G.god=false;for(let i=0;i<300;i++)G.step(1/120);
    const mkp=()=>({lv:5,ph:1,al:true,gd:true,x:G.P.x+160,y:G.P.y,vx:0,vy:0,f:1,hd:0,em:0,t:performance.now()});
    const bp=()=>G.L.solids.find(q=>q.kind=='plat'&&q.on&&Math.abs(q.w-64.8)<.3);
    const run=n=>{for(let i=0;i<n;i++){G.CO.partner.t=performance.now();G.step(1/120)}};
    G.CO.partner=mkp();run(260);const py=G.CO.partner.y,m=bp();o.step=!!m&&Math.abs(m.y-(py-10))<2;
    G.P.x=m.x+20;G.P.y=m.y-G.P.h-1;G.P.vy=0;G.P.vx=0;run(20);o.on=G.P.on===m;
    G.CO.partner.vx=100;run(120);o.keep=!!bp();run(150);o.gone=!bp();
    G.CO.partner.vx=0;G.CO.partner.x=G.P.x+200;run(260);const m2=bp();o.back=!!m2;
    G.CO.partner.vx=100;run(60);o.noJump=!bp();
    return o});
    ok('Duo : marche +25 %, au-dessus de la tête, 1,5 s de plus si on a sauté dessus',r.step&&r.on&&r.keep&&r.gone&&r.back&&r.noJump&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))}
  /* 19. duo : livre, Entraînement puis Entraînement 2 (partenaire de démonstration, marche, porte en hauteur), puis Comment jouer */
  {const p=await page();const r=await p.evaluate(async()=>{const G=__G,o={};G.CO.code='T';G.coBegin(0);G.CO.hold=false;o.m0=G.mode+':'+G.TU.ph;
    G.TU.pg=3;window.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}));o.try1=G.TU.ph;
    G.try2Init();o.t2=G.TU.t2;for(let i=0;i<300;i++)G.try2Update(1/60);o.mOn=G.TU.mOn;o.px=Math.round(G.TU.px);
    G.TU.x=330;G.TU.y=400-46-4;G.TU.vy=0;for(let i=0;i<60;i++)G.try2Update(1/60);o.away=G.TU.away&&G.TU.mOn;for(let i=0;i<120;i++)G.try2Update(1/60);o.gone=!G.TU.mOn&&G.TU.y>=399;
    G.TU.reached=true;G.TU.end=.001;for(let i=0;i<150;i++)G.try2Update(1/60);o.fin=G.mode;return o});
    ok('Duo : livre, Entraînement, Entraînement 2 (marche du partenaire de démonstration), puis Comment jouer',r.m0=='tuto:book'&&r.try1=='try'&&r.t2==1&&r.mOn&&r.px==330&&r.away&&r.gone&&r.fin=='help'&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))}
  /* 14. écran Commandes : liste d'actions, cases clavier ou manette, sauvegarde automatique, actions et animations */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={},T=32;
    localStorage.setItem('gamin.touches',JSON.stringify({padx:[{l:'x',a:'jump',b:2}]}));
    const jumpH=mk=>{G.keys.jump=false;G.keys.left=false;G.keys.right=false;G.start(5);G.skip();G.god=true;for(let i=0;i<200;i++)G.step(1/120);const y0=G.P.y;let mn=y0;mk();for(let i=0;i<150;i++){G.step(1/120);mn=Math.min(mn,G.P.y)}return Math.round(y0-mn)};
    G.BIND.xs=[{s:'k',a:'jlo'},{s:'k',a:'jhi'},{s:'k',a:'jr'},{s:'p',a:'grim'},{s:'p',a:'wave'}];const X=G.BIND.xs;
    o.haut=jumpH(()=>{G.cAct(X[1],true);G.cAct(X[1],false)});o.court=jumpH(()=>{G.cAct(X[0],true);G.cAct(X[0],false)});
    G.keys.jump=false;G.start(5);G.skip();G.god=true;for(let i=0;i<200;i++)G.step(1/120);const x0=G.P.x;G.cAct(X[2],true);for(let i=0;i<40;i++)G.step(1/120);o.jr=G.P.x>x0+10&&!G.P.ground;G.cAct(X[2],false);o.jrOff=!G.keys.right&&!G.keys.jump;
    for(let i=0;i<300;i++)G.step(1/120);G.cAct(X[3],true);o.grim=G.P.em&&G.P.em.k;G.P.em=null;G.cAct(X[4],true);o.wave=G.P.em&&G.P.em.k;for(let i=0;i<400;i++)G.step(1/120);o.emEnd=!G.P.em;
    return o});
    ok('Commandes : saut court plus bas, saut maintenu haut, sauter en avançant, grimace, saluer',r.court<r.haut*.5&&r.haut>100&&r.jr&&r.jrOff&&r.grim=='grim'&&r.wave=='wave'&&r.emEnd&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))}
  {const p=await page();await p.evaluate(()=>localStorage.setItem('gamin.touches',JSON.stringify({padx:[{l:'x',a:'restart',b:2}]})));await p.reload();await p.waitForTimeout(300);
    const r=await p.evaluate(()=>{const G=__G,o={};o.mig=JSON.stringify(G.BIND.xs);o.noPadx=!G.BIND.padx;
      G.start(5);G.skip();G.setMode('help');return o});await p.waitForTimeout(200);
    const r2=await p.evaluate(()=>{const G=__G,o={};G.HP.pg=1;G.hpAdd('k');o.menu=!!G.HP.menu&&G.HP.menu.isNew;G.hpPick(7);o.bind=G.HP.bind&&G.HP.bind.t;
      window.dispatchEvent(new KeyboardEvent('keydown',{key:'f',code:'KeyF',bubbles:true,cancelable:true}));
      const q=G.BIND.xs[G.BIND.xs.length-1];o.row=q.s+q.a+q.c;o.saved=JSON.parse(localStorage.getItem('gamin.touches')).xs.length==G.BIND.xs.length;o.bound=!G.HP.bind;
      for(let i=0;i<3;i++){G.hpAdd('p')}o.max=G.BIND.xs.filter(z=>z.s=='p').length;return o});
    ok('Commandes : migration des anciennes cases, ajout clavier avec liste puis touche, enregistrement automatique, limite de cases',/"s":"p","a":"restart","b":2/.test(r.mig)&&r.noPadx&&r2.menu&&r2.bind=='xk'&&r2.row=='kjloKeyF'&&r2.saved&&r2.bound&&r2.max<=3&&p.__e.length==0,JSON.stringify([r,r2])+' '+p.__e.slice(0,2).join('|'))}
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,o={};G.CO.code='T';G.coBegin(5);G.CO.hold=false;for(let i=0;i<500;i++)G.step(1/120);G.cAct({a:'wave'},true);o.em=G.coState().em;for(let i=0;i<500;i++)G.step(1/120);o.off=G.coState().em;return o});
    ok('Commandes : l’animation est transmise au partenaire en duo',r.em==2&&r.off==0&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join('|'))}
  /* les poutres : le gamin vacille (aiguille d'équilibre) sans que le dessin plante */
  {const p=await page();for(const part of [1,2]){await p.evaluate(part=>{const G=__G;G.start(69);G.skip();G.god=true;if(part==2){G.flags.ptPart=2;G.respawn()}},part);await p.waitForTimeout(1200);
      await p.evaluate(async()=>{const G=__G;for(let i=0;i<30;i++){const L=G.L,b=L.beams[L.ord[0]];G.P.bm=b.k;G.P.bt=.5;G.P.bw=.8;await new Promise(r=>setTimeout(r,30))}})}
    ok('Les poutres : le gamin vacille sans planter le jeu',p.__e.length==0,p.__e.slice(0,2).join(' | '))}
  /* les poutres : la porte s'ouvre sans avoir parcouru les poutres, dans les deux parties */
  {const p=await page();const r=[];for(const part of [1,2]){await p.evaluate(part=>{const G=__G;G.start(69);G.skip();G.god=true;if(part==2){G.flags.ptPart=2;G.respawn()}},part);await p.waitForTimeout(1500);
      await p.evaluate(()=>{const G=__G,L=G.L,b=L.beams[L.ord[L.ord.length-1]],x=b.ax+b.ux*b.n*L.end,y=b.ay+b.uy*b.n*L.end;G.P.bm=0;G.P.x=x-9+b.nx*3;G.P.y=y-33+b.ny*3;G.P.vx=0;G.P.vy=60;for(let i=0;i<360;i++)G.step(1/120)});
      r.push(await p.evaluate(()=>[__G.flags.ptPart||1,__G.mode]))}
    ok('Les poutres : porte ouverte dès le départ, dans les deux parties',r[0][0]==2&&r[1][1]!='play'&&p.__e.length==0,JSON.stringify(r)+' '+p.__e.slice(0,2).join(' | '))}
  /* les poutres : avancer au bout d'une poutre fait tomber ou passer ailleurs, sans trembler sur place */
  {const p=await page();const r=[];for(const part of [1,2]){await p.evaluate(part=>{const G=__G;G.start(69);G.skip();G.god=true;if(part==2){G.flags.ptPart=2;G.respawn()}},part);await p.waitForTimeout(1200);
      r.push(await p.evaluate(()=>{const G=__G,L=G.L,P=G.P,K=G.keys,bad=[];for(const k in L.beams)for(const end of[0,1]){const b=L.beams[k],dir=Math.abs(b.ux)<.05?1:(end?1:-1)*Math.sign(b.ux);for(const x in L.beams)L.beams[x].cd=0;K.left=K.right=false;P.bm=b.k;P.bt=end?.9:.1;P.bv=0;P.bw=0;P.vx=P.vy=0;P.ground=true;K[dir>0?'right':'left']=true;
          let re=0,prev=b.k,left=false;for(let i=0;i<240;i++){G.step(1/120);if(P.bm!=b.k)left=true;else if(left&&prev!=b.k)re++;prev=P.bm}K.left=K.right=false;if(re>1)bad.push(k+':'+end+':'+re)}return bad}))}
    ok('Les poutres : aucun tremblement au bout des poutres',!r[0].length&&!r[1].length&&p.__e.length==0,JSON.stringify(r))}
  /* commandes : navigation en deux colonnes jusqu'aux boutons, actions Comment jouer et Collection */
  {const p=await page();await p.evaluate(()=>{__G.setMode('help')});await p.waitForTimeout(800);await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);await p.evaluate(()=>{__G.HP.sel=0});const s=[];
    for(const k of ['ArrowRight','ArrowDown','ArrowDown','ArrowDown','ArrowDown','ArrowRight','ArrowLeft','ArrowLeft','ArrowUp','ArrowRight','ArrowLeft','ArrowLeft']){await p.keyboard.press(k);await p.waitForTimeout(60);s.push(await p.evaluate(()=>__G.HP.pg?__G.HP.sel:'aide'))}
    ok('Commandes : flèches entre les colonnes, Ajouter une case et Vibration',s.join()=='5,6,7,8,10,11,10,9,4,8,3,aide',s.join());
    const r=await p.evaluate(async()=>{const G=__G,o=[],w=()=>new Promise(r=>setTimeout(r,80)),go=async a=>{const x={a};G.cAct(x,true);G.cAct(x,false);await w();o.push(G.mode)};G.setMode('title');await w();await go('help');await go('help');await go('coll');await go('coll');G.start(1);G.skip();G.setMode('play');await w();await go('coll');await go('coll');await go('help');return o});
    ok('Commandes : actions Comment jouer et Collection',r.join()=='help,title,coll,title,coll,play,pause'&&p.__e.length==0,r.join()+' '+p.__e.slice(0,2).join('|'))}
  /* manette : boutons du bas, collection, ajouter une case avec A */
  {const p=await page();await p.evaluate(()=>{window.PAD={connected:true,mapping:'standard',id:'Xbox',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};navigator.getGamepads=()=>[window.PAD];__G.setMode('title')});await p.waitForTimeout(800);
    /* quatre images affichées, et non une durée : l'appui n'est jamais sauté */const t=()=>p.evaluate(()=>new Promise(r=>{let n=4;const f=()=>--n?requestAnimationFrame(f):r();requestAnimationFrame(f)})),btn=async i=>{await p.evaluate(i=>PAD.buttons[i].pressed=true,i);await t();await p.evaluate(i=>PAD.buttons[i].pressed=false,i);await t()},st=async(x,y)=>{await p.evaluate(([x,y])=>{PAD.axes[0]=x;PAD.axes[1]=y},[x,y]);await t();await p.evaluate(()=>{PAD.axes[0]=0;PAD.axes[1]=0});await t()};
    const bas=()=>st(0,1),haut=()=>st(0,-1),droite=()=>st(1,0),A=()=>btn(0),o=[],v=async()=>o.push(await p.evaluate(()=>__G.mode+':'+(document.querySelector('#ui button.uf')?.id||'')));
    for(let i=0;i<8;i++)await bas();await v();await droite();await droite();await v();await A();await v();await haut();await haut();await droite();await A();await bas();await A();await v();
    for(let i=0;i<8;i++)await bas();await A();await v();await droite();await p.evaluate(()=>{__G.HP.sel=0});await droite();for(let i=0;i<4;i++)await bas();await A();await droite();await A();await bas();await A();await btn(5);await v();
    const g=await p.evaluate(()=>localStorage.getItem('gamin.touches'));
    await p.evaluate(()=>__G.setMode('title'));await p.waitForTimeout(400);const q=[],w=async()=>q.push(await p.evaluate(()=>__G.mode+':'+(document.querySelector('#duoCta.uf,#ui button.uf,#duo .uf')?.id||'')));
    for(let i=0;i<9&&!q.length;i++){await bas();const x=await p.evaluate(()=>document.querySelector('#duoCta.uf,#ui button.uf')?.id||'');if(x)q.push('title:'+x)}await bas();await w();await haut();await w();await A();await w();await bas();await w();await btn(9);await w();
    ok('Manette : « Jouer à deux ou à trois » avant la barre du bas, fenêtre pilotable',q.join()=='title:duoCta,title:helpB,title:duoCta,duo:,duo:duoX,title:',q.join());
    /* Y recommence en jeu ; prénom saisi à la manette ; Y supprime une case ajoutée */
    await p.evaluate(()=>{__G.start(1);__G.skip();__G.setMode('play')});await p.waitForTimeout(600);await p.evaluate(()=>{__G.P.x+=60});const x0=await p.evaluate(()=>__G.deaths);await btn(3);await p.waitForTimeout(200);const x1=await p.evaluate(()=>__G.deaths);
    await p.evaluate(()=>__G.setMode('title'));await p.waitForTimeout(400);await p.evaluate(()=>document.getElementById('duoCta').click());await p.waitForTimeout(300);
    for(let i=0;i<12;i++){await bas();if(await p.evaluate(()=>document.querySelector('#duo .uf')?.id=='dName'))break}
    const v0=await p.evaluate(()=>document.getElementById('dName').value);await A();await droite();await haut();await A();const v1=await p.evaluate(()=>document.getElementById('dName').value);await btn(9);
    await p.evaluate(()=>{__G.setMode('help')});await p.waitForTimeout(400);await droite();const n0=await p.evaluate(()=>(__G.BIND.xs||[]).length);
    await p.evaluate(()=>{__G.HP.sel=9});await btn(3);const n1=await p.evaluate(()=>(__G.BIND.xs||[]).length);
    ok('Manette : recommencer, écrire son prénom, supprimer une case',x1==x0+1&&v1==v0+'B'&&n0==1&&n1==0&&p.__e.length==0,[x0,x1,v0,v1,n0,n1].join()+' '+p.__e.slice(0,2).join('|'));
    ok('Manette : boutons du bas, collection et ajout d’une case au bouton A',o.join()=='title:helpB,title:collB,coll:,title:,help:,help:'&&g&&g.includes('"b":5')&&p.__e.length==0,o.join()+' '+g+' '+p.__e.slice(0,2).join('|'))}
  await b.close();console.log(fails.length?'\n'+fails.length+' échec(s)':'\nTout est bon');process.exit(fails.length?1:0)})();
