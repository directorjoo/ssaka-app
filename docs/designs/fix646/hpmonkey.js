const {chromium}=require('playwright');
const B='http://localhost:8788';
(async()=>{
 const br=await chromium.launch();
 const inds=['food','beauty','shop','academy'];
 for(const ind of inds){
  const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const pg=await ctx.newPage(); let errs=[];
  pg.on('pageerror',e=>errs.push('PAGEERR '+e.message.slice(0,160)));
  pg.on('dialog',d=>d.accept());
  pg.on('response',r=>{if(r.status()>=400&&r.url().startsWith(B))errs.push('HTTP '+r.status()+' '+r.url().replace(B,''))});
  await pg.addInitScript(()=>{const o=window.open;window.open=function(){window.__op=(window.__op||0)+1;return null};try{navigator.clipboard.writeText=async()=>{window.__op=(window.__op||0)+1}}catch(e){}});
  await pg.goto(B+'/hp/',{waitUntil:'networkidle'});
  await pg.click(`.ind[data-ind=${ind}]`); await pg.waitForTimeout(300);
  const skins=await pg.$$eval('#skins .skin',a=>a.map(b=>b.dataset.k));
  for(const sk of skins.slice(0,+process.env.NSK||99)){
   errs=[];
   await pg.goto(B+'/hp/',{waitUntil:'networkidle'}); await pg.evaluate(()=>localStorage.clear()); await pg.goto(B+'/hp/',{waitUntil:'networkidle'});
   await pg.click(`.ind[data-ind=${ind}]`); await pg.waitForTimeout(200);
   await pg.click(`#skins .skin[data-k=${sk}]`); await pg.waitForTimeout(500);
   // click each tab
   const tabs=await pg.$$eval('#edTabs [data-tab]',a=>a.map(b=>b.dataset.tab));
   let dead=[],n=0;
   for(const t of tabs){
     await pg.click(`#edTabs [data-tab="${t}"]`).catch(e=>errs.push('TABCLICK '+t)); await pg.waitForTimeout(150);
     // all visible clickable in #ed
     const cnt=await pg.$$eval('#ed button, #ed a, #ed [data-f], #ed [data-l], #ed [data-p]',a=>a.length);
     for(let i=0;i<cnt;i++){
       const info=await pg.evaluate(i=>{const el=document.querySelectorAll('#ed button, #ed a, #ed [data-f], #ed [data-l], #ed [data-p]')[i];if(!el)return null;const r=el.getBoundingClientRect();if(!r.width||!el.offsetParent)return null;el.scrollIntoView({block:'center'});const r2=el.getBoundingClientRect();const top=document.elementFromPoint(r2.left+r2.width/2,r2.top+r2.height/2);return {cov:!(top===el||el.contains(top)||top&&top.closest&&top.closest('#ed')===null&&false),covBy:top?(top.id||top.className||top.tagName).toString().slice(0,30):'',txt:(el.textContent||el.dataset.f||'').trim().slice(0,20),x:r2.left+r2.width/2,y:r2.top+r2.height/2}},i);
       if(!info)continue; n++;
       if(info.cov&&!/^(sh|bd)/.test(info.covBy)) {}
       const before=await pg.evaluate(()=>[location.href,document.getElementById('sh')&&!document.getElementById('sh').hidden,document.body.innerHTML,Math.round(scrollY),window.__op||0]);
       const pages0=ctx.pages().length;
       await pg.mouse.click(info.x,info.y); await pg.waitForTimeout(120);
       const after=await pg.evaluate(()=>[location.href,document.getElementById('sh')&&!document.getElementById('sh').hidden,document.body.innerHTML,Math.round(scrollY),window.__op||0]);
       if(ctx.pages().length>pages0){for(const p of ctx.pages().slice(pages0))await p.close();}
       if(after[0]===before[0]&&after[1]===before[1]&&after[2]===before[2]&&after[3]===before[3]&&after[4]===before[4]) dead.push(t+':'+info.txt+'('+info.covBy+')');
       // reset
       if(after[0]!==before[0]&&!after[0].startsWith(B+'/hp/')){await pg.goBack().catch(()=>{});await pg.waitForTimeout(300);}
       await pg.evaluate(()=>{const s=document.getElementById('sh');if(s&&!s.hidden){const c=document.querySelector('#sh .x,#shX,[data-close]');if(c)c.click();}});
       await pg.keyboard.press('Escape').catch(()=>{});
       const shOpen=await pg.evaluate(()=>{const s=document.getElementById('sh');return s&&!s.hidden});
       if(shOpen){await pg.evaluate(()=>history.back());await pg.waitForTimeout(150);}
       const onEd=await pg.evaluate(()=>!document.getElementById('s-ed').hidden);
       if(!onEd){errs.push('LEFT EDITOR after '+t+':'+info.txt);break;}
       await pg.click(`#edTabs [data-tab="${t}"]`).catch(()=>{});
     }
   }
   console.log('==',ind,sk,'tabs',tabs.length,'clicked',n,'dead',dead.length);
   if(dead.length)console.log('   DEAD',dead.slice(0,40).join(' | '));
   errs.forEach(e=>console.log('  ',e));
  }
  await ctx.close();
 }
 await br.close();
})();
