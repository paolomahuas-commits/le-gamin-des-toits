/* Pièce piégée : dessins. Tout est dessiné en code, en coordonnées de pièce ; la lumière tombe du plafond. */
const TAU=Math.PI*2,ROUGE='#e2574c',BLEU='#5aa2f0',IVOIRE='#efe6d3',TRAIT='#17101c';
/* Une teinte par acte : masse des murs, fond, fond éclairé, arête du sol, creux */
const PAL=[
 {m:'#0f2422',b:'#2a5650',h:'#40776e',t:'#9fcabc',c:'#071413'},
 {m:'#0f1d30',b:'#28466d',h:'#3c628f',t:'#a5c6e6',c:'#070f1b'},
 {m:'#202427',b:'#555d62',h:'#737c81',t:'#d3d9da',c:'#0f1214'},
 {m:'#0a0b16',b:'#2b2b52',h:'#40406f',t:'#b3b3dc',c:'#040409'},
 {m:'#240f19',b:'#63293b',h:'#823d51',t:'#e0b0bc',c:'#12060c'}];
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const hash=n=>{const v=Math.sin(n*127.1)*43758.5;return v-Math.floor(v)};
/* La pièce vide, close de tous côtés */
function piece(c,a,h,lampe){
  const p=PAL[a];c.fillStyle=p.m;c.fillRect(-50,-50,W+100,H+100);
  c.fillStyle=p.b;c.fillRect(X0,h,X1-X0,G-h);
  if(lampe){const g=c.createRadialGradient(480,h+10,20,480,h+70,470);g.addColorStop(0,p.h);g.addColorStop(1,p.b);c.fillStyle=g;c.fillRect(X0,h,X1-X0,G-h)}
  // détails du mur du fond : ce que d'autres ont laissé
  c.strokeStyle='rgba(255,255,255,.13)';c.fillStyle='rgba(255,255,255,.07)';c.lineWidth=2;c.lineCap='round';
  if(a===0){rr(c,590,Math.max(h+34,G-128),74,56,2);c.fill();c.beginPath();c.moveTo(240,h);c.lineTo(252,h+26);c.lineTo(243,h+44);c.lineTo(258,h+70);c.stroke()}
  if(a===1)for(const x of[300,600]){rr(c,x,Math.max(h+30,G-150),58,78,29);c.stroke()}
  if(a===2){c.save();c.beginPath();c.rect(X0,h,X1-X0,G-h);c.clip();c.fillStyle='rgba(0,0,0,.09)';c.beginPath();c.moveTo(X0,G);c.lineTo(X1,h);c.lineTo(X1,G);c.fill();c.restore()}
  if(a===3){rr(c,430,Math.max(h+26,G-160),100,74,2);c.stroke();c.beginPath();for(let y=0;y<4;y++){const Y=Math.max(h+26,G-160)+y*18.500;c.moveTo(430,Y);c.lineTo(530,Y);for(let x=0;x<3;x++){c.moveTo(446+x*34+(y%2)*16,Y);c.lineTo(446+x*34+(y%2)*16,Y+18.500)}}c.stroke()}
  if(a===4)for(let g=0;g<7;g++){const x=130+g*30+(g>3?430:0),y=G-96-hash(g)*20;c.beginPath();for(let i=0;i<4;i++){c.moveTo(x+i*5,y);c.lineTo(x+i*5+1,y+18)}c.moveTo(x-3,y+15);c.lineTo(x+20,y+3);c.stroke()}
  // épaisseur : plafond, côtés, plinthe
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.moveTo(X0,h);c.lineTo(X1,h);c.lineTo(X1-14,h+12);c.lineTo(X0+14,h+12);c.fill();
  c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.moveTo(X0,h);c.lineTo(X0+14,h+12);c.lineTo(X0+14,G-9);c.lineTo(X0,G);c.fill();c.beginPath();c.moveTo(X1,h);c.lineTo(X1-14,h+12);c.lineTo(X1-14,G-9);c.lineTo(X1,G);c.fill();
  c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.moveTo(X0,G);c.lineTo(X0+14,G-9);c.lineTo(X1-14,G-9);c.lineTo(X1,G);c.fill();
  c.fillStyle=p.c;c.fillRect(X0+1,G,X1-X0-2,59);
  if(lampe){c.strokeStyle=TRAIT;c.lineWidth=2.500;c.beginPath();c.moveTo(480,h);c.lineTo(480,h+16);c.stroke();c.fillStyle=p.m;c.beginPath();c.moveTo(466,h+28);c.quadraticCurveTo(468,h+14,480,h+14);c.quadraticCurveTo(492,h+14,494,h+28);c.closePath();c.fill();c.fillStyle='#fff6d8';c.beginPath();c.arc(480,h+28,5,0,Math.PI);c.fill()}}
