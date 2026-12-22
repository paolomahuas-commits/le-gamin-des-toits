/* Théâtre Traquenard : boucle, commandes, affichage et menus. */
{
const $=i=>document.getElementById(i),cv=$('c'),c=cv.getContext('2d'),app=$('app'),menu=$('menu');
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ROM=['I','II','III','IV','V'],CLE='traquenard-v1';
let save={max:0,d:[],son:1,fini:0};
try{Object.assign(save,JSON.parse(localStorage.getItem(CLE)||'{}'))}catch(e){}
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(save))}catch(e){}};
let S=null,n=0,mem={},mode='titre',tm=0,T=0,k=1,BG=[],FR=null,parts=[],hum=0,rire=0,shake=0,rid=1,ridTo=1,pw=0,sq=0,mx=190,tail=[],dark=0,nextN=0,visu=0;
const I={l:0,r:0,j:0},K={},PT=new Map();

/* ---------- taille ---------- */
function layer(f){const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const x=o.getContext('2d');x.scale(k,k);f(x);return o}
function taille(){const w=app.clientWidth,h=app.clientHeight-(app.clientHeight<=520?44:52),tac=app.classList.contains('tactile')&&w>app.clientHeight,cw=Math.max(200,Math.min(tac?w-232:w,h*16/9)|0),ch=Math.round(cw*9/16),d=Math.min(2,window.devicePixelRatio||1);
  const s=$('scene').style;s.width=cw+'px';s.height=ch+'px';app.style.setProperty('--ch',ch+'px');app.style.setProperty('--g',Math.min(112,((w-cw)/2-22)/2|0)+'px');const pxw=Math.round(cw*d);if(cv.width===pxw&&FR)return;cv.width=pxw;cv.height=Math.round(ch*d);k=cv.width/W;BG=[];FR=layer(frontArt)}
const obs=new ResizeObserver(taille);obs.observe(app);taille();
const fond=a=>BG[a]||(BG[a]=layer(BACK[a]));

/* ---------- parties ---------- */
const lieu=()=>`Acte ${ROM[LV[n].a]}, scène ${n%4+1}`;
function hud(){$('ou').textContent=mode==='titre'?'Théâtre Traquenard':`${lieu()} : ${LV[n].n}`;const d=save.d.reduce((a,b)=>a+(b||0),0);$('morts').textContent=d?`${d} chute${d>1?'s':''}`:'';$('br').hidden=mode==='titre'||mode==='fin'}
function dit(){const t=LV[n].say;$('souffle').textContent=t[Math.min(mem.tries||0,t.length-1)]}
function monte(){S=make(n,mem);visu=0;tail=[];dark=0;pw=0;dit()}
function scene(i,rapide){n=i;mem={tries:0,wrecks:[],phase:0};mode='rideau';tm=0;ridTo=1;nextN=1;menu.hidden=true;$('souffle').textContent='';const ca=$('carte');ca.children[0].textContent=lieu();ca.children[1].textContent=LV[n].n;if(rapide)rid=1;SON.act(LV[n].a);hud()}
function rejoue(){if(mode!=='jeu'&&mode!=='mort')return;parts=[];monte();mode='jeu'}
function meurt(){mode='mort';tm=0;save.d[n]=(save.d[n]||0)+1;mem.tries++;mem.phase=S.mem.phase;garde();hum=1;rire=1.300;
  if(S.wr){const w=wreck(S);if(w){mem.wrecks=mem.wrecks.filter(o=>Math.abs(o.x-w.x)>12||Math.abs(o.y-w.y)>12);mem.wrecks.push(w);if(mem.wrecks.length>7)mem.wrecks.shift()}}
  hud()}
function gagne(){mode='gagne';tm=0;hum=1;save.max=Math.max(save.max,Math.min(19,n+1));if(n===19)save.fini=1;garde();if(!calme)for(let i=0;i<46;i++)parts.push({k:'conf',x:60+Math.random()*840,y:40,vx:(Math.random()-.5)*60,vy:60+Math.random()*120,t:0,l:2.200,c:['#f4bd4f','#e0473c','#2f73d8','#fff3dc'][i%4],a:Math.random()*6})}

