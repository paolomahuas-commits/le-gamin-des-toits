/* Théâtre Traquenard : dessins. Tout est dessiné en code, en coordonnées de scène 960 x 540, lumière venant du haut à gauche. */
const TAU=Math.PI*2,ROUGE='#e0473c',BLEU='#2f73d8',ENCRE='#2a0710';
const PALF=[['#dba263','#a8683a','#8a5230'],['#d8a878','#9c6a4e','#7f523d'],['#c9b08c','#8f7558','#735c44'],['#8a7ea8','#554a78','#443a63'],['#b98a5e','#7a4f35','#623e2a']];
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const hash=n=>{const v=Math.sin(n*127.1)*43758.5;return v-Math.floor(v)};
/* Forme en carton découpé : ombre portée, aplat, tranche claire */
function cut(c,path,fill,o){o=o||{};c.save();c.translate(o.sx||6,o.sy||8);c.beginPath();path(c);c.fillStyle='rgba(20,5,15,.2)';c.fill();c.restore();
  c.beginPath();path(c);c.fillStyle=fill;c.fill();c.lineWidth=o.lw||3;c.lineJoin='round';c.strokeStyle=o.edge||'rgba(255,250,235,.75)';c.stroke()}
function sky(c,a,b){const g=c.createLinearGradient(0,50,0,G);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)}
const str=(c,x,y)=>{c.beginPath();c.moveTo(x,0);c.lineTo(x,y);c.lineWidth=1.5;c.strokeStyle='rgba(40,15,25,.45)';c.stroke()};
const BACK=[
c=>{sky(c,'#a9ddd3','#f6f0c0');str(c,250,120);cut(c,p=>p.arc(250,150,42,0,TAU),'#ffcf5c');
  cut(c,p=>{p.moveTo(-10,420);p.lineTo(-10,300);p.quadraticCurveTo(160,210,340,300);p.quadraticCurveTo(560,200,740,290);p.quadraticCurveTo(860,240,980,300);p.lineTo(980,420)},'#a6cf9a');
  cut(c,p=>{p.moveTo(-10,420);p.lineTo(-10,350);p.quadraticCurveTo(220,290,430,352);p.quadraticCurveTo(650,300,980,350);p.lineTo(980,420)},'#6fb184');
  const tree=(x,s,f,g)=>{cut(c,p=>{p.moveTo(x-9*s,410);p.lineTo(x-6*s,300);p.lineTo(x+6*s,300);p.lineTo(x+10*s,410)},'#8c5a3c');
    cut(c,p=>{for(let i=0;i<=7;i++){const a=i/7*TAU,r=46*s,X=x+Math.cos(a)*r*.62,Y=270-60*(s-1)+Math.sin(a)*r*.7;p.moveTo(X+r*.55,Y);p.arc(X,Y,r*.55,0,TAU)}},f,{edge:'rgba(0,0,0,0)'});
    c.fillStyle=g;for(const[a,b,r]of[[-18,-22,17],[14,-34,12],[-2,6,14]]){c.beginPath();c.arc(x+a*s,270-60*(s-1)+b*s,r*s,0,TAU);c.fill()}};
  tree(120,1.15,'#2f8a6b','#4aa583');tree(385,.85,'#3c9a72','#5bb58c');tree(655,1.25,'#27795f','#419a7b');tree(880,.95,'#3c9a72','#5bb58c');
  for(const x of[230,520,770])cut(c,p=>{p.moveTo(x-46,410);p.quadraticCurveTo(x-42,368,x-16,378);p.quadraticCurveTo(x,350,x+20,376);p.quadraticCurveTo(x+48,370,x+48,410)},'#1f6a55')},
c=>{sky(c,'#ffd8a6','#ff9a83');cut(c,p=>p.arc(690,262,92,0,TAU),'#fff0c2');cut(c,p=>p.arc(690,262,66,0,TAU),'#ffd66e',{sx:0,sy:0,lw:1});
  for(const[x,y]of[[180,130],[250,108],[430,150]]){str(c,x,y);cut(c,p=>{p.moveTo(x-26,y-10);p.quadraticCurveTo(x-10,y-14,x,y+4);p.quadraticCurveTo(x+10,y-14,x+26,y-10);p.quadraticCurveTo(x+10,y,x,y+14);p.quadraticCurveTo(x-10,y,x-26,y-10)},'#fffaf0')}
  cut(c,p=>{p.moveTo(250,300);p.lineTo(250,170);p.quadraticCurveTo(340,220,344,292)},'#fff3dc');cut(c,p=>{p.moveTo(240,300);p.lineTo(240,196);p.quadraticCurveTo(190,240,180,292)},'#f2c9a0');
  cut(c,p=>{p.moveTo(160,304);p.lineTo(356,304);p.quadraticCurveTo(336,356,300,356);p.lineTo(204,356);p.quadraticCurveTo(170,344,160,304)},'#9a3b3f');
  const wv=(y,col,o,s)=>cut(c,p=>{p.moveTo(-60,430);p.lineTo(-60,y);for(let x=-60+o;x<1040;x+=s){p.quadraticCurveTo(x+s*.18,y-34,x+s*.62,y-24);p.quadraticCurveTo(x+s*.4,y-10,x+s,y)}p.lineTo(1040,430)},col);
  wv(334,'#3fa7ab',0,120);wv(362,'#22808f',-50,140);wv(392,'#175f78',-20,110)},
c=>{sky(c,'#efe3c6','#bcd3cd');cut(c,p=>{p.moveTo(-10,420);p.lineTo(-10,330);p.lineTo(170,230);p.lineTo(330,330);p.lineTo(560,210);p.lineTo(800,330);p.lineTo(980,250);p.lineTo(980,420)},'#a9bdb4');
  const tw=(x,w,y,col,ro)=>{cut(c,p=>{p.moveTo(x,420);p.lineTo(x,y);const n=5,s=w/n;for(let i=0;i<n;i++){const X=x+i*s;p.lineTo(X,y-(i%2?0:14));p.lineTo(X+s,y-(i%2?0:14))}p.lineTo(x+w,420)},col);
    if(ro)cut(c,p=>{p.moveTo(x-10,y-12);p.lineTo(x+w/2,y-92);p.lineTo(x+w+10,y-12);p.closePath()},ro);
    c.fillStyle='rgba(30,30,45,.55)';for(let Y=y+26;Y<380;Y+=62){rr(c,x+w/2-8,Y,16,28,[8,8,0,0]);c.fill()}
    c.fillStyle='rgba(20,25,40,.14)';c.fillRect(x+w*.66,y,w*.34,420-y)};
  tw(250,460,300,'#6f8290');tw(210,96,214,'#7f93a0','#b4483f');tw(654,96,196,'#7f93a0','#3a68a8');tw(420,120,232,'#8ea2ac');tw(70,70,282,'#8ea2ac','#3a68a8');tw(836,70,270,'#8ea2ac','#b4483f');
  c.fillStyle='#3a2a33';rr(c,440,320,80,90,[40,40,0,0]);c.fill()},
c=>{sky(c,'#0f1a40','#35508f');for(let i=0;i<20;i++){const x=70+hash(i)*820,y=80+hash(i+40)*170,r=5+hash(i+9)*7;str(c,x,y);cut(c,p=>{for(let k=0;k<10;k++){const a=k/10*TAU-1.57,q=k%2?r*.45:r;p.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}p.closePath()},'#ffe9a0',{sx:2,sy:3,lw:1})}
  for(const[x,y,s]of[[170,240,1.1],[520,200,.8],[800,250,1.2]])cut(c,p=>{p.moveTo(x-70*s,y);p.quadraticCurveTo(x-74*s,y-30*s,x-36*s,y-28*s);p.quadraticCurveTo(x-10*s,y-62*s,x+22*s,y-32*s);p.quadraticCurveTo(x+66*s,y-38*s,x+66*s,y);p.closePath()},'#5a74b4',{edge:'rgba(210,225,255,.5)'});
  let x=-10;for(let i=0;x<970;i++){const w=60+hash(i+3)*60,h=60+hash(i+7)*80,X=x;cut(c,p=>{p.moveTo(X,420);p.lineTo(X,410-h);p.lineTo(X+w/2,410-h-26-hash(i)*22);p.lineTo(X+w,410-h);p.lineTo(X+w,420)},i%2?'#1c2c60':'#24387299',{edge:'rgba(160,185,240,.35)'});
    if(i%3)for(const q of[.3,.62]){c.fillStyle=hash(i+q)>.45?'#ffd873':'#121d46';c.fillRect(X+w*q-6,430-h,12,16)}x+=w-4}},
c=>{c.fillStyle='#5a2c2a';c.fillRect(0,0,W,H);for(let y=56,r=0;y<G;y+=17,r++)for(let x=-20+(r%2)*22;x<W;x+=44){c.fillStyle=['#6b3733','#63322f','#74403a'][(hash(x*3+y)*3)|0];c.fillRect(x,y,41,14)}
  const g=c.createLinearGradient(0,56,0,G);g.addColorStop(0,'rgba(20,4,10,.72)');g.addColorStop(1,'rgba(20,4,10,.12)');c.fillStyle=g;c.fillRect(0,0,W,H);
  const flat=(x,w,h)=>{cut(c,p=>p.rect(x,G-h,w,h),'#c9a777',{edge:'#8b6238',lw:7});c.strokeStyle='#8b6238';c.lineWidth=6;c.beginPath();c.moveTo(x,G);c.lineTo(x+w,G-h);c.moveTo(x,G-h/2);c.lineTo(x+w,G-h/2);c.stroke()};
  flat(90,130,210);flat(640,170,250);flat(560,110,150);
  c.strokeStyle='#caa56a';c.lineWidth=4;for(const X of[290,318,346,374]){c.beginPath();c.moveTo(X,40);c.lineTo(X,300);c.stroke();cut(c,p=>p.roundRect(X-10,150+hash(X)*110,20,44,3),'#39424e',{edge:'rgba(255,255,255,.2)'})}
  c.strokeStyle='#e0b36c';c.lineWidth=5;c.beginPath();c.moveTo(450,G);c.lineTo(462,90);c.moveTo(500,G);c.lineTo(490,90);for(let y=110;y<390;y+=26){c.moveTo(461-(y-90)*.04,y);c.lineTo(490+(y-90)*.03,y)}c.stroke();
  str(c,850,150);cut(c,p=>{p.moveTo(826,172);p.quadraticCurveTo(850,120,874,172);p.closePath()},'#e8b64c');c.fillStyle='#fff3c0';c.beginPath();c.arc(850,176,9,0,TAU);c.fill()}
];
/* Cadre de scène : rideaux latéraux, frise, nez de scène */
function frontArt(c){
  const fold=(x,w)=>{for(let i=0;i<w;i+=16){const g=c.createLinearGradient(x+i,0,x+i+16,0);g.addColorStop(0,'#c22b3c');g.addColorStop(.45,'#8f1829');g.addColorStop(1,'#5d0d1b');c.fillStyle=g;c.fillRect(x+i,0,16,462)}};
  fold(0,48);fold(912,48);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(48,50,7,406);
  for(const x of[-4,908]){rr(c,x,300,56,13,6);c.fillStyle='#f4bd4f';c.fill();c.fillStyle='#b67a22';c.fillRect(x,309,56,4)}
  for(let i=0;i<10;i++){const x=i*96;c.beginPath();c.moveTo(x,0);c.lineTo(x+96,0);c.lineTo(x+96,40);c.quadraticCurveTo(x+48,78,x,40);c.closePath();const g=c.createLinearGradient(x,0,x+96,0);g.addColorStop(0,'#7a1322');g.addColorStop(.35,'#cc3043');g.addColorStop(1,'#6c0f1d');c.fillStyle=g;c.fill();
    c.beginPath();c.moveTo(x+96,40);c.quadraticCurveTo(x+48,78,x,40);c.lineWidth=6;c.strokeStyle='#f4bd4f';c.stroke();c.lineWidth=2;c.strokeStyle='#a86c1d';c.beginPath();c.moveTo(x+96,44);c.quadraticCurveTo(x+48,82,x,44);c.stroke()}
  c.fillStyle='#4a0c18';c.fillRect(0,456,W,84);const g=c.createLinearGradient(0,446,0,474);g.addColorStop(0,'#f7cf74');g.addColorStop(1,'#b0711f');c.fillStyle=g;c.fillRect(0,448,W,16);c.fillStyle='#7c4b14';c.fillRect(0,462,W,3);
  for(let x=78;x<900;x+=62){if(Math.abs(x-480)<50)continue;c.fillStyle='#8a5518';rr(c,x-11,440,22,12,[11,11,0,0]);c.fill();c.fillStyle='#fff2b8';c.beginPath();c.arc(x,449,4.500,0,TAU);c.fill()}
  c.beginPath();c.ellipse(480,458,46,26,0,Math.PI,TAU);c.fillStyle='#a5651f';c.fill();c.beginPath();c.ellipse(480,458,36,18,0,Math.PI,TAU);c.fillStyle='#e9ae48';c.fill()}
