// new.mjs desk|phone : somebody new opens a draft: the sealed packet, the pack, (DECK=1: the deck, the first match)
import { open } from '~/tools/browse.mjs';
const size = process.argv[2] ?? 'desk', at = 'http://127.0.0.1:5183', { page, close, problems, shot } = await open({ size, delay: 0, dir: '~/lab/draft2/out/shots' }), wait = (n) => new Promise((ok) => setTimeout(ok, n));
const press = (r) => page.evaluate((r) => { const e = [...document.querySelectorAll('button')].find((x) => !x.disabled && new RegExp(r).test(x.textContent.trim())); e?.click(); return e?.textContent; }, r);
await page.goto(at + '/draft/draft'); await wait(2500); console.log(await press('^Open the packs')); await page.waitForSelector('.dr-wrap', { timeout: 20000 }); await wait(1500); await shot(`new-${size}-1`);
await press('^Open it'); await wait(1600); await shot(`new-${size}-2`);
if (process.env.DECK) {
  const id = page.url().split('/').pop(); console.log(id);
  for (let i = 0; i < 60; i++) {
    const r = await page.evaluate(async (id) => (await fetch(`/api/draft/${id}`)).json(), id); if (r.phase !== 'pick') break;
    await page.evaluate(async ([id, names, made]) => { const r = await fetch(`/api/draft/${id}/pick`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ names, cards: names, at: made, made }) }); if (!r.ok) throw new Error(await r.text()); }, [id, r.pack.slice(0, r.take), r.picks.made]);
  }
  await page.reload(); await wait(3500); await shot(`new-${size}-3`);
  console.log(await press('^Play ')); await page.waitForSelector('.mx', { timeout: 30000 }); await wait(5000); await shot(`new-${size}-4`);
  console.log(await press('^Keep')); await wait(4000); await shot(`new-${size}-5`);
}
console.log(JSON.stringify((await problems()).filter((p) => !/404/.test(p)))); await close();
