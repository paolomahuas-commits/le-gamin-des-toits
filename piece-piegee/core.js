/* Pièce piégée : moteur. Aucun accès à la page ici, pour pouvoir tout tester avec node.
   L'état S d'une pièce est fait de données simples (copiables). Les pièces sont dans niveaux.js.
   Repère : la pièce va de x=0 à x=w ; le sol est à y=G ; le plafond à y=G-h. */
const DT=1/120,G=300,PW=20,PH=30,RUN=178,GRAV=1350,JUMP=430,WRW=30,WRH=24,DE=30,FOND=36;
const LV=[],CH=[];
let Z=null; /* pièce en cours de construction ou de calcul : les outils ci-dessous agissent sur elle */

/* ---------- état ---------- */
function make(n,mem){
  mem=mem||{};const L=LV[n],w=L.w||480,c=G-(L.h||180);
  const S=Z={n,t:0,rt:0,w,c0:c,l:0,r:w,c,tries:mem.tries||0,mem:{phase:mem.phase||0},gh:mem.ghost||null,
    p:{x:30,y:G-PH,vx:0,vy:0,g:null,coy:0,buf:0,jp:false,face:1,moved:0,idle:0,cut:false},
    so:[],hz:[],pl:[],tw:[],db:[],ry:[],h:[],dr:null,lt:null,v:{},ev:[],
    gv:1,gj:0,slow:0,wx:0,wy:0,ment:0,vm:560,calme:0,flip:0,flipOn:false,wr:false,mg:0,over:null,why:'',nid:1};
  S.so.push({id:'haut',k:'haut',x:-60,y:c-400,w:w+120,h:400,on:true});
  L.b();
  if(S.wr)for(const q of mem.wrecks||[])S.so.push({id:'w'+S.nid++,k:'use',x:q.x,y:q.y,w:WRW,h:WRH,on:true});
  if(S.wy)S.so[0].on=false;
  return S;
}
function clone(S){
  const c={...S,p:{...S.p},mem:{...S.mem},v:{...S.v},ev:[],h:S.h.slice()};
  for(const a of['so','hz','pl','tw','db','ry'])c[a]=S[a].map(o=>({...o}));
  if(S.dr)c.dr={...S.dr};if(S.lt)c.lt={...S.lt};
  return c;
}
function E(id){
  if(id==='door')return Z.dr;if(id==='light')return Z.lt;
  for(const a of[Z.so,Z.hz,Z.pl])for(const o of a)if(o.id===id)return o;
  return null;
}
const ev=(k,x,y,o)=>Z.ev.push({k,x,y,...o});

/* ---------- objets ---------- */
const add=(a,o,id)=>{o.id=id||'e'+Z.nid++;Z[a].push(o);return o};
const fl=(a,b,id,o)=>add('so',{k:'sol',x:a,y:G,w:b-a,h:60,on:true,...o},id);
const lit=(a,b,id)=>fl(a,b,id,{lit:true});
const pt=(x,y,w,id,o)=>add('so',{k:'plat',x,y,w,h:12,on:true,...o},id);
const bloc=(x,y,w,h,id,o)=>add('so',{k:'bloc',x,y,w,h,on:true,...o},id);
const mur=(x,set,id)=>add('so',{k:'mur',x,y:Z.c0,w:16,h:G-Z.c0,on:true,set},id);
const gate=(x,id)=>add('so',{k:'cloison',x,y:Z.c0,w:16,h:G-Z.c0,on:true},id);
const mot=(x,y,w,txt,id)=>add('so',{k:'mot',x,y,w,h:22,txt,on:true},id);
const pin=(x,w,id,o)=>add('hz',{k:'pins',x,y:G,w,up:0,dir:1,on:true,...o},id);
const hpin=(x,w,id,o)=>pin(x,w,id,{y:Z.c0,dir:-1,...o});
const de=(x,id,o)=>add('hz',{k:'de',x:x-DE/2,y:Z.c0+12,w:DE,h:DE,vy:0,gd:1,go:false,on:true,...o},id);
const dard=(x,y,vx,o)=>add('hz',{k:'dard',x,y,w:34,h:18,vx,on:true,...o});
const faux=(x)=>add('hz',{k:'faux',x,y:G-42,w:30,h:42,on:true});
const door=(x,o)=>{Z.dr={x,y:G-42,w:30,h:42,open:true,set:-1,inv:false,...o}};
const plate=(x,w,id)=>add('pl',{x,y:G,w,dn:false},id);
const double=(d,o)=>Z.db.push({d,on:false,x:0,y:0,f:1,...o});