/* Le héros : une bobine de fil */
function bobine(c,x,y,o){
  c.save();c.translate(x,y);c.scale((o.f||1)*(o.sx||1),o.sy||1);if(o.a)c.rotate(o.a);
  const col=o.col||'#df3a3f',dk=o.dk||'#a11f2c',w=o.w||0;
  c.strokeStyle=o.leg||'#3a1720';c.lineWidth=4;c.lineCap='round';
  for(const s of[-1,1]){const k=o.air?s*2.5:Math.sin(w+(s>0?Math.PI:0))*5,l=o.air?1:Math.max(0,Math.cos(w+(s>0?Math.PI:0)))*2.500*(o.go?1:0);c.beginPath();c.moveTo(s*4.500,-7);c.lineTo(s*4.500+k*(o.go||o.air?1:0),-2-l);c.lineTo(s*4.500+k*(o.go||o.air?1:0)+3,-2-l);c.stroke()}
  c.strokeStyle='#dfe5ec';c.lineWidth=2.200;c.beginPath();c.moveTo(-13,-10);c.lineTo(5,-37);c.stroke();
  rr(c,-9.500,-27,19,20,2);c.fillStyle=col;c.fill();c.save();c.clip();c.strokeStyle=dk;c.lineWidth=1.500;for(let i=-3;i<9;i++){c.beginPath();c.moveTo(-11,-26+i*3.600);c.lineTo(11,-30+i*3.600+6);c.stroke()}c.fillStyle='rgba(40,0,15,.22)';c.fillRect(-10,-28,5,22);c.restore();
  for(const[yy,h]of[[-32,6],[-10,6]]){rr(c,-12.500,yy,25,h,2.500);c.fillStyle=o.wood||'#e9bd7c';c.fill();rr(c,-12.500,yy+h-2,25,2,1);c.fillStyle='rgba(90,45,15,.5)';c.fill()}
  const e=o.eye||[0,0];for(const s of[0,1]){const X=0+s*7.500,Y=-19;c.fillStyle='#fff';c.beginPath();c.ellipse(X,Y,3.600,o.bl?.7:(o.peur?5.200:4.500),0,0,TAU);c.fill();if(!o.vide&&!o.bl){c.fillStyle='#22101a';c.beginPath();c.arc(X+.8+e[0],Y+e[1],o.peur?1.300:2,0,TAU);c.fill()}}
  if(o.vide){c.fillStyle='rgba(20,25,45,.85)';c.fillRect(-4,-21,17,1.500)}
  c.restore()}