/* Le héros : un pion, sans visage. Origine en bas au centre, 30 de haut, 22 de large. */
function formePion(c){c.beginPath();c.moveTo(-11,0);c.lineTo(-11,-3);c.quadraticCurveTo(-11,-5.500,-8.500,-6);c.quadraticCurveTo(-4.200,-9.500,-3.800,-16);c.lineTo(-6.200,-16.500);c.lineTo(-6.200,-18.500);c.lineTo(-4.300,-19);
  c.arc(0,-23.600,6.300,2.320,.820);c.lineTo(6.200,-18.500);c.lineTo(6.200,-16.500);c.lineTo(3.800,-16);c.quadraticCurveTo(4.200,-9.500,8.500,-6);c.quadraticCurveTo(11,-5.500,11,-3);c.lineTo(11,0);c.closePath()}
function pion(c,x,y,o){o=o||{};c.save();c.translate(x,y-(o.haut||0));if(o.a)c.rotate(o.a);c.scale((o.f||1)*(o.sx||1),o.sy||1);
  formePion(c);c.fillStyle=o.col||IVOIRE;c.fill();c.save();c.clip();c.fillStyle=o.omb||'rgba(74,58,88,.3)';c.beginPath();c.moveTo(1.500,-32);c.quadraticCurveTo(5,-24,1.500,-17);c.quadraticCurveTo(1,-8,4,0);c.lineTo(14,0);c.lineTo(14,-32);c.fill();c.fillStyle=o.omb||'rgba(74,58,88,.3)';c.fillRect(-12,-2.200,24,3);c.restore();
  formePion(c);c.lineWidth=o.lw||1.700;c.lineJoin='round';c.strokeStyle=o.trait||TRAIT;c.stroke();c.fillStyle=o.ecl||'rgba(255,255,255,.75)';c.beginPath();c.ellipse(-2.600,-26,1.800,1.200,-.6,0,TAU);c.fill();c.restore()}
const PION2={col:'#1c1e2b',omb:'rgba(120,140,190,.22)',trait:'#cdd6ea',ecl:'rgba(205,214,234,.8)'};
function perdu(c,s){c.save();c.translate(s.x+30,s.y+13);c.rotate(-Math.PI/2);c.scale(1.160,1);pion(c,0,0,{col:'#c6bcab'});c.strokeStyle=TRAIT;c.lineWidth=1.200;c.beginPath();c.moveTo(-6,-6);c.lineTo(-1,-9);c.lineTo(-2,-13);c.lineTo(3,-15);c.stroke();c.restore()}
/* La sortie : une ouverture à la forme exacte du pion */
function sortie(c,D,S,t,fuit){const abs=D.set>=0&&D.set!==S.flip,p=PAL[LV[S.n].a];c.save();c.translate(D.x+D.w/2,D.y+D.h);if(fuit)c.rotate(Math.sin(t*36)*.05);
  if(D.open&&!abs){c.save();const g=c.createRadialGradient(0,-26,6,0,-26,66);g.addColorStop(0,'rgba(255,248,214,.5)');g.addColorStop(1,'rgba(255,248,214,0)');c.fillStyle=g;c.fillRect(-66,-92,132,92);c.restore()}
  c.scale(1.720,1.720);formePion(c);
  if(abs){c.setLineDash([3.500,3]);c.lineWidth=1.200;c.strokeStyle=D.set?BLEU:ROUGE;c.stroke();c.setLineDash([])}
  else{c.fillStyle=D.open?'#fffbea':p.c;c.fill();c.lineWidth=2.600;c.strokeStyle=D.set===1?BLEU:p.m;c.stroke();
    if(!D.open){c.lineWidth=1.200;c.strokeStyle=p.t;c.stroke();c.fillStyle=p.t;for(const y of[-24,-13]){c.fillRect(-9,y,18,2.200)}}}
  c.restore()}
