/* Pièce piégée : boucle, commandes, affichage et menus. */
{
const $=i=>document.getElementById(i),cv=$('c'),c=cv.getContext('2d'),app=$('app'),menu=$('menu');
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ROM=['I','II','III','IV','V'],CLE='traquenard-v1';/* ancien nom du jeu, conservé pour ne pas perdre les parties enregistrées */
const VX=34,VW=892,VH=438;let VY=39;/* cadrage : la pièce est toujours centrée, quelle que soit sa hauteur */
let save={max:0,d:[],son:1,fini:0};
try{Object.assign(save,JSON.parse(localStorage.getItem(CLE)||'{}'))}catch(e){}
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(save))}catch(e){}};
let S=null,n=0,mem={},mode='titre',tm=0,T=0,k=1,BG={},parts=[],shake=0,rid=1,ridTo=1,pw=0,sq=0,fx=87,fy=385,teinte=-1,dark=0,nextN=0,visu=0;
const I={l:0,r:0,j:0},K={},PT=new Map();

/* ---------- taille ---------- */
const vue=x=>x.setTransform(k,0,0,k,-VX*k,-VY*k);
function layer(f){const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const x=o.getContext('2d');vue(x);f(x);return o}
function taille(){const w=app.clientWidth,H0=app.clientHeight,bas=H0<=520,port=H0>w,h=H0-(bas?44:52)-(port?0:bas?44:70),tac=app.classList.contains('tactile')&&!port;
  const cw=Math.max(200,Math.min(tac?w-232:w,h*VW/VH)|0),ch=Math.round(cw*VH/VW),d=Math.min(2,window.devicePixelRatio||1),s=$('scene').style,v=app.style;
  s.width=cw+'px';s.height=ch+'px';v.setProperty('--ch',ch+'px');v.setProperty('--mt',(port?0:Math.max(0,(h-ch)*.45)|0)+'px');v.setProperty('--g',Math.min(112,((w-cw)/2-22)/2|0)+'px');
  const px=Math.round(cw*d);if(cv.width===px)return;cv.width=px;cv.height=Math.round(ch*d);k=cv.width/VW;BG={}}
const obs=new ResizeObserver(taille);obs.observe(app);taille();
function fond(a,h,l){const q=a+'/'+h+'/'+l;if(!BG[q]){if(Object.keys(BG).length>5)BG={};BG[q]=layer(x=>piece(x,a,h,l))}return BG[q]}
function peint(a){if(a===teinte)return;teinte=a;const s=document.documentElement.style;s.setProperty('--m',PAL[a].m);s.setProperty('--t',PAL[a].t)}

/* ---------- parties ---------- */
const lieu=()=>`Acte ${ROM[LV[n].a]}, pièce ${n%4+1}`;
function hud(){$('ou').textContent=mode==='titre'||mode==='fin'?'Pièce piégée':`${lieu()} : ${LV[n].n}`;const d=save.d.reduce((a,b)=>a+(b||0),0);$('morts').textContent=d?`${d} pion${d>1?'s':''} perdu${d>1?'s':''}`:'';$('br').hidden=mode==='titre'||mode==='fin'}
function dit(){const t=LV[n].say;$('souffle').textContent=t[Math.min(mem.tries||0,t.length-1)]}
function monte(){S=make(n,mem);visu=0;dark=0;pw=0;peint(LV[n].a);fx=S.p.x+11;fy=S.p.y+15;dit()}
function scene(i,rapide){n=i;mem={tries:0,wrecks:[],phase:0};mode='passage';tm=0;ridTo=1;nextN=1;if(S){fx=S.p.x+11;fy=S.p.y+15}menu.hidden=true;$('souffle').textContent='';const ca=$('carte');ca.children[0].textContent=lieu();ca.children[1].textContent=LV[n].n;if(rapide)rid=1;SON.act(LV[n].a);hud()}
function rejoue(){if(mode!=='jeu'&&mode!=='mort')return;parts=[];monte();mode='jeu'}
function meurt(){mode='mort';tm=0;save.d[n]=(save.d[n]||0)+1;mem.tries++;mem.phase=S.mem.phase;garde();
  if(S.wr){const w=wreck(S);if(w){mem.wrecks=mem.wrecks.filter(o=>Math.abs(o.x-w.x)>12||Math.abs(o.y-w.y)>12);mem.wrecks.push(w);if(mem.wrecks.length>7)mem.wrecks.shift()}}
  hud()}
function gagne(){mode='gagne';tm=0;save.max=Math.max(save.max,Math.min(19,n+1));if(n===19)save.fini=1;garde();}