function strings(c,s){c.strokeStyle='rgba(35,12,22,.55)';c.lineWidth=1.500;c.beginPath();c.moveTo(s.x+9,50);c.lineTo(s.x+9,s.y+2);c.moveTo(s.x+s.w-9,50);c.lineTo(s.x+s.w-9,s.y+2);c.stroke()}
/* Motif recto (rayures rouges) ou verso (pois bleus), lisible sans les couleurs */
function faceA(c,set,x,y,w,h,on){
  const col=set?BLEU:ROUGE;
  if(!on){c.setLineDash([7,6]);c.lineWidth=2;c.strokeStyle=col;c.globalAlpha=.75;rr(c,x+1,y+1,w-2,h-2,4);c.stroke();c.setLineDash([]);c.globalAlpha=1;return}
  rr(c,x+4,y+6,w,h,4);c.fillStyle='rgba(20,5,15,.25)';c.fill();rr(c,x,y,w,h,4);c.fillStyle=col;c.fill();c.save();c.clip();
  c.fillStyle='rgba(255,255,255,.34)';if(set){for(let Y=y+8;Y<y+h+8;Y+=16)for(let X=x+8;X<x+w+8;X+=16){c.beginPath();c.arc(X,Y,3,0,TAU);c.fill()}}
  else for(let i=-h;i<w+h;i+=20){c.beginPath();c.moveTo(x+i,y+h);c.lineTo(x+i+9,y+h);c.lineTo(x+i+9+Math.min(h,400),y+h-Math.min(h,400));c.lineTo(x+i+Math.min(h,400),y+h-Math.min(h,400));c.fill()}
  c.restore();rr(c,x,y,w,h,4);c.lineWidth=2.500;c.strokeStyle='#fff6e2';c.stroke()}