/* ---------- événements du moteur : sons et éclats ---------- */
function eclats(x,y,m,col,v){for(let i=0;i<m;i++){const a=Math.random()*TAU,s=v*(.3+Math.random());parts.push({k:'pt',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.4,t:0,l:.5+Math.random()*.3,c:col,r:2+Math.random()*2.500})}}
function traite(){for(const e of S.ev){SON.fx(e.k);
  if(e.k==='boum'){eclats(e.x,e.y-4,9,'#d8c09a',130);if(!calme)shake=5}else if(e.k==='trappe'){eclats(e.x,e.y+6,8,'#a8683a',110)}else if(e.k==='pose'){sq=-Math.min(.32,e.f/1500);eclats(e.x,e.y,3,'#e9d3ab',50)}else if(e.k==='saut'){sq=.2;eclats(e.x,e.y,3,'#e9d3ab',50)}
  else if(e.k==='splat')eclats(e.x,e.y,14,'#e23b2e',170);else if(e.k==='pouf')eclats(e.x,e.y,8,'#d2ab70',90);
  else if(e.k==='mort'){for(let i=0;i<3;i++)parts.push({k:'fil',x:e.x,y:e.y,vx:(i-1)*110+(Math.random()-.5)*60,vy:-230-Math.random()*120,t:0,l:.95,a:Math.random()*6});for(const s of[-1,1])parts.push({k:'bois',x:e.x,y:e.y,vx:s*90,vy:-280,t:0,l:.95,a:0});if(!calme)shake=7}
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
  if(mode==='rideau'){if(rid>=1&&nextN){nextN=0;tm=0;monte();parts=[];$('carte').classList.add('vu')}if(!nextN&&tm>1.150&&ridTo){ridTo=0;$('carte').classList.remove('vu')}if(!ridTo&&rid<.35){mode='jeu'}}
  const v=dt*2.600;rid+=Math.max(-v,Math.min(v,ridTo-rid));
  hum=Math.max(0,hum-dt*(mode==='fin'?.0:.8));rire=Math.max(0,rire-dt);shake*=Math.pow(.0009,dt);sq*=Math.pow(.0004,dt);SON.tick();dessin(dt)}

/* ---------- dessin ---------- */
function dessin(dt){
  const a=S?LV[n].a:0;c.setTransform(k,0,0,k,0,0);if(shake>.3)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(fond(a),0,0);c.restore();
  c.fillStyle='#1c0810';c.fillRect(0,G,W,60);c.fillStyle='#3a1a22';for(let x=30;x<W;x+=74)c.fillRect(x,G+8,9,52);c.fillRect(0,G+30,W,6);
  if(S)monde(a,dt);else c.fillRect(0,0,0,0);
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.l){parts.splice(i,1);continue}p.vy+=(p.k==='conf'?30:900)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=Math.min(1,(p.l-p.t)*4);
    if(p.k==='pt'){c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill()}
    else if(p.k==='conf'){c.save();c.translate(p.x+Math.sin(p.t*3+p.a)*14,p.y);c.rotate(p.a+p.t*4);c.fillStyle=p.c;c.fillRect(-5,-3,10,6);c.restore()}
    else if(p.k==='fil'){c.strokeStyle='#df3a3f';c.lineWidth=2.500;c.beginPath();for(let i=0;i<34;i++){const q=i/34,r=(3+q*15)*(1+p.t*1.200),b=p.a+q*13+p.t*7;c.lineTo(p.x+Math.cos(b)*r,p.y+Math.sin(b)*r*.7)}c.stroke()}
    else{c.save();c.translate(p.x,p.y);c.rotate(p.t*12*Math.sign(p.vx));rr(c,-12.500,-3,25,6,2.500);c.fillStyle='#e9bd7c';c.fill();c.restore()}
    c.globalAlpha=1}
  if(rid>.002){const w=rid*438;for(const s of[0,1])for(let i=0;i<14;i++){const f=w/14,x=s?912-w+i*f:48+i*f,g=c.createLinearGradient(x,0,x+f,0);g.addColorStop(0,s?'#5d0d1b':'#c22b3c');g.addColorStop(.5,'#8f1829');g.addColorStop(1,s?'#c22b3c':'#5d0d1b');c.fillStyle=g;c.fillRect(x-.5,30,f+1,426)}
    c.fillStyle='#f4bd4f';c.fillRect(48,440,w,7);c.fillRect(912-w,440,w,7)}
  const cible=S&&mode!=='titre'?S.p.x+11:190+Math.sin(T*.5)*50;mx+=(cible-mx)*Math.min(1,dt*2.200);
  const fin=S&&S.n===19&&mode!=='titre'?S.mem.phase*13+(mode==='gagne'?tm*tm*1100:mode==='fin'?900:0):0;if(mode!=='titre'||app.clientHeight>560)machiniste(c,Math.max(130,Math.min(830,mx)),T,rire>0,fin);
  if(mode==='titre'||mode==='fin'){const pt=app.clientHeight>app.clientWidth,X=pt||app.clientHeight>560?480:812,z=pt?6:app.clientHeight>560?3.500:2.700;c.save();c.translate(X,449);c.fillStyle='rgba(255,240,190,.13)';c.beginPath();c.moveTo(-14,-420);c.lineTo(-34*z,0);c.lineTo(34*z,0);c.lineTo(14,-420);c.fill();c.fillStyle='rgba(20,3,8,.45)';c.beginPath();c.ellipse(0,-1,17*z,3*z,0,0,TAU);c.fill();c.scale(z,z);
    c.strokeStyle='#df3a3f';c.lineWidth=1.600;c.lineCap='round';c.beginPath();c.moveTo(-9,-11);c.bezierCurveTo(-22,-12,-20,-1,-32+Math.sin(T)*1.500,-1);c.stroke();
    bobine(c,0,0,{f:1,sy:1+(calme?0:Math.sin(T*2.400)*.018),eye:[(mx-X)/200,-1.600],bl:(T%3.700)<.1});c.restore()}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(FR,0,0);c.restore();salle(c,T,calme?hum*.3:hum)}

