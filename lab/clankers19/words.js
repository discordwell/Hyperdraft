const out = []
const over = async (p) => { const r = await p.evaluate(() => { const r = document.querySelector('.clk-item').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }); await p.mouse.move(r[0] + 40, r[1]); await p.mouse.move(...r, { steps: 5 }) }
{ const p = await S.scene('desk', 19030, 'mirth', 'bulwark', { shot: false }); await over(p); await wait(1600); await S.shot(p, 'aim-bot'); 
  const q = await S.scene('desk', 19020, 'ethos', 'mirth', { shot: false }); await over(q); await wait(1600); await S.shot(q, 'aim-prog') }
const p = await S.page('desk'); await p.goto(B + '/draft/clankers/wiki'); await wait(1500); await p.getByText('Words', { exact: true }).first().click(); await wait(800)
for (const [i, y] of [0, 900, 1800, 2700].entries()) { await p.mouse.move(900, 500); if (y) await p.mouse.wheel(0, 900); await wait(400); await S.shot(p, 'words' + i) }
return out.concat(p.wrong).join('\n')
