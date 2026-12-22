/* Pièce piégée : boucle, commandes, affichage et menus. */
{
const $=i=>document.getElementById(i),cv=$('c'),c=cv.getContext('2d'),app=$('app'),menu=$('menu');
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const CLE='piece-piegee-v2',N=LV.length,AR=1.72;
let save={max:0,d:[],son:1,fini:0};
try{const v=JSON.parse(localStorage.getItem('traquenard-v1')||'{}');if(v.son!==undefined)save.son=v.son;Object.assign(save,JSON.parse(localStorage.getItem(CLE)||'{}'))}catch(e){}
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(save))}catch(e){}};
let S=null,n=0,mem={},mode='titre',tm=0,T=0,k=1,BG={},parts=[],shake=0,rid=1,ridTo=1,pw=0,sq=0,fx=87,fy=385,teinte=-1,dark=0,nextN=0;
const I={l:0,r:0,j:0},K={},PT=new Map();

/* ---------- taille ---------- */
/* Cadrage serré sur la pièce : VX, VY = coin, VW = largeur visible */
let VX=0,VY=0,VW=508;
const vue=x=>x.setTransform(k,0,0,k,-VX*k,-VY*k);
function cadre(w,h){VW=Math.max(w+26,(BAS-h+14)*AR);k=cv.width/VW;VX=w/2-VW/2;VY=(BAS+h-4)/2-VW/AR/2}
function layer(f){const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const x=o.getContext('2d');vue(x);f(x);return o}
function taille(){const w=app.clientWidth,H0=app.clientHeight,bas=H0<=520,port=H0>w,h=H0-(bas?44:52)-(port?0:bas?44:70),tac=app.classList.contains('tactile')&&!port;
  const cw=Math.max(200,Math.min(tac?w-232:w,h*AR)|0),ch=Math.round(cw/AR),d=Math.min(2,window.devicePixelRatio||1),s=$('scene').style,v=app.style;
  s.width=cw+'px';s.height=ch+'px';v.setProperty('--ch',ch+'px');v.setProperty('--mt',(port?0:Math.max(0,(h-ch)*.45)|0)+'px');v.setProperty('--g',Math.min(112,((w-cw)/2-22)/2|0)+'px');
  const px=Math.round(cw*d);if(cv.width===px)return;cv.width=px;cv.height=Math.round(ch*d);BG={}}
const obs=new ResizeObserver(taille);obs.observe(app);taille();
function fond(a,w,h,l){const q=[a,w,h,l].join('/');if(!BG[q]){if(Object.keys(BG).length>4)BG={};BG[q]=layer(x=>piece(x,a,w,h,l))}return BG[q]}
function peint(a){if(a===teinte)return;teinte=a;const s=document.documentElement.style;s.setProperty('--m',PAL[a].m);s.setProperty('--t',PAL[a].t)}

/* ---------- parties ---------- */
const lieu=()=>`Pièce ${n+1} sur ${N}`;
function hud(){$('ou').textContent=mode==='titre'||mode==='fin'?'Pièce piégée':`${n+1}. ${LV[n].n}`;const d=save.d.reduce((a,b)=>a+(b||0),0);$('morts').textContent=d?`${d} pion${d>1?'s':''} perdu${d>1?'s':''}`:'';$('br').hidden=mode==='titre'||mode==='fin'}
function dit(){const t=LV[n].s;$('souffle').textContent=t[Math.min(mem.tries||0,t.length-1)]}
function monte(){S=make(n,mem);dark=0;pw=0;peint(chapitre(n));fx=S.p.x+11;fy=S.p.y+15;dit()}
function scene(i,rapide){n=i;mem={tries:0,wrecks:[],phase:0};mode='passage';tm=0;ridTo=1;nextN=1;if(S){fx=S.p.x+11;fy=S.p.y+15}menu.hidden=true;$('souffle').textContent='';const ca=$('carte');ca.children[0].textContent=n%5?lieu():`Chapitre ${chapitre(n)+1} : ${CH[chapitre(n)].n}`;ca.children[1].textContent=LV[n].n;if(rapide)rid=1;SON.act(chapitre(n));hud()}
function rejoue(){if(mode!=='jeu'&&mode!=='mort')return;parts=[];monte();mode='jeu'}
function meurt(){mode='mort';tm=0;save.d[n]=(save.d[n]||0)+1;mem.tries++;mem.phase=S.mem.phase;if(LV[n].fan)mem.ghost=S.h.slice();garde();
  if(S.wr){const w=wreck(S);if(w){mem.wrecks=mem.wrecks.filter(o=>Math.abs(o.x-w.x)>12||Math.abs(o.y-w.y)>12);mem.wrecks.push(w);if(mem.wrecks.length>7)mem.wrecks.shift()}}
  hud()}
