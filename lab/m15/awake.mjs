import { lab, wait } from './lab.mjs'
const id = process.argv[2], API = 'http://127.0.0.1:8995'
const l = await lab('desk', { storage: { 'hyperdraft:table:intro': '["draft","mtg"]' } }); await l.go('/play/' + id, 4500); await l.shot('awake-0')
await l.p.route('**/move', async (r) => { const b = JSON.parse(r.request().postData()); b.move = 'cast:c00000d3|ab:hand:warp'; await r.continue({ postData: JSON.stringify(b) }) }, { times: 1 })
const b = l.p.locator('.mx-buttons button.t-main, button:has-text("End turn")').first(); console.log(await b.textContent()); await b.click(); await wait(3000); await l.shot('awake-1')
await l.end()
