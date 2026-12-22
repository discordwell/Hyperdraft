s=open('s.mjs').read()
s=s.replace("let last='';","""let last='';
const cdp=await page.context().newCDPSession(page);
const T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tdown=async(x,y)=>T('touchStart',x,y); 
""")
s=s.replace("else if(k==='tip'){","""else if(k==='names') console.log(await page.evaluate(()=>[...document.querySelectorAll('.cats-thing')].map(e=>{const r=e.getBoundingClientRect();return e.getAttribute('aria-label')+' @'+Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)}).join(' | ')));
 else if(k==='press'){const [x,y]=await mid(v); await T('touchStart',x,y); await page.waitForTimeout(900); console.log('PRESS',v,'=>',await page.evaluate(()=>[...document.querySelectorAll('.t-inspect-words')].map(e=>e.innerText.replace(/\\\\n+/g,' / ')).join(' || ')));}
 else if(k==='lift'){await T('touchEnd'); await page.waitForTimeout(500);}
 else if(k==='tdrag'){const [a,b]=v.split('>'); const [x,y]=await mid(a); const [X,Y]=await mid(b); await T('touchStart',x,y); for(let i=1;i<=12;i++){await T('touchMove',x+(X-x)*i/12,y+(Y-y)*i/12); await page.waitForTimeout(16);} await page.waitForTimeout(900);}
 else if(k==='tip'){""")
open('s.mjs','w').write(s)
