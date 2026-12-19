/* Vérifications automatiques du jeu. Usage : node tests/verif.js  (code de sortie 0 = tout va bien) */
const path=require('path');
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node_modules/playwright')}
const URL='file://'+path.resolve(__dirname,'..','index.html');
(async()=>{
  const b=await pw.chromium.launch();const fails=[];const ok=(n,c,d)=>{console.log((c?'OK     ':'ECHEC  ')+n+(d?' : '+d:''));if(!c)fails.push(n)};
  const page=async()=>{const p=await (await b.newContext({viewport:{width:960,height:544}})).newPage();p.__e=[];p.on('pageerror',e=>p.__e.push(e.message));await p.goto(URL);await p.waitForTimeout(300);return p};
  /* 1. les 47 niveaux démarrent sans erreur */
  {const p=await page();await p.evaluate(()=>{for(let n=0;n<47;n++){const G=__G;G.start(n);G.skip();G.god=true;for(let i=0;i<150;i++)G.step(1/120)}});ok('Démarrage des 47 niveaux',p.__e.length==0,p.__e.slice(0,2).join(' | '))}
  /* 2. duo : mort puis réapparition sur tous les niveaux (sauf 36, bonus solo) */
  {const p=await page();const r=await p.evaluate(()=>{const G=__G,bad=[];G.CO.code='TEST';for(let n=0;n<=46;n++){if(n==36)continue;G.coBegin(n);G.CO.hold=false;for(let i=0;i<500;i++)G.step(1/120);G.die({t:'fall'});for(let i=0;i<120;i++)G.step(1/120);if(!(G.mode=='play'&&G.P.alive))bad.push(n)}return bad});ok('Duo : mort et réapparition (46 niveaux)',r.length==0&&p.__e.length==0,r.join(',')||p.__e[0])}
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
  await b.close();console.log(fails.length?'\n'+fails.length+' échec(s)':'\nTout est bon');process.exit(fails.length?1:0)})();
