export async function run({ page, g, wait, scene }) {
  const d = await g('?since=-1'), b = d.board ?? [...(d.steps ?? [])].reverse().find((x) => x.board)?.board ?? d.now?.board, cards = Object.values(b?.cards ?? (console.log(Object.keys(d)), {})).filter((c) => c.name && c.face && c.text), names = (process.env.CARDS ?? '').split(',').filter(Boolean)
  console.log(cards.length, cards.map((c) => c.name).join())
  let n = 0; for (const c of (names.length ? names.map((x) => cards.find((c) => c.name === x)).filter(Boolean) : cards.slice(0, 3))) {
    await page.evaluate((c) => { document.querySelector('.t-announce-card')?.remove(); const box = document.createElement('div'); box.className = 't-announce-card';
      box.innerHTML = `<div class="t-announce-face"><div class="mx-face" data-size="large" data-usual=""><span class="mx-blank"><b>${c.name}</b></span><img class="t-painting" src="${c.face}?w=640">${c.power !== undefined ? `<strong class="mx-face-pt">${c.power}/${c.toughness}</strong>` : ''}</div></div><p class="t-announce-words">${c.text}</p>`; (document.querySelector('.t-overlay') ?? document.querySelector('.t-table')).append(box) }, c)
    await wait(1500); await page.clock.runFor(800); await wait(300); await page.screenshot({ path: `./shots/ann-${scene}-${n++}.png` }) }
}
