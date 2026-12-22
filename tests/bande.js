/* Vérifications du mode à trois (« la bande ») : de vraies pages reliées par un faux relais MQTT local.
   Usage : node tests/bande.js  (code de sortie 0 = tout va bien) */
const path=require('path'),fs=require('fs');
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node_modules/playwright')}
const URL='file://'+path.resolve(__dirname,'..','index.html'),SHOT=process.env.SHOTS||'';
/* faux relais : comprend CONNECT, SUBSCRIBE, PUBLISH (QoS 0) et PINGREQ */
function relais(){const cl=new Set();
  return{cl,route:ws=>{const c={ws,subs:[],off:false};cl.add(c);let buf=Buffer.alloc(0);
    ws.onMessage(m=>{buf=Buffer.concat([buf,Buffer.isBuffer(m)?m:Buffer.from(m)]);
      while(buf.length>=2){let len=0,mul=1,j=1,b;do{if(j>=buf.length)return;b=buf[j++];len+=(b&127)*mul;mul*=128}while(b&128);if(buf.length<j+len)return;
        const h=buf[0],body=buf.subarray(j,j+len),pk=buf.subarray(0,j+len);buf=buf.subarray(j+len);const t=h>>4;
        if(t==1)ws.send(Buffer.from([0x20,2,0,0]));
        else if(t==8){const n=(body[2]<<8)|body[3];c.subs.push(body.subarray(4,4+n).toString().replace(/\+$/,''));ws.send(Buffer.from([0x90,3,body[0],body[1],0]))}
        else if(t==12)ws.send(Buffer.from([0xD0,0]));
        else if(t==3&&!c.off){const n=(body[0]<<8)|body[1],top=body.subarray(2,2+n).toString();for(const d of cl)if(!d.off&&d.subs.some(s=>top.startsWith(s)))try{d.ws.send(Buffer.from(pk))}catch(e){}}}});
    ws.onClose(()=>cl.delete(c))}}}
