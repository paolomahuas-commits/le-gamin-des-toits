/* Pièce piégée : dessins. Tout est dessiné en code, en coordonnées de pièce (voir core.js) ; la lumière tombe du plafond. */
const TAU=Math.PI*2,ROUGE='#e2574c',BLEU='#5aa2f0',IVOIRE='#efe6d3',TRAIT='#17101c',OMBRE='rgba(74,58,88,.32)',BAS=G+46;
/* Une teinte par chapitre : masse des murs, fond, fond éclairé, arête du sol, creux */
const PAL=[[168,38],[332,34],[214,50],[205,9],[150,30],[354,40],[242,32],[312,28],[188,48],[262,40],[72,20],[222,14]].map(([h,s])=>({m:`hsl(${h} ${s}% 10%)`,b:`hsl(${h} ${s}% 26%)`,h:`hsl(${h} ${s}% 37%)`,t:`hsl(${h} ${s+6}% 77%)`,c:`hsl(${h} ${s}% 4.500%)`}));
const chapitre=n=>n/5|0;
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const hash=n=>{const v=Math.sin(n*127.1)*43758.5;return v-Math.floor(v)};
/* La pièce vide, close de tous côtés */
function piece(c,a,w,h,lampe){
  const p=PAL[a],m=w/2;c.fillStyle=p.m;c.fillRect(-400,-400,w+800,1200);c.fillStyle=p.b;c.fillRect(0,h,w,G-h);
  if(lampe){const g=c.createRadialGradient(m,h+8,10,m,h+50,w*.56);g.addColorStop(0,p.h);g.addColorStop(1,p.b);c.fillStyle=g;c.fillRect(0,h,w,G-h)}
  // traces sur le mur du fond
  c.save();c.beginPath();c.rect(0,h,w,G-h);c.clip();c.strokeStyle='rgba(255,255,255,.12)';c.fillStyle='rgba(255,255,255,.06)';c.lineWidth=1.500;c.lineCap='round';const Y=Math.max(h+24,G-118);
  if(a===0){rr(c,w*.62,Y,44,34,1);c.fill();c.beginPath();c.moveTo(w*.22,h);c.lineTo(w*.24,h+16);c.lineTo(w*.225,h+28);c.lineTo(w*.25,h+44);c.stroke()}
  if(a===1)for(const x of[.2,.42,.7]){rr(c,w*x,Y+hash(x)*14,26,38,13);c.stroke()}
  if(a===2)for(const x of[.3,.64]){rr(c,w*x,Y,34,50,17);c.stroke();rr(c,w*x+4,Y+4,26,42,13);c.fill()}
  if(a===3){c.fillStyle='rgba(0,0,0,.09)';c.beginPath();c.moveTo(0,G);c.lineTo(w,h);c.lineTo(w,G);c.fill()}
  if(a===4)for(let i=0;i<5;i++){const x=w*(.14+i*.18);c.beginPath();c.moveTo(x,Y+24);c.lineTo(x,Y);c.lineTo(x-5,Y+6);c.moveTo(x,Y);c.lineTo(x+5,Y+6);c.moveTo(x+14,Y);c.lineTo(x+14,Y+24);c.lineTo(x+9,Y+18);c.moveTo(x+14,Y+24);c.lineTo(x+19,Y+18);c.stroke()}
  if(a===5)for(let i=1;i<4;i++)c.strokeRect(i*w*.07,h+i*(G-h)*.09,w-i*w*.14,(G-h)*(1-i*.09));
  if(a===6){rr(c,m-34,Y,68,46,1);c.stroke();c.beginPath();for(let y=0;y<3;y++){c.moveTo(m-34,Y+y*15.500);c.lineTo(m+34,Y+y*15.500);for(let x=0;x<3;x++){c.moveTo(m-22+x*22+(y%2)*10,Y+y*15.500);c.lineTo(m-22+x*22+(y%2)*10,Y+y*15.500+15)}}c.stroke()}
  if(a===7)for(let g=0;g<6;g++){const x=w*(.1+g*.145),y=Y+hash(g)*16;c.beginPath();for(let i=0;i<4;i++){c.moveTo(x+i*4,y);c.lineTo(x+i*4+1,y+14)}c.moveTo(x-3,y+12);c.lineTo(x+16,y+2);c.stroke()}
  if(a===8)for(const x of[.24,.68]){c.beginPath();c.arc(w*x,Y+22,20,0,TAU);c.moveTo(w*x,Y+22);c.lineTo(w*x,Y+8);c.moveTo(w*x,Y+22);c.lineTo(w*x+9,Y+27);c.stroke()}
  if(a===9)for(let i=0;i<4;i++){rr(c,w*(.1+i*.24),Y+4,40,30,15);c.stroke();rr(c,w*(.1+i*.24)+40,Y+4,w*.24-40,30,0);c.fill()}
  if(a===10){c.font='700 13px Figtree,sans-serif';c.textAlign='left';['mur','mur','mur','coin','mur'].forEach((q,i)=>c.fillText(q,w*(.08+i*.19),Y+10+hash(i)*30))}
  if(a===11)for(let i=0;i<14;i++){c.beginPath();c.arc(w*hash(i+3),h+(G-h)*hash(i+30),1.500+hash(i)*2,0,TAU);c.fill()}
  c.restore();
  // épaisseur : plafond, côtés, plinthe
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.moveTo(0,h);c.lineTo(w,h);c.lineTo(w-9,h+8);c.lineTo(9,h+8);c.fill();
  c.fillStyle='rgba(0,0,0,.2)';for(const[x,s]of[[0,1],[w,-1]]){c.beginPath();c.moveTo(x,h);c.lineTo(x+9*s,h+8);c.lineTo(x+9*s,G-6);c.lineTo(x,G);c.fill()}
  c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.moveTo(0,G);c.lineTo(9,G-6);c.lineTo(w-9,G-6);c.lineTo(w,G);c.fill();
  c.fillStyle=p.c;c.fillRect(.7,G,w-1.400,BAS-G-.7);
  if(lampe){c.strokeStyle=TRAIT;c.lineWidth=1.600;c.beginPath();c.moveTo(m,h);c.lineTo(m,h+9);c.stroke();c.fillStyle=p.m;c.beginPath();c.moveTo(m-9,h+17);c.quadraticCurveTo(m-8,h+8,m,h+8);c.quadraticCurveTo(m+8,h+8,m+9,h+17);c.closePath();c.fill();c.fillStyle='#fff6d8';c.beginPath();c.arc(m,h+17,3.400,0,Math.PI);c.fill()}}