/* Recto (rayures rouges) et verso (pois bleus), lisibles sans les couleurs */
function face(c,set,x,y,w,h,on){const col=set?'#2f6fcb':'#cf4439';
  if(!on){c.setLineDash([7,6]);c.lineWidth=2;c.strokeStyle=set?BLEU:ROUGE;rr(c,x+1,y+1,w-2,h-2,2);c.stroke();c.setLineDash([]);return}
  rr(c,x+3,y+6,w,h,2);c.fillStyle='rgba(0,0,0,.25)';c.fill();rr(c,x,y,w,h,2);c.fillStyle=col;c.fill();c.save();c.clip();c.fillStyle='rgba(255,255,255,.3)';
  if(set){for(let Y=y+8;Y<y+h+8;Y+=16)for(let X=x+8;X<x+w+8;X+=16){c.beginPath();c.arc(X,Y,2.800,0,TAU);c.fill()}}
  else for(let i=-h;i<w;i+=18){c.beginPath();c.moveTo(x+i,y+h);c.lineTo(x+i+8,y+h);c.lineTo(x+i+8+h,y);c.lineTo(x+i+h,y);c.fill()}
  c.restore();rr(c,x,y,w,h,2);c.lineWidth=2;c.strokeStyle=IVOIRE;c.stroke()}
function sol(c,x,y,w,h,a){const p=PAL[a];c.fillStyle=p.m;c.fillRect(x-.7,y,w+1.4,h+3);c.fillStyle=p.t;c.fillRect(x-.7,y,w+1.4,4)}
/* Étagère fixée au mur ; les mobiles glissent sur un rail */
function etagere(c,s,a){const{x,y,w,h}=s,p=PAL[a];
  if(s.ax||s.ay){c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=5;c.lineCap='round';c.beginPath();if(s.ax){c.moveTo(s.bx-34+14,y+h+6);c.lineTo(s.bx+34+w-14,y+h+6)}else{c.moveTo(x+w/2,s.by-26);c.lineTo(x+w/2,s.by+52)}c.stroke()}
  c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x+4,y+h,w,9);c.fillStyle=p.m;for(const X of[x+10,x+w-18]){c.beginPath();c.moveTo(X,y+h);c.lineTo(X+8,y+h);c.lineTo(X+8,y+h+12);c.closePath();c.fill()}
  c.fillStyle=p.m;c.fillRect(x,y,w,h);c.fillStyle=p.t;c.fillRect(x,y,w,4)}
function clous(c,q,col){const n=Math.max(2,Math.round(q.w/12)),s=q.w/n,l=24*q.up;for(let i=0;i<n;i++){const X=q.x+(i+.5)*s,l2=l*(.9+hash(i)*.16);c.beginPath();c.moveTo(X-3,q.y);c.lineTo(X-2.200,q.y-l2*.62);c.lineTo(X,q.y-l2);c.lineTo(X+2.200,q.y-l2*.62);c.lineTo(X+3,q.y);c.closePath();c.fillStyle=col||'#e9edf1';c.fill();c.fillStyle='rgba(20,15,40,.38)';c.fillRect(X+.4,q.y-l2*.62,2,l2*.62);
  c.beginPath();c.moveTo(X-3,q.y);c.lineTo(X-2.200,q.y-l2*.62);c.lineTo(X,q.y-l2);c.lineTo(X+2.200,q.y-l2*.62);c.lineTo(X+3,q.y);c.lineWidth=1.200;c.strokeStyle=TRAIT;c.stroke()}}
