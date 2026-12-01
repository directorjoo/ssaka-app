// 609: 인사·소식·프로필·영업장 7~10 고르기 그림 (실제 카드 화면) — node thumbs2.js [out] [kind,...]
const {chromium}=require('playwright');
const out=process.argv[2]||'/home/claude/ssaka-app/img/tpl';
const kinds=(process.argv[3]||'greet,news,profile,shop').split(',');
const CARD={
 greet:(id,img)=>({template:'greet',design:id,title:'2026 새해 복 많이 받으세요',greet:['지난 한 해 고마웠습니다','새해에도 건강하시고 좋은 일만 가득하세요'],contact:{name:'싸바중고 32회 김싸바 드림'},image:img||undefined}),
 news:(id,img)=>({template:'greet',design:id,title:'싸바중고 동창회 12월 소식',subtitle:'2026년 12월호',body:['12/03 송년의 밤 장소 확정 — 압구정 순천만','12/10 32회 김싸바 동문 개업 축하','12/19 송년회 회비 입금 안내'],image:img||undefined}),
 profile:(id,img)=>({template:'profile',design:id,title:'김싸바',subtitle:'배우 · 모델',body:['「여수 밤바다」 주연 (2025)','단편 「식탁」 (2024)','178cm · 싸바 엔터테인먼트'],contact:{name:'김싸바',phone:'010-0000-0000'},buttons:['call','save'],image:img||undefined}),
 shop:(id,img)=>({template:'shop',design:id,theme:'light',shopq:1,title:'싸바 피트니스',greet:['첫 달 PT 2회 무료 체험, 편하게 들러 보세요.'],subtitle:'06:00 – 23:00 · 연중무휴',menus:[{n:'PT 10회',p:500000},{n:'1개월 헬스',p:70000}],body:['오늘의 소식: 12월 등록 시 운동복 증정'],contact:{name:'싸바 피트니스',phone:'02-000-0000'},place:{name:'싸바 피트니스',addr:'서울 강남구 싸바로 1'},buttons:['call','map','save'],image:img||undefined}),
};
const KEY={greet:'greet',news:'news',profile:'prof',shop:'shop'};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:900},deviceScaleFactor:1});
await p.route('**/api/**',r=>r.fulfill({contentType:'application/json',body:'{}'}));
await p.goto('http://127.0.0.1:8765/demo/');
for(const k of kinds){
  const list=await p.evaluate(k=>SsakaDesigns.TPLS[k].map(t=>({id:t.id,n:t.n,img:t.img})),k);
  for(const t of list){ if(k==='shop'&&t.n<7) continue;
    const c=CARD[k](t.id,t.img); const d=await p.evaluate(c=>SsakaCodec.encode(c),JSON.parse(JSON.stringify(c)));
    await p.goto('http://127.0.0.1:8765/demo/?d='+d);await p.waitForTimeout(800);
    const bx=await p.evaluate(()=>{const r=document.querySelector('.sk').getBoundingClientRect();return {x:r.x,y:r.y+window.scrollY};});
    await p.screenshot({path:out+'/'+KEY[k]+'-'+t.n+'.jpg',type:'jpeg',quality:82,clip:{x:bx.x,y:bx.y,width:390,height:640}});
  }
}
await b.close();})();
