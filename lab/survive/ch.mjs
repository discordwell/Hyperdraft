import { open } from '~/tools/browse.mjs'
import { serve, stop, mine, act, choose } from '~/lab/survive/prove.mjs'
const [, , A, , port, folder] = process.argv, base = `http://127.0.0.1:${port}`
const post = (path, body) => fetch(`${base}/api${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())
const server = await serve(A), b = await open({ size: 'desk', delay: 20, dir: `${folder}/shots` }), { page } = b
await page.goto(base); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const { id } = await post('/table', { game: 'draft', level: 'regular', seed: 11 }); for (let n = 0; n < 7; n++) { const p = await mine(id); await post(`/table/${id}/move`, { move: choose(p, n).id, at: p.last }) }
await mine(id); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); console.log(await act(page, id, 99)); const p = await mine(id); console.log(JSON.stringify(p.moves.slice(0, 4))); console.log(await act(page, id, 3)); await b.shot('choose'); await b.close(); await stop(server); process.exit(0)
