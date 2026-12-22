/** A card game's candidates: a match on SERVER from a fixed deal, played by a player that fills its board, photographed
 * at the start of each of its turns. The strip along the top is cut off: the picture is the board. */
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

export async function cardGame(page, { id, recipe, server, all }) {
  const { seed = 7, turns = [3, 4, 5, 6, 7, 8], level = 'regular', decks = {} } = recipe;
  const ask = async (path, body) => {
    const answer = await fetch(`${server}/api/table${path}`, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!answer.ok) throw new Error(`${path}: ${answer.status} ${(await answer.text()).slice(0, 200)}`);
    return answer.json();
  };
  await page.addInitScript((game) => {
    localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game]));
    localStorage.setItem('hyperdraft:table:pace', '"fast"');
  }, id);
  let match = await ask('', { game: id, level, seed, ...decks });
  const taken = [];
  let mine = 0, over = false;
  const board = () => match.steps.at(-1)?.board;
  while (!over && mine < Math.max(...turns)) {
    while (match.turn === 'foe' && !match.over) match = await ask(`/${match.id}?since=${match.last - 1}&wait=20`);
    if (match.over) break;
    mine += 1;
    if (turns.includes(mine)) {
      await page.goto(`${server}/play/${match.id}`);
      await page.waitForSelector('.t-board [data-thing]', { timeout: 20000 });
      await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 }).catch(() => {});
      await wait(900);
      await page.mouse.move(2, 2);
      const things = await page.evaluate(() => new Set([...document.querySelectorAll('.t-board [data-thing]')].map((t) => t.dataset.thing)).size);
      taken.push({ name: `turn${mine}`, score: things, png: await page.locator('.t-board').screenshot() });
      if (!all && recipe.pick === `turn${mine}`) return taken;
    }
    // Its own turn: whatever it can put down, then an end; blows only sometimes, so that the board fills.
    const turn = board()?.turn;
    for (let n = 0; n < 40; n++) {
      const can = match.moves.filter((m) => !m.why_not);
      if (!can.length) break;
      const rank = (m) => (/end|pass|done/.test(m.kind) ? 3 : /attack/.test(m.kind) ? 2 : 1) + ((n * 7 + m.id.length * 3) % 5) / 10;
      const move = [...can].sort((a, b) => rank(a) - rank(b))[0];
      match = await ask(`/${match.id}/move`, { move: move.id, at: match.last });
      if (match.over || match.turn !== 'you' || board()?.turn !== turn) break;
    }
    over = match.over !== null;
  }
  if (!taken.length) throw new Error('the match ended before a turn worth a picture');
  return taken;
}