/* ---------- événements du moteur : sons et éclats ---------- */
function eclats(x,y,m,col,v){for(let i=0;i<m;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());parts.push({k:'pt',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.4,t:0,l:.5+Math.random()*.3,c:col,r:2+Math.random()*2.500})}}
function traite(){for(const e of S.ev){SON.fx(e.k);
  const P=PAL[LV[n].a];
  if(e.k==='boum'){eclats(e.x,e.y-4,9,P.t,130);if(!calme)shake=5}else if(e.k==='trappe')eclats(e.x,e.y+6,8,P.t,110);else if(e.k==='pose'){sq=-Math.min(.32,e.f/1500);eclats(e.x,e.y,3,P.t,50)}else if(e.k==='saut'){sq=.2;eclats(e.x,e.y,3,P.t,50)}
  else if(e.k==='gratte')eclats(e.x,e.y,7,P.t,60);else if(e.k==='pouf')eclats(e.x,e.y,8,IVOIRE,90);else if(e.k==='tire'&&!calme)shake=12;
  else if(e.k==='mort'){eclats(e.x,e.y,8,IVOIRE,150);parts.push({k:'tete',x:e.x,y:e.y-8,vx:S.p.vx*.3+60,vy:-330,t:0,l:1,sol:G-6},{k:'corps',x:e.x,y:e.y,vx:S.p.vx*.2-50,vy:-210,t:0,l:1,sol:G-6});if(!calme)shake=7}
}S.ev.length=0}

/* ---------- boucle ---------- */
let prec=0,acc=0;
function pad(){let l=0,r=0,j=0;try{for(const g of navigator.getGamepads?.()||[])if(g){const a=g.axes[0]||0,b=q=>g.buttons[q]?.pressed;if(a<-.35||b(14))l=1;if(a>.35||b(15))r=1;if(b(0)||b(1))j=1}}catch(e){}return{l,r,j}}
function boucle(t){requestAnimationFrame(boucle);const dt=Math.min(.05,(t-prec)/1000||0);prec=t;T+=dt;tm+=dt;
  const g=pad(),pt=q=>[...PT.values()].includes(q);I.l=K.l||g.l||pt('kl')?1:0;I.r=K.r||g.r||pt('kr')?1:0;I.j=K.j||g.j||pt('kj')?1:0;
  if(mode==='jeu'){acc+=dt;while(acc>=DT){acc-=DT;step(S,I);if(S.over)break}traite();
    if(S.over==='mort')meurt();else if(S.over)gagne()}
  else acc=0;
  if(mode==='mort'&&tm>.8){monte();mode='jeu'}
  if(mode==='gagne'&&tm>.75){if(n<19)scene(n+1);else{mode='fin';ridTo=1;menuFin()}}
  if(mode==='passage'){if(rid>=1&&nextN){nextN=0;tm=0;monte();parts=[];$('carte').classList.add('vu')}if(!nextN&&tm>1.150&&ridTo){ridTo=0;$('carte').classList.remove('vu')}if(!ridTo&&rid<.35){mode='jeu'}}
  const v=dt*2.600;rid+=Math.max(-v,Math.min(v,ridTo-rid));
  shake*=Math.pow(.0009,dt);sq*=Math.pow(.0004,dt);SON.tick();dessin(dt)}

/* ---------- dessin ---------- */
function dessin(dt){
  const titre=mode==='titre'||mode==='fin',a=mode==='titre'?0:mode==='fin'?4:LV[n].a,h=titre||!S?56:S.haut,P=PAL[a],lum=!titre&&S&&S.lt;
  VY=(h+G+60)/2-VH/2;c.setTransform(1,0,0,1,0,0);c.drawImage(fond(a,h,lum?0:1),0,0);vue(c);if(shake>.3)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  c.save();c.beginPath();c.rect(X0,h,X1-X0,G+62-h);c.clip();
  if(titre)affiche(a);else if(S)monde(a,dt);
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.l){parts.splice(i,1);continue}p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=Math.min(1,(p.l-p.t)*4);
    if(p.k==='pt'){c.fillStyle=p.c;c.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
    else{const o=p.k==='tete';if(p.y>p.sol&&p.vy>0&&p.y<p.sol+24){p.y=p.sol;p.vy*=-.45;p.vx*=.8}c.save();c.translate(p.x,p.y);c.rotate(p.t*(o?9:-6));c.beginPath();if(o)c.arc(0,0,6.300,0,TAU);else{c.moveTo(-11,8);c.lineTo(-10,4);c.quadraticCurveTo(-4,1,-4,-7);c.lineTo(4,-7);c.quadraticCurveTo(4,1,10,4);c.lineTo(11,8);c.closePath()}c.fillStyle=IVOIRE;c.fill();c.lineWidth=1.700;c.strokeStyle=TRAIT;c.stroke();c.restore()}
    c.globalAlpha=1}
  c.restore();
  // la dernière pièce s'ouvre
  if(mode==='gagne'&&n===19){c.fillStyle='#fffbea';c.beginPath();c.arc(S.dr.x+18,S.dr.y+30,tm*tm*1500,0,TAU);c.fill()}
  // passage : la pièce se referme sur le pion, puis s'ouvre
  if(rid>.002&&!titre){const e=rid*rid*(3-2*rid),x=X0+(fx-X0)*e-60*(1-e),y=(fy)*e-60*(1-e),X=W+(fx-W)*e+60*(1-e),Y=H+(fy-H)*e+60*(1-e);c.fillStyle=P.m;c.fillRect(-60,-60,W+120,y+60);c.fillRect(-60,Y,W+120,H+60-Y);c.fillRect(-60,y-1,x+60,Y-y+2);c.fillRect(X,y-1,W+60-X,Y-y+2)}}