function monde(a,dt){
  const p=S.p,L=S.lt,t=S.t,lum=!!L;visu+=dt;
  const vus=(s,y)=>ex(S,{x:s.x,y:y===undefined?s.y:y,w:s.w,on:true,lit:true});
  for(const s of S.so){
    if(s.k==='sol'&&!s.lit){if(s.on)sol(c,s.x,s.y,s.w,s.h,a);
      if(s.op!==undefined&&s.op){const q=Math.min(1,(S.t-s.op)/.17),an=q*1.480+(q>=1?Math.sin((S.t-s.op)*14)*.06*Math.exp(-(S.t-s.op)*3):0);for(const d of[1,-1]){c.save();c.translate(d>0?s.x:s.x+s.w,s.y);c.rotate(d*an);c.fillStyle=PALF[a][0];c.fillRect(d>0?0:-s.w/2+0,0,Math.min(58,s.w/2),10);c.fillStyle=PALF[a][2];c.fillRect(d>0?0:-s.w/2,7,Math.min(58,s.w/2),4);c.restore()}}
      else if(s.tr&&s.on){c.fillStyle='rgba(40,15,10,.35)';c.fillRect(s.x+s.w/2,s.y,1.200,12)}}
    else if(s.k==='plat'){if(s.set>=0){if(!s.on)continue;strings(c,s);faceA(c,s.set,s.x,s.y,s.w,s.h,s.set===S.flip)}else plat(c,s,a)}
    else if(s.k==='mur')faceA(c,s.set,s.x,s.y,s.w,s.h,s.set===S.flip);
    else if(s.k==='herse')herseArt(c,s);
    else if(s.k==='sacp')sacArt(c,s.x,s.y,false);
    else if(s.k==='use')usee(c,s)}
  for(const q of S.pl){c.fillStyle='#8a5518';rr(c,q.x-4,G-3,q.w+8,4,2);c.fill();c.fillStyle=q.dn?'#ffe08a':'#e9ae48';rr(c,q.x,G-(q.dn?4:9),q.w,q.dn?4:8,[4,4,0,0]);c.fill();c.lineWidth=1.500;c.strokeStyle='#7c4b14';c.stroke()}
  if(S.n===19&&S.v.cd){const x=S.v.cd,o=Math.sin(T*3)*2;c.strokeStyle='#ffe08a';c.lineWidth=5;c.beginPath();c.moveTo(x,40);c.lineTo(x+o,326);c.stroke();c.fillStyle='#e0473c';rr(c,x+o-8,322,16,34,8);c.fill();c.strokeStyle='#fff3dc';c.lineWidth=2;c.stroke()}
  for(const q of S.hz){if(q.k==='pins'&&!q.lit&&q.up>.02){if(q.set>=0&&q.set!==S.flip){c.globalAlpha=.8;c.setLineDash([4,4]);c.lineWidth=1.500;c.strokeStyle=q.set?BLEU:ROUGE;c.beginPath();const m=Math.round(q.w/12),s=q.w/m;for(let i=0;i<m;i++){c.moveTo(q.x+i*s+2,q.y);c.lineTo(q.x+(i+.5)*s,q.y-22);c.lineTo(q.x+(i+1)*s-2,q.y)}c.stroke();c.setLineDash([]);c.globalAlpha=1}else pins(c,q,q.set>=0?(q.set?BLEU:ROUGE):0)}
    else if(q.k==='sac'&&q.go&&q.tmp){c.fillStyle='rgba(20,4,10,.45)';c.beginPath();c.ellipse(q.x+17,G+2,8+14*Math.min(1,q.y/366),4,0,0,TAU);c.fill();sacArt(c,q.x,q.y,false)}
    else if(q.k==='sac')sacArt(c,q.x,q.y,!q.go);else if(q.k==='cis')ciseaux(c,q,t)}
  const D=S.dr;if(!lum)loge(c,D,S,T,S.tw.some(w=>w.id==='door'&&w.pr==='x'));
  if(lum){ // projecteur : nuit autour, plancher seulement là où il éclaire
    const plein=L.all?(L.r>0?0:1):1;dark+=(plein-dark)*Math.min(1,dt*22);
    if(dark>.01){c.beginPath();c.rect(0,0,W,470);if(!L.all)c.arc(L.x,L.y,L.r,0,TAU,true);c.fillStyle=`rgba(7,9,28,${.84*dark})`;c.fill('evenodd');
      if(!L.all&&S.n!==14){c.beginPath();c.moveTo(474,40);c.lineTo(L.x-L.r,L.y);c.arc(L.x,L.y,L.r,Math.PI,0);c.lineTo(486,40);c.closePath();c.fillStyle='rgba(255,240,180,.09)';c.fill()}
      if(!L.all){c.beginPath();c.arc(L.x,L.y,L.r,0,TAU);c.lineWidth=3;c.strokeStyle='rgba(255,244,200,.65)';c.stroke()}}
    for(const s of S.so)if(s.lit&&s.on){c.setLineDash([5,8]);c.lineWidth=1.500;c.strokeStyle='rgba(255,240,190,.32)';c.beginPath();c.moveTo(s.x,s.y+1);c.lineTo(s.x+s.w,s.y+1);c.stroke();c.setLineDash([]);
      if(vus(s)){const x=RX,w=RW;c.globalAlpha=L.warn?.55+.35*Math.sin(t*26):1;c.fillStyle='#ffe59a';c.fillRect(x,s.y,w,12);c.fillStyle='#d9a441';c.fillRect(x,s.y+12,w,44);c.fillStyle='#b98329';for(let X=Math.ceil(x/34)*34;X<x+w;X+=34)c.fillRect(X,s.y+12,2,44);c.fillStyle='#fffbe6';c.fillRect(x,s.y,w,2.500);c.globalAlpha=1}}
    for(const q of S.hz){if(q.k==='pins'&&q.lit){c.globalAlpha=.16;pins(c,q);c.globalAlpha=1;if(vus(q)){c.save();c.beginPath();c.rect(RX,q.y-40,RW,41);c.clip();pins(c,q);c.restore()}}
      else if(q.k==='lune'&&q.on){if(S.v.s===0){c.strokeStyle='#caa56a';c.lineWidth=3;c.beginPath();c.moveTo(q.x,40);c.lineTo(q.x,q.y-20);c.stroke()}lune(c,q)}}
    loge(c,D,S,T,false)}
  for(const q of S.hz)if(q.k==='tom')tomate(c,q);
  for(const d of S.db)if(d.on)bobine(c,d.x+11,d.y+PH,{f:d.f,col:'#6d7f9e',dk:'#43526e',wood:'#b9bfca',vide:true,go:true,w:t*17});
  if(S.over!=='mort'){const x=p.x+11,y=p.y+PH,go=p.g!==null&&Math.abs(p.vx)>25;pw+=Math.abs(p.vx)*dt*.085;
    tail.unshift([x-p.face*10,y-11]);if(tail.length>11)tail.pop();c.strokeStyle='#df3a3f';c.lineWidth=2;c.lineCap='round';c.beginPath();tail.forEach(([X,Y],i)=>c.lineTo(X-p.face*i*1.200,Y+i*.9+Math.sin(T*8-i*.7)*i*.16));c.stroke();
    const peur=S.hz.some(q=>q.k!=='pins'&&q.k!=='sac'?Math.abs(q.x-p.x)<120:q.k==='sac'&&q.go&&Math.abs(q.x-p.x)<90)||p.vy>420;
    if(S.over!=='gagne'||tm<.12)bobine(c,x,y,{f:p.face,go,air:p.g===null,w:pw,sx:1-sq*.8,sy:1+sq,eye:[Math.abs(p.vx)>20?1:Math.sin(T*.9)*1.200,p.vy>60?1.500:p.vy<-60?-1.500:0],bl:(T%3.700)<.1,peur})}
}