function sol(c,x,y,w,h,a){const p=PALF[a];c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle=p[1];c.fillRect(x,y,w,h);
  c.fillStyle=p[2];for(let X=Math.floor(x/34)*34;X<x+w;X+=34)c.fillRect(X,y+12,2,h);c.fillStyle='rgba(20,5,15,.18)';c.fillRect(x,y+12,w,6);
  c.fillStyle=p[0];c.fillRect(x,y,w,12);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(x,y,w,2);c.restore();c.fillStyle='rgba(20,5,15,.4)';c.fillRect(x,y,1.500,h);c.fillRect(x+w-1.500,y,1.500,h)}
function plat(c,s,a){strings(c,s);const{x,y,w,h}=s;rr(c,x+4,y+7,w,h,6);c.fillStyle='rgba(20,5,15,.22)';c.fill();
  if(a===0){c.beginPath();c.moveTo(x+4,y);c.lineTo(x+w-4,y);c.quadraticCurveTo(x+w+8,y+8,x+w-6,y+17);for(let i=3;i>=0;i--)c.quadraticCurveTo(x+(i+.5)*(w/4),y+34,x+Math.max(5,i*(w/4)),y+17);c.quadraticCurveTo(x-8,y+8,x+4,y);c.fillStyle='#fffaf0';c.fill();c.lineWidth=2;c.strokeStyle='#9cc4c4';c.stroke();c.fillStyle='#dcecea';c.fillRect(x+8,y+12,w-16,3)}
  else if(a===1){c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w-4,y+24);for(let i=3;i>=0;i--)c.quadraticCurveTo(x+(i+.6)*(w/4),y+36,x+Math.max(4,i*(w/4)),y+20);c.closePath();c.fillStyle='#1a6f8b';c.fill();c.fillStyle='#fffaf0';rr(c,x-2,y,w+4,6,3);c.fill();c.lineWidth=2;c.strokeStyle='#7fd0d2';c.beginPath();for(let i=0;i<4;i++){c.moveTo(x+6+i*w/4,y+14);c.quadraticCurveTo(x+14+i*w/4,y+20,x+20+i*w/4,y+13)}c.stroke()}
  else{rr(c,x,y,w,h,4);c.fillStyle='#e6c48f';c.fill();c.fillStyle='#a87b45';c.fillRect(x+2,y+h-5,w-4,4);c.lineWidth=2;c.strokeStyle='#fff3dc';rr(c,x,y,w,h,4);c.stroke()}}
