/** A card game's candidates: a match on SERVER from a fixed deal, played by a player that fills its board, photographed
 * at the start of each of its turns (`turn5`) and when it has done what it could (`turn5-played`). The strip along the
 * top is cut off: the picture is the board. */
const ENDS = /end|pass|done/;
const BLOWS = /attack|strike|raid/;
/** How many things lie on your side of the board: every id under `you` that is in no hand, pile or yard. */
const inPlay = (board) => Object.entries(board?.you ?? {}).filter(([where]) => !/hand|grave|discard|deck|library|yard|pile|spent/.test(where))
  .reduce((n, [, held]) => n + (Array.isArray(held) ? held.length : 0), 0);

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
  /** Photographs the board as it stands; true when it was the one asked for. */
  const look = async (name) => {
    if (!all && recipe.pick && recipe.pick !== name) return false;
    await page.goto(`${server}/play/${match.id}`);
    await page.waitForSelector('.t-board [data-thing]', { timeout: 90000 });
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 60000 }).catch(() => {});
    if (await page.locator('.t-board canvas').count()) await wait(12000); // a world that lights itself first
    await wait(900);
    await page.mouse.move(2, 2);
    const things = await page.evaluate(() => new Set([...document.querySelectorAll('.t-board [data-thing]')].map((t) => t.dataset.thing)).size);
    taken.push({ name, score: things, png: await page.locator('.t-board').screenshot() });
    return !all && recipe.pick === name;
  };
  while (!over && mine < Math.max(...turns)) {
    while (match.turn === 'foe' && !match.over) match = await ask(`/${match.id}?since=${match.last - 1}&wait=20`);
    if (match.over) break;
    mine += 1;
    if (turns.includes(mine) && (await look(`turn${mine}`))) return taken;
    // Its own turn: whatever puts the most on its side of the board, looked at first; a blow now and then; then an end.
    const turn = board()?.turn;
    for (let n = 0; n < 40; n++) {
      const can = match.moves.filter((m) => !m.why_not);
      const quiet = can.filter((m) => !ENDS.test(m.kind) && !BLOWS.test(m.kind)).slice(0, 24);
      let best = null, most = inPlay(board());
      for (const m of quiet) {
        const seen = await ask(`/${match.id}/preview`, { move: m.id, at: match.last }).catch(() => null);
        const now = inPlay(seen?.board ?? seen?.steps?.at(-1)?.board ?? board());
        if (now > most) [best, most] = [m, now];
      }
      const end = can.find((m) => ENDS.test(m.kind));
      const move = best ?? (mine % 2 ? can.find((m) => BLOWS.test(m.kind)) : undefined) ?? end ?? quiet[0] ?? can[0];
      if (!move) break;
      if (move === end && turns.includes(mine) && (await look(`turn${mine}-played`))) return taken;
      match = await ask(`/${match.id}/move`, { move: move.id, at: match.last });
      if (match.over || match.turn !== 'you' || board()?.turn !== turn) break;
    }
    over = match.over !== null;
  }
  if (!taken.length) throw new Error('the match ended before a turn worth a picture');
  return taken;
}
