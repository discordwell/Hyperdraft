M.size='phone'; M.seen=0; M.cdp = await S.context.newCDPSession(S.page);
const T=async(type,p)=>M.cdp.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p.x,y:p.y,id:1}]:[]}); M.T=T;
M.pt=async(t)=>typeof t==='object'?t:(['table','hearth','hand'].includes(t)?M.place(t):M.at(t));
M.drag=async(a,b,{hold,after,drop=true}={})=>{const p=await M.pt(a),q=await M.pt(b); if(!p||!q) return 'no spot '+JSON.stringify([p,q]); await T('touchStart',p); await wait(40); for(let i=1;i<=10;i++){await T('touchMove',{x:p.x+(q.x-p.x)*i/10,y:p.y+(q.y-p.y)*i/10}); await wait(16)} await wait(400); if(hold){await wait(500); await shot(hold)} if(!drop){for(let i=1;i<=5;i++){await T('touchMove',{x:q.x+(p.x-q.x)*i/5,y:q.y+(p.y-q.y)*i/5}); await wait(16)}} await T('touchEnd'); await wait(150); if(after) await shot(after); return 'ok'};
M.tap=async(a)=>{const p=await M.pt(a); if(!p) return 'none'; await S.page.touchscreen.tap(p.x,p.y); await wait(400)};
M.hold=async(a,n)=>{const p=await M.pt(a); await T('touchStart',p); await wait(900); await shot(n); await T('touchEnd'); await wait(300)};
M.endAt=async()=>{const b=S.page.getByText(/^End turn$/).last(); await b.tap()};
M.end=async(n)=>{await M.endAt(); return M.watch(n)};
await page.goto(base+'/draft'); await wait(2500); await shot('80-front'); await page.getByText('Nine Fires').first().tap(); await wait(1000); if(page.url().endsWith('/draft')) {await page.locator('text=Play').first().tap(); await wait(1000)} await wait(2500); await shot('80-door'); return [page.url(), await S.problems()]