function pins(c,q,col){const n=Math.max(2,Math.round(q.w/12)),s=q.w/n,l=24*q.up;for(let i=0;i<n;i++){const X=q.x+(i+.5)*s;c.beginPath();c.moveTo(X-3.800,q.y);c.lineTo(X,q.y-l);c.lineTo(X+3.800,q.y);c.closePath();c.fillStyle=col||'#eef2f6';c.fill();c.beginPath();c.moveTo(X,q.y-l);c.lineTo(X+3.800,q.y);c.lineTo(X+.6,q.y);c.closePath();c.fillStyle=col?'rgba(0,0,0,.28)':'#8795a6';c.fill();c.lineWidth=1;c.strokeStyle='rgba(30,15,30,.75)';c.beginPath();c.moveTo(X-3.800,q.y);c.lineTo(X,q.y-l);c.lineTo(X+3.800,q.y);c.stroke()}}
function sacArt(c,x,y,rope){if(rope){c.strokeStyle='#8a6a3e';c.lineWidth=3;c.beginPath();c.moveTo(x+17,40);c.lineTo(x+17,y+4);c.stroke()}
  c.beginPath();c.moveTo(x+12,y+4);c.quadraticCurveTo(x-3,y+16,x+2,y+30);c.quadraticCurveTo(x+17,y+37,x+32,y+30);c.quadraticCurveTo(x+37,y+16,x+22,y+4);c.closePath();c.fillStyle='#d2ab70';c.fill();c.save();c.clip();c.fillStyle='rgba(80,45,15,.3)';c.fillRect(x+22,y,16,40);c.restore();c.lineWidth=2;c.strokeStyle='#5e3e1c';c.stroke();
  c.fillStyle='#b23a3a';rr(c,x+10,y+1,14,5,2);c.fill();c.fillStyle='#5e3e1c';c.font='700 11px Figtree,sans-serif';c.textAlign='center';c.fillText('kg',x+16,y+24)}
