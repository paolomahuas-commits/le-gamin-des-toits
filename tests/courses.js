/* Death runs (3-21, 3-22) et « Les poutres » (3-23) : seul, à deux avec la corde, à trois. Usage : node tests/courses.js [seul deux trois] */
const {trio,dors,jusque,tous,lance,URL}=require('./outils');
const V=process.argv.slice(2),veut=V.length?V:['seul','deux','trois'],SHOT=process.env.SHOTS||'';
(async()=>{const b=await lance(),fails=[];const ok=(n,c,d)=>{console.log((c?'OK     ':'ECHEC  ')+n+(!c&&d!==undefined?' : '+JSON.stringify(d):''));if(!c)fails.push(n)};
  const pose=(p,x,y)=>p.evaluate(([x,y])=>{const P=__G.P;P.x=x*32-9;P.y=y*32-30;P.vx=P.vy=0},[x,y]);
  const etat=p=>p.evaluate(()=>{const G=__G,C=G.CO,f=G.flags;return{lv:G.LEVELS.indexOf(G.L.def),mode:G.mode,x:+(G.P.x/32).toFixed(1),al:G.P.alive,cp:C.cp,cz:C.cz,fail:f.drFail|0,go:f.drGo|0,pt:f.ptPart|0,bi:G.L.bi|0,ok:Object.values(C.mates||{}).map(m=>m.G&&m.G.ok?1:0),wid:C.wid,spec:!!C.spec}});
  const meurt=async p=>{await p.evaluate(()=>{const G=__G;G.god=false;G.L.fx=null;if(G.P.alive)G.die({t:'fall'});G.god=true});};
  /* dépasser l'objectif de la section : onze échecs de suite */
  const depasse=async(p,n=11)=>{for(let i=0;i<n;i++){await jusque(p,()=>__G.P.alive&&__G.mode=='play'&&!__G.CO.hold,null,9000);if((await etat(p)).fail)break;await meurt(p);await dors(120)}await jusque(p,()=>(__G.flags.drFail|0)>0&&__G.P.alive,null,6000)};
  /* parcourt les poutres dans l'ordre en se posant sur chacune, puis va à la porte */
  const poutres=(p,part)=>p.evaluate(async part=>{const G=__G;for(let i=0;i<600;i++){const L=G.L;if((G.flags.ptPart||1)!=part||L.enter||L.tr2&&L.tr2.out)return true;if(G.mode!='play'||!L.beams||L.tr2){await new Promise(r=>setTimeout(r,30));continue}
    const fin=L.bi>=L.ord.length-1,b=L.beams[L.ord[fin?L.bi:L.bi+1]],t=fin?L.end:.5;G.P.bm=0;for(const k in L.beams)L.beams[k].cd=.4;b.cd=0;const x=b.ax+b.ux*b.n*t,y=b.ay+b.uy*b.n*t;G.P.x=x-9+b.nx*8;G.P.y=y-30+b.ny*8;G.P.vx=-b.nx*120;G.P.vy=Math.max(40,-b.ny*120);/* attendre d'être posé, pas une durée fixe */for(let k=0;k<30&&G.P.bm!=b.k&&!L.tr2;k++)await new Promise(r=>setTimeout(r,15));await new Promise(r=>setTimeout(r,fin?160:15))}return false},part);
  const porte=p=>p.evaluate(()=>{const d=__G.L.door;__G.P.x=d.x+d.w/2-9;__G.P.y=d.y+d.h-30;__G.P.vx=0;__G.P.vy=0});
  const errs=[];const T={
  seul:async()=>{const p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await dors(300);
    /* 3-20 -> 3-21 -> 3-22 -> 3-23 -> fin */
    await p.evaluate(()=>{try{for(const k of ['tipcoll','tiphat','tipbon'])localStorage.setItem('gamin.'+k,'1')}catch(e){}});
    const suite=[];for(const n of [66,67,68]){await p.evaluate(n=>{const G=__G;if(!G.L||G.LEVELS.indexOf(G.L.def)!=n){G.start(n);G.skip()}G.god=true;G.setMode('play');G.finishWin()},n);
      for(let i=0;i<200;i++){const l=await p.evaluate(()=>__G.LEVELS.indexOf(__G.L.def));if(l==n+1)break;await p.keyboard.press('Enter');await dors(150)}suite.push(await p.evaluate(()=>__G.LEVELS.indexOf(__G.L.def)))}
    ok('Seul : la suite 3-20, 3-21, 3-22, 3-23 s’enchaîne',suite.join()=='67,68,69',suite);
    await p.evaluate(()=>{__G.start(69);__G.skip();__G.god=true});await dors(300);const a=await poutres(p,1);const pt=await jusque(p,()=>__G.flags.ptPart==2&&!__G.L.tr2,null,6000);ok('Seul : la porte cachée mène au monde gourmand',a&&pt,await etat(p));
    await p.evaluate(()=>{const G=__G;G.god=false;G.L.life2=G.L.life3=false;G.die({t:'fall'});G.god=true});ok('Seul : une chute garde le même univers',await jusque(p,()=>__G.P.alive&&__G.flags.ptPart==2,null,5000));
    await poutres(p,2);const e=await jusque(p,()=>__G.mode=='end',null,9000);ok('Seul : la porte en pain d’épices termine le jeu',e,await etat(p));if(SHOT)await p.screenshot({path:SHOT+'/c_fin.png'});await p.close()},
  deux:async()=>{const t=await trio(b,errs,60,true),{A,B,l,va}=t;ok('Deux : départ de « La faux »',await va(67));await tous(l,()=>__G.flags.drGo,null,8000);await dors(300);
    await pose(A,37,16);await dors(80);await pose(B,36,16);await dors(700);const e1=await Promise.all(l.map(etat));ok('Deux : point de sauvegarde commun',e1.every(e=>e.cp>=1),e1);
    await B.evaluate(()=>{__G.god=false;__G.L.life2=__G.L.life3=false});await depasse(A);await dors(700);const e2=await Promise.all(l.map(etat));ok('Deux : objectif dépassé, les deux repartent au début ensemble',e2.every(e=>e.fail>0&&e.x<12)&&e2[0].cz==e2[1].cz,e2);
    ok('Deux : la course reprend pour les deux',await tous(l,()=>__G.flags.drGo==1&&!__G.CO.hold,null,9000));await B.evaluate(()=>{__G.god=true});
    ok('Deux : « Les poutres »',await va(69));await dors(500);await poutres(A,1);ok('Deux : la porte trouvée par un joueur emmène les deux',await tous(l,()=>__G.flags.ptPart==2&&!__G.L.tr2,null,9000),await Promise.all(l.map(etat)));
    if(SHOT)await B.screenshot({path:SHOT+'/c_deux.png'});
    await meurt(B);await dors(1500);ok('Deux : après une chute, les deux restent dans le monde gourmand',await tous(l,()=>__G.P.alive&&!__G.CO.hold&&__G.flags.ptPart==2,null,9000),await Promise.all(l.map(etat)));
    await poutres(A,2);await jusque(A,()=>__G.mode!='play',null,4000);await poutres(B,2);ok('Deux : fin commune',await tous(l,()=>__G.mode=='end'||__G.mode=='coEnd'||!document.getElementById('coEnd').hidden,null,12000),await Promise.all(l.map(etat)))},
  trois:async()=>{const t=await trio(b,errs,60),{A,B,C,l,va}=t,es=()=>Promise.all(l.map(etat));ok('Trois : départ de « La faux »',await va(67));await tous(l,()=>__G.flags.drGo,null,8000);await dors(2000);/* passé les 4 premières secondes, un point reçu ne déplace plus personne */
    if(SHOT){await pose(B,5,16);await pose(C,7,16);await dors(500);await A.screenshot({path:SHOT+'/c_faux.png'})}
    await pose(A,82.5,16);await dors(700);await meurt(B);await jusque(B,()=>__G.P.alive&&__G.CO.rs>0,null,5000);await dors(300);const e1=await es();ok('Trois : après une chute, retour au point atteint par la bande, pour ce joueur seulement',e1[1].x>70&&e1[2].x<20,e1);
    await depasse(C);await dors(500);const e2=await es();ok('Trois : objectif dépassé par un joueur, il repart seul au début',e2[2].fail>0&&e2[2].x<12&&!e2[0].fail&&!e2[1].fail&&e2[0].x>70,e2);
    await jusque(C,()=>__G.flags.drGo==1,null,7000);await meurt(C);await dors(300);await jusque(C,()=>__G.P.alive,null,5000);ok('Trois : son nouveau départ ne reprend pas l’ancien point de la bande',(await etat(C)).x<12,await etat(C));
    await porte(A);await jusque(A,()=>__G.mode=='coWait',null,7000);await dors(500);await C.evaluate(()=>{__G.flags.drFail=0});for(let i=0;i<12;i++){await jusque(C,()=>__G.P.alive,null,5000);await meurt(C);await dors(80)}await dors(400);ok('Trois : un équipier attend à la porte, plus de retour au début',!(await etat(C)).fail,await etat(C));
    await jusque(C,()=>__G.P.alive,null,5000);await porte(B);await porte(C);ok('Trois : la bande passe à « Le fil »',await tous(l,()=>__G.CO.lv==68,null,15000),await es());
    ok('Trois : « Les poutres »',await va(69));await dors(700);if(SHOT){await C.evaluate(()=>{__G.P.bt+=.1});await dors(400);await A.screenshot({path:SHOT+'/c_poutres.png'})}
    await poutres(A,1);await jusque(A,()=>__G.flags.ptPart==2&&!__G.L.tr2,null,6000);await dors(500);const e3=await es();ok('Trois : un équipier dans l’autre univers n’est pas dessiné ici',e3[1].pt!=2&&e3[1].ok.filter(Boolean).length==1&&e3[0].ok.every(v=>!v),e3);
    await meurt(B);ok('Trois : après une chute, un joueur rejoint l’univers ouvert par la bande',await jusque(B,()=>__G.P.alive&&__G.flags.ptPart==2,null,6000),await es());
    await poutres(C,1);ok('Trois : le dernier peut aussi passer par la porte cachée',await jusque(C,()=>__G.flags.ptPart==2&&!__G.L.tr2,null,6000),await es());
    await poutres(A,2);ok('Trois : le premier arrivé regarde les autres',await jusque(A,()=>__G.mode=='coWait',null,6000),await es());await dors(700);if(SHOT)await A.screenshot({path:SHOT+'/c_spec.png'});
    await poutres(B,2);await poutres(C,2);ok('Trois : fin commune de l’aventure',await tous(l,()=>!document.getElementById('coEnd').hidden||__G.mode=='end',null,15000),await es());if(SHOT)await A.screenshot({path:SHOT+'/c_fin3.png'})
    const ce=await Promise.all(l.map(p=>p.evaluate(()=>[__G.CO.err||'',__G.CO.specOff||false])));ok('Trois : aucune erreur de synchronisation',ce.every(e=>!e[0]&&!e[1]),ce)}};
  for(const v of veut)await T[v]();
  ok('Aucune erreur',errs.length==0,errs.slice(0,4));await b.close();console.log(fails.length?'\n'+fails.length+' échec(s)':'\nTout est bon');process.exit(fails.length?1:0)})();
