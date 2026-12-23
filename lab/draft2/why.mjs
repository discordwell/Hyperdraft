import { open } from '~/tools/browse.mjs';
const at = 'http://127.0.0.1:5183', { page, close, problems } = await open({ size: 'desk', delay: 0 });
page.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 300))); page.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 300)));
const id = await fetch(at + '/api/layd', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scene: { mine: ['Attended Knight'], theirs: ['Reflector Mage'], hand: ['Doom Blade'], colours: 'WB', their_lands: 5 } }) }).then((r) => r.text());
console.log('id', id.slice(0, 200));
const t0 = Date.now(); await page.goto(`${at}/play/${JSON.parse(id)}`); await page.waitForSelector('.mx', { timeout: 60000 }).catch(() => {}); console.log((Date.now() - t0) + ' ms', (await page.evaluate(() => document.body.innerText)).slice(0, 400)); await page.screenshot({ path: '~/lab/draft2/out/why.png' }); console.log(JSON.stringify(await problems()).slice(0, 1500)); await close();
