const {chromium}=require('playwright');const B='http://localhost:8788';
const USES=(process.env.USES||'meet,greeting,news,join,shop,pro').split(',');
(async()=>{const br=await chromium.launch();
for(const u of USES){
 for(const g of [0,1]){
  const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const pg=await ctx.newPage();let errs=[];
  pg.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,150)));pg.on('dialog',d=>d.accept());
  pg.on('response',r=>{if(r.status()>=400&&r.url().startsWith(B))errs.push('HTTP '+r.status()+' '+r.url().replace(B,'').slice(0,80))});
  await pg.goto(B+'/make/',{waitUntil:'networkidle'});await pg.waitForTimeout(400);
  await pg.click(`#useSh .msh-seg [data-g="${g}"]`);await pg.waitForTimeout(200);
  const dests=await pg.$$eval('#useSh .msh-dest button',a=>a.map(b=>b.textContent.trim()));
  await ctx.close();
  for(let di=0;di<dests.length;di++){
   const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const pg=await ctx.newPage();errs=[];
   pg.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,150)));pg.on('dialog',d=>d.accept());
   pg.on('response',r=>{if(r.status()>=400&&r.url().startsWith(B)&&!/\/api\/(place|today|letter)/.test(r.url()))errs.push('HTTP '+r.status()+' '+r.url().replace(B,'').slice(0,80))});
   await pg.goto(B+'/make/',{waitUntil:'networkidle'});await pg.waitForTimeout(400);
   await pg.click(`#useSh .msh-seg [data-g="${g}"]`);await pg.waitForTimeout(150);
   await pg.locator('#useSh .msh-dest button').nth(di).click();await pg.waitForTimeout(150);
   if(u==='shop'){await pg.click('#useSh [data-u=shop]');await pg.waitForTimeout(200);await pg.fill('#indQ','카페');await pg.keyboard.press('Enter');await pg.waitForTimeout(500);const r=pg.locator('#indRes button:visible').first();if(await r.count())await r.click({timeout:3000}).catch(()=>errs.push('indRes'));}
   else if(u==='pro'){await pg.click('#useSh [data-u=pro]');await pg.waitForTimeout(200);await pg.locator('.msh-pros button').first().click();}
   else await pg.click(`#useSh [data-u=${u}]`);
   await pg.waitForTimeout(700);
   const nt=await pg.$$eval('#tplG .tpl-b',a=>a.length);
   let res=[];
   for(let t=0;t<Math.min(nt,+process.env.NT||3);t++){
     const open=await pg.evaluate(()=>{const s=document.getElementById('desSh');return s&&s.classList.contains('on')||getComputedStyle(s).display!=='none'&&!s.hidden&&s.getBoundingClientRect().height>0});
     if(t>0){await pg.click('#tabDes',{timeout:4000}).catch(e=>errs.push('tabDes'));await pg.waitForTimeout(400);}
     await pg.locator('#tplG .tpl-b').nth(t).click({timeout:3000}).catch(e=>errs.push('tpl click fail '+t));await pg.waitForTimeout(700);
     const fr=await pg.evaluate(()=>{const f=document.querySelector('.preview iframe, #pvFrame0, iframe');return document.querySelectorAll('iframe').length});
     res.push(t);
   }
   // finish
   await pg.evaluate(()=>{document.querySelectorAll('.msh').forEach(s=>{const x=s.querySelector('.msh-x');if(x&&s.getBoundingClientRect().height>0)x.click()})});await pg.waitForTimeout(300);
   await pg.evaluate(()=>{const f=[document.getElementById('finish'),document.getElementById('peDone')].find(b=>b&&b.getBoundingClientRect().height>0);if(f)f.click();else throw 0}).catch(e=>errs.push('finish click fail'));await pg.waitForTimeout(1500);
   const st=await pg.evaluate(()=>{const v=id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.getBoundingClientRect().height>0};return {pv:v('pvModal')||!!document.querySelector('#pvFrame')&&document.querySelector('#pvFrame').getBoundingClientRect().height>0,done:v('doneModal')}});
   if(st.pv&&!st.done){await pg.click('#pvOk').catch(()=>errs.push('pvOk fail'));await pg.waitForTimeout(2500);}
   const st2=await pg.evaluate(()=>{const e=document.getElementById('doneModal');return e&&!e.hidden&&e.getBoundingClientRect().height>0});
   await pg.screenshot({path:`mk_${u}_${g}_${di}.jpg`,type:'jpeg',quality:50});
   console.log('==',u,g?'SNS':'KT',dests[di],'tpls',nt,'done',st2,errs.length?'\n   '+errs.join('\n   '):'');
   await ctx.close();
  }
 }}
await br.close();})();