function victoire(){mode='gagne';tm=0;save.max=Math.max(save.max,Math.min(N-1,n+1));if(n===N-1)save.fini=1;garde();}

/* ---------- événements du moteur : sons et éclats ---------- */
function eclats(x,y,m,col,v){for(let i=0;i<m;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());parts.push({k:'pt',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.4,t:0,l:.5+Math.random()*.3,c:col,r:2+Math.random()*2.500})}}
function traite(){for(const e of S.ev){SON.fx(e.k);
  const P=PAL[chapitre(n)];
  if(e.k==='boum'){eclats(e.x,e.y-4,9,P.t,130);if(!calme)shake=5}else if(e.k==='trappe')eclats(e.x,e.y+6,8,P.t,110);else if(e.k==='pose'){sq=-Math.min(.32,e.f/1500);eclats(e.x,e.y,3,P.t,50)}else if(e.k==='saut'){sq=.2;eclats(e.x,e.y,3,P.t,50)}
  else if(e.k==='presse'){if(!calme)shake=4}else if(e.k==='ressort'){sq=.34;eclats(e.x,e.y,6,IVOIRE,80)}else if(e.k==='allume')eclats(e.x,e.y,9,'#ffb347',90);else if(e.k==='gratte')eclats(e.x,e.y,7,P.t,60);else if(e.k==='pouf')eclats(e.x,e.y,8,IVOIRE,90);else if(e.k==='tire'&&!calme)shake=12;
  else if(e.k==='mort'){const f=S.hz.find(q=>q.mord);if(f)f.mord=1;eclats(e.x,e.y,8,IVOIRE,130);parts.push({k:'tete',x:e.x,y:e.y-8,vx:S.p.vx*.3+60,vy:-330,t:0,l:1,sol:G-6},{k:'jambe',x:e.x-4,y:e.y+8,vx:-90,vy:-160,t:0,l:1,sol:G-3},{k:'jambe',x:e.x+4,y:e.y+8,vx:80,vy:-190,t:0,l:1,sol:G-3},{k:'corps',x:e.x,y:e.y,vx:S.p.vx*.2-50,vy:-210,t:0,l:1,sol:G-6});if(!calme)shake=7}
}S.ev.length=0}

/* ---------- boucle ---------- */
let prec=0,acc=0;
function pad(){let l=0,r=0,j=0;try{for(const g of navigator.getGamepads?.()||[])if(g){const a=g.axes[0]||0,b=q=>g.buttons[q]?.pressed;if(a<-.35||b(14))l=1;if(a>.35||b(15))r=1;if(b(0)||b(1))j=1}}catch(e){}return{l,r,j}}
function boucle(t){requestAnimationFrame(boucle);const dt=Math.min(.05,(t-prec)/1000||0);prec=t;T+=dt;tm+=dt;
  const g=pad(),pt=q=>[...PT.values()].includes(q);I.l=K.l||g.l||pt('kl')?1:0;I.r=K.r||g.r||pt('kr')?1:0;I.j=K.j||g.j||pt('kj')?1:0;
  if(mode==='jeu'){acc+=dt;while(acc>=DT){acc-=DT;step(S,I);if(S.over)break}traite();
    if(S.over==='mort')meurt();else if(S.over)victoire()}
  else acc=0;
  if(mode==='mort'&&tm>.8){monte();mode='jeu'}
  if(mode==='gagne'&&tm>.75){if(n<N-1)scene(n+1);else{mode='fin';ridTo=1;menuFin()}}
  if(mode==='passage'){if(rid>=1&&nextN){nextN=0;tm=0;monte();parts=[];$('carte').classList.add('vu')}if(!nextN&&tm>1.150&&ridTo){ridTo=0;$('carte').classList.remove('vu')}if(!ridTo&&rid<.35){mode='jeu'}}
  const v=dt*2.600;rid+=Math.max(-v,Math.min(v,ridTo-rid));
  shake*=Math.pow(.0009,dt);sq*=Math.pow(.0004,dt);SON.tick();dessin(dt)}

