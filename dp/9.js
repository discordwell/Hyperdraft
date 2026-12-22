const R = async () => {
const s = await g.now(); const ids = [...new Set(s.moves.filter((m) => !m.why_not).flatMap((m) => [m.source, ...(m.kind === 'look' ? m.targets : [])]).filter(Boolean))]
return await page.evaluate((ids) => ids.map((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return id + ' none'; const r = e.getBoundingClientRect(); let n = 0, own = 0, by = {}; for (let i = 1; i < 10; i++) for (let j = 1; j < 6; j++) { n++; const x = document.elementFromPoint(r.left + r.width * i / 10, r.top + r.height * j / 6)?.closest('[data-thing],[data-place],button'); const k = x?.dataset.thing ?? x?.dataset.place ?? x?.className ?? 'nothing'; if (k === id) own++; else by[k] = (by[k] ?? 0) + 1 } return `${id} ${Math.round(100 * own / n)}% ${JSON.stringify(by)}` }).join('\n'), ids)
}
const out = []
for (const [seed, deck, foe_deck] of [[9003,'wolfpack','silent']]) { await g.start({ seed, deck, foe_deck }); await wait(1500); await shot('guard'); out.push(seed + '\n' + (await R()).split('\n').filter((l) => !/^[ab]9/.test(l)).join('\n')); await g.pull('t1','shot',{name:'guard1'}); await wait(300); await shot('guard2'); out.push((await g.look('guard3')).split('\n').slice(-6).join('\n')) }
return out.join('\n')
