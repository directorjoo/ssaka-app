// 609 헤드리스: SNS 사진용 템플릿 10장을 실제 캔버스로 (피드 4:5 + 스토리 9:16) → 고르기 그림 sns-N.jpg 도 만듦
const {chromium}=require('playwright');const fs=require('fs');
const SC='/tmp/claude-0/-home-claude-ssaka-app/c897e278-4606-5e67-95ee-c002ac3e56cb/scratchpad/sns';
const THUMB=process.argv[2]||'';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/api/**',r=>r.fulfill({contentType:'application/json',body:'{}'}));
await p.goto('http://127.0.0.1:8765/make/');await p.waitForTimeout(1200);
const res=await p.evaluate(async()=>{
  const D=SsakaDesigns,out=[];
  for(const t of D.TPLS.sns){
    const card={template:'shop',design:t.id,shopq:1,title:'짱뚱어탕 오늘 끓였어요',greet:['순천만 갯벌 짱뚱어로 정성껏'],subtitle:'11:30 – 22:00 · 일요일 휴무',menus:[{n:'짱뚱어탕',p:15000},{n:'굴국밥',p:12000}],body:['짱뚱어탕 15000','굴국밥 12000'],contact:{name:'압구정 순천만',phone:'02-541-2125'},place:{name:'압구정 순천만',addr:'서울 강남구 신사동 609-1'},image:t.img||undefined};
    const list=await SsakaExport.sns(card,JSON.parse(JSON.stringify(D.get(t.id))),{sizes:['p45','story'],industry:'restaurant',menu:[{n:'짱뚱어탕',p:15000},{n:'굴국밥',p:12000}]});
    for(const x of list){const fr=new FileReader();const u=await new Promise(r=>{fr.onload=()=>r(fr.result);fr.readAsDataURL(x.blob);});out.push({n:t.n,sz:x.sizeId,u});}
  }
  return out;});
for(const r of res){fs.writeFileSync(SC+'-'+r.n+'-'+r.sz+'.jpg',Buffer.from(r.u.split(',')[1],'base64'));}
console.log('made',res.length,'errors',errs);await b.close();})();