/* ---------- dessin ---------- */
function dessin(dt){
  const titre=mode==='titre'||mode==='fin',a=mode==='titre'?0:mode==='fin'?11:chapitre(n),w=titre||!S?480:S.w,h=titre||!S?G-236:S.c0,P=PAL[a],lum=!titre&&S&&S.lt;
  cadre(w,h);c.setTransform(1,0,0,1,0,0);c.drawImage(fond(a,w,h,lum?0:1),0,0);vue(c);if(shake>.3)c.translate((Math.random()-.5)*shake*.7,(Math.random()-.5)*shake*.7);
  c.save();c.beginPath();c.rect(0,h,w,BAS+1-h);c.clip();
  if(titre)affiche(a);else if(S)monde(a,dt);
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.l){parts.splice(i,1);continue}p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=Math.min(1,(p.l-p.t)*4);
    if(p.k==='pt'){c.fillStyle=p.c;c.fillRect(p.x-p.r*.8,p.y-p.r*.8,p.r*1.600,p.r*1.600)}
    else{if(p.y>p.sol&&p.vy>0&&p.y<p.sol+22){p.y=p.sol;p.vy*=-.45;p.vx*=.8}c.save();c.translate(p.x,p.y);c.rotate(p.t*(p.k==='tete'?9:-7));c.lineWidth=1.500;c.strokeStyle=TRAIT;c.fillStyle=IVOIRE;
      if(p.k==='tete'){c.beginPath();c.arc(0,0,5.600,0,TAU);c.fill();c.stroke()}else if(p.k==='corps'){c.translate(0,13);c.save();c.beginPath();c.rect(-12,-20.200,24,14);c.clip();corps(c);c.fill();c.stroke();c.restore()}
      else{c.lineCap='round';c.beginPath();c.moveTo(0,-4);c.lineTo(0,3);c.lineTo(3,3);c.lineWidth=5;c.stroke();c.lineWidth=2.600;c.strokeStyle=IVOIRE;c.stroke()}c.restore()}
    c.globalAlpha=1}
  c.restore();
  // la dernière pièce s'ouvre
  if(mode==='gagne'&&n===N-1){c.fillStyle='#fffbea';c.beginPath();c.arc(S.dr.x+15,S.dr.y+22,tm*tm*900,0,TAU);c.fill()}
  // passage : la pièce se referme sur le pion, puis s'ouvre
  if(rid>.002&&!titre){const e=rid*rid*(3-2*rid),L=VX-20,R=VX+VW+20,U=VY-20,B=VY+VW/AR+20,x=L+(fx-L)*e,y=U+(fy-U)*e,X=R+(fx-R)*e,Y=B+(fy-B)*e;c.fillStyle=P.m;c.fillRect(L,U,R-L,y-U);c.fillRect(L,Y,R-L,B-Y);c.fillRect(L,y-1,x-L,Y-y+2);c.fillRect(X,y-1,R-X,Y-y+2)}}

