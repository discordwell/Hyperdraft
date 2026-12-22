await page.goto('http://127.0.0.1:8262/play/f4b3759d2a2f487c');await page.waitForSelector('.t-play');await wait(6500);await shot('blk2-'+size);
const count=()=>page.evaluate(async()=>{let n=0;const t0=performance.now();const seen=[];await new Promise(ok=>{let last=t0;const f=()=>{const t=performance.now();n++;seen.push(Math.round(t-last));last=t;t-t0<4000?requestAnimationFrame(f):ok()};requestAnimationFrame(f)});return [Math.round(n/4),Math.max(...seen)]});
const a=await count();const c=count();await page.locator('.t-end').click();return [a,await c]
