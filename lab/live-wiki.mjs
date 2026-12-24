import { chromium } from '~/tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--disable-gpu'] }), S = 'https://hyperdraft.discordwell.com';
const p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage(); p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)));
let t = Date.now(); await p.goto(`${S}/draft/scp/wiki`); await p.waitForSelector('.wk-root', { timeout: 30000 }); console.log('wiki stands after', Date.now() - t, 'ms');
await p.click('.wk-q'); await p.keyboard.type('how do i win', { delay: 30 }); await p.waitForTimeout(900); await p.screenshot({ path: '/tmp/wl/live1.jpg', type: 'jpeg', quality: 85 });
await p.goto(`${S}/draft/yugioh/wiki`); await p.waitForSelector('.wk-root'); await p.click('.wk-q'); await p.keyboard.type('tribute', { delay: 30 }); await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/wl/live2.jpg', type: 'jpeg', quality: 85 });
await b.close();