/* Titre et fin : le pion en grand, seul dans la pièce */
function affiche(a){const port=app.clientHeight>app.clientWidth,gr=app.clientHeight>560,fin=mode==='fin',z=port?5.200:gr?(fin?2.700:2):1.350,X=fin?(port?150:62):240,h=G-236;sol(c,0,G,480,a);
  if(fin){fissures(c,3,port?20:400,port?440:70,h);const x=port?345:420;c.save();c.translate(x,G);const g=c.createRadialGradient(0,-50,6,0,-50,150);g.addColorStop(0,'rgba(255,248,214,.55)');g.addColorStop(1,'rgba(255,248,214,0)');c.fillStyle=g;c.fillRect(-150,-200,300,200);c.scale(z*1.300,z*1.300);silhouette(c,'#fffbea');c.restore()}
  else{c.fillStyle='rgba(255,246,216,.10)';c.beginPath();c.moveTo(234,h+18);c.lineTo(X-26*z,G);c.lineTo(X+26*z,G);c.lineTo(246,h+18);c.fill()}
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(X+2*z,G+1,11*z,1.500*z,0,0,TAU);c.fill();c.save();c.translate(X,G);c.scale(z,z);const b=(T%6)>4.600&&!calme;pion(c,0,0,{sy:1+(calme?0:Math.sin(T*2)*.014),j:b?[[-3.800,0,0],[3.300,.3,Math.max(0,Math.sin(T*16))*1.700]]:REPOS});c.restore()}