/* Un dé : il tombe, puis sert de marche */
function deArt(c,x,y,n,fil,haut){if(fil){c.strokeStyle=TRAIT;c.lineWidth=2;c.beginPath();c.moveTo(x+17,haut);c.lineTo(x+17,y+2);c.stroke()}
  rr(c,x+1,y+1,32,33,6);c.fillStyle=IVOIRE;c.fill();c.save();c.clip();c.fillStyle='rgba(74,58,88,.28)';c.fillRect(x+27,y,8,36);c.fillRect(x,y+29,34,6);c.restore();c.lineWidth=2;c.strokeStyle=TRAIT;c.stroke();
  c.fillStyle='#c23b32';const P={1:[[0,0]],3:[[-1,-1],[0,0],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[n]||[[0,0]];for(const[a,b]of P){c.beginPath();c.arc(x+15.500+a*8,y+16+b*8,n===1?5:3,0,TAU);c.fill()}}
function dard(c,q){const x=q.x,y=q.y+q.h/2;c.strokeStyle=TRAIT;c.lineWidth=1.400;c.fillStyle='#e9edf1';c.beginPath();c.moveTo(x-2,y);c.lineTo(x+13,y-1.800);c.lineTo(x+13,y+1.800);c.closePath();c.fill();c.stroke();rr(c,x+12,y-4,14,8,3);c.fillStyle='#8a8f9e';c.fill();c.stroke();
  c.fillStyle='#e2574c';for(const s of[-1,1]){c.beginPath();c.moveTo(x+25,y);c.lineTo(x+31,y+s*10);c.lineTo(x+41,y+s*10);c.lineTo(x+37,y);c.closePath();c.fill();c.stroke()}}
function ampoule(c,q){c.save();c.translate(q.x,q.y);c.rotate(q.rot||0);const r=q.r;c.fillStyle='#8a8f9e';rr(c,-9,-r-9,18,14,3);c.fill();c.lineWidth=1.600;c.strokeStyle=TRAIT;c.stroke();c.beginPath();c.moveTo(-9,-r-4);c.lineTo(9,-r-2);c.moveTo(-9,-r+1);c.lineTo(9,-r+3);c.stroke();
  c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#fff3bd';c.fill();c.lineWidth=2;c.strokeStyle='#fffdf2';c.stroke();c.strokeStyle='#d58a2e';c.lineWidth=2.200;c.lineJoin='round';c.beginPath();c.moveTo(-6,-r+3);c.lineTo(-9,2);c.lineTo(-4,-5);c.lineTo(0,3);c.lineTo(4,-5);c.lineTo(9,2);c.lineTo(6,-r+3);c.stroke();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.ellipse(-13,-9,3.500,7,.7,0,TAU);c.fill();c.restore()}
function cloisonArt(c,s,a){const p=PAL[a];c.fillStyle=p.m;c.fillRect(s.x,s.y,s.w,s.h);c.fillStyle=p.t;c.fillRect(s.x,s.y,2.500,s.h);c.fillRect(s.x+s.w-2.500,s.y,2.500,s.h);c.save();c.beginPath();c.rect(s.x,s.y+s.h-24,s.w,24);c.clip();c.strokeStyle=ROUGE;c.lineWidth=6;c.beginPath();for(let i=-2;i<5;i++){c.moveTo(s.x-4,s.y+s.h-24+i*13);c.lineTo(s.x+s.w+4,s.y+s.h-24+i*13-18)}c.stroke();c.restore()}
function bouton(c,q){c.fillStyle=TRAIT;rr(c,q.x-4,G-3,q.w+8,5,2);c.fill();c.fillStyle=q.dn?'#ffe28a':'#f0c04a';rr(c,q.x,G-(q.dn?4:9),q.w,q.dn?4:8,[5,5,0,0]);c.fill();c.lineWidth=1.500;c.strokeStyle=TRAIT;c.stroke()}
function cordon(c,x,h,t){const o=Math.sin(t*2.200)*3;c.strokeStyle=IVOIRE;c.lineWidth=2;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+o*.3,(h+330)/2,x+o,322);c.stroke();c.fillStyle=ROUGE;c.beginPath();c.arc(x+o,330,9,0,TAU);c.fill();c.lineWidth=1.700;c.strokeStyle=IVOIRE;c.stroke()}
/* La dernière pièce se fissure à chaque cordon tiré */
function fissures(c,n,a,l){a=a||150;l=l||660;c.strokeStyle='#fff3cf';c.lineCap='round';for(let i=0;i<n*3;i++){const x=a+hash(i+2)*l;let X=x,Y=56;c.lineWidth=2.600-i*.1;c.beginPath();c.moveTo(X,Y);for(let k=0;k<4+n*2;k++){X+=(hash(i*9+k)-.5)*44;Y+=12+hash(i*5+k)*18;c.lineTo(X,Y)}c.stroke()}}
