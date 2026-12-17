// Three multi-app phone screens (Home, Taxes, Compare) with sample data. Needs: python3 -m http.server 8765 in the repo root.
// Usage: node multiapp.js <output folder>
const {chromium}=require('playwright'); const seed=require('./seed.js');
const OUT=process.argv[2]||__dirname+'/raw';
function multi(){
  const P='shift-ledger-v1', r2=n=>Math.round(n*100)/100;
  const d=JSON.parse(localStorage.getItem(P)), prefs=JSON.parse(localStorage.getItem(P+'-prefs'));
  let r=11; const rnd=()=>{ r=(r*9301+49297)%233280; return r/233280; };
  const ap=(h,lo,hi,tip,per)=>({e:r2(h*(lo+rnd()*(hi-lo))),t:r2(tip*(.5+rnd())),h,n:Math.max(1,Math.round(h*per))});
  d.shifts.forEach((s,i)=>{
    const x={}, today=s.id==='s0', k=i%3;
    // shorter Uber/Lyft stints so a multi-app day stays realistic
    for(const f of ['le','ue','lt','ut','lh','uh']) s[f]=r2(s[f]*.55);
    s.lr=Math.max(1,Math.round(s.lh*2.1)); s.ur=Math.max(1,Math.round(s.uh*2.3));
    if(today){ for(const f of ['le','lt','lh','lr']) s[f]=0; x.dd=ap(2.5,14,17,16,2.1); x.af=ap(3.5,23,27,6,.3); }   // Home names up to 3 apps
    else if(k!==1) x.dd=ap(r2(1.5+rnd()),13,17,14,2.1);
    if(!today&&k===1) x.af=ap(3.5,23,27,6,.3);
    if(!today&&k===2) x.sp=ap(r2(1.5+rnd()),17,21,12,1.4);
    s.x=x; s.miles=Math.round(s.miles*.75);
  });
  prefs.apps=window.__IDS; localStorage.setItem(P,JSON.stringify(d)); localStorage.setItem(P+'-prefs',JSON.stringify(prefs));
}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
async function shot(name,fn){
  const ctx=await b.newContext({viewport:{width:400,height:800},deviceScaleFactor:2.7,timezoneId:'America/Phoenix'}); const p=await ctx.newPage();
  p.on('pageerror',e=>console.log(name,e.message));
  await p.addInitScript(seed,{}); await p.addInitScript("window.__IDS=['l','u','dd','af','sp'];("+multi+")()");
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1500);
  await fn(p); await p.waitForTimeout(700); await p.screenshot({path:OUT+'/'+name+'.png'});
  console.log('=== '+name+'\n'+(await p.evaluate(()=>document.body.innerText)).slice(0,1800)); await ctx.close();
}
await shot('kept-1-home-v1',p=>p.evaluate(()=>{ document.getElementById('hero').scrollIntoView({block:'start'}); window.scrollBy(0,-12); }));
await shot('kept-2-taxes-v1',p=>p.evaluate(()=>{ keptGo('insights'); setIns('taxes'); window.scrollTo(0,0); }));
await shot('kept-3-compare-v1',p=>p.evaluate(()=>{ keptGo('insights'); setIns('compare'); window.scrollTo(0,0); }));
await b.close();})();