/* Titre et fin : le pion en grand, seul dans la pièce */
function affiche(a){const port=app.clientHeight>app.clientWidth,gr=app.clientHeight>560,z=port?6.500:gr?3.500:2.400,fin=mode==='fin',X=fin?(port?330:170):port||gr?480:856;sol(c,X0,G,X1-X0,60,a);
  if(fin){fissures(c,3,port?100:690,port?760:200);const x=port?650:800;c.save();c.translate(x,G);const g=c.createRadialGradient(0,-70,10,0,-70,260);g.addColorStop(0,'rgba(255,248,214,.55)');g.addColorStop(1,'rgba(255,248,214,0)');c.fillStyle=g;c.fillRect(-260,-330,520,330);c.scale(z*1.500,z*1.500);formePion(c);c.fillStyle='#fffbea';c.fill();c.restore()}
  else{c.fillStyle='rgba(255,246,216,.10)';c.beginPath();c.moveTo(470,86);c.lineTo(X-30*z,G);c.lineTo(X+30*z,G);c.lineTo(490,86);c.fill()}
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(X+4*z,G+1,15*z,2*z,0,0,TAU);c.fill();c.save();c.translate(X,G);c.scale(z,z);pion(c,0,0,{sy:1+(calme?0:Math.sin(T*2)*.012),a:calme?0:Math.sin(T*.8)*.02,lw:1});c.restore()}