/* ---------- outils ---------- */
const once=(k,c)=>{if(c&&!Z.v[k]){Z.v[k]=Z.t||1e-9;return true}return false};
const after=(k,d)=>Z.v[k]&&Z.t-Z.v[k]>=d&&once(k+'>'+d,true);
const mv=(id,pr,to,d,ez,dl)=>Z.tw.push({id,pr,to,d,ez:ez||'io',dl:dl||0,t:0,fr:null});
const trap=id=>{const s=E(id);if(s&&s.on){s.on=false;s.op=Z.rt;ev('trappe',s.x+s.w/2,s.y)}};
const up=(id,d,dl)=>{mv(id,'up',1,d||.09,'l',dl);const q=E(id);ev('pins',q.x+q.w/2,q.y)};
const chute=id=>{const q=E(id);if(q&&!q.go){q.go=true;ev('corde',q.x+15,q.y)}};
const cx=()=>Z.p.x+PW/2;
const sur=id=>Z.p.g===id;
const EZ={l:t=>t,io:t=>t<.5?2*t*t:1-(2-2*t)**2/2,i:t=>t*t,o:t=>1-(1-t)*(1-t)};
function pressed(id){
  const q=E(id),hit=(x,w,b)=>x+w>q.x&&x<q.x+q.w&&b>G-9&&b<G+3;
  if(hit(Z.p.x,PW,Z.p.y+PH))return true;
  for(const d of Z.db)if(d.on&&hit(d.x,PW,d.y+PH))return true;
  for(const s of Z.so)if((s.k==='use'||s.k==='depose')&&hit(s.x,s.w,s.y+s.h))return true;
  return false;
}
function plates(){for(const q of Z.pl){const d=pressed(q.id);if(d!==q.dn){q.dn=d;ev(d?'clic':'clac',q.x,q.y)}}}
function cloison(id,ouvert){
  const s=E(id),to=ouvert?Z.c0-(G-Z.c0)+14:Z.c0,d=900*DT;
  if(s.y!==to){if(!s.mvg)ev('cloison',s.x,G);s.mvg=true;s.ny=s.y<to?Math.min(to,s.y+d):Math.max(to,s.y-d)}else s.mvg=false;
}
/* Sens réel d'un mot : dans certaines pièces, les mots mentent */
const sens=(S,s)=>S.ment?({SOL:'CLOU',CLOU:'SOL',VIDE:'SOL'}[s.txt]||s.txt):s.txt;

/* ---------- existence : deux faces, lampe, mots ---------- */
let RX=0,RW=0;
function ex(S,s){
  if(!s.on)return false;
  if(s.set>=0&&s.set!==S.flip)return false;
  if(s.k==='mot'&&sens(S,s)==='VIDE')return false;
  RX=s.x;RW=s.w;
  if(s.lit){
    const L=S.lt;if(!L||L.r<=0)return false;
    const dy=s.y-L.y,q=L.r*L.r-dy*dy;if(q<=0)return false;
    const h=Math.sqrt(q),a=Math.max(s.x,L.x-h),b=Math.min(s.x+s.w,L.x+h);
    if(b-a<4)return false;RX=a;RW=b-a;
  }
  return true;
}
const die=(S,why)=>{if(!S.over){S.over='mort';S.why=why;ev('mort',S.p.x+PW/2,S.p.y+PH/2,{why})}};
const gagne=S=>{if(!S.over){S.over='gagne';ev('gagne',S.p.x+PW/2,S.p.y+PH/2)}};

