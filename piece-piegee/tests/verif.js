/* Vérifie que chaque pièce est franchissable : un robot explore toutes les commandes possibles, par tranches de 0,1 s,
   avec des dangers élargis de 2 px (marge de confort), puis la solution est rejouée. MG=-3 teste le réglage « Indulgents ».
   Lancer : node piece-piegee/tests/verif.js [numéro de pièce]. Sans numéro, tout est vérifié en parallèle. */
const fs=require('fs'),path=require('path'),src=['core.js','niveaux.js'].map(f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')).join('\n');
const C=new Function(src+'\nreturn{make,clone,step,wreck,LV,CH,AIDES,DT}')();
const ACTS=[[0,1,0],[0,1,1],[0,0,0],[0,0,1],[1,0,0],[1,0,1]].map(([l,r,j])=>({l,r,j})),HOLD=12,MG=+(process.env.MG||2);
let seed=7;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
/* Empreinte grossière de la situation : deux situations de même empreinte ne sont explorées qu'une fois */
function key(S){const p=S.p,L=C.LV[S.n];let h=0;const m=v=>{h=Math.imul(h^(v|0),16777619)+1|0};
  const k=(p.x/7|0)+','+(p.y/8|0)+','+(p.vy/120|0)+','+(p.vx/90|0)+','+(p.g?1:0)+(p.jp?1:0)+S.flip+S.gv+S.mem.phase+(S.dr&&S.dr.open?1:0)+p.face;
  for(const v in S.v)if(typeof S.v[v]==='number'&&!/^(nx|vy|l0|nb)$/.test(v))m(v.charCodeAt(0)*7+v.length+(v.length===2&&!v.includes('>')?S.v[v]*4:1));
  if(L.per)m((S.t%L.per)*9);if(S.slow===2)m(S.t*8);m(S.l/10);m(S.r/10);m(S.c/9);
  if(S.dr){m(S.dr.x/20);m(S.dr.y/20)}if(S.lt){m(S.lt.x/14);m(S.lt.r/12)}
  for(const o of S.so){if(o.ax||o.ay||o.k==='cloison'||S.tw.length){m(o.x/16);m(o.y/16)}m(o.on?3:5);if(o.txt)m(o.txt.length)}
  for(const o of S.hz){if(o.k==='pins')m(o.up*3);else{m(o.x/24);m(o.y/24)}}
  for(const d of S.db)if(d.on){m(d.x/30);m(d.y/30)}
  m(S.so.length);return k+'|'+h}
function solve(n,mem,max=20,cap=2400){
  if(cap>500){const r=solve(n,mem,max,500);if(r.ok)return r}
  const s0=C.make(n,mem);s0.mg=MG;let layer=[{S:s0,path:null}],morts=[];const vu=new Set();
  for(let d=0;d<max*10;d++){const next=[];
    for(const q of layer)for(let a=0;a<6;a++){
      const S=C.clone(q.S);for(let i=0;i<HOLD&&!S.over;i++)C.step(S,ACTS[a]);
      const e={S,path:{a,p:q.path}};if(S.over==='gagne')return{ok:true,t:S.rt,path:e.path,morts};
      if(S.over){morts.push(S);continue}const k=key(S);if(!vu.has(k)){vu.add(k);next.push(e)}}
    layer=next;if(!layer.length)break;
    if(layer.length>cap){for(let i=layer.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[layer[i],layer[j]]=[layer[j],layer[i]]}layer.length=cap}}
  return{ok:false,morts}}
const rejoue=(n,mem,p)=>{const a=[];for(let q=p;q;q=q.p)a.unshift(q.a);const S=C.make(n,mem);S.mg=Math.min(0,MG);for(const x of a)for(let i=0;i<HOLD&&!S.over;i++)C.step(S,ACTS[x]);return S.over==='gagne'};
/* Un joueur naïf qui court à droite sans réfléchir ne doit pas gagner */
const naif=n=>{const S=C.make(n,{});for(let i=0;i<120*9&&!S.over;i++)C.step(S,{l:0,r:1,j:0});return S.over?S.over+(S.why?' ('+S.why+')':''):'bloqué'};
const VISE={35:w=>Math.abs(w.x-180),36:w=>Math.abs(w.x-188),37:w=>w.y*3+Math.abs(w.x-284),38:w=>w.x>140?1e4:Math.abs(w.x-60)};
/* Pièce 13 : le rebond sur le second pion est trop précis pour l'exploration à gros grain ; un parcours écrit sert de preuve,
   et doit réussir pour plusieurs instants de saut (tolérance d'un joueur). */
function temoin13(){let ok=0;for(let T=2.1;T<2.5;T+=.05){const S=C.make(12,{});let reb=false;while(!S.over&&S.t<6){for(const e of S.ev)if(e.k==='ressort')reb=true;S.ev=[];C.step(S,{l:0,r:reb||S.p.x<300?1:0,j:!reb&&S.t>T&&S.t<T+.4?1:0})}if(S.over==='gagne')ok++}return ok}
function verifie(n){const L=C.LV[n],nv=naif(n),pb=[],out=[];if(nv==='gagne')pb.push('courir tout droit suffit');
  if(n===12){const k=temoin13();if(k<5)pb.push('IMPOSSIBLE');else out.push('parcours écrit, '+k+' instants de saut valables')}
  else if(VISE[n]){if(solve(n,{},9,900).ok)pb.push('franchissable sans pion perdu');let W=[],r;
    for(let i=0;i<7;i++){r=solve(n,{tries:i,wrecks:W},9,900);if(r.ok)break;const w=r.morts.map(C.wreck).filter(Boolean).filter(w=>W.every(o=>Math.abs(o.x-w.x)>20||Math.abs(o.y-w.y)>14)).sort((a,b)=>VISE[n](a)-VISE[n](b));if(!w.length)break;W=[...W,w[0]]}
    if(!r.ok||!rejoue(n,{tries:W.length,wrecks:W},r.path))pb.push('IMPOSSIBLE');else out.push(W.length+' pion(s) perdu(s), '+r.t.toFixed(1)+' s')}
  else if(L.fan){if(solve(n,{},9,900).ok)pb.push('franchissable sans aide');const S=C.make(n,{});for(let i=0;i<120*8&&!S.over;i++)C.step(S,{l:S.p.x>62?1:0,r:0,j:0});
    const mem={tries:1,ghost:S.h},r=solve(n,mem);if(S.over!=='mort'||!r.ok||!rejoue(n,mem,r.path))pb.push('IMPOSSIBLE');else out.push('avec l\'ancien pion, '+r.t.toFixed(1)+' s')}
  else{const cas=n===59?[0,1,2,3].map(phase=>({phase})):/essai|tries/.test(L.b+''+L.k)?[0,1,2].map(tries=>({tries})):[{}];
    for(const mem of cas){const r=solve(n,mem);if(!r.ok||!rejoue(n,mem,r.path)){pb.push('IMPOSSIBLE '+JSON.stringify(mem));out.push('--')}else out.push(r.t.toFixed(1)+' s')}}
  console.log(String(n+1).padStart(2)+' '+L.n.padEnd(28)+out.join(' ; ')+' | naïf : '+nv+(pb.length?'  <<< '+pb.join(', '):''));return pb.length}
if(process.argv[2])process.exit(verifie(+process.argv[2]-1)?1:0);
const{execFile}=require('child_process'),out=[],todo=C.LV.map((_,i)=>i+1);let run=0,bad=0;
if(C.AIDES.length!==C.LV.length){console.log('Il manque des conseils : '+C.AIDES.length+' pour '+C.LV.length+' pièces');bad++}
(function go(){while(run<require('os').cpus().length&&todo.length){const n=todo.shift();run++;
  execFile(process.execPath,[__filename,n],{timeout:40000},(e,o)=>{run--;out[n]=o.trimEnd()||String(n).padStart(2)+' '+C.LV[n-1].n+' <<< délai dépassé '+(e&&!e.killed?String(e).slice(0,300):'');if(e)bad++;
    if(todo.length)go();else if(!run){console.log(out.filter(Boolean).join('\n'));console.log(bad?bad+' pièce(s) à revoir':'Tout est bon : '+C.LV.length+' pièces');process.exit(bad?1:0)}})}})();
