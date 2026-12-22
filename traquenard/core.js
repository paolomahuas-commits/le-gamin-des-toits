/* Théâtre Traquenard : moteur et scènes. Aucun accès à la page ici, pour pouvoir tout tester avec node.
   L'état S d'une scène est fait de données simples (copiables), les règles d'une scène sont dans LV[n].k. */
const DT=1/120,W=960,H=540,G=400,X0=48,X1=912,TOP=56;
const PW=22,PH=30,RUN=215,GRAV=1350,JUMP=470,WRW=30,WRH=26;

/* ---------- état ---------- */
function make(n,mem){
  mem=mem||{};
  const S={n,t:0,tries:mem.tries||0,mem:{phase:mem.phase||0},
    p:{x:76,y:G-PH,vx:0,vy:0,g:null,coy:0,buf:0,jp:false,face:1,moved:0,idle:0,cut:false},
    so:[],hz:[],pl:[],tw:[],db:[],h:[],dr:null,lt:null,v:{},ev:[],
    flip:0,flipOn:false,wr:false,mg:0,over:null,why:'',nid:1};
  LV[n].b(S);
  if(S.wr)for(const w of mem.wrecks||[])S.so.push({id:'w'+S.nid++,k:'use',x:w.x,y:w.y,w:WRW,h:WRH,on:true});
  return S;
}
function clone(S){
  const c={...S,p:{...S.p},mem:{...S.mem},v:{...S.v},ev:[],h:S.h.slice()};
  for(const a of['so','hz','pl','tw','db'])c[a]=S[a].map(o=>({...o}));
  if(S.dr)c.dr={...S.dr};if(S.lt)c.lt={...S.lt};
  return c;
}
function E(S,id){
  if(id==='door')return S.dr;if(id==='light')return S.lt;
  for(const a of[S.so,S.hz,S.pl])for(const o of a)if(o.id===id)return o;
  return null;
}
const ev=(S,k,x,y,o)=>S.ev.push({k,x,y,...o});

/* ---------- constructeurs de décor ---------- */
const add=(S,a,o,id)=>{o.id=id||'e'+S.nid++;S[a].push(o);return o};
const fl=(S,a,b,id,o)=>add(S,'so',{k:'sol',x:a,y:G,w:b-a,h:60,on:true,...o},id);
const pt=(S,x,y,w,id,o)=>add(S,'so',{k:'plat',x,y,w,h:16,on:true,...o},id);
const wall=(S,x,y,w,h,id,o)=>add(S,'so',{k:'mur',x,y,w,h,on:true,...o},id);
const gate=(S,x,id)=>add(S,'so',{k:'herse',x,y:TOP,w:20,h:G-TOP,on:true,cl:TOP},id);
const pin=(S,x,w,id,o)=>add(S,'hz',{k:'pins',x,y:G,w,up:0,dir:1,on:true,...o},id);
const sac=(S,x,id,o)=>add(S,'hz',{k:'sac',x:x-17,y:86,w:34,h:34,vy:0,go:false,on:true,...o},id);
const door=(S,x,o)=>{S.dr={x,y:G-54,w:36,h:54,open:true,set:-1,...o}};
const plate=(S,x,w,id)=>add(S,'pl',{x,y:G-6,w,dn:false},id);

/* ---------- outils de mise en scène ---------- */
const once=(S,k,c)=>{if(c&&!S.v[k]){S.v[k]=S.t||1e-9;return true}return false};
const after=(S,k,d)=>S.v[k]&&S.t-S.v[k]>=d&&once(S,k+'>'+d,true);
const mv=(S,id,pr,to,d,ez,dl)=>S.tw.push({id,pr,to,d,ez:ez||'io',dl:dl||0,t:0,fr:null});
const trap=(S,id)=>{const s=E(S,id);if(s&&s.on){s.on=false;s.op=S.t;ev(S,'trappe',s.x+s.w/2,s.y)}};
const up=(S,id,d)=>{mv(S,id,'up',1,d||.09,'l');const q=E(S,id);ev(S,'pins',q.x+q.w/2,q.y)};
const fallSac=(S,id)=>{const q=E(S,id);if(q&&!q.go){q.go=true;ev(S,'corde',q.x+17,q.y)}};
const cx=S=>S.p.x+PW/2;
const EZ={l:t=>t,io:t=>t<.5?2*t*t:1-(2-2*t)**2/2,i:t=>t*t,o:t=>1-(1-t)*(1-t)};
function pressed(S,id){
  const q=E(S,id),hit=(x,w,b)=>x+w>q.x&&x<q.x+q.w&&b>G-9&&b<G+3;
  if(hit(S.p.x,PW,S.p.y+PH))return true;
  for(const d of S.db)if(d.on&&hit(d.x,PW,d.y+PH))return true;
  for(const s of S.so)if((s.k==='use'||s.k==='sacp')&&hit(s.x,s.w,s.y+s.h))return true;
  return false;
}
function plates(S){for(const q of S.pl){const d=pressed(S,q.id);if(d!==q.dn){q.dn=d;ev(S,d?'clic':'clac',q.x,q.y)}}}
function herse(S,id,open){
  const s=E(S,id),to=open?TOP-(G-TOP)+24:TOP,d=1150*DT;
  if(s.y!==to){if(!s.mvg)ev(S,'herse',s.x,G);s.mvg=true;s.ny=s.y<to?Math.min(to,s.y+d):Math.max(to,s.y-d)}else s.mvg=false;
}