/* ---------- menus ---------- */
const bt=(id,t,sec)=>`<button id="${id}"${sec?' class="sec"':''}>${t}</button>`;
function ouvre(h,large){menu.innerHTML=`<div${large?' class="large"':''}>${h}</div>`;menu.hidden=false;menu.className=mode;menu.scrollTop=0;$('souffle').textContent='';menu.querySelector('button:not(:disabled)')?.focus({preventScroll:true})}
function menuTitre(){mode='titre';ridTo=1;SON.act(0);n=0;mem={tries:0,wrecks:[],phase:0};S=make(0,mem);S.p.x=469;$('carte').classList.remove('vu');
  ouvre(`<h1>Théâtre Traquenard</h1><p>Vous êtes une bobine de fil. Votre loge est à dix pas. Le machiniste a d'autres projets pour vous.</p><div class="rang">${bt('m1',save.max?'Reprendre':'Lever de rideau')}${bt('m2','Choisir une scène',1)}${bt('m3','Comment jouer',1)}</div>`);
  $('m1').onclick=()=>scene(save.max,1);$('m2').onclick=menuScenes;$('m3').onclick=menuAide;hud()}
function menuScenes(){const ret=mode==='pause';ouvre(`<h2>Le programme</h2><div class="actes">${ACT.map((A,a)=>`<section><h3>Acte ${ROM[a]}. ${A.n}</h3>${[0,1,2,3].map(i=>{const q=a*4+i,d=save.d[q]||0;return`<button data-n="${q}"${q>save.max?' disabled':''}><span>${LV[q].n}</span><small>${d?d+' ch.':''}</small></button>`}).join('')}</section>`).join('')}</div><div class="rang">${bt('m1','Retour',1)}${save.max<19?bt('m2','Ouvrir toutes les scènes',1):''}</div>`,1);
  menu.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>scene(+b.dataset.n));$('m1').onclick=ret?menuPause:menuTitre;if($('m2'))$('m2').onclick=()=>{save.max=19;garde();menuScenes()}}