function monde(a,dt){
  const p=S.p,L=S.lt,t=S.rt,lum=!!L,h=S.c,P=PAL[a],amp=S.hz.find(q=>q.k==='ampoule');
  const vus=s=>ex(S,{x:s.x,y:s.y,w:s.w,on:true,lit:true});
  if(S.n===N-1&&S.mem.phase)fissures(c,S.mem.phase,20,440,S.c0);
  if(S.slow===2)horloge(c,120,S.c0+46,S.t);
  if(S.wy){c.fillStyle='rgba(255,246,216,.12)';c.fillRect(0,S.c0,S.w,7);c.strokeStyle=P.t;c.lineWidth=1.500;c.setLineDash([5,5]);c.beginPath();c.moveTo(0,S.c0+1);c.lineTo(S.w,S.c0+1);c.stroke();c.setLineDash([])}
  for(const s of S.so){
    if(s.k==='sol'&&!s.lit){if(s.on)sol(c,s.x,s.y,s.w,a);
      if(s.op){const q=Math.min(1,(S.rt-s.op)/.17),an=q*1.480+(q>=1?Math.sin((S.rt-s.op)*14)*.06*Math.exp(-(S.rt-s.op)*3):0),l=Math.min(38,s.w/2);for(const d of[1,-1]){c.save();c.translate(d>0?s.x:s.x+s.w,s.y);c.rotate(d*an);c.fillStyle=P.m;c.fillRect(d>0?0:-l,0,l,6);c.fillStyle=P.t;c.fillRect(d>0?0:-l,0,l,2.500);c.restore()}}
      else if(s.tr&&s.on){c.fillStyle=P.m;for(const x of[s.x,s.x+s.w/2,s.x+s.w])c.fillRect(x-.5,s.y,1,3)}}
    else if(s.k==='plat'){if(s.set>=0){if(s.on)face(c,s.set,s.x,s.y,s.w,s.h,s.set===S.flip)}else etagere(c,s,a)}
    else if(s.k==='bloc')blocArt(c,s,a);
    else if(s.k==='mur')face(c,s.set,s.x,s.y,s.w,s.h,s.set===S.flip);
    else if(s.k==='cloison')cloisonArt(c,s,a);
    else if(s.k==='mot')motArt(c,s,S.rt);
    else if(s.k==='depose')deArt(c,s.x,s.y,5);
    else if(s.k==='use')perdu(c,s)}
  for(const q of S.ry)rayon(c,q,h,t,a);
  for(const q of S.pl)boutonArt(c,q);
  if(S.n===N-1&&S.v.ph<3)cordon(c,S.v.cd,h,T);
  for(const q of S.hz){const Y=q.dir<0?Math.max(q.y,h):q.y;
    if(q.k==='pins'&&!q.lit&&q.up>.02){if(q.set>=0&&q.set!==S.flip){c.setLineDash([3,3]);c.lineWidth=1.200;c.strokeStyle=q.set?BLEU:ROUGE;c.beginPath();const m=Math.round(q.w/9.500),s=q.w/m;for(let i=0;i<m;i++){c.moveTo(q.x+i*s+2,Y);c.lineTo(q.x+(i+.5)*s,Y-19);c.lineTo(q.x+(i+1)*s-2,Y)}c.stroke();c.setLineDash([])}else clous(c,q,q.set>=0?(q.set?BLEU:ROUGE):0,Y)}
    else if(q.k==='pins'&&q.ne&&q.up<=.02&&S.t-q.ne<.7){c.fillStyle=P.c;for(let i=0;i<3;i++)c.fillRect(q.x+6+i*9+Math.sin(T*50+i),q.y,3,3)}
    else if(q.k==='de'){if(q.go&&q.gd>0){c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(q.x+15,G+1.500,5+11*Math.min(1,Math.max(0,(q.y-S.c0)/(G-S.c0))),2.600,0,0,TAU);c.fill()}deArt(c,q.x,q.y,[1,3,6][Math.round(q.x)%3],!q.go&&q.gd>0,S.c0)}
    else if(q.k==='dard'){dardArt(c,q);if(q.loop)for(const d of[-S.w,S.w])dardArt(c,{...q,x:q.x+d})}
    else if(q.k==='faux')sortie(c,{...q,open:true,set:-1},S,T,false)}
  const D=S.dr;if(!lum&&D)sortie(c,D,S,T,S.tw.some(w=>w.id==='door'&&w.pr==='x'));
  // murs et plafond mobiles
  c.fillStyle=P.m;if(S.l>0){c.fillRect(-2,S.c0-2,S.l+2,BAS-S.c0+4);hachures(c,S.l-5,h,5,G-h)}if(S.r<S.w){c.fillStyle=P.m;c.fillRect(S.r,S.c0-2,S.w-S.r+2,BAS-S.c0+4);hachures(c,S.r,h,5,G-h)}
  if(h>S.c0+.5){c.fillStyle=P.m;c.fillRect(-2,S.c0-2,S.w+4,h-S.c0+2);hachures(c,0,h-6,S.w,6)}
  if(S.v.po)for(let i=0;i<16;i++){c.fillStyle=P.t;const y=(T*150+hash(i)*90)%90;c.globalAlpha=.7*(1-y/90);c.fillRect(hash(i+5)*S.w,h+y,2,2)}c.globalAlpha=1;
  if(S.wx){c.strokeStyle=P.t;c.lineWidth=2;c.setLineDash([5,5]);c.lineDashOffset=-T*14;c.beginPath();c.moveTo(1,h);c.lineTo(1,G);c.moveTo(S.w-1,h);c.lineTo(S.w-1,G);c.stroke();c.setLineDash([]);c.lineDashOffset=0;for(const[x,s]of[[0,1],[S.w,-1]]){const g=c.createLinearGradient(x,0,x+s*22,0);g.addColorStop(0,'rgba(255,246,216,.28)');g.addColorStop(1,'rgba(255,246,216,0)');c.fillStyle=g;c.fillRect(s>0?0:S.w-22,h,22,G-h)}}
  if(lum){ // la lampe : noir autour, sol seulement là où elle éclaire
    const plein=L.all?(L.r>0?0:1):1;dark+=(plein-dark)*Math.min(1,dt*22);
    if(dark>.01){c.beginPath();c.rect(0,S.c0,S.w,BAS-S.c0);if(!L.all&&L.r>0)c.arc(L.x,L.y,L.r,0,TAU,true);c.fillStyle=`rgba(5,5,16,${.8*dark})`;c.fill('evenodd');
      if(!L.all&&!amp&&!L.moi){const y=S.c0+17,q=L.r*.97;c.beginPath();c.moveTo(L.x-6,y);c.lineTo(L.x-q,L.y);c.arc(L.x,L.y,q,Math.PI,0,true);c.lineTo(L.x+6,y);c.closePath();c.fillStyle='rgba(255,244,200,.13)';c.fill()}
      if(!L.all&&L.r>0){c.beginPath();c.arc(L.x,L.y,L.r,0,TAU);c.lineWidth=1.700;c.strokeStyle='rgba(255,246,216,.6)';c.stroke()}}
    if(!amp&&!L.moi){const x=L.all?S.w/2:L.x,on=!L.all||L.r>0,y=S.c0;c.fillStyle=P.t;if(!L.all)c.fillRect(0,y+2,S.w,1.500);c.fillRect(x-1,y,2,9);c.beginPath();c.moveTo(x-10,y+18);c.quadraticCurveTo(x-9,y+8,x,y+8);c.quadraticCurveTo(x+9,y+8,x+10,y+18);c.closePath();c.fill();c.fillStyle=on?'#fff6d8':'#1a1a2c';c.beginPath();c.arc(x,y+18,4,0,Math.PI);c.fill()}
    for(const s of S.so)if(s.lit&&s.on){c.setLineDash([4,6]);c.lineWidth=1.200;c.strokeStyle='rgba(255,246,216,.34)';c.beginPath();c.moveTo(s.x,s.y+1);c.lineTo(s.x+s.w,s.y+1);c.stroke();c.setLineDash([]);
      if(vus(s)){c.globalAlpha=L.warn?.55+.35*Math.sin(T*26):1;c.fillStyle='#443f70';c.fillRect(RX,s.y,RW,60);c.fillStyle='#fff6d8';c.fillRect(RX,s.y,RW,3.500);c.globalAlpha=1}}
    for(const q of S.hz){if(q.k==='pins'&&q.lit){c.globalAlpha=.2;clous(c,q);c.globalAlpha=1;if(vus(q)){c.save();c.beginPath();c.rect(RX,q.y-(q.dir>0?30:1),RW,31);c.clip();clous(c,q);c.restore()}}
      else if(q.k==='ampoule'&&q.on){if(S.v.ss===0){c.strokeStyle=P.t;c.lineWidth=1.800;c.beginPath();c.moveTo(q.x,S.c0);c.lineTo(q.x,q.y-26);c.stroke()}ampoule(c,q)}}
    if(L.moi)ALLU.forEach(([x,y],i)=>{if(S.v['a'+(i+1)]===1)allumette(c,x,y,T)});
    if(D)sortie(c,D,S,T,false)}
  for(const d of S.db)if(d.on){const s=d.lx===undefined?0:d.x-d.lx,air=Math.abs(d.y-(d.ly??d.y))>.05;d.lx=d.x;d.ly=d.y;c.globalAlpha=d.fan?.5:1;pion(c,d.x+10,d.y+PH,{...(d.fan?{}:PION2),f:d.f,j:pas(T*15,Math.abs(s)>.2,air,-1)});c.globalAlpha=1;if(d.tete){c.strokeStyle='#f0c04a';c.lineWidth=2;c.beginPath();c.moveTo(d.x+3,d.y-3);c.lineTo(d.x+17,d.y-3);c.stroke()}}
  if(S.over!=='mort'){const inv=S.gv<0,air=p.g===null,go=!air&&Math.abs(p.vx)>20,x=p.x+PW/2,y=inv?p.y:p.y+PH;pw+=Math.abs(p.vx)*dt*.082;
    if(!air){c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x+1,y+1,9,1.800,0,0,TAU);c.fill()}
    const f=S.over==='gagne'?Math.max(0,1-tm*4):1,s=inv?-1:1,o={f:p.face,inv,a:p.vx*.0009*s,j:pas(pw,go,air,p.vy*s),haut:go?Math.abs(Math.cos(pw))*1.300:0,sx:1-sq*.7,sy:1+sq};if(f>0){c.globalAlpha=f;pion(c,x,y,o);if(S.wx)for(const d of[-S.w,S.w])pion(c,x+d,y,o);c.globalAlpha=1}}
}

