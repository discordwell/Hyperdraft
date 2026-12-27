import { chromium } from '~/.npm/_npx/705bc6b22212b352/node_modules/playwright/index.mjs';
const b=await chromium.launch({headless:false,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-crash-reporter','--disable-setuid-sandbox']});
for (const [name,w,h,url] of [['desk',1728,934,'file://$LEAD/looks/cats/astra/index.html'],['phone',390,844,'file://$LEAD/looks/cats/astra/index.html?m=4']]) { const p=await b.newPage({viewport:{width:w,height:h}}); await p.goto(url); await p.screenshot({path:'/tmp/cats-'+name+'.png'}); await p.close(); }
await b.close();