/* Le héros : un pion sans visage, sur deux jambes. Origine aux pieds, 30 de haut. */
function corps(c){c.beginPath();c.moveTo(-8.500,-8);c.lineTo(-8.500,-10.300);c.quadraticCurveTo(-8.500,-12,-6.600,-12.500);c.quadraticCurveTo(-3.600,-14.500,-3.200,-17.600);c.lineTo(-5.400,-18.100);c.lineTo(-5.400,-20);c.lineTo(-3.800,-20.300);
  c.arc(0,-24.300,5.600,2.320,.820);c.lineTo(5.400,-20);c.lineTo(5.400,-18.100);c.lineTo(3.200,-17.600);c.quadraticCurveTo(3.600,-14.500,6.600,-12.500);c.quadraticCurveTo(8.500,-12,8.500,-10.300);c.lineTo(8.500,-8);c.closePath()}
/* Une jambe : hanche, genou, pied. a = balancement, l = levée */
function jambe(c,x,a,l){const px=x+Math.sin(a)*7.500,py=-1.400-l,gx=x+Math.sin(a)*3.200+(l>1?2.400:.9),gy=-5.200-l*.5;c.beginPath();c.moveTo(x,-9);c.quadraticCurveTo(gx,gy,px,py);c.lineTo(px+2.700,py)}
const REPOS=[[-3.800,0,0],[3.300,0,0]];
function pas(w,go,air,vy){if(air)return vy<0?[[-3.800,-.75,1.600],[3.300,.7,3.600]]:[[-3.800,-.35,.4],[3.300,.55,1.800]];if(!go)return REPOS;
  return[[-3.300,Math.sin(w)*.85,Math.max(0,Math.cos(w))*3.200],[3,-Math.sin(w)*.85,Math.max(0,-Math.cos(w))*3.200]]}