function monde(a,dt){
  const p=S.p,L=S.lt,t=S.t,lum=!!L,h=S.haut;visu+=dt;
  const vus=s=>ex(S,{x:s.x,y:s.y,w:s.w,on:true,lit:true});
  if(S.n===19&&S.mem.phase)fissures(c,S.mem.phase);
  for(const s of S.so){
    if(s.k==='sol'&&!s.lit){if(s.on)sol(c,s.x,s.y,s.w,s.h,a);
      if(s.op){const q=Math.min(1,(S.t-s.op)/.17),an=q*1.480+(q>=1?Math.sin((S.t-s.op)*14)*.06*Math.exp(-(S.t-s.op)*3):0),l=Math.min(56,s.w/2);for(const d of[1,-1]){c.save();c.translate(d>0?s.x:s.x+s.w,s.y);c.rotate(d*an);c.fillStyle=PAL[a].m;c.fillRect(d>0?0:-l,0,l,9);c.fillStyle=PAL[a].t;c.fillRect(d>0?0:-l,0,l,3.500);c.restore()}}
      else if(s.tr&&s.on){c.fillStyle=PAL[a].m;for(const x of[s.x,s.x+s.w/2,s.x+s.w])c.fillRect(x-.7,s.y,1.400,4)}}
    else if(s.k==='plat'){if(s.set>=0){if(s.on)face(c,s.set,s.x,s.y,s.w,s.h,s.set===S.flip)}else etagere(c,s,a)}
    else if(s.k==='mur')face(c,s.set,s.x,s.y,s.w,s.h,s.set===S.flip);
    else if(s.k==='cloison')cloisonArt(c,s,a);
    else if(s.k==='depose')deArt(c,s.x,s.y,5);
    else if(s.k==='use')perdu(c,s)}
  for(const q of S.pl)bouton(c,q);
  if(S.n===19&&S.v.cd)cordon(c,S.v.cd,h,T);
  for(const q of S.hz){if(q.k==='pins'&&!q.lit&&q.up>.02){if(q.set>=0&&q.set!==S.flip){c.setLineDash([4,4]);c.lineWidth=1.500;c.strokeStyle=q.set?BLEU:ROUGE;c.beginPath();const m=Math.round(q.w/12),s=q.w/m;for(let i=0;i<m;i++){c.moveTo(q.x+i*s+3,q.y);c.lineTo(q.x+(i+.5)*s,q.y-22);c.lineTo(q.x+(i+1)*s-3,q.y)}c.stroke();c.setLineDash([])}else clous(c,q,q.set>=0?(q.set?BLEU:ROUGE):0)}
    else if(q.k==='pins'&&q.ne&&q.up<=.02&&S.t-q.ne<.7){c.fillStyle=PAL[a].c;for(let i=0;i<3;i++)c.fillRect(q.x+6+i*12+Math.sin(T*50+i)*1,q.y,4,4)}
    else if(q.k==='de'){if(q.go){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(q.x+17,G+2,6+13*Math.min(1,q.y/366),3.500,0,0,TAU);c.fill()}deArt(c,q.x,q.y,[1,3,6][Math.round(q.x)%3],!q.go,h)}else if(q.k==='dard')dard(c,q)}
  const D=S.dr;if(!lum)sortie(c,D,S,T,S.tw.some(w=>w.id==='door'&&w.pr==='x'));
  if(lum){ // la lampe : noir autour, sol seulement là où elle éclaire
    const plein=L.all?(L.r>0?0:1):1;dark+=(plein-dark)*Math.min(1,dt*22);
    if(dark>.01){c.beginPath();c.rect(X0,h,X1-X0,H);if(!L.all)c.arc(L.x,L.y,L.r,0,TAU,true);c.fillStyle=`rgba(5,5,16,${.8*dark})`;c.fill('evenodd');
      if(!L.all&&S.n!==14){const y=h+26,q=L.r*.97;c.beginPath();c.moveTo(L.x-9,y);c.lineTo(L.x-q,L.y);c.arc(L.x,L.y,q,Math.PI,0,true);c.lineTo(L.x+9,y);c.closePath();c.fillStyle='rgba(255,244,200,.13)';c.fill()}
      if(!L.all){c.beginPath();c.arc(L.x,L.y,L.r,0,TAU);c.lineWidth=2.500;c.strokeStyle='rgba(255,246,216,.6)';c.stroke()}}
    if(S.n!==14){const x=L.all?480:L.x,on=!L.all||L.r>0;c.fillStyle=PAL[a].t;if(!L.all)c.fillRect(X0,h+3,X1-X0,2);c.fillRect(x-1.500,h,3,14);c.beginPath();c.moveTo(x-16,h+27);c.quadraticCurveTo(x-14,h+12,x,h+12);c.quadraticCurveTo(x+14,h+12,x+16,h+27);c.closePath();c.fill();c.fillStyle=on?'#fff6d8':'#1a1a2c';c.beginPath();c.arc(x,h+27,6,0,Math.PI);c.fill()}
    for(const s of S.so)if(s.lit&&s.on){c.setLineDash([5,8]);c.lineWidth=1.500;c.strokeStyle='rgba(255,246,216,.34)';c.beginPath();c.moveTo(s.x,s.y+1);c.lineTo(s.x+s.w,s.y+1);c.stroke();c.setLineDash([]);
      if(vus(s)){c.globalAlpha=L.warn?.55+.35*Math.sin(t*26):1;c.fillStyle='#443f70';c.fillRect(RX,s.y,RW,62);c.fillStyle='#fff6d8';c.fillRect(RX,s.y,RW,5);c.globalAlpha=1}}
    for(const q of S.hz){if(q.k==='pins'&&q.lit){c.globalAlpha=.2;clous(c,q);c.globalAlpha=1;if(vus(q)){c.save();c.beginPath();c.rect(RX,q.y-40,RW,41);c.clip();clous(c,q);c.restore()}}
      else if(q.k==='ampoule'&&q.on){if(S.v.s===0){c.strokeStyle=PAL[a].t;c.lineWidth=2.500;c.beginPath();c.moveTo(q.x,h);c.lineTo(q.x,q.y-32);c.stroke()}ampoule(c,q)}}
    sortie(c,D,S,T,false)}
  for(const d of S.db)if(d.on)pion(c,d.x+11,d.y+PH,{...PION2,a:Math.sin(t*15)*.07});
  if(S.over!=='mort'){const x=p.x+11,y=p.y+PH,go=p.g!==null&&Math.abs(p.vx)>25;pw+=Math.abs(p.vx)*dt*.075;
    if(p.g!==null){c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x+2,y+1,12,2.500,0,0,TAU);c.fill()}
    const f=S.over==='gagne'?Math.max(0,1-tm*4):1;if(f>0){c.globalAlpha=f;pion(c,x,y,{f:p.face,a:(go?Math.sin(pw)*.11:0)+p.vx*.00038+(p.g===null?p.vx*.0004:0),haut:go?Math.abs(Math.sin(pw))*2.200:0,sx:1-sq*.8,sy:1+sq});c.globalAlpha=1}}
}