/* ---------- menus ---------- */
const bt=(id,t,sec)=>`<button id="${id}"${sec?' class="sec"':''}>${t}</button>`;
function ouvre(h,large){menu.innerHTML=`<div${large?' class="large"':''}>${h}</div>`;menu.hidden=false;menu.className=mode;menu.scrollTop=0;$('souffle').textContent='';menu.querySelector('button:not(:disabled)')?.focus({preventScroll:true})}
function menuTitre(){mode='titre';ridTo=1;SON.act(0);n=0;mem={tries:0,wrecks:[],phase:0};S=make(0,mem);peint(0);$('carte').classList.remove('vu');
  ouvre(`<h1>Pièce piégée</h1><p>Vous êtes un pion, enfermé dans une pièce. La sortie est à dix pas. La pièce n'est pas d'accord.</p><div class="rang">${bt('m1',save.max?'Reprendre':'Entrer')}${bt('m2','Choisir une pièce',1)}${bt('m3','Comment jouer',1)}</div>`);
  $('m1').onclick=()=>scene(save.max,1);$('m2').onclick=menuScenes;$('m3').onclick=menuAide;hud()}
function menuScenes(){const ret=mode==='pause';ouvre(`<h2>Soixante pièces</h2><div class="actes">${CH.map((A,a)=>`<section style="background:${PAL[a].b}"><h3>${a+1}. ${A.n}</h3><div>${[0,1,2,3,4].map(i=>{const q=a*5+i,d=save.d[q]||0;return`<button data-n="${q}"${q>save.max?' disabled':''} title="${LV[q].n}${d?`, ${d} pion${d>1?'s':''} perdu${d>1?'s':''}`:''}">${q+1}</button>`}).join('')}</div></section>`).join('')}</div><div class="rang">${bt('m1','Retour',1)}${save.max<N-1?bt('m2','Ouvrir toutes les pièces',1):''}</div>`,1);
  menu.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>scene(+b.dataset.n));$('m1').onclick=ret?menuPause:menuTitre;if($('m2'))$('m2').onclick=()=>{save.max=N-1;garde();menuScenes()}}