function loge(c,D,S,t,run){const{x,y,w,h}=D;c.save();c.translate(x+w/2,y+h);if(run){c.rotate(Math.sin(t*34)*.07);c.translate(0,-7);c.strokeStyle='#3a1720';c.lineWidth=5;c.lineCap='round';for(const s of[-1,1]){c.beginPath();c.moveTo(s*9,0);c.lineTo(s*9+Math.sin(t*34+(s>0?3.140:0))*8,8);c.stroke()}}
  if(D.set>=0&&D.set!==S.flip){faceA(c,D.set,-w/2,-h,w,h,false);c.restore();return}
  rr(c,-w/2+4,-h+5,w,h,3);c.fillStyle='rgba(20,5,15,.3)';c.fill();rr(c,-w/2-4,-h-5,w+8,h+5,[5,5,0,0]);c.fillStyle=D.set===1?BLEU:'#fff3dc';c.fill();c.lineWidth=2;c.strokeStyle='#8a5a24';c.stroke();
  c.fillStyle=D.open?'#1f8276':'#7d7280';c.fillRect(-w/2+1,-h+1,w-2,h-1);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(-w/2+6,-22,w-12,16);
  c.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU-1.571,r=k%2?4.500:10;c.lineTo(Math.cos(a)*r,-36+Math.sin(a)*r)}c.closePath();c.fillStyle=D.open?'#ffcf4a':'#b9b0b4';c.fill();c.beginPath();c.arc(w/2-7,-20,2.500,0,TAU);c.fill();
  for(let i=0;i<4;i++){c.fillStyle=D.open&&((t*3|0)+i)%2?'#fff6c4':'#d99a33';for(const s of[-1,1]){c.beginPath();c.arc(s*(w/2+1),-h+6+i*14,2.600,0,TAU);c.fill()}}
  if(!D.open){c.fillStyle='#5a3a22';c.fillRect(-w/2-6,-29,w+12,7)}c.restore()}
function ciseaux(c,q,t){c.save();c.translate(q.x+q.w/2,q.y+q.h/2);const a=.12+Math.abs(Math.sin(t*11))*.38;for(const s of[-1,1]){c.save();c.rotate(s*a);c.beginPath();c.moveTo(4,-2.500*s);c.lineTo(-24,0);c.lineTo(4,3.500*s);c.closePath();c.fillStyle=s>0?'#f2f5f8':'#b9c3cf';c.fill();c.lineWidth=1.200;c.strokeStyle='#3a3040';c.stroke();c.beginPath();c.ellipse(15,5*s,8,5.500,0,0,TAU);c.lineWidth=4;c.strokeStyle='#e8862e';c.stroke();c.restore()}c.fillStyle='#3a3040';c.beginPath();c.arc(1,0,2.500,0,TAU);c.fill();c.restore()}
function lune(c,q){c.save();c.translate(q.x,q.y);c.rotate(q.rot||0);const r=q.r;c.beginPath();c.arc(0,0,r+1,0,TAU);c.fillStyle='#fff1b8';c.fill();c.lineWidth=3;c.strokeStyle='#fffdf0';c.stroke();c.fillStyle='#ecd07c';for(const[a,b,k]of[[-11,-10,6],[12,9,5],[-4,15,3.500],[13,-13,3]]){c.beginPath();c.arc(a,b,k,0,TAU);c.fill()}
  c.strokeStyle='#5a4320';c.lineWidth=2.500;c.lineCap='round';c.beginPath();c.moveTo(-12,-1);c.lineTo(-4,2);c.moveTo(12,-1);c.lineTo(4,2);c.moveTo(-6,11);c.quadraticCurveTo(0,6,6,11);c.stroke();c.restore()}
