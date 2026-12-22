/* Combats communs à trois : trois vraies pages, un seul boss. Usage : node tests/boss.js [35 46 51 56 61] (retard simulé de 60 ms) */
const{dors,jusque,tous,trio,lance}=require('./outils');const SHOT=process.env.SHOTS||'';
const LV=process.argv.slice(2).map(Number);const veut=LV.length?LV:[35,46,51,56,61];
(async()=>{const b=await lance();const fails=[];const ok=(n,c,d)=>{console.log((c?'OK     ':'ECHEC  ')+n+(d!==undefined&&!c?' : '+(typeof d=='string'?d:JSON.stringify(d)):''));if(!c)fails.push(n)};
  const ev=(l,f,a)=>Promise.all(l.map(p=>p.evaluate(f,a)));
  const meurt=p=>p.evaluate(()=>{const G=__G;G.god=false;G.P.shield=0;G.L.life2=G.L.life3=false;G.die(true,{t:'boss'});G.god=true;return G.P.alive});
  const essai=async n=>{const errs=[],S=await trio(b,errs),{A,B,C,l,va}=S,N='Niveau '+n+' : ';ok(N+'départ à trois',await va(n));
    const pose=(p,x,y)=>p.evaluate(([x,y])=>{const P=__G.P;P.x=x*32-9;P.y=y*32-30;P.vx=P.vy=0},[x,y]);
    const chef=()=>ev(l,()=>__G.coLead());
    /* mort d'un seul : il revient, rien ne recommence */
    const seul=async(p,qui,prog)=>{const a=await ev(l,prog);const m=await meurt(p);await dors(1500);const bas=await p.evaluate(()=>__G.P.alive);const r=await jusque(p,()=>__G.P.alive,null,7000);const z=await ev(l,prog),w=await ev(l,()=>__G.CO.wp);ok(N+qui+' tombe seul : il se relève, le combat continue',!m&&(!bas||n==35&&z[0]>a[0])&&r&&w.every(v=>v==0)&&z.every((v,i)=>v>=a[i]),[m,bas,r,a,z,w])};
    const tousBas=async()=>{await Promise.all(l.map(meurt));const r=await tous(l,()=>__G.CO.wp==1&&__G.P.alive,null,9000);return r};
    if(n==35){
      const prog=()=>__G.flags.seg|0;ok(N+'un seul meneur',JSON.stringify(await chef())=='[true,false,false]',await chef());
      const tirs=await tous([B,C],()=>__G.L.proj.length>0,null,12000);ok(N+'les attaques du meneur arrivent chez les autres',tirs);
      if(SHOT)await B.screenshot({path:SHOT+'/b35.png'});
      await seul(A,'le meneur',prog);
      await seul(B,'un équipier',prog);
      const sg=await ev(l,prog),lt=await ev(l,()=>__G.L.t);ok(N+'même acte et même horloge',sg.every(v=>v==sg[0])&&Math.max(...lt)-Math.min(...lt)<.6,[sg,lt]);
      await A.evaluate(()=>{__G.flags.seg=6;__G.rb()});const sv=await tous(l,()=>(__G.flags.seg|0)>=6,null,4000);ok(N+'les autres suivent l’acte du meneur',sv,await ev(l,prog));
      const tb=await tousBas();const s2=await ev(l,prog);ok(N+'toute la bande à terre : reprise au début de l’acte, pour tous',tb&&s2.every(v=>v==s2[0])&&s2[0]>0&&s2[0]<6,[tb,s2]);
      await A.evaluate(()=>{__G.flags.seg=13;__G.rb()});await tous(l,()=>__G.flags.seg==13,null,4000);let nb=0,hist=[];
      for(let k=0;k<160;k++){const hp=await ev(l,()=>__G.L.boss.hp);if(!hist.length||JSON.stringify(hist[hist.length-1])!=JSON.stringify(hp))hist.push(hp);if(hp.every(v=>v<=0))break;const p=l[k%3];if(await p.evaluate(()=>{const G=__G,b=G.L.bells.find(b=>!b.rung&&!b.fake&&b.t>.5&&b.t<3);if(!b||!G.P.alive)return false;G.P.x=b.x-9;G.P.y=b.y-8;G.P.vy=0;return true})){nb++;await dors(1300)}else await dors(120)}
      ok(N+'phase finale : quatre cloches au total, mêmes points de vie partout',nb==4&&hist.every(h=>Math.max(...h)-Math.min(...h)<=1),[nb,hist]);
      const po=await tous(l,()=>!!__G.L.door&&!__G.L.door.hide,null,9000);ok(N+'la porte apparaît pour les trois',po);if(SHOT)await C.screenshot({path:SHOT+'/b35fin.png'});
      await ev(l,()=>{const G=__G,d=G.L.door;G.P.x=d.x-60;G.P.y=d.y+d.h-30});const fin=await tous(l,()=>__G.mode=='coend',null,45000);ok(N+'la bande termine ensemble',fin,await ev(l,()=>__G.mode))}
    if(n==46){
      const prog=()=>Math.floor(__G.L.mx.bs.t);
      await pose(A,100,14);await dors(1200);const at=await ev(l,()=>__G.L.mx.bs.st);ok(N+'le combat attend toute la bande',at.every(v=>v==0),at);if(SHOT)await A.screenshot({path:SHOT+'/b46att.png'});
      await pose(B,101,14);await pose(C,102,14);ok(N+'il commence pour tous quand elle est là',await tous(l,()=>__G.L.mx.bs.st==1,null,4000));
      const hz=await tous([B,C],()=>__G.L.mx.bs.hz.length>0,null,6000);ok(N+'mêmes ciseaux chez les autres',hz);if(SHOT)await C.screenshot({path:SHOT+'/b46.png'});
      await seul(B,'un équipier',prog);
      const tb=await tousBas();const t=await ev(l,()=>[__G.L.mx.bs.st,__G.L.mx.bs.t]);ok(N+'toute la bande à terre : tout recommence',tb&&t.every(v=>v[1]<8),[tb,t]);
      for(let i=0;i<3;i++)await pose(l[i],100+i*3,14);await tous(l,()=>__G.L.mx.bs.st==1&&__G.L.mx.bs.t>14,null,24000);
      await A.evaluate(()=>__G.coLeave());await dors(900);ok(N+'le meneur quitte : un autre prend le relais',JSON.stringify(await ev([B,C],()=>__G.coLead()))=='[true,false]');
      const n2=await jusque(C,()=>__G.L.mx.bs.t>18&&__G.L.mx.bs.hz.length>0,null,12000);ok(N+'le combat continue avec le nouveau meneur',n2);
      ok(N+'victoire pour les deux restants',await tous([B,C],()=>__G.L.mx.bs.st==2&&__G.L.door&&!__G.L.door.hide,null,24000),await ev([B,C],()=>[__G.L.mx.bs.st,__G.L.mx.bs.t]))}
    if(n==51){
      const prog=()=>__G.L.aq.bs.an;const bs=()=>{const s=__G.L.aq.bs;return[s.an,+s.zt.toFixed(1),s.hp,s.win,s.cap?Math.round(s.cap.x):-1,Object.values(s.mm||{}).filter(m=>m.on).length]};
      await ev(l,()=>{__G.L.aq.lane=false;__G.L.aq.air=1;setInterval(()=>{if(__G.L.aq)__G.L.aq.air=1},500)});
      const X=[22,44,56];
      for(let i=0;i<3;i++){const tiens=setInterval(()=>pose(B,X[i]+(i?-4:4),14).catch(()=>{}),900);await pose(B,X[i]+(i?-4:4),12);const z=await jusque(A,()=>__G.L.aq.bs.zt>=10,null,16000);clearInterval(tiens);
        if(i==0){ok(N+'un seul joueur près de l’ancre suffit, compte commun',z,await ev(l,bs));await seul(C,'un équipier',prog)}
        const q=i==1?C:A;await dors(200);await pose(q,X[i],11.5+.9);const c=await tous(l,i=>__G.L.aq.bs.an==i+1,i,4000);ok(N+'ancre '+(i+1)+' coupée pour tous',c,await ev(l,bs))}
      ok(N+'le duel commence pour tous',await tous(l,()=>__G.L.aq.bs.ph==2&&__G.L.aq.bs.cap&&!__G.L.aq.bs.cin,null,15000));await dors(3500);
      const ec=[];for(let k=0;k<12;k++){const v=await ev(l,bs);ec.push(Math.max(...v.map(q=>q[4]))-Math.min(...v.map(q=>q[4])));await dors(250)}ok(N+'le Capitaine est au même endroit chez tous',ec.sort((a,b)=>a-b)[6]<130,ec);
      let mi=await ev(l,bs);/* une mine qui vient de naître met un instant à arriver chez les autres */for(let k=0;k<10&&!(mi.every(v=>v[5]==mi[0][5])&&mi[0][5]>0);k++){await dors(120);mi=await ev(l,bs)}ok(N+'mêmes mines',mi.every(v=>v[5]==mi[0][5])&&mi[0][5]>0,mi);if(SHOT)await C.screenshot({path:SHOT+'/b51.png'});
      await ev(l,()=>{const i=setInterval(()=>{const G=__G;if(G.CO.wp==1&&G.P.alive&&G.L.aq&&G.L.aq.bs){window.rep=[G.L.aq.bs.ph,G.L.aq.bs.hp];clearInterval(i)}},20)});/* relevé à l'instant de la reprise : ensuite le Capitaine peut perdre un galon seul contre un mur */const tb=await tousBas();await dors(100);ok(N+'toute la bande à terre : le duel reprend, cinq galons',tb&&(await ev(l,()=>window.rep||[])).every(v=>v[0]==2&&v[1]==5),[tb,await ev(l,bs)]);
      for(let h=4;h>=0;h--){await A.evaluate(()=>{const G=__G,s=G.L.aq.bs,c=s.cap;c.st=0;c.tm=9;G.aqCapHit(c,'mine')});const r=await tous(l,h=>__G.L.aq.bs.hp<=h,h,4000);if(h==3||h==0)ok(N+'galons communs ('+h+')',r,await ev(l,bs));await dors(250)}
      ok(N+'victoire et porte ouverte pour tous',await tous(l,()=>__G.L.aq.bs.win&&!__G.L.door.closed&&!__G.L.aq.bs.cin,null,8000));
      const mw=await meurt(B);ok(N+'après la victoire, une mort ne relance pas le combat',await jusque(B,()=>__G.P.alive&&__G.L.aq.bs.win,null,4000))}
    if(n==56){
      const prog=()=>__G.L.bsb.n,x=await A.evaluate(()=>[__G.L.cb.x0/32,...__G.L.bsb.lev.map(v=>v.x/32)]);
      await pose(A,x[0]+2,13);await dors(800);ok(N+'le combat attend la bande',(await ev(l,()=>__G.L.bsb.st)).every(v=>v=='wait'));await pose(B,x[0]+3,13);await pose(C,x[0]+4,13);ok(N+'début commun',await tous(l,()=>__G.L.bsb.st=='run',null,4000),await ev(l,()=>[__G.L.bsb.st,__G.P.x/32]));
      const lev=async k=>{const p=l[k%3];for(let g=0;g<30;g++){const i=await p.evaluate(()=>__G.L.bsb.n);if(i>k)break;await p.evaluate(([x,gy])=>{const P=__G.P;if(P.alive){P.x=x*32-9;P.vx=0;if(!P.ground&&P.y<gy*32-40)P.vy=200}},[x[1+k%2],13]);if(g==0)await pose(p,x[1+k%2],12.9);await dors(120)}};
      for(let k=0;k<5;k++)await lev(k);ok(N+'les départs s’additionnent',await tous(l,()=>__G.L.bsb.n==5,null,4000),await ev(l,prog));if(SHOT)await C.screenshot({path:SHOT+'/b56.png'});
      await seul(A,'le meneur',prog);const tb=await tousBas();ok(N+'toute la bande à terre : la moitié est perdue, une seule fois',tb&&(await ev(l,prog)).every(v=>v==3),[tb,await ev(l,prog)]);
      for(let i=0;i<3;i++)await pose(l[i],x[0]+2+i,13);await tous(l,()=>__G.L.bsb.st=='run',null,5000);for(let k=3;k<10;k++)await lev(k);
      ok(N+'dixième départ : porte ouverte pour tous',await tous(l,()=>__G.L.bsb.st=='done'&&!__G.L.door.closed,null,4000),await ev(l,()=>[__G.L.bsb.st,__G.L.bsb.n]))}
    if(n==61){
      const prog=()=>__G.flags.eggN|0,x=await A.evaluate(()=>__G.L.cb.x0/32);
      await pose(A,x+3,13);await pose(B,x+4,13);await dors(700);ok(N+'le combat attend la bande',(await ev(l,()=>__G.L.bsb.st)).every(v=>v=='wait'));
      const ap=await jusque(C,()=>__G.L.bsb.st!='wait'&&__G.P.x>__G.L.cb.x0,null,32000);ok(N+'le retardataire est appelé dans l’arène après 25 s',ap,await ev(l,()=>[__G.L.bsb.st,__G.P.x/32]));
      await dors(2500);const ec=[];for(let k=0;k<12;k++){const v=await ev(l,()=>__G.L.bsb.x);ec.push(Math.max(...v)-Math.min(...v));await dors(250)}ok(N+'le tyrannosaure est au même endroit chez tous',ec.sort((a,b)=>a-b)[6]<110,ec);if(SHOT)await B.screenshot({path:SHOT+'/b61.png'});
      await seul(A,'le meneur',prog);
      const oeuf=async(p,n)=>{const t=async x=>{for(let i=0;i<8;i++){await p.evaluate(x=>{const P=__G.P;P.x=x*32-9;P.vx=0},x);await dors(100)}};await pose(p,182.5,13);await t(182.5);await pose(p,167.5,13);await t(167.5);return tous(l,n=>(__G.flags.eggN|0)==n&&__G.L.bsb.hp==3-n,n,4000)};
      ok(N+'œuf 1 rapporté par un équipier',await oeuf(C,1),await ev(l,()=>[__G.flags.eggN,__G.L.bsb.hp,__G.L.bsb.st]));
      const tb=await tousBas();ok(N+'toute la bande à terre : les œufs rendus sont gardés',tb&&(await ev(l,prog)).every(v=>v==1),[tb,await ev(l,prog)]);for(let i=0;i<3;i++)await pose(l[i],x+2+i,13);await tous(l,()=>__G.L.bsb.st!='wait'&&__G.L.bsb.st!='intro',null,6000);
      ok(N+'œuf 2 rapporté par le meneur',await oeuf(A,2),await ev(l,()=>[__G.flags.eggN,__G.L.bsb.hp,__G.L.bsb.st]));await dors(1500);
      ok(N+'œuf 3 : boss vaincu et porte ouverte pour tous',await oeuf(B,3)&&await tous(l,()=>__G.L.bsb.st=='dead'&&!__G.L.door.closed,null,3000),await ev(l,()=>[__G.flags.eggN,__G.L.bsb.hp,__G.L.bsb.st]))}
    ok(N+'aucune erreur',errs.length==0,[...new Set(errs)].slice(0,4).join(' | '));const ce=await ev(l,()=>__G.CO.err);ok(N+'aucune erreur de synchronisation',ce.every(e=>!e),ce);
    for(const p of l)await p.context().close()};
  for(const n of veut)try{await essai(n)}catch(e){ok('Niveau '+n+' : essai interrompu',false,e.message.slice(0,300))}
  await b.close();console.log(fails.length?'\n'+fails.length+' échec(s)':'\nTout est bon');process.exit(fails.length?1:0)})();
