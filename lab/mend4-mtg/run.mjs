export async function run({ page, g, wait, film, scene }) {
  const btn = (t) => page.locator('button', { hasText: t }).first();
  const go = (re) => page.evaluate((r) => { const b = [...document.querySelectorAll('button')].find((b) => new RegExp(r).test(b.textContent.trim())); if (!b) return [...document.querySelectorAll('button')].map((b) => b.textContent.trim()).join('|'); b.click(); return 'pressed ' + b.textContent; }, re).then((x) => console.log(x));
  const steps = (await g()).last;
  const move = process.env.MOVE;
  if (move && !move.startsWith('^')) {
    const [name, x, y] = move.split('@'), box = await page.locator('.ty-fan .t-hand-card, .mx-hand .t-hand-card, .t-hand-card', process.env.NTH ? {} : { hasText: name }).nth(+process.env.NTH || 0).boundingBox();
    const [a, b] = [box.x + box.width / 2, box.y + box.height * 0.3], phone = page.viewportSize().width < 500;
    await page.mouse.move(a, b); await wait(300); await page.mouse.down(); await page.mouse.move(a, b - 60, { steps: 6 }); await page.mouse.move(+x || (phone ? 200 : 900), +y || (phone ? 430 : 560), { steps: 14 }); await wait(900);
    await film({ name: scene, act: () => page.mouse.up() });
  } else if (move) {
    await film({ name: scene, act: () => go(move) });
  } else if (scene === 'hurt') { console.log((await g()).moves.map((x) => `${x.kind}:${x.label}`).join(' | ').slice(0, 300)); await film({ name: scene, act: () => go('No blocks|^Block') }); }
  else { await btn(/All attack/).click(); await wait(1500); if (!['block','dduel','dwin'].includes(scene)) await film({ name: scene, act: () => go('^Attack') }); else { await btn(/^Attack/).click(); await wait(5000); await page.screenshot({ path: './shots/then.png' }); console.log((await g()).ask, (await g()).moves.map((x) => `${x.kind}:${x.label}`).join(' | ').slice(0, 300)); await film({ name: scene, act: () => go('Damage|^Go on|^Let|No answer|Done') }); } }
  const d = await g(`?since=${steps}`); console.log(d.steps.map((x) => `${x.n} ${x.kind} ${x.label} beats=${x.beats.map((b) => b.kind + JSON.stringify(b.blows ?? ''))}`).join('\n'));
}
