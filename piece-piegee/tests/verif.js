/* Vérifie que chaque scène est franchissable : un robot explore toutes les commandes possibles, par tranches de 0,1 s,
   avec des dangers élargis de 3 px (marge de confort). Lancer : node piece-piegee/tests/verif.js [numéro de scène]. Sans numéro, une scène par processus, en parallèle. */
const C=require('../core.js');
const ACTS=[[0,1,0],[0,1,1],[0,0,0],[0,0,1],[1,0,0],[1,0,1]].map(([l,r,j])=>({l,r,j}));
const HOLD=12,MG=3;
/* Empreinte grossière de la situation : deux situations de même empreinte ne sont explorées qu'une fois */
function key(S){const p=S.p;let h=0;const m=v=>{h=Math.imul(h^(v|0),16777619)+1|0};
  let k=(p.x/9|0)+','+(p.y/9|0)+','+(p.vy/130|0)+','+(p.vx/110|0)+','+(p.g?1:0)+(p.jp?1:0)+S.flip+S.mem.phase+(S.dr.open?1:0);
  for(const v in S.v)if(typeof S.v[v]==='number'&&!/^(nx|vy|ch|w|l0)$/.test(v))m(v.length*7+v.charCodeAt(0)+(v.length>1?S.v[v]:1));
  m(S.dr.x/24);m(S.dr.y/40);if(S.lt){m(S.lt.x/16);m(S.lt.r)}
  for(const o of S.so){if(o.ax||o.ay||o.k==='cloison'||S.tw.length){m(o.x/18);m(o.y/18)}m(o.on?3:5)}
  for(const o of S.hz){if(o.k==='pins')m(o.up*3);else{m(o.x/28);m(o.y/28)}}
  for(const d of S.db)if(d.on){m(d.x/36);m(d.y/36)}
  m(S.so.length);return k+'|'+h}
function solve(n,mem,max=30,cap=3000){if(cap>900){const r=solve(n,mem,max,900);if(r.ok)return r}
  let s0=C.make(n,mem);s0.mg=MG;let layer=[{S:s0,path:null}],deaths=[];const seen=new Set();
  for(let d=0;d<max*10;d++){
    const next=new Map();
    for(const q of layer)for(let a=0;a<6;a++){
      const S=C.clone(q.S);for(let i=0;i<HOLD&&!S.over;i++)C.step(S,ACTS[a]);
      const e={S,path:{a,p:q.path}};
      if(S.over==='gagne')return{ok:true,t:S.t,path:e.path,deaths};
      if(S.over){if(S.mem.phase>=s0.mem.phase)deaths.push(S);continue}
      const k=key(S);if(!seen.has(k)){seen.add(k);next.set(k,e)}
    }
    layer=[...next.values()];if(!layer.length)break;
    if(layer.length>cap){for(let i=layer.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[layer[i],layer[j]]=[layer[j],layer[i]]}layer.length=cap}
  }
  return{ok:false,deaths,left:layer.length};
}
let seed=7;function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff}
/* Rejoue la solution depuis le début, sans marge, pour confirmer */
function replay(n,mem,path){const a=[];for(let q=path;q;q=q.p)a.unshift(q.a);const S=C.make(n,mem);for(const x of a)for(let i=0;i<HOLD&&!S.over;i++)C.step(S,ACTS[x]);return S.over}
/* Un joueur naïf qui court à droite : il doit se faire piéger */
function naive(n){const S=C.make(n,{});for(let i=0;i<120*12&&!S.over;i++)C.step(S,{l:0,r:1,j:0});return S.over?S.over+(S.why?' ('+S.why+')':''):'bloqué'}
const only=process.argv[2],sub=((+only*10+.5|0)%10);let bad=0;
if(only===undefined){
  const{execFile}=require('child_process'),out=[],todo=['20.1','20.2','20.3','20.4','8','3','19','5','18'];C.LV.forEach((_,i)=>{const n=''+(i+1);if(i<19&&!todo.includes(n))todo.push(n)});let run=0;
  const go=()=>{while(run<require('os').cpus().length&&todo.length){const n=todo.shift();run++;
    execFile(process.execPath,[__filename,n],{timeout:55000},(e,o)=>{run--;out[Math.round(n*10)]=o.replace(/\n?(Tout est bon|\d+ problème.*)\n/,'')||String(n).padStart(2)+' délai dépassé';if(e)bad++;
      if(todo.length)go();else if(!run){console.log(out.filter(Boolean).join('\n'));console.log(bad?bad+' scène(s) à revoir':'Tout est bon');process.exit(bad?1:0)}})}};go();
}else
C.LV.forEach((L,n)=>{
  if((+only|0)!==n+1)return;
  const tag=String(n+1).padStart(2)+' '+L.n.padEnd(24),nv=naive(n);
  if(nv==='gagne'){bad++;console.log(tag,'ERREUR : courir tout droit suffit')}
  if(L.a===4&&n<18){ // pions perdus : on accumule les morts les plus utiles
    const free=solve(n,{},14);if(n===16&&free.ok){bad++;console.log(tag,'ERREUR : franchissable sans pion perdu')}
    let W=[],r,i=0;for(;i<7;i++){r=solve(n,{tries:i,wrecks:W},14);if(r.ok)break;
      const w=r.deaths.map(C.wreck).filter(Boolean).filter(w=>W.every(o=>Math.abs(o.x-w.x)>20));if(!w.length)break;
      const tgt=n===17?584:1e9;w.sort((a,b)=>Math.abs(a.x-tgt)-Math.abs(b.x-tgt));W=[...W,w[0]]}
    if(!r.ok){bad++;console.log(tag,'IMPOSSIBLE',W)}else console.log(tag,'ok en',i,'pion(s) perdu(s),',r.t.toFixed(1)+' s,','rejoué :',replay(n,{tries:i,wrecks:W},r.path),'| naïf :',nv);
    return}
  if(n===19){for(let f=0;f<4;f++){if(sub&&sub!==f+1)continue;const r=solve(n,{phase:f},16,1500);if(!r.ok)bad++;console.log(tag,'tableau',f+1,r.ok?'ok '+r.t.toFixed(1)+' s, rejoué : '+replay(n,{phase:f},r.path):'IMPOSSIBLE')}return}
  const nb=n<4?3:1,out=[];
  for(let k=0;k<nb;k++){const r=solve(n,{tries:k},n===7?14:30,n===7?1500:3000);if(!r.ok){bad++;out.push('IMPOSSIBLE')}else{const v=replay(n,{tries:k},r.path);if(v!=='gagne')bad++;out.push(r.t.toFixed(1)+' s '+v)}}
  console.log(tag,out.join(' ; '),'| naïf :',nv);
});
if(only!==undefined){console.log(bad?bad+' problème(s)':'Tout est bon');process.exit(bad?1:0)}