function menuAide(){const ret=mode==='pause';ouvre(`<h2>Comment jouer</h2><dl><dt>Marcher</dt><dd>Flèches, ou Q et D</dd><dt>Sauter</dt><dd>Espace ou flèche haut ; un appui long saute plus haut</dd><dt>Rejouer</dt><dd>R</dd><dt>Menu, son</dt><dd>Échap, M</dd><dt>Téléphone</dt><dd>Boutons sous la scène</dd><dt>Manette</dt><dd>Stick ou croix, bouton A</dd></dl><p>Atteignez la porte étoilée. Tout le reste vous veut du mal, y compris le public si vous le faites attendre.</p><div class="rang">${bt('m1','Retour')}</div>`);$('m1').onclick=ret?menuPause:menuTitre}
function menuPause(){mode='pause';const d=save.d[n]||0;ouvre(`<h2>Entracte</h2><p>${lieu()} : ${LV[n].n}. ${ACT[LV[n].a].m}.</p><div class="rang">${bt('m1','Reprendre')}${bt('m2','Choisir une scène',1)}${bt('m3','Comment jouer',1)}${d>=8&&n<19?bt('m4','Soudoyer le machiniste (passer la scène)',1):''}${bt('m5','Quitter la scène',1)}</div>`);
  $('m1').onclick=reprend;$('m2').onclick=menuScenes;$('m3').onclick=menuAide;if($('m4'))$('m4').onclick=()=>{save.max=Math.max(save.max,n+1);garde();scene(n+1)};$('m5').onclick=menuTitre}
function reprend(){menu.hidden=true;mode='jeu';dit()}
function menuFin(){const d=save.d.reduce((a,b)=>a+(b||0),0),pire=save.d.reduce((m,v,i)=>(v||0)>(save.d[m]||0)?i:m,0),t=d<40?'Étoile du théâtre':d<100?'Premier rôle':d<200?'Second rôle courageux':'Cascadeur attitré';hum=1;
  ouvre(`<h2>Rideau !</h2><p>Vous avez atteint votre loge. Le machiniste réclame une revanche, le public réclame un bis.</p><p>${d} chute${d>1?'s':''} au total. Titre obtenu : ${t}.${d?` Scène la plus coûteuse : ${LV[pire].n} (${save.d[pire]}).`:''}</p><div class="rang">${bt('m1','Saluer et revenir au titre')}${bt('m2','Choisir une scène',1)}${bt('m3','Remettre les chutes à zéro et rejouer',1)}</div>`);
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
const hot=window.claude?.hot;hot?.snapshot?.(()=>({n,jeu:['jeu','mort','rideau','gagne','pause'].includes(mode)}));
if(hot?.ready)hot.ready(demarre);else demarre(hot?.data);
}
