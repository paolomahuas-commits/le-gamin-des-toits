/* Outils communs des essais à plusieurs : faux relais MQTT local et trois vraies pages reliées. */
const path=require('path');
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node_modules/playwright')}
const URL='file://'+path.resolve(__dirname,'..','index.html');
/* comprend CONNECT, SUBSCRIBE, PUBLISH (QoS 0) et PINGREQ ; retard en ms facultatif */
function relais(retard=0){const cl=new Set();
  return{cl,route:ws=>{const c={ws,subs:[],off:false};cl.add(c);let buf=Buffer.alloc(0);
    ws.onMessage(m=>{buf=Buffer.concat([buf,Buffer.isBuffer(m)?m:Buffer.from(m)]);
      while(buf.length>=2){let len=0,mul=1,j=1,b;do{if(j>=buf.length)return;b=buf[j++];len+=(b&127)*mul;mul*=128}while(b&128);if(buf.length<j+len)return;
        const h=buf[0],body=buf.subarray(j,j+len),pk=Buffer.from(buf.subarray(0,j+len));buf=buf.subarray(j+len);const t=h>>4;
        if(t==1)ws.send(Buffer.from([0x20,2,0,0]));
        else if(t==8){const n=(body[2]<<8)|body[3];c.subs.push(body.subarray(4,4+n).toString().replace(/\+$/,''));ws.send(Buffer.from([0x90,3,body[0],body[1],0]))}
        else if(t==12)ws.send(Buffer.from([0xD0,0]));
        else if(t==3&&!c.off){const n=(body[0]<<8)|body[1],top=body.subarray(2,2+n).toString();const f=()=>{for(const d of cl)if(!d.off&&d.subs.some(s=>top.startsWith(s)))try{d.ws.send(pk)}catch(e){}};retard?setTimeout(f,retard):f()}}});
    ws.onClose(()=>cl.delete(c))}}}
const dors=ms=>new Promise(r=>setTimeout(r,ms));
const jusque=async(p,f,a,ms=9000)=>{const t=Date.now();while(Date.now()-t<ms){if(await p.evaluate(f,a))return true;await dors(60)}return false};
const tous=(l,f,a,ms)=>Promise.all(l.map(p=>jusque(p,f,a,ms))).then(r=>r.every(Boolean));
/* trois pages dans le même salon « bande » */
async function trio(b,errs,retard=60,deux=false){const R=relais(retard),l=[];
  for(const nom of deux?['Ana','Bob']:['Ana','Bob','Zoe']){const p=await (await b.newContext({viewport:{width:960,height:600}})).newPage();p.on('pageerror',e=>errs.push(nom+' : '+e.message));p.on('console',m=>{if(m.type()=='error'&&!/ERR_|Failed to load/.test(m.text()))errs.push(nom+' : '+m.text())});
    await p.routeWebSocket(/relais\.test/,R.route);await p.addInitScript(()=>{window.__MQ_URLS=[['E','wss://relais.test/mqtt']];try{localStorage.setItem('gamin.unlocked','99');for(const k of ['tipcoll','tiphat','tipbon'])localStorage.setItem('gamin.'+k,'1')}catch(e){}});
    await p.goto(URL);await dors(200);l.push(p)}
  const[A,B,C]=l;await A.evaluate(()=>__G.duoShow());if(!deux)await A.click('#dM3');await A.fill('#dName','Ana');await A.click('#dCreate');await jusque(A,()=>!document.getElementById('dWait').hidden);const code=await A.evaluate(()=>__G.CO.code);
  for(const[p,n]of deux?[[B,'Bob']]:[[B,'Bob'],[C,'Zoe']]){await p.evaluate(()=>__G.duoShow());await p.fill('#dName',n);await p.fill('#dCode',code);await p.click('#dJoin');await jusque(p,()=>!document.getElementById('dWait').hidden)}
  await tous(l,deux?()=>!!__G.CO.partner:()=>Object.keys(__G.CO.mates).length==2);
  const va=async n=>{await A.evaluate(n=>{__G.CO.gl=n;__G.CO.go++;__G.CO.pickT=performance.now();__G.coBegin(n)},n);const r=await tous(l,n=>__G.CO.lv==n&&!__G.CO.hold,n,9000);await Promise.all(l.map(p=>p.evaluate(()=>{__G.skip();__G.god=true})));return r};
  return{A,B,C,l,R,code,va}}
const lance=()=>pw.chromium.launch({args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
module.exports={pw,URL,relais,dors,jusque,tous,trio,lance};
