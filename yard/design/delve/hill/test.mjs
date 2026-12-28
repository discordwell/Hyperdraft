// node test.mjs: what the toy promises, held against hundreds of hills. Prints a line for each promise and ends with 1 if one is broken.
import { BANDS, FINDS, H, HALL_Y, HAS, NUM, R, SHOWN, SPARES, W, bearSign, byWater, deep, dig, forecast, ground, isGreat, known, legal, lulled, reach, risen, route, settles, sides, sign, shelfAt, start, step, targets, way, woken } from "./rules.mjs";
import { dice } from "./ground.mjs";
import { PLAYERS, play } from "./players.mjs";

/** The first hill, as one number. */
const FIRST = 3906231251;
let broken = 0;
const holds = (what, bad) => { console.log(`${bad.length === 0 ? "ok    " : "BROKEN"} ${what}${bad.length > 0 ? `: ${bad.length}, first ${JSON.stringify(bad[0])}` : ""}`); if (bad.length > 0) broken++; };
const same = (a, b) => a.length === b.length && a.every((x, n) => x === b[n]);
const hills = Array.from({ length: 150 }, (_, n) => ({ seed: n * 37 + 1, hard: n % 2 === 0, met: n % 3 === 0 ? Object.fromEntries(FINDS.map((f, i) => [f, (i * n) % 5])) : {} }));
/** A hill dug at random, with what `each` makes of every swing. `chased`: with a bear that wakes early, by somebody who digs on where she stands. */
function wander(how, each, chased = false) {
  let s = start(how); const d = dice(how.seed * 7 + 3);
  if (chased) s.breath = 6;
  for (let n = 0; n < 700 && !s.end; n++) {
    const every = legal(s), here = chased ? every.filter((o) => sides(Number(o.key.slice(1))).includes(s.at)) : every, all = here.length > 0 ? here : every, low = all.filter((o) => o.kind === "room" || o.kind === "end"), o = low.length > 0 && d.next() < 0.3 ? d.pick(low) : d.pick(all);
    each(s, o.key);
    s = step(s, o.key).state;
  }
  return s;
}