/* ---------- menus ---------- */
const bt=(id,t,sec)=>`<button id="${id}"${sec?' class="sec"':''}>${t}</button>`;
function ouvre(h,large){menu.innerHTML=`<div${large?' class="large"':''}>${h}</div>`;menu.hidden=false;menu.className=mode;menu.scrollTop=0;$('souffle').textContent='';menu.querySelector('button:not(:disabled)')?.focus({preventScroll:true})}
function menuTitre(){mode='titre';ridTo=1;SON.act(0);n=0;mem={tries:0,wrecks:[],phase:0};S=make(0,mem);peint(0);$('carte').classList.remove('vu');
  ouvre(`<h1>Pièce piégée</h1><p>Vous êtes un pion, enfermé dans une pièce. La sortie est à dix pas. La pièce n'est pas d'accord.</p><div class="rang">${bt('m1',save.max?'Reprendre':'Entrer')}${bt('m2','Choisir une pièce',1)}${bt('m3','Comment jouer',1)}</div>`);
  $('m1').onclick=()=>scene(save.max,1);$('m2').onclick=menuScenes;$('m3').onclick=menuAide;hud()}
function menuScenes(){const ret=mode==='pause';ouvre(`<h2>Les vingt pièces</h2>${save.d.some(Boolean)?'<p>Le nombre indique les pions perdus dans chaque pièce.</p>':''}<div class="actes">${ACT.map((A,a)=>`<section style="background:${PAL[a].b}"><h3>Acte ${ROM[a]}. ${A.n}</h3>${[0,1,2,3].map(i=>{const q=a*4+i,d=save.d[q]||0;return`<button data-n="${q}"${q>save.max?' disabled':''}><span>${LV[q].n}</span>${d?`<small title="Pions perdus ici">${d}</small>`:''}</button>`}).join('')}</section>`).join('')}</div><div class="rang">${bt('m1','Retour',1)}${save.max<19?bt('m2','Ouvrir toutes les pièces',1):''}</div>`,1);
  menu.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>scene(+b.dataset.n));$('m1').onclick=ret?menuPause:menuTitre;if($('m2'))$('m2').onclick=()=>{save.max=19;garde();menuScenes()}}
function menuAide(){const ret=mode==='pause';ouvre(`<h2>Comment jouer</h2><dl><dt>Marcher</dt><dd>Flèches, ou Q et D</dd><dt>Sauter</dt><dd>Espace ou flèche haut ; un appui long saute plus haut</dd><dt>Rejouer</dt><dd>R</dd><dt>Menu, son</dt><dd>Échap, M</dd><dt>Téléphone</dt><dd>Boutons sous la pièce</dd><dt>Manette</dt><dd>Stick ou croix, bouton A</dd></dl><p>Atteignez l'ouverture lumineuse, découpée à votre forme. Ne restez pas immobile : la pièce s'impatiente.</p><div class="rang">${bt('m1','Retour')}</div>`);$('m1').onclick=ret?menuPause:menuTitre}
function menuPause(){mode='pause';const d=save.d[n]||0;ouvre(`<h2>Pause</h2><p>${lieu()} : ${LV[n].n}. ${ACT[LV[n].a].m}.</p><div class="rang">${bt('m1','Reprendre')}${bt('m2','Choisir une pièce',1)}${bt('m3','Comment jouer',1)}${d>=8&&n<19?bt('m4','Forcer la porte (passer cette pièce)',1):''}${bt('m5','Quitter la pièce',1)}</div>`);
  $('m1').onclick=reprend;$('m2').onclick=menuScenes;$('m3').onclick=menuAide;if($('m4'))$('m4').onclick=()=>{save.max=Math.max(save.max,n+1);garde();scene(n+1)};$('m5').onclick=menuTitre}
function reprend(){menu.hidden=true;mode='jeu';dit()}
function menuFin(){const d=save.d.reduce((a,b)=>a+(b||0),0),pire=save.d.reduce((m,v,i)=>(v||0)>(save.d[m]||0)?i:m,0),t=d<40?'Pion insaisissable':d<100?'Pion tenace':d<200?'Pion obstiné':'Pion sacrifié';peint(4);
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