/* ---------- existence : recto/verso et projecteur ---------- */
let RX=0,RW=0;
function ex(S,s){
  if(!s.on)return false;
  if(s.set>=0&&s.set!==S.flip)return false;
  RX=s.x;RW=s.w;
  if(s.lit){
    const L=S.lt;if(!L||L.r<=0)return false;
    const dy=s.y-L.y,q=L.r*L.r-dy*dy;if(q<=0)return false;
    const h=Math.sqrt(q),a=Math.max(s.x,L.x-h),b=Math.min(s.x+s.w,L.x+h);
    if(b-a<4)return false;RX=a;RW=b-a;
  }
  return true;
}
const die=(S,why)=>{if(!S.over){S.over='mort';S.why=why;ev(S,'mort',S.p.x+PW/2,S.p.y+PH/2,{why})}};

/* ---------- un pas de simulation ---------- */
function step(S,I){
  if(S.over)return;
  const p=S.p,dt=DT;S.t+=dt;
  if(!p.moved&&(I.l||I.r||I.j))p.moved=S.t;
  // 1. le décor bouge
  for(const s of S.so){s.ox=s.x;s.oy=s.y}
  for(let i=S.tw.length-1;i>=0;i--){
    const w=S.tw[i];if(w.dl>0){w.dl-=dt;continue}
    const o=E(S,w.id);if(!o){S.tw.splice(i,1);continue}
    if(w.fr===null)w.fr=o[w.pr];
    w.t+=dt;const k=Math.min(1,w.t/w.d);o[w.pr]=w.fr+(w.to-w.fr)*EZ[w.ez](k);
    if(k>=1)S.tw.splice(i,1);
  }
  plates(S);
  LV[S.n].k(S);
  for(const s of S.so){
    if(s.ax)s.x=s.bx+s.ax*Math.sin(S.t*s.om+(s.ph||0));
    if(s.ay)s.y=s.by+s.ay*Math.sin(S.t*s.om+(s.ph||0));
    if(s.ny!==undefined){s.y=s.ny;s.ny=undefined}
    const dx=s.x-s.ox,dy=s.y-s.oy;
    if((dx||dy)&&p.g===s.id&&ex(S,s)){p.x+=dx;p.y+=dy}
  }
  // 2. décoincer le joueur si le décor lui arrive dessus
  for(let r=0;r<2;r++)for(const s of S.so){
    if(!ex(S,s))continue;
    const a=p.x+PW-RX,b=RX+RW-p.x,c=p.y+PH-s.y,d=s.y+s.h-p.y;
    if(a<=1||b<=1||c<=1||d<=1)continue;
    const m=Math.min(a,b,c,d);
    if(m>16&&r){die(S,'ecrase');return}
    if(m===c){p.y-=c;p.vy=Math.min(p.vy,0)}else if(m===a)p.x-=a;else if(m===b)p.x+=b;else{p.y+=d;p.vy=Math.max(0,p.vy)}
  }
  // 3. commandes
  const dir=(I.r?1:0)-(I.l?1:0),gr=p.g!==null;
  const tv=dir*RUN,ac=(dir?(gr?2600:2000):(gr?3000:1500))*dt;
  p.vx+=Math.max(-ac,Math.min(ac,tv-p.vx));if(dir)p.face=dir;
  p.coy=gr?.09:p.coy-dt;
  p.buf=I.j&&!p.jp?.11:p.buf-dt;
  if(p.buf>0&&p.coy>0){
    p.vy=-JUMP;p.g=null;p.coy=0;p.buf=0;p.cut=true;ev(S,'saut',p.x+PW/2,p.y+PH);
    if(S.flipOn){S.flip^=1;ev(S,'flip',p.x,p.y)}
  }
  if(p.cut&&!I.j&&p.vy<-190){p.vy=-190;p.cut=false}
  p.jp=I.j;
  // 4. déplacement horizontal puis vertical
  const ox=p.x;p.x+=p.vx*dt;
  if(p.x<X0){p.x=X0;p.vx=0}if(p.x>X1-PW){p.x=X1-PW;p.vx=0}
  for(const s of S.so){
    if(!ex(S,s)||p.y+PH<=s.y+1||p.y>=s.y+s.h-1||p.x+PW<=RX||p.x>=RX+RW)continue;
    if(ox+PW<=RX+3){p.x=RX-PW;p.vx=0}else if(ox>=RX+RW-3){p.x=RX+RW;p.vx=0}
  }
  const ob=p.y+PH,ot=p.y,wg=p.g,fv=p.vy;p.vy=Math.min(640,p.vy+GRAV*dt);p.y+=p.vy*dt;p.g=null;
  for(const s of S.so){
    if(!ex(S,s)||p.x+PW<=RX||p.x>=RX+RW||p.y+PH<s.y||p.y>=s.y+s.h)continue;
    if(p.vy>=0&&ob<=s.y+7){p.y=s.y-PH;p.vy=0;p.g=s.id}
    else if(p.vy<0&&ot>=s.y+s.h-7){p.y=s.y+s.h;p.vy=0}
  }
  if(p.g!==null&&wg===null&&fv>120)ev(S,'pose',p.x+PW/2,p.y+PH,{f:fv});
  if(p.y>G+44){die(S,'trou');return}
  // 5. la doublure rejoue vos positions
  if(S.db.length){
    if(p.moved)S.h.push(p.x,p.y,p.face);
    let mx=0;const N=S.h.length/3;
    for(const d of S.db){
      const q=Math.round(d.d/dt);mx=Math.max(mx,q);const i=N-1-q;
      if(i>=0){if(!d.on)ev(S,'double',S.h[i*3],S.h[i*3+1]);
        d.on=true;d.x=S.h[i*3];d.y=S.h[i*3+1];d.f=S.h[i*3+2];
        const m=6-S.mg;if(Math.abs(d.x-p.x)<PW-m&&Math.abs(d.y-p.y)<PH-m){die(S,'double');return}}
    }
    if(N>mx+2)S.h.splice(0,3);
  }
  // 6. le public s'impatiente
  p.idle=p.moved&&p.g!==null&&Math.abs(p.vx)<2?p.idle+dt:0;
  if(p.idle>5&&!S.db.length){p.idle=3;const T=.95,x=p.x+(p.x<480?150:-150);
    add(S,'hz',{k:'tom',x,y:505,w:16,h:16,vx:(p.x+3-x)/T,vy:(p.y+8-505)/T-450*T,t:0,on:true});ev(S,'tomate',x,505)}
  // 7. dangers
  const m=S.mg;
  for(let i=S.hz.length-1;i>=0;i--){
    const q=S.hz[i];
    if(q.k==='sac'&&q.go){
      q.vy=Math.min(760,q.vy+1900*dt);const o=q.y+q.h;q.y+=q.vy*dt;
      for(const s of S.so)if(ex(S,s)&&q.x+q.w>RX+2&&q.x<RX+RW-2&&q.y+q.h>=s.y&&o<=s.y+8){
        S.hz.splice(i,1);add(S,'so',{k:'sacp',x:q.x,y:s.y-34,w:34,h:34,on:true,born:S.t,tmp:q.tmp||0});ev(S,'boum',q.x+17,s.y);q.done=true;break}
      if(!q.done&&q.y>H){S.hz.splice(i,1);continue}
    }else if(q.k==='cis')q.x+=q.vx*dt;
    else if(q.k==='tom'){q.t+=dt;q.vy+=900*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
      if(q.t>1){S.hz.splice(i,1);ev(S,'splat',q.x+8,q.y+8);continue}}
    if(!q.on||(q.set>=0&&q.set!==S.flip))continue;
    let a=q.x,b=q.x+q.w,c=q.y,d=q.y+q.h;
    if(q.k==='pins'){if(q.up<.35)continue;if(q.lit){const s={x:q.x,y:q.y,w:q.w,on:true,lit:true};if(!ex(S,s))continue;a=RX;b=RX+RW}
      a+=4;b-=4;const l=20*q.up;if(q.dir>0){c=q.y-l;d=q.y}else{c=q.y;d=q.y+l}}
    else if(q.k==='lune'){
      const nx=Math.max(p.x,Math.min(q.x,p.x+PW)),ny=Math.max(p.y,Math.min(q.y,p.y+PH));
      if((nx-q.x)**2+(ny-q.y)**2<(q.r-4+m)**2){die(S,'lune');return}continue}
    else if(q.k==='sac'){if(!q.go)continue;a+=4;b-=4;c+=4}
    else{a+=3;b-=3;c+=3;d-=3}
    if(p.x+PW-3>a-m&&p.x+3<b+m&&p.y+PH-1>c-m&&p.y+3<d+m){die(S,q.k==='pins'?'pins':q.k);return}
  }
  for(let i=S.so.length-1;i>=0;i--){const s=S.so[i];if(s.tmp&&S.t-s.born>s.tmp){S.so.splice(i,1);ev(S,'pouf',s.x+17,s.y+17)}}
  // 8. la loge
  const D=S.dr;
  if(D&&D.open&&(D.set<0||D.set===S.flip)&&!S.tw.some(w=>w.id==='door')){const x=p.x+PW/2;
    if(x>D.x+4&&x<D.x+D.w-4&&p.y+PH>D.y+12&&p.y<D.y+D.h-4){S.over='gagne';ev(S,'gagne',D.x+18,D.y+20)}}
}
/* Où repose la bobine usée après une mort (acte V) */
function wreck(S){
  const x=Math.max(X0,Math.min(X1-WRW,S.p.x-4)),b=S.p.y+PH;let y=1e9;
  for(const s of S.so)if(ex(S,s)&&s.k!=='sacp'&&x+WRW>RX+4&&x<RX+RW-4&&s.y>=b-14)y=Math.min(y,s.y);
  return y>H?null:{x,y:y-WRH};
}