function pion(c,x,y,o){o=o||{};const col=o.col||IVOIRE,tr=o.trait||TRAIT,J=o.j||REPOS;c.save();c.translate(x,y);if(o.inv)c.scale(1,-1);if(o.a)c.rotate(o.a);c.scale((o.f||1)*(o.sx||1),o.sy||1);
  c.lineCap='round';c.lineJoin='round';J.forEach(([X,a,l],i)=>{jambe(c,X,a,l);c.strokeStyle=tr;c.lineWidth=5.200;c.stroke();c.strokeStyle=i?col:(o.col2||'#bdb0a6');c.lineWidth=2.600;c.stroke()});
  c.translate(0,-(o.haut||0));corps(c);c.fillStyle=col;c.fill();c.save();c.clip();c.fillStyle=o.omb||OMBRE;c.beginPath();c.moveTo(1.400,-31);c.quadraticCurveTo(4.600,-24,1.400,-18);c.quadraticCurveTo(1,-13,3.500,-8);c.lineTo(12,-8);c.lineTo(12,-31);c.fill();c.fillRect(-10,-9.600,20,2);c.restore();
  corps(c);c.lineWidth=1.500;c.strokeStyle=tr;c.stroke();c.fillStyle=o.ecl||'rgba(255,255,255,.8)';c.beginPath();c.ellipse(-2.300,-26.600,1.500,1,-.6,0,TAU);c.fill();c.restore()}
const PION2={col:'#1c1e2b',col2:'#12131c',omb:'rgba(120,140,190,.22)',trait:'#cdd6ea',ecl:'rgba(205,214,234,.8)'};
/* Silhouette pleine du pion, jambes comprises : c'est la forme de la sortie */
function silhouette(c,fond,trait,e){c.lineCap='round';c.lineJoin='round';const J=()=>{for(const x of[-4.300,4.300]){c.beginPath();c.moveTo(x,-9);c.lineTo(x,-2.200);c.stroke()}};
  if(trait){c.strokeStyle=trait;c.lineWidth=4.400+e*2;J();corps(c);c.lineWidth=e*2;c.stroke()}c.strokeStyle=fond;c.lineWidth=4.400;J();corps(c);c.fillStyle=fond;c.fill()}
function perdu(c,s){c.save();c.translate(s.x+29,s.y+12.500);c.rotate(-Math.PI/2);c.scale(1.250,.98);pion(c,0,0,{col:'#c9bfae',j:[[-4.500,-.2,0],[4,.3,0]]});c.restore();c.strokeStyle=TRAIT;c.lineWidth=1;c.beginPath();c.moveTo(s.x+15,s.y+6);c.lineTo(s.x+18,s.y+11);c.lineTo(s.x+15,s.y+14);c.lineTo(s.x+18,s.y+19);c.stroke()}
function sortie(c,D,S,t,fuit){const abs=D.set>=0&&D.set!==S.flip,p=PAL[chapitre(S.n)];c.save();c.translate(D.x+D.w/2,D.y+(D.inv?0:D.h));if(D.inv)c.scale(1,-1);if(fuit)c.rotate(Math.sin(t*36)*.06);
  const mord=D.k==='faux'&&D.mord,al=D.k==='faux'?.62+.38*Math.sin(t*9)*Math.sin(t*23):1;
  if(D.open&&!abs&&!mord){const g=c.createRadialGradient(0,-20,4,0,-20,44);g.addColorStop(0,`rgba(255,248,214,${.5*al})`);g.addColorStop(1,'rgba(255,248,214,0)');c.fillStyle=g;c.fillRect(-44,-64,88,S.so.some(s=>s.on&&s.w>30&&s.x<=D.x+4&&s.x+s.w>=D.x+D.w-4&&Math.abs(s.y-D.y-D.h)<3)?64:88)}
  c.scale(1.380,1.380);
  if(abs){c.setLineDash([3,2.600]);c.lineWidth=1.100;c.strokeStyle=D.set?BLEU:ROUGE;corps(c);c.stroke();c.beginPath();for(const x of[-4.300,4.300]){c.moveTo(x,-8);c.lineTo(x,0)}c.stroke();c.setLineDash([])}
  else if(!D.open){silhouette(c,p.c,p.t,1);c.strokeStyle=p.t;c.lineWidth=1.300;c.beginPath();c.arc(0,-13.600,2,Math.PI,0);c.stroke();c.fillStyle=p.t;rr(c,-3.200,-13.600,6.400,5,1);c.fill()}
  else if(mord){silhouette(c,'#3a0d12',ROUGE,1.300);c.fillStyle='#fff';for(let i=0;i<4;i++){c.beginPath();c.moveTo(-5+i*2.600,-27);c.lineTo(-3.700+i*2.600,-22);c.lineTo(-2.400+i*2.600,-27);c.fill();c.beginPath();c.moveTo(-5+i*2.600,-10);c.lineTo(-3.700+i*2.600,-15);c.lineTo(-2.400+i*2.600,-10);c.fill()}}
  else{silhouette(c,'#fffbea',D.set===1?BLEU:p.m,1.300);if(al<1){c.globalAlpha=(1-al)*.6;silhouette(c,p.b)}}
  c.restore()}
