// 603: 템플릿 고르기 그림 img/tpl/meet-N.jpg (390×640) — 실제 카드 화면을 찍음
// node thumbs.js [out_dir] [n,n,...] [photo|nophoto]
const {chromium}=require('playwright');
const out=process.argv[2]||'/home/claude/ssaka-app/img/tpl';
const only=(process.argv[3]||'').split(',').filter(Boolean).map(Number);
const mode=process.argv[4]||'';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:900},deviceScaleFactor:1});
await p.route('**/api/roster/**',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({count:12,people:14,no:1,maybe:0,list:[],pub:2})}));
await p.goto('http://127.0.0.1:8765/demo/');
const info=await p.evaluate(()=>{const D=SsakaDesigns;const ex={};D.TPL_USES.forEach(u=>u.list.forEach(n=>ex[n]=u.ex));return D.TPL.map(t=>({n:t.n,id:t.id,img:t.img,ex:ex[t.n]}));});
for(const t of info){ if(only.length? !only.includes(t.n) : t.n<11) continue;
  const e=t.ex; const img = mode==='nophoto' ? '' : mode==='photo' ? (t.img||'/img/ex/party-table.jpg') : t.img;
  const card={template:'club',design:t.id,theme:'light',meet:1,title:e.title,greet:e.greet.split('\n'),subtitle:e.subtitle,place:{name:e.place},info:[{k:'회비',v:e.mFee}],roster:{id:'tplthumb'+t.n,pub:2},contact:{name:'총무 김싸바'},buttons:['map']};
  if(img) card.image=img;
  const d=await p.evaluate(c=>SsakaCodec.encode(c),card);
  await p.goto('http://127.0.0.1:8765/demo/?d='+d);await p.waitForTimeout(900);
  await p.evaluate(()=>document.fonts.ready);
  const bx=await p.evaluate(()=>{const r=document.querySelector('.sk').getBoundingClientRect();return {x:r.x,y:r.y+window.scrollY};});
  await p.screenshot({path:out+'/meet-'+t.n+'.jpg',type:'jpeg',quality:82,clip:{x:bx.x,y:bx.y,width:390,height:640}});
}
await b.close();})();