/* ---------- les vingt scènes ---------- */
const ACT=[
 {n:'La forêt de carton',m:'Trappes, épingles et contrepoids'},
 {n:'La mer de toile',m:'La doublure refait vos gestes, en retard et sans pitié'},
 {n:'Le château réversible',m:'Chaque saut retourne le décor'},
 {n:'La nuit du projecteur',m:'Ce qui n\'est pas éclairé n\'existe pas'},
 {n:'Les coulisses',m:'Vos anciennes bobines restent en scène'}];
const LV=[
/* ===== ACTE I ===== */
{a:0,n:'Entrée en scène',say:['Marchez jusqu\'à la loge. Le plancher est solide, parole de souffleur.','Ce morceau de plancher était en travaux. J\'ai oublié de le mentionner.','Le machiniste déplace ses trappes entre deux essais. Il s\'ennuie.'],
 b(S){const k=S.tries%3,a=S.v.a=[470,330,560][k];
  fl(S,X0,a);fl(S,a,a+105,'t',{tr:1});fl(S,a+105,X1);pin(S,[760,640,300][k],52,'p');door(S,852)},
 k(S){const c=cx(S);if(once(S,'o',c>S.v.a-24))trap(S,'t');if(once(S,'q',c>E(S,'p').x-34))up(S,'p')}},
{a:0,n:'Les contrepoids',say:['Trois sacs de sable, parfaitement attachés. Courez, ne levez pas les yeux.','Deux sacs parfaitement attachés, donc.','Celui qui tombait ne tombe plus. Un autre a pris sa place.'],
 b(S){fl(S,X0,390);fl(S,480,X1);sac(S,250,'a');sac(S,610,'b');sac(S,760,'c');door(S,852)},
 k(S){const c=cx(S),d=[[116,-24,70],[-24,116,104],[70,96,116]][S.tries%3];
  ['a','b','c'].forEach((i,j)=>{if(once(S,i,c>[250,610,760][j]-d[j]))fallSac(S,i)})}},
{a:0,n:'La loge a le trac',say:['La loge est au bout. Elle vous attend avec impatience.','Elle vous attendait. Elle a changé d\'avis.','Elle finit toujours par revenir. Presque toujours.'],
 b(S){fl(S,X0,370);fl(S,370,470,'t',{tr:1});fl(S,470,X1);pin(S,215,48,'p');pin(S,640,48,'q');door(S,852)},
 k(S){const c=cx(S);
  if(once(S,'f',c>775)){mv(S,'door','x',72,.75);ev(S,'fuite',852,360)}
  if(after(S,'f',.7))trap(S,'t');
  if(once(S,'p',S.v.f&&c<300))up(S,'p');
  if(once(S,'g',S.v.f&&c<165)){mv(S,'door','x',852,.9);ev(S,'fuite',90,360)}
  if(once(S,'q',S.v.g&&c>602))up(S,'q')}},
{a:0,n:'Nuages de passage',say:['Des nuages en carton, suspendus par un professionnel.','Le professionnel est parti déjeuner.','Le troisième nuage est timide. Sautez franchement.'],
 b(S){fl(S,X0,220);fl(S,745,X1);pt(S,272,362,84,'A');pt(S,418,338,80,'B');pt(S,566,350,82,'C');sac(S,818,'s');door(S,862)},
 k(S){const p=S.p,k=S.tries%2;
  if(once(S,'b',p.g===(k?'A':'B')))mv(S,k?'A':'B','y',620,.9,'i',.28),ev(S,'craque',440,338);
  if(once(S,'c',p.g===null&&p.vy<0&&p.x>440))mv(S,'C','x',628,.3,'o'),mv(S,'C','x',566,1.1,'io',1.1);
  if(once(S,'s',cx(S)>758))fallSac(S,'s')}},
/* ===== ACTE II ===== */
{a:1,n:'La doublure',say:['On vous a engagé une doublure. Elle refait tout ce que vous faites. Ne la touchez pas.','La loge est à gauche, la pédale qui l\'ouvre est à droite. Oui, c\'est exprès.','Au retour, vous croiserez quelqu\'un que vous connaissez. Sautez.'],
 b(S){S.p.x=150;S.db=[{d:1.5,on:false,x:0,y:0,f:1}];fl(S,X0,240);fl(S,240,325,'t',{tr:1});fl(S,325,470);fl(S,550,X1);plate(S,838,44,'p');door(S,64,{open:false})},
 k(S){if(once(S,'o',E(S,'p').dn)){S.dr.open=true;ev(S,'ouvre',82,370)}if(once(S,'t',S.v.o&&cx(S)<385))trap(S,'t')}},
{a:1,n:'Le poids du rôle',say:['La herse ne reste levée que si l\'on pèse sur la pédale. Vous êtes seul. Enfin, presque.','Laissez votre doublure travailler : attardez-vous sur la pédale, puis partez.','Une petite seconde sur la pédale. Pas deux.'],
 b(S){S.db=[{d:1.8,on:false,x:0,y:0,f:1}];fl(S,X0,500);fl(S,580,X1);plate(S,350,50,'p');gate(S,700,'h');pin(S,780,40,'q');door(S,856)},
 k(S){herse(S,'h',E(S,'p').dn);if(once(S,'q',cx(S)>748))up(S,'q')}},
{a:1,n:'Marée montante',say:['Les vagues sont en toile, la noyade est en option.','N\'attendez pas la vague parfaite. Quelqu\'un marche dans vos pas.','Le quai, lui, est tout à fait stable. Enfin, je crois.'],
 b(S){S.db=[{d:1.4,on:false,x:0,y:0,f:1}];fl(S,X0,200);
  pt(S,262,366,86,'A',{bx:262,ax:34,om:2.1,v:1});pt(S,424,350,86,'B',{by:350,ay:30,om:2.6,v:1});pt(S,576,366,86,'C',{bx:576,ax:-34,om:2.1,v:1});
  fl(S,740,805,'t',{tr:1});fl(S,805,X1);door(S,862)},
 k(S){if(once(S,'t',S.p.g==='t'||cx(S)>745&&S.p.y>G-60))S.v.w=S.t;if(after(S,'w',.16))trap(S,'t')}},
{a:1,n:'Trois fois vous',say:['Le budget a augmenté : vous avez maintenant deux doublures.','La passerelle existe. Vos doublures la connaissent aussi.','Aller par le haut, revenir par le bas. Ou l\'inverse. Ou rien de tout cela.'],
 b(S){S.p.x=150;S.db=[{d:1.5,on:false,x:0,y:0,f:1},{d:2.8,on:false,x:0,y:0,f:1}];fl(S,X0,440);fl(S,525,X1);
  pt(S,330,330,90,'A');pt(S,540,330,90,'B');plate(S,838,44,'p');pin(S,232,44,'q');door(S,64,{open:false})},
 k(S){if(once(S,'o',E(S,'p').dn)){S.dr.open=true;ev(S,'ouvre',82,370)}if(once(S,'q',S.v.o&&cx(S)<320))up(S,'q')}},
/* ===== ACTE III ===== */
{a:2,n:'Recto, verso',say:['Chaque saut retourne le décor. Le rouge devient bleu, le bleu devient rouge.','Visez le décor qui n\'existe pas encore.','Devant la loge, un dernier petit saut ne fait de mal à personne.'],
 b(S){S.flipOn=true;fl(S,X0,205);pt(S,268,368,84,'A',{set:1});pt(S,418,348,84,'B',{set:0});pt(S,568,368,84,'C',{set:1});fl(S,722,X1);
  pin(S,792,46,'p',{up:1,set:0});door(S,858)},
 k(){}},
{a:2,n:'Épingles à deux faces',say:['Les épingles aussi ont un recto et un verso. Marchez là où elles ne sont plus.','Un sac de sable apprécie les gens qui réfléchissent trop longtemps.','La loge n\'existe que côté bleu.'],
 b(S){S.flipOn=true;fl(S,X0,X1);pin(S,190,80,'a',{up:1,set:0});pin(S,335,80,'b',{up:1,set:1});pin(S,490,80,'c',{up:1,set:0});pin(S,640,80,'d',{up:1,set:1});
  sac(S,452,'s');door(S,852,{set:1})},
 k(S){if(once(S,'s',cx(S)>436))S.v.w=S.t;if(after(S,'w',.45))fallSac(S,'s')}},
{a:2,n:'La tour réversible',say:['La loge est tout en haut. Montez, le sol ne vous retiendra pas.','Le sol ne vous retient pas : il vous attend.','La troisième marche fatigue vite.'],
 b(S){S.flipOn=true;fl(S,X0,X1);pt(S,190,336,108,'A',{set:1});pt(S,350,276,104,'B',{set:0});pt(S,506,216,104,'C',{set:1});pt(S,350,156,104,'D',{set:0});pt(S,150,150,120,'E');
  pin(S,X0,216,'p');pin(S,264,216,'q');pin(S,480,216,'r');pin(S,696,216,'s');door(S,168,{y:96})},
 k(S){const p=S.p;if(once(S,'u',p.g==='B'))['p','q','r','s'].forEach(i=>up(S,i,.4));
  if(once(S,'c',p.g==='C'))mv(S,'C','y',640,.9,'i',.45),ev(S,'craque',556,216)}},
{a:2,n:'Le ballet des ciseaux',say:['Deux murs, un rouge et un bleu. Et quelques ciseaux, pour le rythme.','Sauter pour éviter, c\'est aussi retourner le décor.','Comptez vos sauts. Le machiniste compte vos chutes.'],
 b(S){S.flipOn=true;fl(S,X0,280);pt(S,318,384,80,'A',{set:1});fl(S,436,X1);wall(S,560,TOP,22,G-TOP,'m',{set:0});wall(S,735,TOP,22,G-TOP,'n',{set:1});
  S.v.nx=.6;door(S,856)},
 k(S){if(S.t>S.v.nx&&S.p.moved){S.v.nx=S.t+1.9;add(S,'hz',{k:'cis',x:930,y:G-28,w:38,h:22,vx:-265,on:true});ev(S,'ciseaux',900,380)}
  for(let i=S.hz.length-1;i>=0;i--)if(S.hz[i].k==='cis'&&S.hz[i].x<0)S.hz.splice(i,1)}},
/* ===== ACTE IV ===== */
{a:3,n:'Dans la lumière',say:['Ce que le projecteur n\'éclaire pas n\'existe pas. Le plancher compris.','Restez dans la lumière. L\'éclairagiste est novice.','Il hésite toujours au milieu. Hésitez avec lui.'],
 b(S){fl(S,X0,170);fl(S,170,800,'l',{lit:true});fl(S,800,X1);S.lt={x:112,y:G-34,r:98};S.v.s=0;door(S,856)},
 k(S){const L=S.lt,v=S.v;if(!S.p.moved||S.t-S.p.moved<.35)return;
  if(v.s===0){L.x+=128*DT;if(L.x>450)v.s=1,ev(S,'lampe',L.x,200)}
  else if(v.s===1){L.x-=165*DT;if(L.x<345)v.s=2,ev(S,'lampe',L.x,200)}
  else L.x=Math.min(858,L.x+182*DT)}},
{a:3,n:'La poursuite',say:['Ce projecteur-là vous suit. Il éclaire aussi ce qui pique.','Il est lent. Vous, non.','Semez-le pour les épingles, attendez-le pour le plancher.'],
 b(S){fl(S,X0,490);fl(S,490,690,'l',{lit:true});fl(S,690,X1);pin(S,150,46,'a',{up:1,lit:true});pin(S,262,168,'b',{up:1,lit:true});pin(S,745,60,'c',{up:1,lit:true});
  S.lt={x:88,y:G-30,r:84};door(S,858)},
 k(S){if(!S.p.moved)return;const L=S.lt,d=cx(S)-L.x,m=92*DT;L.x+=Math.max(-m,Math.min(m,d))}},
{a:3,n:'La lune décroche',say:['Quelle belle lune. Bien accrochée, elle aussi.','Suivez-la de près, mais pas de trop près.','Elle fait demi-tour. Sautez-la, puis courez avant la nuit.'],
 b(S){fl(S,X0,250);fl(S,250,745,'l',{lit:true});fl(S,745,X1);add(S,'hz',{k:'lune',x:345,y:130,w:0,h:0,r:27,on:true,rot:0},'m');S.lt={x:345,y:150,r:135};S.v.s=0;S.v.vy=0;door(S,856)},
 k(S){const q=E(S,'m'),v=S.v;
  if(v.s===0&&cx(S)>170){v.s=1;ev(S,'corde',q.x,q.y)}
  if(v.s>=1){v.vy+=1500*DT;q.y+=v.vy*DT;if(q.y>G-27){q.y=G-27;if(v.vy>90)ev(S,'boum',q.x,G);v.vy=v.vy>90?-v.vy*.32:0;if(v.s===1)v.s=2}}
  if(v.s===2){q.x+=132*DT;q.rot+=132*DT/27;if(q.x>655){v.s=3;ev(S,'lampe',q.x,q.y)}}
  if(v.s===3){q.x-=150*DT;q.rot-=150*DT/27;if(q.x<-60)q.on=false}
  S.lt.x=q.x;S.lt.y=q.y+(v.s?0:20)}},
{a:3,n:'Panne de courant',say:['Un petit problème électrique. Rien de grave : le plancher clignote.','Soyez sur un îlot quand la lumière s\'éteint, et ailleurs quand elle revient.','Une mesure de lumière, une mesure de noir. Dansez.'],
 b(S){fl(S,X0,160);fl(S,160,325,'l',{lit:true});fl(S,325,385);fl(S,385,555,'m',{lit:true});fl(S,555,615);fl(S,615,785,'n',{lit:true});fl(S,785,X1);
  pin(S,325,60,'a');pin(S,555,60,'b');S.lt={x:480,y:G,r:3000,all:true};S.v.on=1;door(S,856)},
 k(S){const c=(S.t+.2)%2.3,on=c<1.35;S.lt.warn=on&&c>1.0;
  if(on!==!!S.v.on){S.v.on=on?1:0;ev(S,'lampe',480,100);S.v.ch=S.t}
  S.lt.r=on?3000:0;for(const i of['a','b']){const q=E(S,i),to=on&&c>.42?1:0;q.up+=Math.max(-DT*9,Math.min(DT*9,to-q.up))}}},
/* ===== ACTE V ===== */
{a:4,n:'Marcher sur soi-même',say:['Trop large pour un saut. Je ne vois qu\'une solution, et elle va vous déplaire.','Voilà. Vous venez de fabriquer une marche.','Encore une bobine ou deux, et le pont sera terminé.'],
 b(S){S.wr=true;fl(S,X0,X1);pin(S,292,356,'p',{up:1});door(S,852)},k(){}},
{a:4,n:'Il faut un poids',say:['Une pédale réclame un poids. N\'importe lequel. Même le vôtre.','Le sac tombe toujours sur la pédale. Vous n\'êtes pas obligé d\'y rester.','La seconde pédale est sous les épingles. Vous savez déjà ce que cela veut dire.'],
 b(S){S.wr=true;fl(S,X0,X1);plate(S,240,44,'a');sac(S,262,'s');gate(S,400,'h');pin(S,540,118,'p',{up:1});plate(S,577,44,'b');gate(S,725,'i');door(S,856)},
 k(S){if(once(S,'w',E(S,'a').dn));if(after(S,'w',.22))fallSac(S,'s');herse(S,'h',E(S,'a').dn);herse(S,'i',E(S,'b').dn)}},
{a:4,n:'Répétition générale',say:['La doublure, le décor réversible et la loge peureuse. Le même soir.','Au retour, le décor sera du bon côté. Vous aussi, je l\'espère.','Plus que deux scènes. Votre doublure le sait.'],
 b(S){S.flipOn=true;S.db=[{d:2.1,on:false,x:0,y:0,f:1}];fl(S,X0,205);pt(S,262,370,96,'A',{set:1});pt(S,412,350,96,'B',{set:0});pt(S,562,370,96,'C',{set:1});fl(S,716,X1);door(S,852)},
 k(S){if(once(S,'f',cx(S)>790)){mv(S,'door','x',72,.8);ev(S,'fuite',852,360)}}},
{a:4,n:'Le machiniste',say:['Il est là-haut. Trois cordes le retiennent. Tirez-les toutes.','Chaque corde tirée reste tirée, même si vous vous décousez.','Il n\'a plus grand-chose à vous jeter. Continuez.'],
 b(S){const f=S.mem.phase;S.v.ph=f;fl(S,X0,230);fl(S,230,730,'t',{tr:1});fl(S,730,X1);
  fl(S,230,730,'l',{lit:true,on:false});
  pt(S,592,368,96,'A',{set:1,on:false});pt(S,432,348,96,'B',{set:0,on:false});pt(S,272,368,96,'C',{set:1,on:false});
  S.v.nx=1.1;S.v.cd=[860,84,860,0][f];if(f===1){S.p.x=790;S.p.face=-1}
  if(f<3)door(S,462,{y:-90,open:false});else door(S,462);phase(S)},
 k(S){const v=S.v,c=cx(S),p=S.p;
  if(v.ph<3&&Math.abs(c-v.cd)<16&&p.y>G-140&&S.t>.2){v.ph++;S.mem.phase=v.ph;v.nx=S.t+1;v.cd=[860,84,860,0][v.ph];ev(S,'tire',c,p.y);phase(S)}
  if(v.ph===0&&p.moved&&S.t>v.nx){v.nx=S.t+.95;v.k=(v.k||0)+1;const x=Math.max(70,Math.min(815,c+p.vx*(v.k%2?.15:.56)));add(S,'hz',{k:'sac',x:x-17,y:70,w:34,h:34,vy:0,go:true,on:true,tmp:.35});ev(S,'corde',x,70)}
  if(v.ph===2){const L=S.lt;if(S.t>v.l0+.6)L.x=v.l0dir>0?L.x+140*DT:L.x-190*DT;
    if(v.l0dir>0&&L.x>560&&!v.bk){v.l0dir=-1;v.bk=1;ev(S,'lampe',L.x,200)}if(v.l0dir<0&&L.x<430)v.l0dir=1;L.x=Math.min(850,L.x)}
  if(v.ph===3&&once(S,'z',Math.abs(c-480)<105)){trap(S,'t');E(S,'l').on=false}}}
];
/* Tableaux de la scène finale */
function phase(S){
  const f=S.v.ph,o=(i,b)=>{E(S,i).on=b};
  S.flipOn=f===1;S.flip=0;S.lt=null;
  o('A',f===1);o('B',f===1);o('C',f===1);o('l',f===2);
  if(f===1||f===2)trap(S,'t');
  if(f===2){S.lt={x:130,y:G-34,r:104};S.v.l0=S.t;S.v.l0dir=1;S.v.bk=0}
  if(f===3){const t=E(S,'t');t.on=true;t.op=0;S.hz=S.hz.filter(h=>h.k!=='sac');mv(S,'door','y',G-54,1.1,'o');S.dr.open=true;ev(S,'ouvre',480,200)}
}
if(typeof module!=='undefined')module.exports={make,clone,step,wreck,E,LV,ACT,DT,W,H,G,X0,X1,PW,PH};