/* Recto (rayures rouges) et verso (pois bleus), lisibles sans les couleurs */
function face(c,set,x,y,w,h,on){const col=set?'#2f6fcb':'#cf4439';
  if(!on){c.setLineDash([5,4]);c.lineWidth=1.500;c.strokeStyle=set?BLEU:ROUGE;rr(c,x+1,y+1,w-2,h-2,2);c.stroke();c.setLineDash([]);return}
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+2,y+4,w,h);rr(c,x,y,w,h,2);c.fillStyle=col;c.fill();c.save();c.clip();c.fillStyle='rgba(255,255,255,.3)';
  if(set){for(let Y=y+6;Y<y+h+6;Y+=11)for(let X=x+6;X<x+w+6;X+=11){c.beginPath();c.arc(X,Y,2,0,TAU);c.fill()}}
  else for(let i=-h;i<w;i+=13){c.beginPath();c.moveTo(x+i,y+h);c.lineTo(x+i+6,y+h);c.lineTo(x+i+6+h,y);c.lineTo(x+i+h,y);c.fill()}
  c.restore();rr(c,x,y,w,h,2);c.lineWidth=1.500;c.strokeStyle=IVOIRE;c.stroke()}
function sol(c,x,y,w,a){const p=PAL[a];c.fillStyle=p.m;c.fillRect(x-.6,y,w+1.200,BAS+4-y);c.fillStyle=p.t;c.fillRect(x-.6,y,w+1.200,3)}
function blocArt(c,s,a){const p=PAL[a];c.fillStyle=p.m;c.fillRect(s.x,s.y,s.w,s.h+.6);c.fillStyle=p.t;c.fillRect(s.x,s.y,s.w,s.w>20?3:2)}
function etagere(c,s,a){const{x,y,w,h}=s,p=PAL[a];
  if(s.ax||s.ay){c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(s.bx-s.ax+10,y+h+4);c.lineTo(s.bx+s.ax+w-10,y+h+4);c.stroke()}
  c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x+3,y+h,w,6);c.fillStyle=p.m;for(const X of[x+7,x+w-13]){c.beginPath();c.moveTo(X,y+h);c.lineTo(X+6,y+h);c.lineTo(X+6,y+h+9);c.closePath();c.fill()}
  c.fillRect(x,y,w,h);c.fillStyle=p.t;c.fillRect(x,y,w,3)}
function clous(c,q,col,Y){const n=Math.max(2,Math.round(q.w/9.500)),s=q.w/n,l=21*q.up;c.save();c.translate(q.x,Y===undefined?q.y:Y);if(q.dir<0)c.scale(1,-1);
  for(let i=0;i<n;i++){const X=(i+.5)*s,L=l*(.9+hash(i)*.16),f=()=>{c.beginPath();c.moveTo(X-2.500,0);c.lineTo(X-1.900,-L*.62);c.lineTo(X,-L);c.lineTo(X+1.900,-L*.62);c.lineTo(X+2.500,0)};f();c.closePath();c.fillStyle=col||'#e9edf1';c.fill();c.fillStyle='rgba(20,15,40,.38)';c.fillRect(X+.3,-L*.62,1.700,L*.62);f();c.lineWidth=1;c.strokeStyle=TRAIT;c.stroke()}c.restore()}
