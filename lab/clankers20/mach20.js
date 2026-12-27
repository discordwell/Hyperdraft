const out = [], tag = globalThis.TAG ?? ''
const look = (page) => page.evaluate(() => { const box = (e) => e.getBoundingClientRect(), hits = (a, b, by = 1) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > by && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > by
  const signs = [...document.querySelectorAll('.t-board .clk-machine .clk-does')]
  const nums = [...document.querySelectorAll('.t-board .clk-robot .clk-tags:not([data-quiet]) .clk-duo > *, .t-board .clk-robot .clk-sums > .clk-live, .t-board .clk-robot .clk-chassis > *, .t-board .clk-shop > .clk-live, .clk-store > *, .clk-print, .clk-plate')]
  return signs.map((s) => { const r = box(s), over = nums.filter((n) => hits(r, box(n), 2)).map((n) => String(n.className.baseVal ?? n.className) + '@' + (n.closest('[data-thing]')?.getAttribute('aria-label') ?? '')), bodies = [...document.querySelectorAll('.t-board .clk-robot .clk-body, .t-board .clk-robot .clk-part')].filter((b) => hits(r, box(b), 3)).length
    return `${s.closest('.clk-machine').getAttribute('aria-label') ?? s.closest('.clk-machine').dataset.thing} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} figures ${bodies} numbers ${over.join('; ')}` }).join('\n  ') })
for (const size of ['desk', 'phone']) {
  for (const seed of [20001, 20002, 20003, 20004]) { const page = await S.scene(size, seed, 'bulwark', 'mirth', { ms: 2500, shot: false }); await S.shot(page, `m${tag}-${seed}-${size}`, size === 'desk' ? [0, 90, 1728, 420] : [0, 60, 390, 330]); out.push(`${seed} ${size}\n  ${await look(page)}`) }
  for (const id of ['c2000000b4560045', 'c2000000b4560063', 'c2000000f35a0058', 'c2000000f35a0067', 'c2000000f35a0094']) { const page = await S.page(size); await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500); await S.shot(page, `m${tag}-${id.slice(8)}-${size}`, size === 'desk' ? [0, 90, 1728, 420] : [0, 60, 390, 330]); out.push(`${id} ${size}\n  ${await look(page)}`) }
}
return out.join('\n')
