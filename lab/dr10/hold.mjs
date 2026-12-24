import { chromium } from 'playwright';
const [, , url, x, y, name] = process.argv, b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage();
await p.goto(`http://127.0.0.1:5195${url}`); await p.waitForSelector('.dr-car'); await p.waitForTimeout(1500);
const d = await c.newCDPSession(p); await d.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: +x, y: +y, id: 1 }] }); await p.waitForTimeout(1000);
await p.screenshot({ path: `out/${name}.png` }); await d.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await b.close();