function tomate(c,q){c.save();c.translate(q.x+8,q.y+8);c.rotate(q.t*9);c.fillStyle='#e23b2e';c.beginPath();c.ellipse(0,0,9.500,8.500,0,0,TAU);c.fill();c.fillStyle='#3f8f3a';for(let i=0;i<5;i++){c.rotate(TAU/5);c.fillRect(-1.500,-9,3,6)}c.restore()}
function usee(c,s){c.save();c.translate(s.x+15,s.y+26);c.strokeStyle='#c4323a';c.lineWidth=2;c.beginPath();c.moveTo(-15,-2);c.bezierCurveTo(-24,-16,-2,-20,2,-5);c.bezierCurveTo(6,6,22,-8,14,-2);c.stroke();rr(c,-11,-21,22,17,2);c.fillStyle='#b8303a';c.fill();c.strokeStyle='#7d1824';c.lineWidth=1.500;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-7+i*4,-21);c.lineTo(-9+i*4,-4);c.stroke()}
  for(const X of[-15,9]){rr(c,X,-26,6,26,2.500);c.fillStyle='#d3a566';c.fill();c.lineWidth=1.200;c.strokeStyle='#6b4420';c.stroke()}c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();for(const X of[-4,4]){c.moveTo(X-2,-16);c.lineTo(X+2,-11);c.moveTo(X+2,-16);c.lineTo(X-2,-11)}c.stroke();c.restore()}
function herseArt(c,s){c.fillStyle='#4a3a35';for(const X of[1,8,15])c.fillRect(s.x+X,s.y,4,s.h-8);c.fillStyle='#75604f';for(let y=s.y+s.h-26;y>s.y;y-=34)c.fillRect(s.x-3,y,26,6);c.fillStyle='#d9dfe6';for(const X of[0,7,14]){c.beginPath();c.moveTo(s.x+X,s.y+s.h-10);c.lineTo(s.x+X+3,s.y+s.h);c.lineTo(s.x+X+6,s.y+s.h-10);c.fill()}}
/* Le public : silhouettes et chapeaux */
function salle(c,t,hum){for(let r=0;r<2;r++)for(let i=0;i<15;i++){const k=i+r*20,x=22+i*66+(r?33:0),amp=hum*(5+hash(k)*7),y=(r?528:506)-Math.abs(Math.sin(t*(9+hash(k)*5)+k))*amp-(r?0:0);c.fillStyle=r?'#1b040a':'#30080f';
  c.beginPath();c.arc(x,y,15,0,TAU);c.fill();rr(c,x-24,y+11,48,60,18);c.fill();const h=k*7%6;
  if(h===0){c.fillRect(x-19,y-14,38,5);c.fillRect(x-12,y-34,24,22)}else if(h===1){c.beginPath();c.arc(x,y-17,9,0,TAU);c.fill()}else if(h===2){for(const s of[-1,1]){c.beginPath();c.moveTo(x+s*14,y-3);c.lineTo(x+s*13,y-25);c.lineTo(x+s*2,y-12);c.fill()}}
  else if(h===3){c.beginPath();c.arc(x,y-9,13,Math.PI,TAU);c.fill();c.fillRect(x-19,y-11,38,4)}else if(h===4){c.beginPath();c.ellipse(x+8,y-24,5,15,.5,0,TAU);c.fill()}
  if(hum>.3&&!r&&k%3===0){c.fillStyle='#fff3dc';for(const s of[-5,5]){c.beginPath();c.arc(x+s,y-2,2.400,0,TAU);c.fill()}}}}
/* Le machiniste : deux yeux et deux gants sous la frise */
function machiniste(c,x,t,rire,dy){const y=76+(dy||0)+Math.sin(t*1.300)*2+(rire?Math.sin(t*30)*2:0),bl=(t%4.100)<.13;c.fillStyle='rgba(18,3,9,.92)';c.beginPath();c.ellipse(x,y-6,46,22,0,0,TAU);c.fill();
  for(const s of[-1,1]){c.fillStyle='#fff3dc';c.beginPath();c.ellipse(x+s*13,y,8,bl?1:(rire?3.500:8),s*(rire?-.3:.18),0,TAU);c.fill();if(!bl){c.fillStyle='#7d1424';c.beginPath();c.arc(x+s*13+2,y+1,rire?2:3,0,TAU);c.fill()}
    c.fillStyle='#fffaf0';rr(c,x+s*54-9,y-16,18,20,7);c.fill();c.strokeStyle='#8d7b78';c.lineWidth=1.200;for(const k of[-3,3]){c.beginPath();c.moveTo(x+s*54+k,y-4);c.lineTo(x+s*54+k,y+3);c.stroke()}}}