{
  const bad = [];
  for (const how of hills) { const a = JSON.stringify(start(how)), b = JSON.stringify(start(how)); if (a !== b) bad.push(how.seed); if (a !== JSON.stringify(JSON.parse(a))) bad.push(how.seed); }
  holds("the same seed gives the same hill, as plain JSON", bad);
}
{
  // 2026-12-27: this very hill is asked for as the first one anybody opens (seed 1, nothing met). A change to how hills are laid may not change it.
  // 2026-12-28: the bear's den, the strongroom and the thick seams were laid into its slate; every block that was no slate lies where it lay.
  const s = start({ seed: 1 }), all = [...s.rock, ...s.has, ...s.left, ...s.rooms.map((r) => r.x * 100 + r.kind.length), ...s.chests.map((c) => c.length)].reduce((n, x) => (Math.imul(n, 31) + x) >>> 0, 7);
  holds("the first hill is the one that was chosen", all === FIRST ? [] : [`${all} for ${FIRST}`]);
}
{
  const bad = [];
  for (const how of hills.slice(0, 60)) wander(how, (s, key) => { const was = JSON.stringify(s), a = step(s, key), b = step(s, key); if (JSON.stringify(s) !== was) bad.push([how.seed, key, "changed its input"]); if (JSON.stringify(a) !== JSON.stringify(b)) bad.push([how.seed, key, "came out otherwise"]); });
  holds("a swing never changes the state it is given, and always comes out the same", bad);
}
{
  const bad = [];
  for (const how of hills) {
    const s = start(how), { cost } = reach(s);
    // From open ground to every room of the first shelf, and from every room to every one of the next, and to the hall.
    for (const r of s.rooms.filter((x) => x.band === 0)) if (Math.min(...r.cells.map((i) => cost[i])) === Infinity) bad.push([how.seed, "first shelf"]);
    for (const from of s.rooms) {
      const t = { ...s, rock: s.rock.map((k, i) => (from.cells.includes(i) ? R.OPEN : k === R.OPEN ? R.EARTH : k)) }, c = reach(t).cost;
      if (from.band === BANDS - 1) { if (Math.min(...Array.from({ length: W }, (_, x) => c[HALL_Y * W + x])) === Infinity) bad.push([how.seed, "hall"]); }
      else for (const r of s.rooms.filter((x) => x.band === from.band + 1)) if (Math.min(...r.cells.map((i) => c[i])) === Infinity) bad.push([how.seed, from.band, "next shelf"]);
    }
  }
  holds("every room can be reached from every room above it", bad);
}
{
  const bad = [];
  for (const how of hills) { const s = start(how); if (sides(6 + W).every((i) => i >= 0) && !legal(s).some((o) => o.kind === "dig")) bad.push(how.seed); for (let i = 0; i < W * H; i++) { if (s.rock[i] === R.LOOSE && (s.rock[i + W] === R.OPEN || s.rock[i + W] === R.HOLLOW)) bad.push([how.seed, i, "hangs"]); if (s.rock[i] === R.SPRING && sides(i).some((j) => s.rock[j] === R.HOLLOW || s.rock[j] === R.OPEN)) bad.push([how.seed, i, "leaks"]); } }
  holds("nothing falls or runs before she has made a swing", bad);
}
{
  // What the page says of a way is what the way does, as long as nothing comes to light on it.
  const bad = []; let same = 0;
  const FACTS = ["health", "ore", "gold", "level", "breath", "over", "ahead", "moss", "end", "short"];
  for (const how of hills) {
    let s = start(how); const d = dice(how.seed + 11);
    for (let n = 0; n < 60 && !s.end; n++) {
      const k = known(s), map = reach(k), goals = map.cost.map((c, i) => (c > 0 && c < 9 ? i : -1)).filter((i) => i >= 0), to = d.pick(goals), blocks = way(k, to, map), said = dig(k, blocks, false), done = dig(s, blocks, true);
      // Something came to light if a block was not what she took it for, and has been lit or changed since.
      const t = done.state, dark = done.events.some((e) => e.e === "asked" || e.e === "keepsake") || s.rock.some((r, i) => s.seen[i] < 2 && (r !== k.rock[i] || s.has[i] !== k.has[i]) && (t.seen[i] === 2 || t.rock[i] !== r || t.has[i] !== s.has[i]));
      if (!dark && !done.stopped) { same++; for (const f of FACTS) if (said.state[f] !== done.state[f]) bad.push([how.seed, n, f, said.state[f], done.state[f]]); }
      s = done.state;
    }
  }
  holds(`what is said of a way before is what it does (${same} ways)`, bad);
}
{
  const bad = []; let rides = 0;
  const heard = (r) => r.events.reduce((n, e) => n + (e.e === "noise" && e.quiet === null ? e.n : 0), 0);
  for (const how of hills) {
    let s = start(how); const d = dice(how.seed + 5);
    for (let n = 0; n < 60 && !s.end; n++) {
      const k = known(s), map = reach(k), goals = map.cost.map((c, i) => (c > 0 && c < 20 ? i : -1)).filter((i) => i >= 0);
      const quiet = settles(k).length === 0;
      if (quiet && k.rails.some((r) => k.rock[r.from] === R.CART)) for (const to of goals) {
        const r = route(k, [to]), by = dig(k, r.blocks, false), blocks = way(k, to, map), straight = dig(k, blocks, false), byCart = !same(r.blocks, blocks);
        if (byCart) rides++;
        // Where the bear gets her on either way, neither gets there.
        if (straight.state.end === "lost") continue;
        if (heard(by) !== r.heard || (straight.state.rock[to] === R.OPEN && by.state.rock[to] !== R.OPEN) || (byCart && heard(by) >= heard(straight))) bad.push([how.seed, n, to, r.heard, heard(straight)]);
      }
      s = dig(s, way(k, d.pick(goals.filter((g) => map.cost[g] < 7)), map), true).state;
    }
  }
  holds(`a way by the cart gets there and is no louder (${rides})`, rides > 20 ? bad : ["too few carts to say so"]);
}
{
  // 2026-12-28: with the bear's sleep spent, a press on the iron door under her feet sent her three layers up to a cart. The bear met her on that trip, so
  // less of it was heard, and it passed for the quiet way. What she stands beside she digs from there, and a ride on which the bear meets her is none.
  const far = [], met = []; let near = 0, rides = 0, chased = 0;
  const about = (how, up) => wander(how, (was, key) => {
    const often = Number(key.slice(1)) % 3 === 0;
    for (const s of was.bear.up ? [was] : [was, { ...was, breath: 0 }]) {
      const k = known(s), carts = k.rails.map((r) => r.from).filter((i) => k.rock[i] === R.CART), all = targets(k), goal = (i) => k.rooms.find((r) => r.cells.includes(i))?.cells ?? [i];
      if (carts.length === 0) continue;
      for (const i of all.filter((j) => sides(j).includes(k.at))) { near++; const { blocks } = route(k, goal(i)); if (blocks.length !== 1 || !sides(blocks[0]).includes(k.at)) far.push([how.seed, s.swings, i, blocks]); }
      if (!often) continue;
      const { cost } = reach(k);
      for (const cells of [...k.rooms.filter((r) => !r.open).map((r) => r.cells), ...cost.flatMap((c, i) => (c > 0 && c < 14 && i % 7 === 0 && k.rock[i] !== R.ROOM ? [[i]] : []))]) {
        const r = route(k, cells);
        if (r === null || !r.blocks.some((i) => carts.includes(i) && !cells.includes(i))) continue;
        rides++;
        const ev = dig(k, r.blocks, false).events;
        if (ev.some((e) => e.e === "comes")) chased++;
        if (ev.some((e) => e.e === "meets")) met.push([how.seed, s.swings, r.to, r.blocks]);
      }
    }
  }, up);
  for (const how of hills.slice(0, 60)) { about(how, false); about(how, true); }
  holds(`what she stands beside is dug from where she stands (${near})`, near > 500 ? far : ["too few to say so"]);
  holds(`on no ride by a cart does the bear meet her (${rides}, ${chased} of them with the bear on its way)`, rides > 50 && chased > 10 ? met : ["too few to say so"]);
}
{
  // 2026-12-28: a stone lay on a room, its sign said 5, and the way the page took there dug the stone out and cost 13.
  const bad = []; let kept = 0, other = 0;
  for (const how of hills) wander(how, (s) => {
    const k = known(s);
    for (const r of k.rooms) {
      const said = sign(k, r), to = said.by === "loose" ? route(k, r.cells) : null;
      if (to === null) continue;
      const quietest = way(k, to.to, reach(k));
      if (quietest === null || !same(to.blocks, quietest)) other++;
      const ev = dig(k, to.blocks, false).events, fight = ev.find((e) => e.e === "fight");
      if (fight === undefined || ev.some((e) => e.e === "wakes" || e.e === "flees")) continue;
      kept++;
      // Ore on the way may make the fight cheaper, never dearer. Where the stone is the only way in, it has to go.
      const free = r.cells.some((i) => reach(k, r.cells.map((c) => c - W).filter((c) => k.rock[c] === R.LOOSE)).cost[i] < Infinity);
      if (free && fight.cost > said.cost) bad.push([how.seed, r.x, r.band, fight.cost, said.cost]);
    }
  });
  holds(`a way to a room keeps the stone that its sign counts on (${kept}, ${other} of them another way than the quietest)`, other > 5 ? bad : ["too few of them to say so"]);
}
{
  // The same for a way that only goes past such a stone: it is not dug out for the sake of a noise or two.
  const bad = []; let past = 0;
  for (const how of hills.slice(0, 40)) wander(how, (s) => {
    const k = known(s), on = settles(k);
    if (on.length === 0) return;
    const map = reach(k), round = reach(k, on);
    for (let to = W; to < HALL_Y * W; to++) if (map.cost[to] > 0 && map.cost[to] < 12 && k.rock[to] !== R.ROOM && !on.includes(to) && way(k, to, map).some((i) => on.includes(i))) {
      past++;
      const r = route(k, [to]), heard = (blocks) => dig(k, blocks, false).events.reduce((n, e) => n + (e.e === "noise" && e.quiet === null ? e.n : 0), 0);
      if (round.cost[to] < Infinity && heard(way(k, to, round)) <= heard(way(k, to, map)) + SPARES && r.blocks.some((i) => on.includes(i))) bad.push([how.seed, to]);
    }
  });
  holds(`a way past a stone that would end a fight goes round it (${past})`, past > 20 ? bad : ["too few of them to say so"]);
}
{
  const bad = [];
  for (const how of hills) wander(how, (s, key) => {
    const a = step(s, key), hall = a.events.find((e) => e.e === "hall");
    if (hall === undefined) return;
    // The number at the foot of the page, one swing before.
    const f = forecast(s);
    if (f.health !== a.state.health || f.short !== a.state.short) bad.push([how.seed, f, a.state.health]);
  });
  holds("the hall ends as the page said it would", bad);
}
{
  // 2026-12-28: a stone that fell on a foe lay in his room, where nobody could see it, and her way out cost a noise more than it showed.
  const bad = []; let fell = 0;
  for (const how of hills) wander(how, (s, key) => {
    const r = step(s, key);
    fell += r.events.filter((e) => e.e === "falls" && e.bits).length;
    // A room that only the bear has been through is open ground that is not hers yet.
    for (const x of r.state.rooms) if (x.open) for (const i of x.cells) if (r.state.rock[i] !== R.OPEN && r.state.rock[i] !== R.HOLLOW) bad.push([how.seed, key, i]);
  });
  holds(`nothing stands in a room she has opened (${fell} stones fell into one)`, fell > 20 ? bad : ["too few stones to say so"]);
}
{
  // 2026-12-28: as long as the number at the bear is not used up, it sleeps; a way of just that many noises is safe.
  const bad = []; let woken = 0;
  for (const how of hills) wander(how, (s, key) => {
    const r = step(s, key), heard = r.events.reduce((n, e) => n + (e.e === "noise" && e.quiet === null ? e.n : 0), 0);
    if (risen(s) || r.events.some((e) => e.e === "keepsake")) return;
    if (risen(r.state)) woken++;
    if (risen(r.state) !== heard > s.breath) bad.push([how.seed, key, heard, s.breath]);
  });
  holds(`the bear sleeps through as many noises as the page says (${woken} woken)`, woken > 20 ? bad : ["too few woken to say so"]);
}
{
  // The straight way down leaves it asleep in every hill, on Regular and on Hard: whoever wakes it has dug for more.
  const bad = []; let most = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const how = { seed, hard: seed % 2 === 0 }, s = { ...start(how), health: 999, most: 999 }, end = play(PLAYERS.down, s).state;
    most = Math.max(most, s.breath - end.breath);
    if (end.bear.up) bad.push(how);
  }
  holds(`no hill forces it awake (${most} noises at most)`, bad);
}
{
  // As long as it sleeps the boss takes less, and the number at the hall says how much; the swing that wakes it takes that away.
  const bad = []; let woke = 0;
  for (const how of hills) wander(how, (s, key) => {
    const f = forecast(s), n = NUM[s.hard ? "hard" : "regular"], r = step(s, key).state;
    if (f.asleep !== (s.bear.up ? 0 : Math.min(n.asleep, f.boss + f.asleep - n.least))) bad.push([how.seed, key, f]);
    if (s.bear.up || !r.bear.up || r.bear.hers || r.end) return;
    woke++;
    if (forecast(r).asleep !== 0) bad.push([how.seed, key, "still asleep"]);
  });
  holds(`the boss is warned when the bear wakes (${woke})`, woke > 20 ? bad : ["too few woken to say so"]);
}
/** The same moment of a hill, with a block beside her that takes a hundred swings: so many noises can be made without her taking a step. */
function knocking(s) {
  const mine = ground(s), i = sides(s.at).find((j) => s.rock[j] === R.STONE || s.rock[j] === R.EARTH);
  if (i === undefined || !mine[s.at] || byWater(s, i)) return null;
  const t = structuredClone(s);
  t.rock[i] = R.STONE; t.left[i] = 100; t.has[i] = 0; t.moss = 0; t.kept = [];
  return { t, key: `d${i}` };
}
{
  // The number at the bear and the prints of its way are what it then does, noise by noise, as long as the hill does not get in its way.
  const bad = []; let met = 0, noises = 0;
  for (const how of hills) wander(how, (s) => {
    if (!s.bear.up || s.bear.hers || s.swings % 5 !== 0) return;
    const k = knocking(s);
    if (k === null) return;
    const said = bearSign(k.t);
    if (said.comes === Infinity) return;
    let t = k.t, n = 0;
    for (; n <= said.comes && !t.end && !t.bear.hers; n++) {
      const r = step(t, k.key), stands = said.stands[n - k.t.bear.daze] ?? said.stands.at(-1);
      if (r.events.some((e) => e.e === "struck" || e.e === "deaf" || e.e === "takes" || e.e === "shows")) return;
      if (n >= k.t.bear.daze && stands !== undefined && r.state.bear.at !== stands) { bad.push([how.seed, s.swings, n, r.state.bear.at, stands]); return; }
      const m = r.events.find((e) => e.e === "meets");
      if (m !== undefined && m.cost !== said.cost) bad.push([how.seed, s.swings, "cost", m.cost, said.cost]);
      t = r.state;
    }
    met++; noises += n;
    if (n !== Math.max(1, said.comes)) bad.push([how.seed, s.swings, "noises", n, said.comes]);
  }, true);
  holds(`the bear is with her after as many noises as the page says, and goes the way it shows (${met}, ${noises} noises)`, met > 40 ? bad : ["too few to say so"]);
}
{
  const bad = []; let quiet = 0;
  for (const how of hills) wander(how, (s, key) => {
    if (!s.bear.up || s.bear.hers || key === "b" || !sides(Number(key.slice(1))).includes(s.at)) return;
    const r = step(s, key);
    if (r.events.some((e) => e.e === "noise" && e.quiet === null) || r.events.some((e) => e.e === "meets")) return;
    quiet++;
    if (r.state.bear.at !== s.bear.at) bad.push([how.seed, key]);
  }, true);
  holds(`what nobody hears does not bring it nearer (${quiet})`, quiet > 10 ? bad : ["too few to say so"]);
}
{
  // 2026-12-28: she could walk from one end of her tunnels to the other for nothing, and so keep away from it for ever.
  const bad = []; let far = 0;
  for (const how of hills) wander(how, (s, key) => {
    const i = Number(key.slice(1));
    if (!s.bear.up || s.bear.hers || key === "b" || s.bear.daze > 0 || byWater(s, s.bear.at) || sides(i).includes(s.at)) return;
    const from = new Set([s.at]); let steps = 0; const mine = ground(s);
    for (let row = [s.at]; row.length > 0 && !row.some((j) => sides(i).includes(j)); steps++) row = row.flatMap(sides).filter((j) => mine[j] && !from.has(j) && from.add(j));
    if (steps < NUM.steps * 2) return;
    far++;
    const ev = step(s, key).events, first = ev.findIndex((e) => e.e === "swing"), came = (first < 0 ? ev : ev.slice(0, first)).some((e) => e.e === "comes" || e.e === "meets");
    if (!came) bad.push([how.seed, key, steps]);
  });
  holds(`while she walks the bear comes on (${far})`, far > 100 ? bad : ["too few to say so"]);
}
{
  // 2026-12-28: beside running water it stood for ever, and most races were won by that. It sits there as long as after a blow, once.
  const bad = []; let sat = 0;
  for (const how of hills) wander(how, (s) => {
    if (!s.bear.up || s.bear.hers || !s.bear.deaf || s.bear.daze === 0) return;
    const k = knocking(s);
    if (k === null || bearSign(k.t).comes === Infinity) return;
    let t = k.t;
    for (let n = 0; n < s.bear.daze + 2 && legal(t).some((o) => o.key === k.key); n++) t = step(t, k.key).state;
    sat++;
    if (t.bear.at === s.bear.at && !t.bear.hers && !t.end) bad.push([how.seed, s.swings]);
  }, true);
  holds(`water holds the bear up, and no longer than a blow (${sat})`, sat > 10 ? bad : ["too few to say so"]);
}
{
  const bad = []; let hers = 0;
  for (const how of hills) wander(how, (s, key) => {
    if (!s.bear.hers) return;
    hers++;
    const r = step(s, key), i = Number(key.slice(1));
    if (r.events.some((e) => (e.e === "noise" && e.quiet === null) || e.e === "hears")) bad.push([how.seed, key, "heard"]);
    if (s.rock[i] !== R.HALL && !r.events.some((e) => e.e === "breaks" || e.e === "opens" || e.e === "bang" || e.e === "rolls")) bad.push([how.seed, key, "more than one swing"]);
  });
  holds(`once it is hers, nobody hears and every block goes at one swing (${hers})`, hers > 200 ? bad : ["too few to say so"]);
}
{
  // Asleep it is met in its den, by whoever gets there: down through the hill by the quietest way, and nothing wakes it before.
  // 2026-12-28: with two stones over it, its sign counted one, and both came down. Laid by hand in every second hill, one of them on the other in every fourth.
  const bad = []; let two = 0;
  for (const [n, how] of hills.entries()) {
    let s = { ...start(how), breath: 999, health: 999, most: 999 };
    const den = s.rooms.find((r) => r.kind === "den");
    if (n % 2 === 0) for (const i of [den.cells[0] - W, n % 4 === 0 ? den.cells[0] - 2 * W : den.cells[2] - W]) { s.rock[i] = R.LOOSE; s.left[i] = 1; s.has[i] = 0; }
    for (;;) {
      const goal = deep(s) < den.band ? s.rooms.filter((r) => r.band === deep(s) && r.kind !== "vault").flatMap((r) => r.cells) : den.cells, map = reach(s), to = goal.reduce((a, c) => (map.cost[c] < map.cost[a] ? c : a)), blocks = way(s, to, map);
      s = dig(s, blocks.slice(0, -1), false).state;
      const said = sign(s, den).cost, r = step(s, `d${to}`), m = r.events.find((e) => e.e === "meets");
      s = r.state;
      if (!den.cells.includes(to)) continue;
      // Where the stones that fall lay ore open, that is hers first, and the bear may take less than said.
      if (!s.bear.hers || (r.events.some((e) => e.e === "takes") ? m.cost > said : m.cost !== said)) bad.push([how.seed, m?.cost, said]);
      if (r.events.filter((e) => e.e === "struck").length > 1) two++;
      break;
    }
  }
  holds(`in its den the bear takes what the sign says (${two} times with two stones over it)`, two > 10 ? bad : ["too few stones to say so"]);
}
{
  // What the page says of a sleeping bear, how soon it would be with her, is what the noise that wakes it then brings.
  const bad = []; let woke = 0;
  for (const how of hills) wander(how, (s) => {
    if (s.bear.up || s.swings % 7 !== 3) return;
    const k = knocking({ ...s, breath: 0 });
    if (k === null) return;
    const said = bearSign(woken(k.t)), done = step(k.t, k.key).state;
    if (done.end || done.bear.hers || lulled(done)) return;
    woke++;
    const is = bearSign(done);
    if (is.comes !== said.comes || is.cost !== said.cost) bad.push([how.seed, s.swings, said.comes, is.comes, said.cost, is.cost]);
  });
  holds(`how soon the bear would be with her is said before it wakes (${woke})`, woke > 60 ? bad : ["too few to say so"]);
}
{
  // 2026-12-28, as asked: in a hill to be quiet in, one spring lies over the den from the first look on, and whoever digs the stone out from under it has a bear that hears nothing any more.
  const bad = []; let deafened = 0;
  for (let seed = 4; seed <= 300; seed += 3) {
    let s = { ...start({ seed, hard: seed % 2 === 0 }), breath: 999, health: 999 };
    if (s.kind !== "wet") continue;
    const den = s.rooms.find((r) => r.kind === "den"), spring = (shelfAt(den.band) - 3) * W + den.x + 1;
    if (s.rock[spring] !== R.SPRING || s.seen[spring] !== 2) { bad.push([seed, "no spring over the den"]); continue; }
    while (deep(s) < den.band) s = dig(s, PLAYERS.down(s), true).state;
    if (lulled(s)) bad.push([seed, "deaf before the water runs"]);
    s = dig(s, way(s, spring + W), false).state;
    if (!lulled(s)) { bad.push([seed, "still hears"]); continue; }
    deafened++;
    for (const { key } of legal(s)) {
      const r = step(s, key);
      // A bang may reach it, and so may she, on her own feet.
      if (r.events.some((e) => e.e === "bang" || e.e === "meets")) continue;
      if (r.state.breath < s.breath || r.state.bear.up) bad.push([seed, key, "heard"]);
    }
  }
  holds(`water let down on the den of a hill to be quiet in keeps the bear from hearing anything (${deafened})`, deafened > 90 ? bad : [...bad, "too few to say so"]);
}
{
  // What makes a hill's kind is seen on the first look: what the bear can be hit with, the water, the strongroom and the den.
  const bad = [], found = {};
  for (let seed = 1; seed <= 300; seed++) {
    const s = start({ seed, hard: seed % 2 === 0 }), k = known(s), den = s.rooms.find((r) => r.kind === "den"), kegs = [], springs = [];
    k.rock.forEach((r, i) => { if (r === R.KEG) kegs.push(i); if (r === R.SPRING) springs.push(i); });
    if (s.rock.some((r, i) => (r === R.KEG || r === R.SPRING) && k.rock[i] !== r)) bad.push([seed, "dark"]);
    found[s.kind] = (found[s.kind] ?? 0) + 1;
    if (s.kind === "powder" && (den.band !== 3 || kegs.length < 2 || springs.length > 0)) bad.push([seed, s.kind, den.band, kegs.length, springs.length]);
    if (s.kind === "wet" && (den.band !== 2 || springs.length < 2)) bad.push([seed, s.kind, den.band, springs.length]);
    if (s.kind === "deep" && (den.band !== 1 || kegs.some((i) => i < den.y * W))) bad.push([seed, s.kind, den.band]);
  }
  holds(`every hill shows its kind on the first look (${Object.entries(found).map(([k, n]) => `${n} ${k}`).join(", ")})`, bad);
}
{
  const bad = []; let fell = 0;
  for (const how of hills) wander(how, (s, key) => {
    const i = Number(key.slice(1));
    if (s.rock[i] !== R.ROOM) return;
    const r = s.rooms.find((x) => x.cells.includes(i)), a = step(s, key), fight = a.events.find((e) => e.e === "fight" && a.events.find((x) => x.e === "room")?.room === s.rooms.indexOf(r));
    if (fight?.gone) fell++;
    if (fight !== undefined && a.events.every((e) => e.e !== "wakes" && e.e !== "flees" && e.e !== "takes") && fight.cost !== sign(s, r).cost) bad.push([how.seed, key, fight.cost, sign(s, r).cost]);
  });
  // 2026-12-28: with a loose stone on it, its sign said what the fight takes, and it took nothing.
  holds(`a room takes what its sign says, with a loose stone on it too (${fell})`, fell > 5 ? bad : ["too few stones to say so"]);
}
{
  const bad = [];
  for (const how of hills) wander(how, (s, key) => {
    const a = step(s, key).state;
    if (a.health < 0 || a.health > a.most || a.breath < 0 || a.ore < 0 || a.gold < 0 || a.moss < 0) bad.push([how.seed, key, "a number out of its range"]);
    if (!a.end && legal(a).length === 0) bad.push([how.seed, key, "no swing left"]);
    // The bear in the only way is none that is shut: she can go for it, and it goes on.
    if (!a.end) { const c = reach({ ...a, bear: { ...a.bear, up: false } }).cost, b = deep(a), goals = b === BANDS ? Array.from({ length: W }, (_, x) => HALL_Y * W + x) : a.rooms.filter((r) => r.band === b).flatMap((r) => r.cells); if (Math.min(...goals.map((g) => c[g])) === Infinity) bad.push([how.seed, key, "no way on"]); }
  });
  holds("there is always a way on, whatever has been dug", bad);
}
{
  const bad = []; let ended = 0;
  for (const how of hills.slice(0, 40)) for (const name of ["down", "all", "near"]) { const e = play(PLAYERS[name], start(how)); if (e.state.end) ended++; else bad.push([how.seed, name]); }
  holds(`every hill comes to its end (${ended})`, bad);
}
{
  // The keg's own promise: unheard beside water. Laid by hand, so that it does not wait for a hill that has it.
  const s = start({ seed: 5, hard: true }), t = { ...s, rock: s.rock.slice(), left: s.left.slice(), has: s.has.slice() }, at = (x, y) => y * W + x, bad = [];
  for (let y = 1; y <= 5; y++) for (let x = 0; x < W; x++) if (t.rock[at(x, y)] !== R.OPEN) { t.rock[at(x, y)] = R.EARTH; t.left[at(x, y)] = 1; t.has[at(x, y)] = 0; }
  t.rock[at(10, 2)] = R.SPRING; t.rock[at(11, 4)] = R.KEG;
  for (const i of [at(12, 4), at(12, 3), at(11, 5), at(12, 5)]) t.has[i] = HAS.ORE;
  let u = t;
  for (const key of [at(9, 1), at(9, 2)]) u = step(u, `d${key}`).state;
  if (u.wet[at(10, 5)] !== 1) bad.push("the water does not run past the keg");
  const breath = u.breath, r = step(u, `d${at(11, 4)}`);
  if (!r.events.some((e) => e.e === "bang")) bad.push("no bang");
  if (r.state.breath !== breath) bad.push(["he heard it", breath, r.state.breath]);
  const got = r.events.reduce((n, e) => n + (e.e === "takes" ? e.ore : 0), 0);
  if (got !== 4) bad.push(["ore", got]);
  holds("a keg lit beside running water is not heard, and all the ore round it is hers", bad);
}
{
  let s = start({ seed: SHOWN.seed }), last = [];
  for (const o of [...SHOWN.before, ...SHOWN.orders]) for (const i of o) while (legal(s).some((x) => x.key === `d${i}`)) { const r = step(s, `d${i}`); s = r.state; last = r.events; }
  holds("the great dig that the page shows is one", isGreat(last) && last.some((e) => e.e === "bang") ? [] : [last.map((e) => e.e).join(" ")]);
}
{
  const s = start({ seed: 9, hard: true }), keys = legal(s), t0 = performance.now(); let n = 0;
  while (performance.now() - t0 < 600) { for (const k of keys) { step(s, k.key); n++; } legal(s); }
  console.log(`       ${Math.round(n / ((performance.now() - t0) / 1000))} swings a second`);
}
process.exitCode = broken > 0 ? 1 : 0;