function menuAide(){const ret=mode==='pause';ouvre(`<h2>Comment jouer</h2><dl><dt>Marcher</dt><dd>Flèches, ou Q et D</dd><dt>Sauter</dt><dd>Espace ou flèche haut ; un appui long saute plus haut</dd><dt>Rejouer</dt><dd>R</dd><dt>Menu, son</dt><dd>Échap, M</dd><dt>Téléphone</dt><dd>Boutons à l'écran</dd><dt>Manette</dt><dd>Stick ou croix, bouton A</dd></dl><p>Atteignez l'ouverture lumineuse, découpée à votre forme. Ne restez pas immobile : la pièce s'impatiente.</p><div class="rang">${bt('m1','Retour')}</div>`,1);$('m1').onclick=ret?menuPause:menuTitre}
function menuPause(){mode='pause';const d=save.d[n]||0;ouvre(`<h2>Pause</h2><p>${lieu()} : ${LV[n].n}. ${CH[chapitre(n)].m}.</p><div class="rang">${bt('m1','Reprendre')}${bt('m2','Choisir une pièce',1)}${bt('m3','Comment jouer',1)}${d>=6&&n<N-1?bt('m4','Forcer la porte (passer cette pièce)',1):''}${bt('m5','Quitter la pièce',1)}</div>`);
  $('m1').onclick=reprend;$('m2').onclick=menuScenes;$('m3').onclick=menuAide;if($('m4'))$('m4').onclick=()=>{save.max=Math.max(save.max,n+1);garde();scene(n+1)};$('m5').onclick=menuTitre}
