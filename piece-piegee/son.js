/* Pièce piégée : bruitages et musique originale, entièrement synthétisés. */
const SON=(()=>{
  let A=null,M=null,MU=null,EF=null,vm=1,ve=1,NB=null,on=true,act=-1,next=0,pos=0;
  const init=()=>{if(A)return;const K=window.AudioContext||window.webkitAudioContext;if(!K)return;A=new K();M=A.createGain();M.gain.value=on?.55:0;const cp=A.createDynamicsCompressor();M.connect(cp);cp.connect(A.destination);EF=A.createGain();EF.gain.value=ve;EF.connect(M);MU=A.createGain();MU.gain.value=.4*vm;MU.connect(M);const ec=A.createDelay(1),eg=A.createGain(),ef=A.createBiquadFilter();ec.delayTime.value=.33;eg.gain.value=.34;ef.type='lowpass';ef.frequency.value=1300;MU.connect(ec);ec.connect(ef);ef.connect(eg);eg.connect(ec);eg.connect(M);
    NB=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
  const tone=(f,t,d,ty,v,to,out)=>{const o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(out||EF);o.start(t);o.stop(t+d+.02)};
  const bruit=(t,d,f,q,v,ty,out)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=NB;b.type=ty||'bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b);b.connect(g);g.connect(out||EF);s.start(t,Math.random()*.8,d+.02)};
  const toc=(t,f,v)=>{tone(f,t,.07,'triangle',v,f*.7);bruit(t,.025,f*3,4,v*.7)};
  const FX={saut:t=>tone(300,t,.13,'triangle',.22,560),pose:t=>toc(t,210,.16),trappe:t=>{bruit(t,.12,520,2,.5);tone(170,t,.18,'square',.1,70)},pins:t=>{tone(1900,t,.12,'triangle',.16,3100);bruit(t,.06,5200,3,.14)},
    corde:t=>tone(480,t,.32,'sine',.1,170),boum:t=>{tone(120,t,.24,'sine',.5,42);bruit(t,.13,240,1,.4)},craque:t=>{for(let i=0;i<4;i++)bruit(t+i*.05,.03,1300,4,.28)},fuite:t=>{for(let i=0;i<8;i++)tone(i%2?620:470,t+i*.08,.06,'triangle',.14)},
    gratte:t=>{for(let i=0;i<5;i++)bruit(t+i*.09,.05,2600,6,.16)},ouvre:t=>[0,4,7,12].forEach((n,i)=>tone(523*2**(n/12),t+i*.07,.2,'triangle',.17)),clic:t=>tone(760,t,.05,'square',.08),clac:t=>tone(420,t,.05,'square',.07),herse:t=>{for(let i=0;i<5;i++)bruit(t+i*.045,.03,900,5,.2)},
    flip:t=>{bruit(t,.09,2400,1,.2);tone(520,t+.02,.09,'triangle',.08,260)},dard:t=>bruit(t,.22,1700,2,.16),lampe:t=>{tone(95,t,.16,'sawtooth',.12);bruit(t,.04,3000,3,.18)},double:t=>[7,6,3].forEach((n,i)=>tone(330*2**(n/12),t+i*.11,.16,'square',.06)),
    grav:t=>{tone(240,t,.28,'sine',.2,620);tone(620,t+.05,.25,'sine',.08,240)},ressort:t=>{tone(170,t,.3,'triangle',.26,720);tone(260,t+.06,.2,'triangle',.1,900)},mot:t=>{for(let i=0;i<3;i++)toc(t+i*.05,900,.1)},presse:t=>{tone(74,t,.3,'sine',.42,34);bruit(t,.1,300,1,.3)},allume:t=>{bruit(t,.28,3200,1.500,.24);tone(520,t+.06,.2,'triangle',.1,880)},mur:t=>tone(700,t,.14,'sine',.12,350),
    pouf:t=>bruit(t,.1,1200,1,.12),tire:t=>{FX.corde(t);bruit(t+.05,.7,160,1,.5);tone(70,t+.05,.7,'sawtooth',.12,38)},
    mort:t=>{toc(t,520,.34);[0,.16,.28,.37,.43].forEach((d,i)=>toc(t+.09+d,760-i*45,.2-i*.03));tone(196,t+.02,.5,'sine',.22,82)},gagne:t=>{tone(98,t,.3,'sine',.2,196);[0,7,12,19].forEach((n,i)=>tone(294*2**(n/12),t+.06+i*.07,.34,'triangle',.17))}};
  /* Cinq petites pièces originales : mesure, tempo, accords (fondamentale, mineur) et mélodie en notes MIDI, une par temps */
  const P=[
   {b:3,s:.44,c:[[55,0],[55,0],[57,1],[50,0],[55,0],[52,0],[57,1],[50,0]],m:[74,0,71, 67,69,70, 72,0,69, 66,0,0, 71,73,74, 76,0,68, 69,72,66, 67,0,0]},
   {b:4,s:.33,c:[[50,1],[48,0],[46,0],[45,0],[50,1],[53,0],[46,0],[45,0]],m:[69,0,74,72, 0,67,0,64, 65,0,70,69, 0,0,61,64, 69,69,74,0, 77,0,72,69, 70,67,0,65, 64,0,0,0]},
   {b:4,s:.3,c:[[52,1],[52,1],[55,0],[50,0],[57,1],[52,1],[59,0],[52,1]],m:[76,0,71,0, 72,71,69,67, 71,0,74,0, 69,0,66,0, 72,0,76,72, 71,0,67,0, 66,69,63,66, 64,0,0,0]},
   {b:3,s:.56,c:[[57,1],[53,0],[50,1],[52,0],[57,1],[48,0],[53,0],[52,0]],m:[72,0,0, 69,0,76, 74,0,0, 68,0,71, 72,0,76, 79,0,0, 77,76,0, 71,0,0]},
   {b:4,s:.26,c:[[48,1],[48,1],[53,1],[55,0],[48,1],[56,0],[50,1],[55,0]],m:[72,0,75,72, 0,67,68,67, 72,0,77,75, 74,0,71,0, 79,0,75,0, 80,79,77,75, 74,77,0,74, 71,0,67,0]}];
  const hz=n=>440*2**((n-69)/12);
  const tick=()=>{if(!A||act<0||!on||A.state!=='running')return;const p=P[act%5],tr=[0,3,-2][act/5|0];if(next<A.currentTime-.3)next=A.currentTime+.05;
    while(next<A.currentTime+.18){const k=pos%p.m.length,bar=k/p.b|0,bt=k%p.b,[r,mi]=p.c[bar%p.c.length],n=p.m[k];
      if(bt===0)tone(hz(r-12+tr),next,p.s*1.300,'triangle',.3,0,MU);bruit(next,.018,bt%2?2300:1700,9,.12,0,MU);
      if(n&&!((pos/p.m.length|0)%4===3&&bar<2)){tone(hz(n+tr),next,.34,'triangle',.24,0,MU);tone(hz(n+12+tr),next,.12,'sine',.08,0,MU)}
      next+=p.s;pos++}};
  return{go(){init();if(A&&A.state!=='running')A.resume().catch(()=>{})},fx(k){if(A&&on&&A.state==='running'&&FX[k])FX[k](A.currentTime)},act(a){if(a!==act){act=a;pos=0;next=0}},set(v){on=v;if(M)M.gain.value=v?.55:0},vol(m,e){vm=m;ve=e;if(MU){MU.gain.value=.4*m;EF.gain.value=e}},tick,pause(){if(A&&A.state==='running')A.suspend().catch(()=>{})}}})();