function deArt(c,x,y,n,fil,haut){if(fil){c.strokeStyle=TRAIT;c.lineWidth=1.500;c.beginPath();c.moveTo(x+15,haut);c.lineTo(x+15,y+2);c.stroke()}
  rr(c,x+.8,y+.8,28.400,28.400,5);c.fillStyle=IVOIRE;c.fill();c.save();c.clip();c.fillStyle=OMBRE;c.fillRect(x+24,y,8,32);c.fillRect(x,y+25,32,6);c.restore();c.lineWidth=1.600;c.strokeStyle=TRAIT;c.stroke();
  c.fillStyle='#c23b32';const P={1:[[0,0]],3:[[-1,-1],[0,0],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n]||[[0,0]];for(const[a,b]of P){c.beginPath();c.arc(x+13.500+a*7,y+14+b*7,n===1?4.200:2.500,0,TAU);c.fill()}}
function dardArt(c,q){c.save();c.translate(q.x+(q.vx>0?q.w:0),q.y+q.h/2);if(q.vx>0)c.scale(-1,1);c.strokeStyle=TRAIT;c.lineWidth=1.100;c.fillStyle='#e9edf1';c.beginPath();c.moveTo(-1,0);c.lineTo(10,-1.500);c.lineTo(10,1.500);c.closePath();c.fill();c.stroke();rr(c,9,-3.200,12,6.400,2.500);c.fillStyle='#8a8f9e';c.fill();c.stroke();
  c.fillStyle=ROUGE;for(const s of[-1,1]){c.beginPath();c.moveTo(20,0);c.lineTo(25,s*8);c.lineTo(34,s*8);c.lineTo(30,0);c.closePath();c.fill();c.stroke()}c.restore()}
function ampoule(c,q){c.save();c.translate(q.x,q.y);c.rotate(q.rot||0);const r=q.r;c.fillStyle='#8a8f9e';rr(c,-7,-r-7,14,11,2.500);c.fill();c.lineWidth=1.300;c.strokeStyle=TRAIT;c.stroke();c.beginPath();c.moveTo(-7,-r-3);c.lineTo(7,-r-1.500);c.stroke();
  c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#fff3bd';c.fill();c.lineWidth=1.600;c.strokeStyle='#fffdf2';c.stroke();c.strokeStyle='#d58a2e';c.lineWidth=1.800;c.lineJoin='round';c.beginPath();c.moveTo(-5,-r+3);c.lineTo(-7,2);c.lineTo(-3,-4);c.lineTo(0,2);c.lineTo(3,-4);c.lineTo(7,2);c.lineTo(5,-r+3);c.stroke();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.ellipse(-10,-7,2.600,5.500,.7,0,TAU);c.fill();c.restore()}
function hachures(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=TRAIT;c.fillRect(x,y,w,h);c.strokeStyle=ROUGE;c.lineWidth=5;c.beginPath();for(let i=-h-10;i<w+h+10;i+=12){c.moveTo(x+i,y+h+3);c.lineTo(x+i+h+6,y-3)}c.stroke();c.restore()}
function cloisonArt(c,s,a){const p=PAL[a];c.fillStyle=p.m;c.fillRect(s.x,s.y,s.w,s.h);c.fillStyle=p.t;c.fillRect(s.x,s.y,1.800,s.h);c.fillRect(s.x+s.w-1.800,s.y,1.800,s.h);hachures(c,s.x,s.y+s.h-9,s.w,9)}
function boutonArt(c,q){c.fillStyle=TRAIT;rr(c,q.x-3,G-2,q.w+6,4,1.500);c.fill();c.fillStyle=q.dn?'#ffe28a':'#f0c04a';rr(c,q.x,G-(q.dn?3:7),q.w,q.dn?3:6,[4,4,0,0]);c.fill();c.lineWidth=1.200;c.strokeStyle=TRAIT;c.stroke()}
function cordon(c,x,h,t){const o=Math.sin(t*2.200)*2;c.strokeStyle=IVOIRE;c.lineWidth=1.500;c.beginPath();c.moveTo(x,h);c.lineTo(x+o,G-66);c.stroke();c.fillStyle=ROUGE;c.beginPath();c.arc(x+o,G-60,6.500,0,TAU);c.fill();c.lineWidth=1.400;c.stroke()}
/* Rayon qui inverse la pesanteur */
function rayon(c,q,h,t,a){c.globalAlpha=q.fini?.18:1;c.strokeStyle=PAL[a].t;c.lineWidth=1.500;c.setLineDash([6,5]);c.lineDashOffset=-t*26;c.beginPath();c.moveTo(q.x,h);c.lineTo(q.x,G);c.stroke();c.setLineDash([]);c.lineDashOffset=0;c.fillStyle=PAL[a].m;c.beginPath();c.arc(q.x,(h+G)/2,11,0,TAU);c.fill();c.stroke();
  c.fillStyle='#fff6d8';const y=(h+G)/2;for(const s of[-1,1]){c.beginPath();c.moveTo(q.x-4.500,y+s*2);c.lineTo(q.x+4.500,y+s*2);c.lineTo(q.x,y+s*7.500);c.fill()}c.globalAlpha=1}
/* Un mot est un objet : il se lit, puis il agit */
function motArt(c,s,rt){const vide=s.txt==='VIDE',e=s.hit&&rt-s.hit<.2?5:0,y=s.y+e;if(vide){c.setLineDash([4,3]);c.lineWidth=1.200;c.strokeStyle=IVOIRE;rr(c,s.x+.6,y+.6,s.w-1.200,s.h-1.200,3);c.stroke();c.setLineDash([])}
  else{c.fillStyle='rgba(0,0,0,.3)';c.fillRect(s.x+2,y+4,s.w,s.h);rr(c,s.x,y,s.w,s.h,3);c.fillStyle=IVOIRE;c.fill();c.lineWidth=1.400;c.strokeStyle=TRAIT;c.stroke()}
  let z=15;do{c.font=`700 ${z}px Figtree,"Arial Narrow",sans-serif`;z-=.5}while(c.measureText(s.txt).width>s.w-7&&z>7);c.textAlign='center';c.textBaseline='middle';c.fillStyle=vide?IVOIRE:TRAIT;c.fillText(s.txt,s.x+s.w/2,y+s.h/2+1);c.textBaseline='alphabetic'}
function allumette(c,x,y,t){c.strokeStyle='#d9b98a';c.lineWidth=2.400;c.lineCap='round';c.beginPath();c.moveTo(x-3,y+9);c.lineTo(x+1,y-2);c.stroke();c.fillStyle='#ffb347';c.beginPath();c.moveTo(x-3.500,y-3);c.quadraticCurveTo(x-3,y-9,x+1.500+Math.sin(t*9)*1.200,y-14);c.quadraticCurveTo(x+6,y-7,x+4.500,y-2);c.quadraticCurveTo(x+1,y+2,x-3.500,y-3);c.fill();c.fillStyle='#fff6d8';c.beginPath();c.arc(x+1,y-4,2,0,TAU);c.fill()}
/* L'horloge des pas : la cloison s'ouvre à trois heures */
function horloge(c,x,y,t){const a=-Math.PI/2+Math.min(1.200,t/2.250)*Math.PI/2;c.fillStyle=IVOIRE;c.beginPath();c.arc(x,y,21,0,TAU);c.fill();c.lineWidth=2;c.strokeStyle=TRAIT;c.stroke();c.fillStyle=t>2.250?'#4c9a6a':ROUGE;c.beginPath();c.arc(x+15.500,y,3,0,TAU);c.fill();c.fillStyle=TRAIT;for(const[X,Y]of[[0,-16],[0,16],[-16,0]]){c.beginPath();c.arc(x+X,y+Y,1.500,0,TAU);c.fill()}c.lineWidth=2.400;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*13,y+Math.sin(a)*13);c.stroke()}
/* La dernière pièce se fissure à chaque cordon tiré */
function fissures(c,n,a,l,h){c.strokeStyle='#fff3cf';c.lineCap='round';for(let i=0;i<n*3;i++){let X=a+hash(i+2)*l,Y=h;c.lineWidth=1.700-i*.06;c.beginPath();c.moveTo(X,Y);for(let k=0;k<3+n*2;k++){X+=(hash(i*9+k)-.5)*28;Y+=8+hash(i*5+k)*11;c.lineTo(X,Y)}c.stroke()}}
