// 609 헤드리스: 인사·소식·프로필·SNS 사진용 — 템플릿 고르기 → 편집 화면 → 더 넣기 시트
const {chromium}=require('playwright');
const SC='/tmp/claude-0/-home-claude-ssaka-app/c897e278-4606-5e67-95ee-c002ac3e56cb/scratchpad/kind';
(async()=>{const b=await chromium.launch();
const errs=[];
for(const [ind,destBtn] of [['greeting'],['news'],['actor'],['insurance'],['restaurant','feed']]){
  const cx=await b.newContext({viewport:{width:390,height:844}});const p=await cx.newPage();p.on('pageerror',e=>errs.push(ind+': '+e.message));
  await p.route('**/api/**',r=>r.fulfill({contentType:'application/json',body:'{}'}));
  await p.goto('http://127.0.0.1:8765/make/');await p.waitForTimeout(800);
  if(destBtn){ await p.evaluate(()=>{try{localStorage.clear()}catch(e){}}); await p.evaluate(d=>{const b=document.querySelector('[data-dest="'+d+'"]');if(b)b.click();},destBtn); await p.waitForTimeout(300);}
  await p.evaluate(i=>{const b=document.querySelector('.inds button[data-ind="'+i+'"]')||document.querySelector('[data-ind="'+i+'"]');if(b)b.click();},ind);await p.waitForTimeout(1200);
  const s1=await p.evaluate(()=>({pick:!document.getElementById('tplPick').hidden,h:document.getElementById('tplH').textContent,n:document.querySelectorAll('#tplG .tpl-b').length,dest:document.body.classList.contains('dest-sns')}));
  if(!s1.pick){console.log(ind,'NO PICK',JSON.stringify(s1));await p.screenshot({path:SC+'-'+ind+'-0.png'});await p.close();continue;}
  await p.click('#tplG .tpl-b:nth-child(2)');await p.waitForTimeout(2500);
  const s2=await p.evaluate(()=>{const f=document.getElementById('frame').contentDocument;const sk=f&&f.querySelector('.sk');return {mode:document.body.classList.contains('tpl-mode'),style:sk&&sk.dataset.style,lay:sk&&sk.dataset.lay,ex:f?f.querySelectorAll('.sk-ex').length:0,title:document.getElementById('title').value,chips:[...document.querySelectorAll('#tplChips button')].filter(x=>!x.hidden).map(x=>x.dataset.tc),snsImg:!!document.getElementById('snsPvImg').getAttribute('src'),phone:getComputedStyle(document.querySelector('.preview .phone')).display}});
  console.log(ind,JSON.stringify(s1),JSON.stringify(s2));
  await p.screenshot({path:SC+'-'+ind+'.png'});
  await p.evaluate(()=>{const c=document.querySelector('#tplChips [data-tc="all"]:not([hidden])');if(c)c.click();});await p.waitForTimeout(400);
  const s3=await p.evaluate(()=>[...document.querySelectorAll('#peSheetBody input,#peSheetBody textarea,#peSheetBody select')].filter(x=>x.offsetParent!==null).map(x=>x.id).filter(Boolean).join(','));
  console.log('  all-sheet:',s3);
  await p.close();
}
console.log('errors',errs);await b.close();})();
