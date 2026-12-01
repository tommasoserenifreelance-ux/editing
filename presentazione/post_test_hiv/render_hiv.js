const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
await p.goto('file://'+process.cwd()+'/hiv.html');await p.waitForTimeout(1500);
const n=await p.$$eval('.s',e=>e.length);for(let i=1;i<=n;i++){const el=await p.$('#s'+i);await el.screenshot({path:'hiv_'+String(i).padStart(2,'0')+'.png'});}
await b.close();})()