const dors=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const b=await pw.chromium.launch({args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  const fails=[];const ok=(n,c,d)=>{console.log((c?'OK     ':'ECHEC  ')+n+(d&&!c?' : '+d:''));if(!c)fails.push(n)};
  const R=relais(),errs=[];
  const page=async(nom,hash='')=>{const p=await (await b.newContext({viewport:{width:960,height:640}})).newPage();p.on('pageerror',e=>errs.push(nom+' : '+e.message));p.on('console',m=>{if(m.type()=='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(nom+' : '+m.text())});
    await p.routeWebSocket(/relais\.test/,R.route);await p.addInitScript(()=>{window.__MQ_URLS=[['E','wss://relais.test/mqtt']];try{for(const k of ['gamin.unlocked'])localStorage.setItem(k,'66');localStorage.setItem('gamin.tipcoll','1');localStorage.setItem('gamin.tiphat','1');localStorage.setItem('gamin.tipbon','1')}catch(e){}});
    await p.goto(URL+hash);await dors(250);return p};
  const jusque=async(p,f,a,ms=9000)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.evaluate(f,a))return true;await dors(60)}return false};
  const tous=(l,f,a,ms)=>Promise.all(l.map(p=>jusque(p,f,a,ms))).then(r=>r.every(Boolean));
  const cree=async(p,nom,trois)=>{await p.evaluate(()=>__G.duoShow());if(trois)await p.click('#dM3');await p.fill('#dName',nom);await p.click('#dCreate');await jusque(p,()=>!document.getElementById('dWait').hidden);return p.evaluate(()=>__G.CO.code)};
  const joint=async(p,nom,code)=>{await p.evaluate(()=>__G.duoShow());await p.fill('#dName',nom);await p.fill('#dCode',code);await p.click('#dJoin');await jusque(p,()=>!document.getElementById('dWait').hidden||(document.getElementById('dMsg').textContent||'Connexion…')!='Connexion…',null,9500);return p.evaluate(()=>document.getElementById('dWait').hidden?document.getElementById('dMsg').textContent:'')};
  const inf=p=>p.evaluate(()=>{const G=__G,C=G.CO;return{mode:G.mode,lv:C.lv,ph:C.ph,al:G.P&&G.P.alive,hold:C.hold,ds:C.ds,tri:C.tri,x:G.P?Math.round(G.P.x):0,n:Object.values(C.mates).filter(m=>m.np&&!m.gone).length,wid:C.wid,cp:C.cp}});
  const pose=(p,x,y)=>p.evaluate(([x,y])=>{const P=__G.P;P.x=x;P.y=y;P.vx=P.vy=0},[x,y]);
  const vues=p=>p.evaluate(()=>Object.fromEntries(Object.values(__G.CO.mates).map(m=>[m.np.nm,{x:Math.round(m.G.x),ok:m.G.ok,ph:m.np.ph,al:m.np.al,em:m.np.em}])));
  /* tous les niveaux à trois, sur une seule page avec deux équipiers simulés : jeu, mort, réapparition, attente, spectateur */
  const niveaux=async(d,pas)=>{const p=await page('N'+d);const r=await p.evaluate(async([d,pas])=>{const G=__G,C=G.CO,bad=[],LV=G.LEVELS.length;C.room={presence(){},connected(){return true}};C.code='T';C.host=true;C.tri=true;C.sl=['u1','u2'];let tk=0;
      const pair=(id,n,o)=>({presence:Object.assign({g:1,c:'T',id,nm:id,h:0,m:3,ph:1,lv:n,ds:0,cp:-1,go:0,gl:0,x:G.P?G.P.x:0,y:G.P?G.P.y:0,vx:0,vy:0,f:1,gd:1,al:1,hd:0,v:'x',tk:++tk,ev:[]},o)});
      for(let n=d;n<Math.min(67,LV);n+=pas){if(n==36)continue;let et='';try{et='jeu';C.on=true;C.host=true;G.coPeers({peers:[pair('u1',n),pair('u2',n)]});G.coBegin(n);G.setMode('play');C.hold=false;G.god=true;const y0=G.P.y,x0=G.P.x;for(let i=0;i<150;i++)G.step(1/120);
          et='mort';G.god=false;G.L.life2=G.L.life3=false;G.setMode('play');G.L.fx=null;if(G.P.alive)G.die({t:'fall'});for(let i=0;i<220;i++)G.step(1/120);if(!G.P.alive)bad.push(n+' pas de réapparition');if(C.hold)bad.push(n+' attend après une mort');
          et='attente';G.god=true;G.coFinish();if(G.mode!='coWait')bad.push(n+' mode '+G.mode);G.outro;const W=G.L.ww*32;
          for(let k=0;k<30;k++){const x=x0+k*(W-x0-60)/30;G.coPeers({peers:[pair('u1',n,{x,y:y0,rs:k>15?1:0,cp:k>15&&G.L.cps[0]&&!G.L.cps[0].fake?0:-1}),pair('u2',n,{x:x/2,y:y0})]});if(k==20)G.coSpecNext(1);for(let q=0;q<3;q++)G.coWaitStep(1/30);if(G.mode!='coWait'){bad.push(n+' sort de l’attente : '+G.mode);break}}
          if(C.specOff)bad.push(n+' spectateur en erreur');if(C.err)bad.push(n+' '+C.err);C.err='';
          et='fin';G.coPeers({peers:[pair('u1',n,{ph:2}),pair('u2',n,{ph:2})]});if(G.mode=='coWait')bad.push(n+' reste bloqué à la porte')}catch(e){bad.push(n+' '+et+' : '+e.message)}
        await new Promise(r=>setTimeout(r,0))}
      /* page figée plus de 7 s : les autres ne sont pas déclarés absents ; silence réel : ils le sont */
      C.on=true;G.coPeers({peers:[pair('u1',5),pair('u2',5)]});G.coBegin(5);G.coWatch();const M=Object.values(C.mates);for(const m of M)m.np.t-=9000;C.wT-=9000;G.coWatch();if(M.some(m=>m.gone))bad.push('gel de la page : équipiers déclarés absents');
      for(const m of M)m.np.t-=9000;G.coWatch();if(M.some(m=>!m.gone))bad.push('silence réel non détecté');return bad},[d,pas]);await p.context().close();return r};
  const tousNiv=Promise.all([0,1,2].map(d=>niveaux(d,3)));
  const A=await page('A'),B=await page('B'),C=await page('C'),D=await page('D');
  /* salon */
  const code=await cree(A,'Ana',true);if(SHOT)await A.screenshot({path:SHOT+'/salon_seul.png'});
  const lien=await A.inputValue('#dLink');ok('Le salon à trois donne un code et un lien « bande »',/^E[A-Z0-9]{4}$/.test(code)&&lien.endsWith('#bande-'+code),code+' '+lien);
  const jb=await joint(B,'Bob',code);await jusque(A,()=>document.getElementById('dPeer').textContent=='Bob');
  const t2=await A.evaluate(()=>[document.getElementById('dGo').disabled,document.getElementById('dGo').textContent,document.getElementById('dStat').textContent]);
  ok('Le deuxième joueur entre ; le départ à deux est possible',jb==''&&!t2[0]&&t2[1]=='Partir à deux',jb+JSON.stringify(t2));
  const jc=await joint(C,'Chloé',code);await tous([A,B,C],()=>Object.keys(__G.CO.mates).length==2);
  const noms=await Promise.all([A,B,C].map(p=>p.evaluate(()=>[document.getElementById('dPeer').textContent,document.getElementById('dPeer3').textContent].sort().join('+')+'|'+document.getElementById('dTitle').textContent)));
  ok('Le troisième entre : chacun voit les deux autres',jc==''&&noms[0].startsWith('Bob+Chloé')&&noms[1].startsWith('Ana+Chloé')&&noms[2].startsWith('Ana+Bob'),jc+JSON.stringify(noms));
  if(SHOT){await dors(400);await A.screenshot({path:SHOT+'/salon_complet.png'})}
  const jd=await joint(D,'Dan',code);ok('Un quatrième joueur est refusé',/complet/.test(jd),jd);
  /* départ */
  const go=async n=>{await A.selectOption('#dLvl',String(n));await A.click('#dGo')};
  await go(1);const dep=await tous([A,B,C],()=>__G.mode=='play'&&__G.CO.lv==1&&!__G.CO.hold&&__G.CO.tri);
  ok('Départ : les trois sont dans le même niveau, en mode bande',dep,JSON.stringify(await Promise.all([A,B,C].map(inf))));
  await Promise.all([A,B,C].map(p=>p.evaluate(()=>{__G.god=true})));
  const x0=(await inf(A)).x;await pose(A,x0+40,(await A.evaluate(()=>__G.P.y)));await pose(B,x0+90,await B.evaluate(()=>__G.P.y));await dors(500);
  const vc=await vues(C),va=await vues(A);ok('Chacun voit les deux autres se déplacer',vc.Ana.ok&&vc.Bob.ok&&Math.abs(vc.Ana.x-x0-40)<12&&Math.abs(vc.Bob.x-x0-90)<12&&va.Bob.ok&&va['Chloé'].ok,JSON.stringify([x0,vc,va]));
  if(SHOT)await C.screenshot({path:SHOT+'/jeu.png'});
  /* pas de corde : très loin l'un de l'autre, aucune traction */
  await pose(B,x0+1500,200);await dors(250);const tr=await A.evaluate(()=>[__G.CO.px,__G.CO.py,__G.CO.tens]);ok('Aucune corde : aucune traction à grande distance',tr.every(v=>v===0),JSON.stringify(tr));
  /* animation transmise */
  await A.evaluate(()=>__G.cAct({a:'wave'},true));const emv=await jusque(B,()=>Object.values(__G.CO.mates).some(m=>m.np.nm=='Ana'&&m.np.em==2),null,2000);ok('Les animations (saluer) sont visibles par les autres',emv);
  /* chacun sa mort */
  const d0=await Promise.all([A,B,C].map(inf));await B.evaluate(()=>{__G.god=false;__G.die({t:'spike'})});await dors(300);
  const d1=await Promise.all([A,B,C].map(inf)),vA=await vues(A);await dors(1500);const d2=await Promise.all([A,B,C].map(inf));
  ok('Chacun sa mort : B meurt, A et C continuent sans attendre',!d1[1].al&&d1[0].al&&d1[2].al&&d2[0].al&&d2[2].al&&!d1[0].hold&&!d2[0].hold&&d1[0].ds==d0[0].ds&&d2[1].ds==d0[1].ds+1&&vA.Bob.al==0,JSON.stringify([d0,d1,d2]));
  ok('B revient seul et joue aussitôt',d2[1].al&&!d2[1].hold,JSON.stringify(d2[1]));await B.evaluate(()=>{__G.god=true});
  /* porte */
  await A.evaluate(()=>__G.fw());await dors(700);const p1=await Promise.all([A,B,C].map(inf));
  ok('Porte : le premier attend et regarde, les autres continuent',p1[0].mode=='coWait'&&p1[0].wid&&p1[1].mode=='play'&&p1[2].mode=='play',JSON.stringify(p1));
  const w1=p1[0].wid;await A.keyboard.press('ArrowRight');await dors(200);const w2=(await inf(A)).wid;ok('Le spectateur change de joueur avec les flèches',w1&&w2&&w1!=w2,w1+' '+w2);
  await pose(B,900,150);await pose(C,1400,150);await dors(400);await jusque(A,()=>{const m=__G.CO.mates[__G.CO.wid];return m&&Math.abs(m.G.x-(__G.CO.wid&&m.np.x))<4&&Math.abs(__G.cam.x+343-m.G.x)<60},null,5000);if(SHOT)await A.screenshot({path:SHOT+'/spectateur.png'});
  const cam=await A.evaluate(()=>{const m=__G.CO.mates[__G.CO.wid];return[__G.cam.x,m.G.x,__G.CO.specOff,__G.mode]});ok('La vue du spectateur suit le joueur regardé, le niveau vit autour',Math.abs(cam[0]+343-cam[1])<120&&!cam[2]&&cam[3]=='coWait',JSON.stringify(cam));
  await C.evaluate(()=>{__G.god=false;__G.die({t:'fall'})});await dors(1700);const sp=await inf(A);ok('Le spectateur supporte la mort du joueur regardé',sp.mode=='coWait'&&sp.al&&errs.length==0,JSON.stringify(sp)+errs.join('|'));await C.evaluate(()=>{__G.god=true});
  await B.evaluate(()=>__G.fw());await dors(700);const p2=await Promise.all([A,B,C].map(inf));ok('Deux à la porte : le niveau n’est toujours pas validé',p2[0].mode=='coWait'&&p2[1].mode=='coWait'&&p2[2].mode=='play',JSON.stringify(p2));
  await C.evaluate(()=>__G.fw());const nx=await tous([A,B,C],()=>__G.CO.lv==2&&__G.mode=='play'&&!__G.CO.hold,null,16000);ok('Le troisième arrive : les trois passent ensemble au niveau suivant',nx,JSON.stringify(await Promise.all([A,B,C].map(inf))));
  /* coupure de liaison pendant une attente, puis retour */
  await Promise.all([A,B,C].map(p=>p.evaluate(()=>{__G.god=true})));await A.evaluate(()=>__G.fw());await B.evaluate(()=>__G.fw());await dors(600);const cC=[...R.cl][2];cC.off=true;
  const abs=await tous([A,B],()=>__G.CO.lv==3&&['play','world','arrive'].includes(__G.mode),null,24000);ok('Un joueur coupé ne bloque pas les deux autres',abs,JSON.stringify(await Promise.all([A,B,C].map(inf))));
  cC.off=false;const ret=await jusque(C,()=>__G.CO.lv==3,null,12000),rev=await jusque(A,()=>Object.values(__G.CO.mates).filter(m=>!m.gone&&m.np.lv==3).length==2,null,5000);ok('De retour, il rejoint les autres dans leur niveau',ret&&rev,JSON.stringify(await Promise.all([A,B,C].map(inf))));
  /* départ d'un joueur, puis entrée d'un nouveau en cours de partie */
  await C.evaluate(()=>__G.coLeave());await dors(600);const l1=await Promise.all([A,B].map(inf));ok('Un joueur quitte : la partie continue à deux',l1.every(i=>i.n==1&&i.lv==3)&&await A.evaluate(()=>document.getElementById('coMenu').hidden),JSON.stringify(l1));
  await dors(4600);const jd2=await joint(D,'Dan',code);const inn=await jusque(D,()=>__G.CO.on&&__G.CO.lv==3&&__G.CO.tri,null,6000),l2=await jusque(A,()=>Object.keys(__G.CO.mates).length==2,null,4000);ok('Un nouvel ami entre en cours de partie et arrive dans le bon niveau',jd2==''&&inn&&l2,jd2);
  /* changement de niveau par un invité */
  await B.evaluate(()=>{__G.mode;document.getElementById('cmL')});await B.evaluate(()=>{__G.CO.gl=8;__G.CO.go++;__G.CO.pickT=performance.now();__G.coBegin(8)});ok('Un invité change de niveau : tout le monde suit',await tous([A,B,D],()=>__G.CO.lv==8,null,5000));
  /* point de sauvegarde partagé */
  await Promise.all([A,B,D].map(p=>p.evaluate(()=>{__G.skip();__G.god=true})));await jusque(A,()=>!__G.CO.hold);
  const ncp=await A.evaluate(()=>{const i=__G.L.cps.findIndex(c=>!c.fake),c=__G.L.cps[i];if(c){__G.P.x=c.x-9;__G.P.y=c.y-34;__G.P.vy=0}return i});const cps=await tous([A,B,D],i=>__G.CO.cp>=i,Math.max(0,ncp),4000);
  await D.evaluate(()=>{__G.god=false;__G.die({t:'spike'})});await dors(1600);const xr=await D.evaluate(i=>Math.abs(__G.P.x+9-__G.L.cps[i].x),Math.max(0,ncp));
  ok('Un point de sauvegarde atteint vaut pour les trois ; on y revient après une mort',ncp>=0&&cps&&xr<120,JSON.stringify([ncp,cps,xr]));
  /* les boss : chacun son combat */
  const choisit=async n=>{await A.evaluate(n=>{__G.CO.gl=n;__G.CO.go++;__G.CO.pickT=performance.now();__G.coBegin(n)},n);const r=await tous([A,B,D],n=>__G.CO.lv==n&&!__G.CO.hold,n,9000);await Promise.all([A,B,D].map(p=>p.evaluate(()=>{__G.skip();__G.god=true})));return r};
  await choisit(35);await A.evaluate(()=>{__G.flags.seg=8;__G.rb()});await dors(500);
  const f=await B.evaluate(()=>{const G=__G;G.god=false;G.die({t:'boss'});return G.flags.seg}),fd=await D.evaluate(()=>__G.flags.seg|0);ok('Forain : après une mort, reprise à l’acte le plus avancé de la bande ; les vivants ne sont pas touchés',f>0&&f<=8&&fd==0,f+' '+fd);
  for(const n of [46,56,61]){const r=await choisit(n);await dors(500);const bb=await A.evaluate(()=>__G.coState().bb);ok('Boss du niveau '+n+' : chacun mène son combat, sans maître ni erreur',r&&bb===''&&errs.length==0,errs.join('|'))}
  /* Le palais : la herse */
  const pal=await A.evaluate(()=>__G.LEVELS.findIndex(l=>l.name=='Le palais'));await choisit(pal);
  await pose(A,60.6*32,14*32-30);await pose(B,65.6*32,14*32-30);await dors(1500);const hs=await Promise.all([A,B,D].map(p=>p.evaluate(()=>!!__G.flags.herse)));ok('Le palais : deux joueurs sur les plaques ouvrent la herse pour les trois',hs.every(Boolean),JSON.stringify(hs));
  await D.evaluate(()=>{__G.god=false;__G.die({t:'spike'})});await dors(1700);ok('Le palais : la herse reste ouverte après une mort',await D.evaluate(()=>!__G.L.solids.some(s=>s.kind=='wall'&&s.on&&Math.abs(s.x-71*32)<2&&s.y<13*32)));
  /* fin */
  await A.evaluate(()=>{__G.CO.ph=1});await choisit(35);await Promise.all([A,B,D].map(p=>p.evaluate(()=>__G.fw())));const fin=await tous([A,B,D],()=>__G.mode=='coend',null,15000);const tb=await A.evaluate(()=>document.getElementById('ceG').textContent);ok('Fin : tableau des trois joueurs',fin&&/Vous/.test(tb)&&/Bob/.test(tb)&&/Dan/.test(tb)&&!/corde/i.test(tb),tb);if(SHOT)await A.screenshot({path:SHOT+'/fin.png'});
  await A.evaluate(()=>__G.coLeave());await dors(600);await D.evaluate(()=>document.getElementById('ceV').click());const seuls=await tous([B,D],()=>__G.CO.lv==37&&__G.CO.on&&Object.keys(__G.CO.mates).length==1,null,6000);ok('Le chef de la bande quitte : les deux autres continuent ensemble',seuls,JSON.stringify(await Promise.all([B,D].map(inf))));
  ok('Aucune erreur pendant toute la partie',errs.length==0,[...new Set(errs)].slice(0,4).join(' | '));
  for(const p of [A,B,C,D])await p.context().close();errs.length=0;
  /* appareil lent : la première image est datée d'avant la fin du chargement */
  {const p=await (await b.newContext({viewport:{width:960,height:544}})).newPage(),e=[];p.on('pageerror',x=>e.push(x.message));await p.addInitScript(()=>{const r=window.requestAnimationFrame.bind(window);let f1=0;window.requestAnimationFrame=f=>r(t=>{if(f.name=='loop'&&!f1){f1=1;t-=1700}f(t)})});await p.goto(URL);await dors(700);ok('Démarrage lent : l’accueil ne se fige pas',e.length==0,e[0]);await p.context().close()}
  /* la cordée à deux passe toujours par le même relais, avec sa corde, sa mort partagée et sa limite de deux */
  {const E=await page('E'),F=await page('F'),H=await page('H');const c2=await cree(E,'Eve',false);const j=await joint(F,'Fred',c2);await jusque(E,()=>!document.getElementById('dGo').disabled);const j3=await joint(H,'Hugo',c2);
    await E.selectOption('#dLvl','1');await E.click('#dGo');const d=await tous([E,F],()=>__G.CO.lv==1&&__G.mode=='play'&&!__G.CO.hold);const tri=await F.evaluate(()=>__G.CO.tri);
    if(SHOT)await E.screenshot({path:SHOT+'/duo.png'});
    await E.evaluate(()=>__G.die({t:'spike'}));await dors(500);const mf=await F.evaluate(()=>__G.P.alive);const lk=await E.inputValue('#dLink');
    ok('La cordée à deux est inchangée : départ, mort partagée, troisième refusé',j==''&&d&&!tri&&!mf&&/complet/.test(j3)&&/#cordee-/.test(lk)&&errs.length==0,JSON.stringify([j,d,tri,mf,j3,lk,errs]));
    for(const p of [E,F,H])await p.context().close()}
  {const l=(await tousNiv).flat();ok('Les 66 niveaux à trois : jeu, mort, réapparition, attente à la porte, vue du spectateur, passage',l.length==0,l.slice(0,8).join(' | '))}
  await b.close();console.log(fails.length?'\n'+fails.length+' échec(s)':'\nTout est bon');process.exit(fails.length?1:0)})();