/* ---------- un pas de simulation ---------- */
function step(S,I){
  if(S.over)return;
  Z=S;const p=S.p,dt=DT,L=LV[S.n];
  // le temps de la pièce : normal, figé quand le pion s'arrête (slow=1), ou lié à la marche (slow=2)
  const agit=Math.abs(p.vx)>12||p.g===null,wd=S.slow===1?(agit?dt:dt*.02):S.slow===2?(p.g!==null?dt*p.vx/RUN:0):dt;
  S.t=Math.max(0,S.t+wd);S.rt+=dt;
  if(!p.moved&&(I.l||I.r||I.j))p.moved=S.rt;
  // 1. le décor bouge
  for(const s of S.so){s.ox=s.x;s.oy=s.y}
  for(let i=S.tw.length-1;i>=0;i--){
    const w=S.tw[i];if(w.dl>0){w.dl-=wd;continue}
    const o=E(w.id);if(!o){S.tw.splice(i,1);continue}
    if(w.fr===null)w.fr=o[w.pr];
    w.t+=wd;const k=Math.min(1,w.t/w.d);o[w.pr]=w.fr+(w.to-w.fr)*EZ[w.ez](k);
    if(k>=1)S.tw.splice(i,1);
  }
  plates();
  if(L.k)L.k();
  for(const s of S.so){
    if(s.k==='haut')s.y=S.c-400;
    if(s.ax)s.x=s.bx+s.ax*Math.sin(S.t*s.om+(s.ph||0));
    if(s.ay)s.y=s.by+s.ay*Math.sin(S.t*s.om+(s.ph||0));
    if(s.al!==undefined)s.x=S.l+s.al;if(s.ar!==undefined)s.x=S.r-s.ar-s.w;
    if(s.ny!==undefined){s.y=s.ny;s.ny=undefined}
    const dx=s.x-s.ox,dy=s.y-s.oy;
    if((dx||dy)&&p.g===s.id&&ex(S,s)){p.x+=dx;p.y+=dy}
  }
  // 2. décoincer le pion, ou l'écraser s'il n'a plus de place
  const borne=()=>{if(S.wx)return;if(p.x<S.l){p.x=S.l;if(p.vx<0)p.vx=0}if(p.x>S.r-PW){p.x=S.r-PW;if(p.vx>0)p.vx=0}};
  borne();if(!S.wx&&p.x<S.l-3){die(S,'ecrase');return}
  for(let r=0;r<3;r++)for(const s of S.so){
    if(!ex(S,s))continue;
    const a=p.x+PW-RX,b=RX+RW-p.x,c=p.y+PH-s.y,d=s.y+s.h-p.y;
    if(a<=1||b<=1||c<=1||d<=1)continue;
    const m=Math.min(a,b,c,d);
    if(r===2){if(m>2.5){die(S,'ecrase');return}continue}
    if(m===c){p.y-=c;p.vy=Math.min(p.vy,0)}else if(m===d){p.y+=d;p.vy=Math.max(0,p.vy)}else if(m===a)p.x-=a;else p.x+=b;
  }
  borne();
  // 3. commandes
  const dir=(I.r?1:0)-(I.l?1:0),gr=p.g!==null,gv0=S.gv;
  const ac=(dir?(gr?2400:1900):(gr?2800:1400))*dt;
  p.vx+=Math.max(-ac,Math.min(ac,dir*RUN-p.vx));if(dir)p.face=dir;
  p.coy=gr?.12:p.coy-dt; // tolérance : on peut encore sauter juste après le bord, ou appuyer juste avant de toucher le sol
  p.buf=I.j&&!p.jp?.14:p.buf-dt;
  if(p.buf>0&&p.coy>0){
    p.coy=0;p.buf=0;p.g=null;
    if(S.gj){S.gv*=-1;p.vy=0;ev('grav',p.x+10,p.y+15)}
    else{p.vy=-JUMP*S.gv;p.cut=true;ev('saut',p.x+PW/2,p.y+(S.gv>0?PH:0));
      if(S.flipOn){S.flip^=1;ev('flip',p.x,p.y)}
      if(L.j)L.j()}
  }
  if(p.cut&&!I.j&&p.vy*S.gv<-190){p.vy=-190*S.gv;p.cut=false}
  p.jp=I.j;
  // 4. déplacement horizontal puis vertical
  const ox=p.x;p.x+=p.vx*dt;borne();
  for(const s of S.so){
    if(!ex(S,s)||p.y+PH<=s.y+(p.vy>=0?6:1)||p.y>=s.y+s.h-1||p.x+PW<=RX||p.x>=RX+RW)continue;
    if(ox+PW<=RX+3){p.x=RX-PW;p.vx=0}else if(ox>=RX+RW-3){p.x=RX+RW;p.vx=0}
  }
  for(const q of S.ry)if(!q.fini&&(ox+PW/2<q.x)!==(p.x+PW/2<q.x)){if(q.seul)q.fini=true;S.gv*=-1;p.g=null;p.coy=0;ev('grav',q.x,p.y+15)}
  if(S.wx){const m=p.x+PW/2,w=S.r-S.l;if(m<S.l){p.x+=w;ev('mur',S.l,p.y)}else if(m>S.r){p.x-=w;ev('mur',S.r,p.y)}}
  const oy=p.y,wg=gr&&gv0===S.gv,fv=Math.abs(p.vy),gv=S.gv;
  p.vy=Math.max(-S.vm,Math.min(S.vm,p.vy+GRAV*gv*dt));p.y+=p.vy*dt;p.g=null;let sol=null;
  for(const s of S.so){
    if(!ex(S,s)||p.x+PW<=RX||p.x>=RX+RW||p.y+PH<s.y||p.y>s.y+s.h)continue;
    if(p.vy>=0&&oy+PH<=s.y+7){p.y=s.y-PH;if(gv>0){p.g=s.id;sol=s}p.vy=0}
    else if(p.vy<=0&&oy>=s.y+s.h-7){p.y=s.y+s.h;if(gv<0){p.g=s.id;sol=s}p.vy=0}
  }
  if(sol&&!wg&&fv>110)ev('pose',p.x+PW/2,p.y+(gv>0?PH:0),{f:fv});
  if(sol&&sol.k==='mot'){const q=sens(S,sol);
    if(q==='RESSORT'){p.vy=-600*gv;p.g=null;p.cut=false;sol.hit=S.rt;ev('ressort',p.x+10,sol.y)}
    if(q==='FRAGILE'&&!sol.fr){sol.fr=1;mv(sol.id,'y',G+160,.7,'i',.28);ev('craque',sol.x+sol.w/2,sol.y)}}
  if(p.y>G+60){if(S.wy){p.y=S.c-PH;ev('mur',p.x+10,S.c)}else{die(S,'trou');return}}
  if(S.wy&&p.y<S.c-PH&&p.vy<0){p.y=S.c-PH;p.vy=0}
  for(const s of S.so)if(s.k==='mot'&&s.on&&p.x+PW>s.x-1&&p.x<s.x+s.w+1&&p.y+PH>s.y-1&&p.y<s.y+s.h+1){const q=sens(S,s);if(q==='CLOU'){die(S,'mot');return}if(q==='SORTIE'){gagne(S);return}}
  // 5. le second pion rejoue vos positions ; le pion fidèle rejoue votre essai précédent
  if((S.db.length||L.fan)&&p.moved){
    if(S.h.length<4500)S.h.push(p.x,p.y,p.face);
    let mx=0;const N=S.h.length/3;
    for(const d of S.db){
      const T=d.fan?S.gh:S.h,q=d.fan?0:Math.round(d.d/dt);mx=Math.max(mx,q);const i=d.fan?Math.min(T.length/3-1,Math.round((S.rt-p.moved)/dt)):N-1-q;
      if(i>=0){if(!d.on)ev('double',T[i*3],T[i*3+1]);
        d.on=true;d.x=T[i*3];d.y=T[i*3+1];d.f=T[i*3+2];if(d.fan)continue;
        const m=6-S.mg;if(Math.abs(d.x-p.x)<PW-m&&Math.abs(d.y-p.y)<PH-m){
          if(d.tete&&p.y+PH<d.y+18){if(p.vy>0){p.vy=-535;p.cut=false;ev('ressort',p.x+10,p.y+PH)}}else{die(S,'double');return}}}
    }
    if(!L.fan&&N>mx+2)S.h.splice(0,3);
  }
  // 6. rester immobile : des clous sortent sous vos pieds après un craquement
  p.idle=p.moved&&p.g!==null&&Math.abs(p.vx)<2?p.idle+dt:0;
  if(p.idle>10&&!S.db.length&&!S.slow&&!S.calme&&gv>0){p.idle=2.6;const s=E(p.g);
    if(s){const q=pin(p.x-8,36,'i'+S.nid++,{y:s.y,ne:S.t});mv(q.id,'up',1,.09,'l',.65);mv(q.id,'up',0,.2,'l',1.2);ev('gratte',p.x+10,s.y)}}
  // 7. dangers
  const m=S.mg;
  for(let i=S.hz.length-1;i>=0;i--){
    const q=S.hz[i];
    if(q.k==='de'&&q.go){
      q.vy=Math.max(-700,Math.min(700,q.vy+1900*q.gd*wd));const o=q.y;q.y+=q.vy*wd;let fini=false;
      for(const s of S.so)if(ex(S,s)&&s.k!=='cloison'&&q.x+q.w>RX+2&&q.x<RX+RW-2&&(q.gd>0?q.y+q.h>=s.y&&o+q.h<=s.y+8:q.y<=s.y+s.h&&o>=s.y+s.h-8)){
        S.hz.splice(i,1);add('so',{k:'depose',x:q.x,y:q.gd>0?s.y-DE:s.y+s.h,w:DE,h:DE,on:true,born:S.t,tmp:q.tmp||0});ev('boum',q.x+15,q.gd>0?s.y:s.y+s.h);fini=true;break}
      if(!fini&&(q.y>G+80||q.y<S.c-60)){S.hz.splice(i,1);continue}
    }else if(q.k==='dard'){q.x+=q.vx*wd;
      if(q.loop){if(q.x+17<S.l)q.x+=S.r-S.l;else if(q.x+17>S.r)q.x-=S.r-S.l}else if(q.x<-60||q.x>S.w+80){S.hz.splice(i,1);continue}}
    if(q.ne&&S.t-q.ne>2){S.hz.splice(i,1);continue}
    if(!q.on||(q.set>=0&&q.set!==S.flip))continue;
    let a=q.x,b=q.x+q.w,c=q.y,d=q.y+q.h;
    if(q.k==='pins'){if(q.up<.35)continue;if(q.lit){if(!ex(S,{x:q.x,y:q.y,w:q.w,on:true,lit:true}))continue;a=RX;b=RX+RW}
      a+=4;b-=4;const l=18*q.up,y=q.dir<0?Math.max(q.y,S.c):q.y;if(q.dir>0){c=y-l;d=y}else{c=y;d=y+l}}
    else if(q.k==='ampoule'){
      const nx=Math.max(p.x,Math.min(q.x,p.x+PW)),ny=Math.max(p.y,Math.min(q.y,p.y+PH));
      if((nx-q.x)**2+(ny-q.y)**2<(q.r-4+m)**2){die(S,'ampoule');return}continue}
    else if(q.k==='de'){if(!q.go)continue;a+=4;b-=4;c+=4;d-=4}
    else if(q.k==='faux'){a+=11;b-=11}
    else{a+=3;b-=3;c+=3;d-=3}
    if(p.x+PW-3>a-m&&p.x+3<b+m&&p.y+PH-1>c-m&&p.y+1<d+m){q.mord=S.rt;die(S,q.k);return}
  }
  for(let i=S.so.length-1;i>=0;i--){const s=S.so[i];if(s.tmp&&S.t-s.born>s.tmp){S.so.splice(i,1);ev('pouf',s.x+15,s.y+15)}}
  // 8. la sortie
  const D=S.dr;
  if(D&&D.open&&(D.set<0||D.set===S.flip)&&!S.tw.some(w=>w.id==='door')){const x=p.x+PW/2;
    if(x>D.x+3&&x<D.x+D.w-3&&p.y+PH>D.y+10&&p.y<D.y+D.h-4)gagne(S)}
}
/* Où repose le pion perdu après une chute (chapitre 8) */
function wreck(S){
  Z=S;const x=Math.max(0,Math.min(S.w-WRW,S.p.x-5)),b=S.p.y+PH;let y=1e9;
  for(const s of S.so)if(ex(S,s)&&s.k!=='depose'&&s.k!=='haut'&&x+WRW>RX+4&&x<RX+RW-4&&s.y>=b-14)y=Math.min(y,s.y);
  return y>G+100?null:{x,y:y-WRH};
}
