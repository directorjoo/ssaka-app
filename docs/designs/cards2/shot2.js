const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1390,height:900},deviceScaleFactor:1});
for(const u of ['greet','news','profile','shop','sns']){await p.goto('file:///home/claude/ssaka-app/docs/designs/cards2/'+u+'.html');await p.waitForTimeout(800);await p.screenshot({path:'/home/claude/ssaka-app/docs/designs/cards2/'+u+'.png',fullPage:true});}
await b.close();})();
