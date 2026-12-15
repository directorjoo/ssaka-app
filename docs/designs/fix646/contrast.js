const {chromium}=require('playwright');const B='http://localhost:8788';
const USES=(process.env.USES||'meet,shop,greeting,news,join,pro').split(',');
const SHOPQ=(process.env.SHOPQ||'카페').split(',');
(async()=>{const br=await chromium.launch();
const jobs=[];for(const u of USES){if(u==='shop')SHOPQ.forEach(q=>jobs.push([u,q]));else jobs.push([u,''])}
for(const [u,q] of jobs){
 const ctx=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const pg=await ctx.newPage();
 pg.on('pageerror',e=>console.log(u,'PAGEERR',e.message.slice(0,150)));pg.on('dialog',d=>d.accept());
 await pg.goto(B+'/make/',{waitUntil:'networkidle'});await pg.waitForTimeout(400);
 if(u==='shop'){await pg.click('#useSh [data-u=shop]');await pg.waitForTimeout(200);await pg.fill('#indQ',q);await pg.keyboard.press('Enter');await pg.waitForTimeout(700);const r=pg.locator('#indRes button:visible').first();if(await r.count())await r.click({timeout:3000}).catch(()=>{});}
 else if(u==='pro'){await pg.click('#useSh [data-u=pro]');await pg.waitForTimeout(200);await pg.locator('.msh-pros button').first().click();}
 else await pg.click(`#useSh [data-u=${u}]`);
 await pg.waitForTimeout(700);
 const names=await pg.$$eval('#tplG .tpl-b b',a=>a.map(b=>b.textContent));
 for(let t=0;t<names.length;t++){
   if(t>0){await pg.click('#tabDes',{timeout:4000}).catch(()=>{});await pg.waitForTimeout(400);}
   await pg.locator('#tplG .tpl-b').nth(t).click({timeout:3000}).catch(e=>console.log('fail',u,t));await pg.waitForTimeout(1000);
   const f=pg.frames().find(f=>/\/c\//.test(f.url()));if(!f){console.log('noframe',u,t);continue}
   const bad=await f.evaluate(()=>{
     function rgb(s){const m=s.match(/[\d.]+/g);if(!m)return [0,0,0,0];let v=m.map(Number);if(/^color\(/.test(s)){v=[v[0]*255,v[1]*255,v[2]*255,v.length>3?v[3]:1]}return v}
     function L(c){const a=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
     function bgOf(e){while(e){const cs=getComputedStyle(e);if(cs.backgroundImage!=='none'&&!/gradient/.test(cs.backgroundImage))return null;const c=rgb(cs.backgroundColor);if(cs.backgroundImage.includes('gradient')){const m=cs.backgroundImage.match(/(rgba?|color)\([^)]+\)/);if(m){const g=rgb(m[0]);if(g[3]===undefined||g[3]>.5)return g}}if((c[3]===undefined||c[3]>.5))return c;e=e.parentElement}return [255,255,255]}
     const out=[];const seen=new Set();
     document.querySelectorAll('.sk *').forEach(e=>{
       if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1))return;
       const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity<.3)return;
       if(e.closest('.sk-sendrow,.sk-what'))return;
       const bg=bgOf(e);if(!bg)return;const fg=rgb(cs.color);
       const a=L(fg),b=L(bg);const cr=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
       const ts=cs.textShadow!=='none';
       if(cr<(ts?1.6:2.6)){const k=e.className+'|'+e.textContent.trim().slice(0,14);if(!seen.has(k)){seen.add(k);out.push(cr.toFixed(1)+' '+(e.className||e.tagName).toString().slice(0,22)+' "'+e.textContent.trim().slice(0,14)+'" fg'+cs.color.replace(/ /g,'')+' bg'+bg.slice(0,3).join(','))}}
     });return out.slice(0,8)});
   if(bad.length)console.log('##',u+(q?':'+q:''),t+1,names[t],'\n   '+bad.join('\n   '));
 }
 console.log('== done',u,q,names.length);
 await ctx.close();
}
await br.close();})();