function reprend(){menu.hidden=true;mode='jeu';dit()}
function menuFin(){const d=save.d.reduce((a,b)=>a+(b||0),0),pire=save.d.reduce((m,v,i)=>(v||0)>(save.d[m]||0)?i:m,0),t=d<90?'Pion insaisissable':d<220?'Pion tenace':d<450?'Pion obstiné':'Pion sacrifié';peint(11);
  ouvre(`<h2>Vous êtes dehors</h2><p>${d?`${d} pion${d>1?'s':''} perdu${d>1?'s':''}`:'Aucun pion perdu'}. Titre obtenu : ${t}.${d?` Pièce la plus coûteuse : ${LV[pire].n} (${save.d[pire]}).`:''}</p><div class="rang">${bt('m1','Revenir au titre')}${bt('m2','Choisir une pièce',1)}${bt('m3','Tout recommencer à zéro',1)}</div>`);
  $('m1').onclick=menuTitre;$('m2').onclick=menuScenes;$('m3').onclick=()=>{save.d=[];garde();scene(0)};hud()}
function pause(){if(mode==='jeu'||mode==='mort'){if(mode==='mort')monte();menuPause()}else if(mode==='pause')reprend()}

/* ---------- commandes ---------- */
const TK={arrowleft:'l',q:'l',a:'l',arrowright:'r',d:'r',arrowup:'j',' ':'j',z:'j',w:'j'};
addEventListener('keydown',e=>{SON.go();const q=e.key.toLowerCase();if(!menu.hidden){if(q==='escape'&&mode==='pause')reprend();return}
  if(TK[q]){K[TK[q]]=1;e.preventDefault()}else if(e.repeat)return;else if(q==='r')rejoue();else if(q==='escape'||q==='p')pause();else if(q==='m')$('bs').click()});
addEventListener('keyup',e=>{const q=TK[e.key.toLowerCase()];if(q)K[q]=0});
const lache=()=>{K.l=K.r=K.j=0;PT.clear();marque()};
const marque=()=>{for(const i of['kl','kr','kj'])$(i).classList.toggle('on',[...PT.values()].includes(i))};
const mains=$('mains'),sous=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#mains button');return b?b.id:null};
mains.addEventListener('pointerdown',e=>{e.preventDefault();SON.go();const b=sous(e);if(b){try{e.target.releasePointerCapture?.(e.pointerId)}catch(_){}PT.set(e.pointerId,b);marque()}});
addEventListener('pointermove',e=>{if(!PT.has(e.pointerId))return;const b=sous(e);PT.set(e.pointerId,b);marque()});
for(const x of['pointerup','pointercancel'])addEventListener(x,e=>{if(PT.delete(e.pointerId))marque()});
addEventListener('contextmenu',e=>{if(e.target.closest('#mains,canvas'))e.preventDefault()});
addEventListener('pointerdown',e=>{SON.go();if(e.pointerType==='touch')app.classList.add('tactile'),taille()},true);
if(matchMedia('(pointer:coarse)').matches){app.classList.add('tactile');taille()}
addEventListener('blur',lache);document.addEventListener('visibilitychange',()=>{lache();if(document.hidden){if(mode==='jeu')pause();SON.pause()}});
$('bm').onclick=e=>{e.currentTarget.blur();if(mode==='pause')reprend();else if(mode==='jeu'||mode==='mort')pause()};
$('br').onclick=e=>{e.currentTarget.blur();if(mode==='pause'){menu.hidden=true;mode='jeu'}rejoue()};
const son=()=>{SON.set(!!save.son);$('bs').textContent=save.son?'Son':'Muet';$('bs').setAttribute('aria-pressed',!!save.son)};
$('bs').onclick=e=>{e.currentTarget.blur();save.son=save.son?0:1;garde();son()};son();
window.__T={get S(){return S},get mode(){return mode},get n(){return n},scene,fin(){mode='fin';ridTo=1;menuFin()},I:K};
const demarre=d=>{menuTitre();if(d&&d.n!==undefined&&d.jeu)scene(d.n,1);requestAnimationFrame(boucle)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({n,jeu:['jeu','mort','passage','gagne','pause'].includes(mode)}));
if(hot?.ready)hot.ready(demarre);else demarre(hot?.data);
}
