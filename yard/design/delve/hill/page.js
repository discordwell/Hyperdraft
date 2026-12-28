// The page: what a press does, and in what order what it did is seen and heard. The rules are rules.mjs's; the drawing view.js's.

import * as Q from "./rules.mjs";
import * as A from "./art.ts";
import { FINDS } from "./ground.mjs";
import { makeView } from "./view.js";
import { mute, play as sound, rushing, wake } from "./sound.js";

const { W, H, R, HAS } = Q;
const el = (id) => document.getElementById(id);
const v = makeView(el("hill"));
const url = (c) => c.toDataURL();
const img = (c, title = "") => `<img src="${url(c)}" alt="${title}">`;
const later = (ms) => new Promise((done) => setTimeout(done, ms * pace));

// ---- what the page keeps between hills ----------------------------------------------------------------------------------

const KEY = "delve-hill-1";
const kept = { hills: 0, won: 0, hard: false, muted: false, taught: false, met: {}, seed: 1 };
try { Object.assign(kept, JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { /* A browser that keeps nothing begins anew each time. */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* as above */ } };
const params = new URLSearchParams(location.hash.slice(1));

// ---- the hill being played ----------------------------------------------------------------------------------------------

/** `s` is the state the rules are in; `past` what UNDO goes back to; `todo` the blocks still to dig, and `asked` the block that was asked for meanwhile. */
let s, past = [], todo = [], asked = null, digging = false, pace = Number(params.get("pace") ?? 1), held = false, pointer = null, preview = null, found = new Set(), over = false, watching = null;

function begin(seed, how = {}) {
  kept.seed = seed;
  keep();
  s = Q.start({ seed, hard: kept.hard, met: how.met ?? { ...kept.met } });
  s.act = how.act ?? kept.hills % 3;
  begun = { seed, act: s.act, met: how.met ?? { ...kept.met } };
  past = []; todo = []; found = new Set(); over = false; preview = null; v.way = null; v.bossPose = undefined; v.bits = []; v.whole = v.wholeGoal = 0;
  v.breathAll = s.breath;
  best = { ore: 0, quiet: false };
  v.den.fell = false;
  lay();
  Object.assign(v.her, { x: 7, y: 1, right: false, pose: "rest" });
  v.follow(1, true);
  undoes();
  el("end").style.display = "none";
  teach.start();
}
let begun = null;
/** The most ore one swing has brought on this hill, and whether anybody heard it. */
let best = null;
/** Goes up whenever the hill on the page is another one than it was, so that nothing still on its way lands in it. */
let round = 0;

// ---- numbers down the sides -----------------------------------------------------------------------------------------------

const HEART = `<svg viewBox="0 0 11 10" width="100%" height="100%" shape-rendering="crispEdges"><path fill="#17496F" d="M1 0h4v1h1V0h4v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1z"/><path fill="#FF8976" d="M2 1h2v1h1v1h1V2h1V1h2v1h1v2H9v1H8v1H7v1H6v1H5V7H4V6H3V5H2V4H1V2h1z"/><path fill="#FFC9BB" d="M2 2h1v1H2z"/></svg>`;
const EAR = (n) => `<svg viewBox="0 0 16 14" width="27" height="24" shape-rendering="crispEdges"><g fill="#183852"><path d="M0 5h2v4H0zM2 4h2v6H2zM4 2h2v10H4z"/><path d="M8 5h1v4H8z"/>${n > 1 ? '<path d="M10 3h1v1h1v6h-1v1h-1V9h1V5h-1z"/>' : ""}${n > 4 ? '<path d="M13 1h1v1h1v10h-1v1h-1v-2h1V3h-1z"/>' : ""}</g></svg>`;
const ZED = `<svg viewBox="0 0 12 12" width="100%" height="100%" shape-rendering="crispEdges"><path fill="#13293B" d="M0 0h8v5H6v1H5v1h7v5H4V9H0V4h2V3H0z"/><path fill="#ECF6F5" d="M1 1h6v2H6v1H5v1H4v1H1V5h2V4h1V3h1V3H1zM5 8h6v1H9v1h2v1H5v-1h2V9H5z"/></svg>`;
const pics = {};
function dress() {
  pics.coin = A.item("coin", 1).img; pics.cart = A.item("cart", 1).img; pics.pick = A.item("pick", 1).img;
  el("health").firstElementChild.innerHTML = HEART;
  el("level").firstElementChild.innerHTML = img(pics.pick);
  el("gold").firstElementChild.innerHTML = img(pics.coin);
  el("moss").firstElementChild.innerHTML = img(A.thing("moss", "fell", 0));
  el("cart").firstElementChild.src = url(pics.cart);
  el("breath").firstElementChild.innerHTML = `<div style="width:.8em;height:.8em">${ZED}</div>`;
  el("ends").querySelector(".heart").innerHTML = HEART;
  el("ends").firstElementChild.innerHTML = img(A.her("face", A.REST, true, 1).img);
}

/** What the sides show. It follows the rules' state, but each number changes as what changed it is seen. */
let shown = {};
/** What is on its way to the cart or the purse, and not yet counted there. */
const air = { ore: 0, gold: 0 };
function bars(state, now = false) {
  if (now) air.ore = air.gold = 0;
  shown = { ...shown, ore: state.ore - air.ore, gold: state.gold - air.gold, health: state.health, level: state.level, moss: state.moss, ahead: state.ahead, kept: state.kept.slice(), lamp: state.lamp, ...(now ? { breath: state.breath, over: state.over } : {}) };
  draw();
}
/** So many of something fly from a block to where they are counted. */
function gets(what, n, i, pic, lands, wait = 0) {
  const to = () => (what === "ore" ? seat("cart") : shown.gold > 0 ? seat("gold") : seat("level")), of = round;
  air[what] += n;
  v.fly(i, pic, to, () => { if (of !== round) return; air[what] -= n; shown[what] += n; draw(); bump(what === "ore" ? "cart" : "gold"); lands(); }, wait);
}
const bump = (id) => { const e = el(id); e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); };
function draw() {
  const n = shown, to = Math.floor(n.ore / Q.forgeAt);
  el("health").children[1].textContent = n.health;
  el("level").children[1].textContent = n.level;
  el("level").children[2].textContent = to > 0 ? `+${to}` : "";
  el("gold").children[1].textContent = n.gold;
  el("gold").style.display = n.gold > 0 ? "" : "none";
  el("moss").children[1].textContent = n.moss;
  el("moss").style.display = n.moss > 0 ? "" : "none";
  el("cart").children[1].textContent = n.ore;
  const b = el("breath");
  el("den").dataset.says = n.breath > 0 ? "So many noises more, and he gets up" : "He is up. Each noise makes him bigger";
  b.children[1].textContent = n.breath > 0 ? n.breath : `+${n.over}`;
  b.classList.toggle("up", n.breath <= 0);
  b.firstElementChild.style.display = n.breath > 0 ? "" : "none";
  el("ahead").innerHTML = Array.from({ length: n.ahead }, () => img(A.dozer(2, 0).img)).join("");
  el("kept").innerHTML = [...n.kept.map((k) => `<span class="pic" data-says="${SAYS[k]}">${img(KEEP[k]())}</span>`), ...(n.lamp ? [`<span class="pic" data-says="Her lamp lights four blocks round">${img(A.thing("lamp", "fell", 0))}</span>`] : [])].join("");
  ends();
}
const KEEP = { steel: () => A.item("pick", 1, "#FFFFFF").img, boots: () => A.item("cloth", 1).img, wool: () => A.item("sack", 1).img, bread: () => A.item("bread", 1).img };
const SAYS = { steel: "Steel pick: stone breaks at the first swing", boots: "Felt boots: nobody who sleeps in the rock hears her", wool: "Wool: he has ten breaths more", bread: "Bread: twelve health back" };
/** How the hall would end: now, and, with a way in sight, after it. */
function ends() {
  const after = preview?.after ?? null;
  // Once it is over there is nothing more to foretell: the plate keeps how it went.
  const tells = (x) => (x.end ? { health: x.health, short: x.short } : Q.forecast(x)), f = tells(s), g = after === null ? f : tells(after), e = el("ends");
  const good = (x) => x.health > 0, much = (x) => (good(x) ? x.health : x.short), [, says, was, , now] = e.querySelectorAll("span");
  says.textContent = s.end ? (good(g) ? "Left the hall with" : "Was short by") : good(g) ? "Leaves the hall with" : after?.end === "lost" && !after.rooms.some((r) => r.band === Q.BANDS - 1 && r.done) ? "Short in that room by" : "Short in the hall by";
  was.textContent = after !== null && (much(f) !== much(g) || good(f) !== good(g)) ? `${much(f)} →` : "";
  was.classList.toggle("bad", !good(f));
  now.textContent = much(g);
  e.classList.toggle("bad", !good(g));
}
/** Whether UNDO has something to go back to; and if not, why. */
const undoable = () => past.length > 0 && !digging && watching === null && s.end === null;
function undoes() {
  const e = el("undo");
  e.classList.toggle("off", !undoable());
  e.dataset.says = undoable() ? "Takes back her last way" : s.end ? "It is over" : s.swings === 0 ? "Nothing to take back yet" : "Her lamp showed something new. No way back";
}

// ---- a swing, as it is seen and heard ------------------------------------------------------------------------------------

const seat = (id) => { const r = el(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const inks = (i, k) => { const band = Math.max(0, Math.min(4, Math.floor((Math.floor(i / W) - 1) / 7))); return [A.inkOf(v.place, k === R.STONE || k === R.LOOSE ? "stone" : "earth", band)]; };

/** Where she stands to strike a block: beside it, on the nearest open ground; over it before under it. */
function stance(i) {
  const from = Math.round(v.her.y) * W + Math.round(v.her.x), far = new Map([[from, null]]), queue = [from], goals = Q.sides(i);
  for (let a = 0; a < queue.length; a++) {
    const j = queue[a];
    if (goals.includes(j)) { const path = []; for (let q = j; q !== null; q = far.get(q)) path.unshift(q); return path; }
    for (const n of Q.sides(j)) if (!far.has(n) && s.rock[n] === R.OPEN) { far.set(n, j); queue.push(n); }
  }
  return [from];
}
async function walk(path, fast = 1) {
  const step = Math.max(26, Math.min(72, 420 / path.length)) * fast;
  for (const j of path.slice(1)) {
    const x = j % W, y = Math.floor(j / W), h = v.her, [x0, y0] = [h.x, h.y], t0 = performance.now();
    if (x !== Math.round(x0)) h.right = x > x0;
    h.pose = "walk";
    v.follow(y);
    for (;;) { const u = Math.min(1, (performance.now() - t0) / (step * pace)); h.x = x0 + (x - x0) * u; h.y = y0 + (y - y0) * u; if (u === 1) break; await new Promise(requestAnimationFrame); }
  }
  v.her.pose = "rest";
}

/** She swings, and it is as far as the blow. */
function strike() { v.her.pose = "swing"; v.her.t = performance.now(); return later(v.HIT); }
/** One swing: the rules' step, and then everything it did, one after another. */
async function swing(i) {
  const before = s, r = Q.step(s, `d${i}`), ev = r.events, after = r.state;
  await walk(stance(i));
  s = after;
  const h = v.her, dx = (i % W) - Math.round(h.x), dy = Math.floor(i / W) - Math.round(h.y);
  if (dx !== 0) h.right = dx > 0;
  h.blow = dy > 0 ? "down" : dy < 0 ? "up" : "side";
  await strike();
  const k = before.rock[i], quiet = ev.find((e) => e.e === "noise")?.quiet ?? null;
  v.shake = k === R.STONE ? 5 : 3;
  sound(k === R.STONE || k === R.LOOSE || k === R.CART ? "stone" : k === R.KEG ? "fuse" : "earth", { soft: quiet !== null });
  if (k !== R.KEG) { v.crumbs(i, inks(i, k), k === R.STONE ? 5 : 4, 0.8); v.strikes(i, Math.sign(dx), Math.sign(dy), k === R.STONE); }
  // The blow stands for a moment before the block goes.
  await later(k === R.STONE ? 46 : 24);
  let lit = false;
  const light = () => { if (lit) return; lit = true; reveal(after); };
  let noted = false;
  for (const e of ev) {
    // A bang may have opened a room too: what it did is looked at before she goes in.
    if (e.e === "room" && ev.some((o) => o.e === "bang")) { note(ev); noted = true; await later(Q.isGreat(ev) ? 2600 : 1000); }
    await SEEN[e.e]?.(e, { after, before, light, quiet });
  }
  sync(after);
  if (h.pose === "swing") setTimeout(() => { if (h.pose === "swing" && performance.now() - h.t > 300) h.pose = "rest"; }, 340);
  // She goes in after it.
  if (after.rock[i] === R.OPEN && !after.end && v.room === null) { await later(40); await walk([Math.round(h.y) * W + Math.round(h.x), i], 1.1); }
  else if (after.rock[i] === k) await later(90);
  if (!noted) note(ev);
  return ev;
}
/** The light runs on to what has just been opened. */
function reveal(after) {
  for (let i = 0; i < after.seen.length; i++) if (after.seen[i] !== v.s.seen[i]) { v.s.seen[i] = after.seen[i]; v.repaint(i); }
  v.relight();
}
function sync(after) {
  for (let i = 0; i < after.rock.length; i++) if (after.rock[i] !== v.s.rock[i] || after.has[i] !== v.s.has[i] || after.left[i] !== v.s.left[i] || after.seen[i] !== v.s.seen[i]) {
    v.s.rock[i] = after.rock[i]; v.s.has[i] = after.has[i]; v.s.left[i] = after.left[i]; v.s.seen[i] = after.seen[i];
    v.repaint(i);
  }
  v.s.wet = after.wet.slice();
  after.rooms.forEach((r, n) => { if (r.open !== v.s.rooms[n].open || r.done !== v.s.rooms[n].done) { v.s.rooms[n] = structuredClone(r); v.paintRoom(v.s.rooms[n]); } });
  v.relight();
  v.state = after;
  bars(after);
}
const opened = (i) => { v.s.rock[i] = R.OPEN; v.s.left[i] = 0; v.repaint(i); };
let chime = 0, chimed = 0;

const SEEN = {
  swing({ at, k }, { after }) {
    if (k === R.STONE && after.rock[at] === R.STONE) { v.s.left[at] = after.left[at]; v.repaint(at); }
  },
  breaks({ at, k, has, how }, { light }) {
    const stone = k === R.STONE || k === R.LOOSE;
    if (how === "swing" || how === "cart") sound("breaks", { stone });
    v.crumbs(at, inks(at, k), how === "bang" ? 9 : 15, how === "bang" ? 2.6 : 1.25);
    if (how === "swing") v.shake = stone ? 7 : 4;
    opened(at);
    if (has === HAS.SLEEPER || has === HAS.MINER) v.repaint(at);
    light();
    return how === "cart" ? later(55) : how === "water" ? later(60) : undefined;
  },
  takes({ at, has, ore, gold }) {
    const pic = has === HAS.GOLD ? pics.coin : A.thing({ [HAS.MOSS]: "moss", [HAS.CHEST]: "chest", [HAS.LAMP]: "lamp", [HAS.ANVIL]: "anvil" }[has] ?? "ore", v.place, 0);
    const now = performance.now();
    if (now - chimed > 1400) chime = 0;
    v.s.has[at] = 0; v.repaint(at);
    for (let n = 0; n < ore; n++) gets("ore", 1, at, A.bit(v.place), () => { sound("ore", { n: chime++ }); chimed = performance.now(); }, n * 90);
    if (gold) gets("gold", gold, at, pic, () => sound("coin"));
    if (has === HAS.MOSS) v.fly(at, pic, () => seat("level"), () => { bump("moss"); });
    if (has === HAS.LAMP) sound("heals");
    if (has === HAS.ANVIL) { sound("anvil"); v.say(at % W + 0.5, Math.floor(at / W), "+1", A.I.moss, 1.7); }
  },
  keepsake({ what }) { sound("heals"); v.says.push({ x: v.her.x + 0.5, y: v.her.y - 0.4, text: { steel: "Steel pick", boots: "Felt boots", wool: "Wool", bread: "Bread" }[what], ink: A.I.flame, t: v.time, big: 1.5 }); },
  noise({ at, n, quiet }) {
    v.ring(at, n, quiet);
    if (n > 1 && v.s.rock[at] !== R.KEG) sound("bell", { soft: quiet !== null });
  },
  hears({ breath, over: more, rises }) {
    const ms = v.RING * pace, of = round;
    setTimeout(() => {
      if (of !== round) return;
      shown.breath = breath; shown.over = more; v.s.breath = breath; v.s.over = more;
      v.den.ear = 1; v.den.jolt = breath === 0 ? 1 : 0.35;
      const b = el("breath");
      b.children[1].textContent = breath > 0 ? breath : `+${more}`;
      b.classList.toggle("up", breath <= 0);
      b.firstElementChild.style.display = breath > 0 ? "" : "none";
      if (breath > 0) { sound("ear", { near: 1 - breath / v.breathAll }); if (breath % 10 === 0 || breath === 5) { v.den.eye = 1; sound("turns"); } }
      ends();
    }, ms);
    if (rises) return later(v.RING + 60).then(() => { v.shake = 14; v.den.jolt = 1; sound("rises"); return later(900); });
  },
  stirs({ at, left }) { v.s.left[at] = left; v.say(at % W + 0.5, Math.floor(at / W) + 0.2, "·".repeat(left), A.I.lamp, 1.6); },
  wakes({ at }) {
    v.s.has[at] = 0; sound("wakes"); v.shake = 6;
    v.crumbs(at, [A.I.slate, A.I.turf], 10, 1.4);
    v.say(at % W + 0.5, Math.floor(at / W) + 0.2, "!", A.I.hit, 2.6);
    shown.ahead++; draw();
    return later(260);
  },
  flees({ at }) {
    v.s.has[at] = 0; sound("wakes");
    v.crumbs(at, [A.I.mantleDeep, A.I.crown], 8, 1.4);
    v.say(at % W + 0.5, Math.floor(at / W) + 0.2, "!", A.I.hit, 2.6);
    shown.ahead++; draw();
    return later(260);
  },
  gone({ at, who }) {
    if (who !== "room") v.s.has[at] = 0;
    v.crumbs(at, who === HAS.MINER ? [A.I.mantleDeep, A.I.crown] : [A.I.slate, A.I.turf, A.I.stone], 14, 1.5);
    sound("blow");
    v.say(at % W + 0.5, Math.floor(at / W), "×", A.I.moss, 2.4);
  },
  async falls({ from, to }) {
    // It hangs for a moment, and then it comes.
    const pic = A.thing("loose", v.place, 1), x = from % W, y0 = Math.floor(from / W), y1 = Math.floor(to / W);
    opened(from);
    await fallsIn(pic, x, y0, y1);
    v.s.rock[to] = R.LOOSE; v.s.left[to] = 1; v.repaint(to);
    v.shake = 9; sound("thud"); v.crumbs(to, [A.inkOf(v.place, "stone", 0)], 8, 1.1);
  },
  bursts({ at }) { sound("water"); opened(at); v.s.wet[at] = 1; v.crumbs(at, [A.I.water, A.I.ice], 14, 1.6); return later(110); },
  runs({ at }) { v.s.wet[at] = 1; if (v.s.rock[at] !== R.EARTH) { opened(at); return later(45); } },
  bang({ at, cells }, { quiet }) {
    return later(220).then(() => {
      v.shake = 26; sound("bang", { soft: quiet !== null });
      v.glows.push({ at, t: performance.now() });
      opened(at);
      v.crumbs(at, [A.I.flame, A.I.hit, A.I.peat], 30, 4);
      for (const j of cells) v.crumbs(j, [A.I.peat], 2, 3);
      return later(60);
    });
  },
  rolls({ from, to }) {
    sound("roll");
    opened(from);
    const d = Math.sign(to - from);
    v.cart = { x: from % W, y: Math.floor(from / W), to: to % W, d, t: performance.now(), ms: 55 * Math.abs(to - from) * pace };
  },
  opens({ room, blown }, { after, light }) {
    const r = v.s.rooms[room];
    Object.assign(r, { open: true });
    for (const i of r.cells) { v.s.rock[i] = R.OPEN; v.s.has[i] = 0; }
    v.paintRoom(r);
    for (const i of r.cells.slice(0, 3)) v.crumbs(i, [A.I.wood, A.I.oak], blown ? 14 : 8, blown ? 2.5 : 1.3);
    sound("breaks", {});
    light();
    return later(120);
  },
  shows({ at, lit }) { sound("shows", { odd: Q.glint(s, at) === "odd" || Q.glint(s, at) === "eyes" }); v.glows.push({ at, t: performance.now(), new: true, lit }); },
  // A room, in about two seconds.
  async room({ room }) {
    const r = v.s.rooms[room], y = r.y + 1;
    v.room = r;
    v.follow(r.y + 0.6);
    await walk([Math.round(v.her.y) * W + Math.round(v.her.x), r.y * W + Math.round(v.her.x), y * W + r.x], 1.6);
    v.her.right = true;
    await later(160);
  },
  async forge({ n, level }) {
    for (let a = 0; a < n; a++) {
      v.her.blow = "down";
      await strike();
      sound("anvil", { n: a }); v.shake = 4;
      v.crumbs(Math.round(v.her.y) * W + Math.round(v.her.x), [A.I.flame, A.I.hit], 7, 1.3);
      shown.ore -= Q.forgeAt; shown.level = level - n + a + 1; draw(); bump("level");
      v.say(v.her.x + 0.5, v.her.y, "+1", A.I.moss, 1.5);
      await later(210);
    }
    v.her.pose = "rest";
  },
  async fight({ cost, ore, gold, gone }) {
    const r = v.room, at = (r.y + 1) * W + r.x + 1;
    if (!gone) {
      // Blows go to and fro as often as it takes to see that it was hard.
      const blows = Math.min(3, 1 + Math.floor(cost / 8));
      for (let a = 0; a < blows; a++) {
        const share = Math.round((cost * (a + 1)) / blows) - Math.round((cost * a) / blows);
        await walk([at - 1, at], 0.8);
        v.her.blow = "side";
        await strike();
        sound("blow"); v.shake = 8; v.crumbs(at + 1, [A.I.furDeep, A.I.stone], 6, 1.2);
        await later(130);
        sound("hurt"); shown.health = Math.max(0, shown.health - share); draw(); bump("health"); v.shake = 6;
        v.say(v.her.x + 0.5, v.her.y - 0.1, `−${share}`, A.I.rose, 1.5);
        await walk([at, at - 1], 0.8);
        await later(90);
      }
    }
    if (shown.health <= 0) return;
    sound("fells"); r.done = true; v.paintRoom(r); v.shake = 7; v.crumbs(at + 1, [A.I.peat], 10, 1.2);
    for (let n = 0; n < ore; n++) gets("ore", 1, at + 1, A.bit(v.place), () => sound("ore", { n }), 120 + n * 90);
    if (gold) gets("gold", gold, at, pics.coin, () => sound("coin"), 200);
    await later(420 + ore * 60);
  },
  async sleeps({ heals }) { sound("heals"); v.say(v.her.x + 0.5, v.her.y, `+${heals}`, A.I.health, 1.7); shown.health += heals; draw(); bump("health"); await later(700); },
  async trades({ levels, pays }) { if (levels === 0) { sound("no"); await later(250); return; } sound("coin"); shown.gold -= pays; for (let n = 0; n < levels; n++) { shown.level++; draw(); bump("level"); sound("anvil", { n }); v.say(v.her.x + 0.5, v.her.y, "+1", A.I.moss, 1.5); await later(260); } },
  async asked({ what }) { sound("heals"); if (what !== "chest") v.say(v.her.x + 0.8, v.her.y, { moss: `Moss +${Q.NUM.muffled}`, ore: "Ore +3", coins: `Coins +${Q.NUM.price}` }[what], A.I.flame, 1.4); await later(650); },
  async hall({ boss, sleeper, ahead, health }) {
    v.follow(H - 2);
    await walk([Math.round(v.her.y) * W + Math.round(v.her.x), (H - 2) * W + Math.round(v.her.x), (H - 2) * W + 6], 3);
    v.her.y = H - 1.4; v.her.right = true; v.her.blow = "side";
    await later(350);
    const hit = async (n, x) => { if (n <= 0 || shown.health <= 0) return; await strike(); sound("blow"); v.shake = 9; await later(140); sound("hurt"); v.shake = 11; shown.health = Math.max(0, shown.health - n); draw(); bump("health"); v.say(v.her.x + 0.5 + x, v.her.y - 0.5, `−${n}`, A.I.rose, 2.2); await later(420); };
    if (sleeper > 0) { v.her.right = false; v.den.jolt = 1; sound("turns"); await hit(sleeper + ahead, -1); if (shown.health > 0) { v.den.fell = true; sound("fells"); v.crumbs((H - 2) * W + 4, [A.I.furDeep, A.I.stone], 24, 1.8); } await later(200); v.her.right = true; }
    const parts = Math.min(3, Math.max(1, Math.ceil(boss / 9)));
    for (let n = 0; n < parts; n++) { v.bossPose = "attack"; await hit(Math.round((boss * (n + 1)) / parts) - Math.round((boss * n) / parts) + (sleeper > 0 ? 0 : n === 0 ? ahead : 0), 1); v.bossPose = "idle"; }
    if (health > 0) { await strike(); sound("bang"); v.shake = 22; v.bossPose = "defeat"; v.crumbs((H - 2) * W + 10, [A.I.stone, A.I.crown], 40, 2.4); await later(500); }
  },
  async over({ won }) { over = true; await later(500); sound(won ? "won" : "lost"); ending(won); },
};
/** A stone on its way down, drawn by the page's own frame. */
function fallsIn(pic, x, y0, y1) {
  return new Promise((done) => {
    const t0 = performance.now() + 90 * pace; let y = y0, speed = 0, last = t0;
    v.stone = { pic, x, y };
    const go = (now) => {
      if (now > t0) { const dt = Math.min(40, now - last) / pace; speed += dt * 0.00011; y = Math.min(y1, y + speed * dt); } else v.stone.x = x + (Math.floor(now / 30) % 2) * 0.05;
      last = now; v.stone.y = y;
      if (y >= y1) { v.stone = null; done(); } else requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  });
}

/** Nine ore and more in one swing, and he sleeps on: it is said across the hill. */
function great(ore) {
  const e = el("great"), of = round;
  setTimeout(() => {
    if (of !== round) return;
    e.innerHTML = `A great dig<small>${ore} ore, and nobody heard it</small>`;
    e.style.display = "block";
    sound("great");
    setTimeout(() => { e.style.display = "none"; }, 2600);
  }, 700 * pace);
}

/** What of all this she had never found before. */
const FOUND = { falls: "loose", bursts: "water", bang: "keg", rolls: "rail", flees: "gallery", wakes: "sleeper" };
function note(ev) {
  const b = Q.brings(ev);
  if (b.ore > best.ore) best = b;
  if (Q.isGreat(ev)) { if (watching === null) found.add("great"); great(b.ore); }
  for (const e of ev) {
    const name = e.e === "takes" ? { [HAS.GEODE]: "geode", [HAS.MOSS]: "moss", [HAS.CHEST]: "chest", [HAS.LAMP]: "lamp", [HAS.ANVIL]: "anvil", [HAS.HEAP]: "sleeper" }[e.has] : e.e === "gone" ? (e.who === HAS.MINER ? "gallery" : e.who === HAS.SLEEPER ? "sleeper" : null) : FOUND[e.e];
    if (name && watching === null) found.add(name);
  }
}

// ---- a way, one swing after another ----------------------------------------------------------------------------------------

/** Where she goes on when a way is dug: to the block that was pressed meanwhile, or to where a held mouse is by now. */
function further() {
  const i = asked ?? (held && !pointer.touch ? v.cellAt(pointer.x, pointer.y) : null);
  asked = null;
  return wayTo(i)?.blocks ?? [];
}
/** A block pressed while she digs is dug after this way; a press on anything else ends the way. */
function ask(i) { if (wayTo(i) !== null) asked = i; else { asked = null; todo.length = Math.min(todo.length, 1); } }
async function go(blocks) {
  todo = blocks.slice();
  if (digging) return;
  digging = true;
  hint(null);
  past.push(s);
  undoes();
  asked = null;
  while (!s.end) {
    if (todo.length === 0) todo = further();
    if (todo.length === 0) break;
    const i = todo[0];
    if (!Q.targets(s).includes(i)) { todo.shift(); continue; }
    v.way = null;
    // Nothing that has been shown is taken back: UNDO goes to the last thing her lamp showed.
    if (past.length === 0) past.push(s);
    const ev = await swing(i), stops = Q.stops(s, ev) || ev.some((e) => e.e === "room");
    teach.did(ev);
    v.room = null;
    if (s.rock[i] === R.OPEN || s.rock[i] === R.HOLLOW) todo.shift();
    if (ev.some((e) => e.e === "shows" || e.e === "asked" || e.e === "keepsake")) past = [];
    if (stops) break;
  }
  todo = [];
  digging = false;
  if (v.her.pose !== "rest" && !s.end) setTimeout(() => { if (!digging) v.her.pose = "rest"; }, 200);
  undoes();
  look();
}
/** Another state on the page: nothing that was on its way in the one before lands in it. */
function lay() {
  round++; v.flies = []; v.rings = []; v.says = []; v.cart = v.stone = v.room = null; v.den.size = 0;
  v.lay(s);
  v.state = s;
  bars(s, true);
  el("great").style.display = "none";
}
function undo() {
  if (!undoable()) return;
  s = past.pop();
  lay();
  // She stands where the last open ground nearest to her is.
  const h = v.her, open = s.rock.map((k, i) => (k === R.OPEN ? i : -1)).filter((i) => i >= 0), near = open.reduce((a, i) => (Math.hypot((i % W) - h.x, Math.floor(i / W) - h.y) < Math.hypot((a % W) - h.x, Math.floor(a / W) - h.y) ? i : a));
  h.x = near % W; h.y = Math.floor(near / W); h.pose = "rest";
  v.follow(h.y);
  undoes();
  look();
}

// ---- a great dig, to look at -------------------------------------------------------------------------------------------------

/** Her own hill is put aside, somebody digs who knows how, and then hers is there again as it was. */
async function watch() {
  if (digging || watching !== null) return;
  const mine = { s, past, best, over, all: v.breathAll, her: { ...v.her }, den: { ...v.den }, boss: v.bossPose, end: el("end").style.display, teach: el("teach").style.display, mark: v.mark, bits: v.bits };
  watching = mine; digging = true; over = false;
  for (const id of ["end", "teach"]) el(id).style.display = "none";
  undoes(); v.mark = null; v.bossPose = undefined; v.den.fell = false; v.bits = [];
  s = Q.start({ seed: Q.SHOWN.seed });
  v.breathAll = s.breath;
  for (const o of Q.SHOWN.before) s = Q.dig(s, o, false).state;
  s.act = 0;
  const r = s.rooms.findLast((x) => x.open);
  lay();
  Object.assign(v.her, { x: r.x, y: r.y + 1, right: true, pose: "rest" });
  v.follow(r.y + 2, true);
  el("watch").style.display = "block";
  const goes = () => watching === mine && !mine.stop;
  await later(900);
  for (const o of Q.SHOWN.orders) {
    if (!goes()) break;
    // As anybody would: pointing first, which says what will come of it.
    pointer = { x: 0, y: 0 };
    hint(wayTo(o.at(-1)));
    await later(1900);
    if (!goes()) break;
    hint(null);
    for (const i of o) while (goes() && Q.targets(s).includes(i)) await swing(i);
    await later(700);
  }
  if (goes()) await new Promise((done) => { mine.stops = done; });
  ({ s, past, best, over } = mine);
  watching = null; digging = false; pointer = null;
  el("watch").style.display = "none";
  hint(null);
  v.breathAll = mine.all; v.bossPose = mine.boss;
  lay();
  Object.assign(v.her, mine.her); Object.assign(v.den, mine.den); v.mark = mine.mark; v.bits = mine.bits;
  v.follow(v.her.y, true);
  el("end").style.display = mine.end; el("teach").style.display = mine.teach;
  undoes();
}
el("watch").onclick = () => { if (watching === null) return; watching.stop = true; watching.stops?.(); };

// ---- pointing ----------------------------------------------------------------------------------------------------------------

/** The way to a block and what it does, as far as she can know: played on a copy of the hill as she knows it. */
const slate = (i) => i !== null && i >= W && i < s.rock.length && s.rock[i] === R.SLATE;
function wayTo(i) {
  if (i === null || s.end || i < W) return null;
  const k = Q.known(s), rock = k.rock[i];
  if (rock === R.OPEN || rock === R.SLATE) return null;
  const map = Q.reach(k);
  let to = i;
  if (rock === R.ROOM) { const r = s.rooms.find((x) => x.cells.includes(i)); to = r.cells.reduce((a, c) => (map.cost[c] < map.cost[a] ? c : a)); }
  if (rock === R.HALL) for (let x = 0; x < W; x++) { const c = Q.HALL_Y * W + x; if (map.cost[c] < map.cost[to] || Math.floor(to / W) !== Q.HALL_Y) to = c; }
  if (rock === R.SPRING || rock === R.HOLLOW) { const near = Q.sides(i).filter((j) => map.cost[j] < Infinity && k.rock[j] !== R.OPEN); if (near.length === 0) return null; to = near.reduce((a, c) => (map.cost[c] < map.cost[a] ? c : a)); }
  const blocks = Q.way(k, to, map);
  if (blocks === null || blocks.length === 0) return null;
  const played = Q.dig(k, blocks, false);
  return { at: i, to, blocks, known: k, after: played.state, events: played.events };
}
function look() {
  if (digging || watching !== null) return;
  const i = pointer === null || pointer.off ? null : v.cellAt(pointer.x, pointer.y);
  hint(i === null || over ? null : wayTo(i));
  if (preview === null && !over && slate(i)) { const tip = el("tip"); tip.innerHTML = "<small>No way through</small>"; tip.style.display = "flex"; place(tip, { at: i, blocks: [] }); }
}
function hint(w) {
  const tip = el("tip");
  preview = w;
  if (w === null) { v.way = null; tip.style.display = "none"; if (s) ends(); return; }
  const heard = w.events.filter((e) => e.e === "noise" && e.quiet === null).reduce((n, e) => n + e.n, 0), hushed = w.events.filter((e) => e.e === "noise" && e.quiet !== null).length;
  const sets = new Set();
  for (const e of w.events) if ((e.e === "wakes" || e.e === "flees" || e.e === "gone") && s.seen[e.at] === 2) sets.add(e.at);
  // Everything that will be otherwise without a swing at it.
  const changes = [];
  for (let i = W; i < Q.HALL_Y * W; i++) if (!w.blocks.includes(i) && w.known.rock[i] !== R.ROOM && w.known.rock[i] !== R.HOLLOW && (w.after.rock[i] !== w.known.rock[i] || w.after.wet[i] !== w.known.wet[i])) changes.push({ at: i, wet: w.after.wet[i] === 1 });
  const fight = w.events.find((e) => e.e === "fight"), room = s.rooms.find((r) => r.cells.includes(w.to) && !r.open);
  v.way = { blocks: w.blocks, swings: w.blocks.map((i) => (w.known.rock[i] === R.STONE ? (s.kept.includes("steel") ? 1 : w.known.left[i]) : 1)), sets: [...sets], changes, live: false, fight: fight && room ? { room: s.rooms.indexOf(room), cost: fight.cost, ore: fight.ore } : null };
  ends();
  const wakes = w.events.filter((e) => e.e === "wakes" || e.e === "flees").length, rises = w.events.some((e) => e.rises), ore = w.events.reduce((n, e) => n + (e.e === "takes" ? e.ore : 0), 0), says = room !== undefined ? ROOMSAYS[room.kind] : TELLS[named(w.known, w.at)];
  tip.innerHTML = [
    `<span class="${heard === 0 ? "hush" : ""}">${EAR(heard)}<b class="n">${heard}</b></span>`,
    ore > 0 ? `<span><i class="ore">${img(A.bit(v.place))}</i><b class="n">+${ore}</b></span>` : "",
    rises ? `<span>${img(A.sleeper(0, 1, 2, 1).img).replace("<img", '<img style="height:30px"')}!</span>` : "",
    wakes ? `<span>${img(A.dozer(2, 0).img).replace("<img", '<img style="height:26px"')}!</span>` : "",
    says ? `<small>${says}</small>` : "",
  ].join("");
  tip.style.display = "flex";
  place(tip, w);
}
/** What a block that her lamp has lit holds, by the name of the find. */
const named = (k, i) => (k.seen[i] < 2 ? null : { [R.KEG]: "keg", [R.SPRING]: "water", [R.LOOSE]: "loose", [R.CART]: "rail" }[k.rock[i]] ?? { [HAS.GEODE]: "geode", [HAS.MOSS]: "moss", [HAS.CHEST]: "chest", [HAS.LAMP]: "lamp", [HAS.ANVIL]: "anvil", [HAS.HEAP]: "sleeper", [HAS.SLEEPER]: "sleeper", [HAS.MINER]: "gallery" }[k.has[i]] ?? null);
/** Each find's one rule, in one breath. */
const TELLS = {
  geode: "Three ore at once, and it rings", loose: "Falls once nothing is under it", water: "Runs down through earth. Beside it nobody hears a swing",
  keg: "Blows open two blocks round it", sleeper: "Three noises near him, and he is in her next fight", gallery: "The King's man. Break in, and he is in her next fight, with his ore",
  rail: "Runs to its rail's end, through rock", anvil: "A level for nothing", chest: "Something she keeps", lamp: "Lights four blocks round", great: `A great dig: ${Q.greatAt} ore and more in one swing, and nobody hears it`, moss: `Nobody hears her next ${Q.NUM.muffled} swings`,
};
const ROOMSAYS = { fight: "A fight, and an anvil", hard: "A hard fight, and an anvil", bunk: "A bed, and an anvil", stall: `${Q.NUM.price} coins buy a level`, ask: "Could be anything but a fight" };
/** Beside the block she points at, where it hides neither her nor the way. */
function place(tip, w) {
  const b = tip.getBoundingClientRect(), on = (x, y) => v.on(x, y).map((n) => n / v.dpr), box = (i) => { const [x, y] = on(i % W, Math.floor(i / W)), [x1, y1] = on((i % W) + 1, Math.floor(i / W) + 1); return [x, y, x1, y1]; };
  const [x, y, x1, y1] = box(w.at), mx = (x + x1) / 2 - b.width / 2, my = (y + y1) / 2 - b.height / 2, off = pointer.touch ? 40 : 9;
  const c = x1 - x, spots = [[mx, y - b.height - off], [x1 + off, my], [x - b.width - off, my], [mx, y1 + 9], ...[1, 2, 3].flatMap((n) => [[x1 + off + n * c, my], [x - b.width - off - n * c, my], [mx, y - b.height - off - n * c]])], her = Math.round(v.her.y) * W + Math.round(v.her.x), plates = ["den", "ends", "undo"].map((id) => el(id).getBoundingClientRect());
  const hides = ([a, c], i) => { const [p, q, r, t] = box(i); return a < r && a + b.width > p && c < t && c + b.height > q; }, moves = v.way?.changes.map((o) => o.at) ?? [];
  const cost = (o, n) => (o[0] < 6 || o[0] + b.width > innerWidth - 6 || o[1] < 6 || o[1] + b.height > innerHeight - 6 ? 20 : 0) + (hides(o, her) ? 9 : 0) + (plates.some((p) => o[0] < p.right && o[0] + b.width > p.left && o[1] < p.bottom && o[1] + b.height > p.top) ? 12 : 0) + w.blocks.filter((i) => hides(o, i)).length * 2 + [...moves, ...(s.rooms.find((r) => r.cells.includes(w.at))?.cells ?? [])].filter((i) => hides(o, i)).length + (pointer.touch && n > 0 ? 3 : 0) + n * 0.1;
  const [a, d] = spots.map((o, n) => [o, cost(o, n)]).sort((p, q) => p[1] - q[1])[0][0];
  tip.style.transform = `translate(${Math.round(Math.max(6, Math.min(innerWidth - b.width - 6, a)))}px, ${Math.round(Math.max(6, Math.min(innerHeight - b.height - 6, d)))}px)`;
}

const hill = el("hill");
hill.addEventListener("pointermove", (e) => {
  const was = pointer && v.cellAt(pointer.x, pointer.y);
  pointer = { x: e.clientX, y: e.clientY, touch: e.pointerType === "touch" };
  const now = v.cellAt(pointer.x, pointer.y);
  if (watching !== null) return;
  if (digging) { if (held && !pointer.touch && now !== was && wayTo(now) !== null) asked = now; return; }
  if (now !== was || preview === null) {
    look();
    // Held and pulled through the rock, a mouse digs what it comes to.
    if (held && !pointer.touch && preview !== null) go(preview.blocks);
  }
});
hill.addEventListener("pointerdown", (e) => {
  wake();
  if (v.wholeGoal === 1) { whole(false); return; }
  el("menu").style.display = "none";
  if (watching !== null || over || v.room !== null || v.moves()) return;
  hill.setPointerCapture(e.pointerId);
  pointer = { x: e.clientX, y: e.clientY, touch: e.pointerType === "touch" };
  held = true;
  if (digging) { if (!pointer.touch) ask(v.cellAt(pointer.x, pointer.y)); return; }
  look();
  const i = v.cellAt(pointer.x, pointer.y);
  if (!pointer.touch) { if (preview !== null) go(preview.blocks); else if (slate(i)) refuse(i); }
});
const refuse = (i) => { sound("no"); v.crumbs(i, [A.I.slate], 2, 0.5); };
hill.addEventListener("pointerup", (e) => {
  const began = held;
  held = false;
  if (!began || e.pointerType !== "touch") return;
  // A finger digs as it lets go; off the rock it does nothing.
  const i = v.cellAt(pointer.x, pointer.y), w = preview;
  pointer.off = true;
  if (over || watching !== null) return hint(null);
  if (digging) return ask(i);
  if (w === null && slate(i)) { refuse(i); setTimeout(() => { if (pointer?.off) hint(null); }, 900); return; }
  hint(null);
  if (w !== null) go(w.blocks);
});
hill.addEventListener("pointercancel", () => { held = false; pointer = null; hint(null); });
hill.addEventListener("pointerleave", () => { if (!held && !digging) { pointer = null; hint(null); } });
hill.addEventListener("wheel", (e) => { v.camGoal = Math.max(1, Math.min(H - 2, v.camGoal + e.deltaY / 90)); look(); }, { passive: true });
document.addEventListener("contextmenu", (e) => e.preventDefault());
// Words come only where one points.
let told = null;
document.addEventListener("pointerover", (ev) => {
  const e = ev.target.closest?.("[data-says]") ?? null, tip = el("tip");
  if (e === told && tip.style.display !== "none") return;
  if (told !== null) tip.style.display = "none";
  told = e;
  if (e === null || e.dataset.says === "") return;
  const r = e.getBoundingClientRect();
  tip.innerHTML = `<small>${e.dataset.says}</small>`;
  tip.style.display = "flex";
  const b = tip.getBoundingClientRect();
  tip.style.transform = `translate(${Math.round(Math.max(6, Math.min(innerWidth - b.width - 6, r.left)))}px, ${Math.round(r.top > innerHeight / 2 ? r.top - b.height - 8 : r.bottom + 8)}px)`;
});
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === "z" || k === "u" || k === "backspace") undo();
  if (k === "s") muteIt();
  if (k === "m" || k === " ") whole(v.wholeGoal === 0);
  if (k === "escape") el("menu").style.display = "none";
  if (k === "enter" && over) next();
});

// ---- the corner, the lesson and the end ----------------------------------------------------------------------------------------

const ICON = {
  whole: '<svg viewBox="0 0 12 12" width="26" height="26" shape-rendering="crispEdges" fill="#ECF6F5"><path d="M2 0h4v1h1v1h1v4H7v1h1v1h1v1h1v1h1v1h1v1h-2v-1H9v-1H8V9H7V8H6V7H2V6H1V5H0V2h1V1h1z"/><path fill="#2D495B" d="M2 1h4v1h1v3H6v1H2V5H1V2h1z"/><path d="M2 3h4v1H2z"/></svg>',
  loud: '<svg viewBox="0 0 12 12" width="26" height="26" shape-rendering="crispEdges" fill="#ECF6F5"><path d="M0 4h2V3h1V2h1V1h1v10H4v-1H3V9H2V8H0zM7 4h1v4H7zM9 2h1v1h1v6h-1v1H9V9h1V3H9z"/></svg>',
  mute: '<svg viewBox="0 0 12 12" width="26" height="26" shape-rendering="crispEdges" fill="#ECF6F5"><path d="M0 4h2V3h1V2h1V1h1v10H4v-1H3V9H2V8H0z"/><path fill="#FF8976" d="M7 4h1v1h1v1h1V5h1V4h1v1h-1v1h-1v1h1v1h1v1h-1V8h-1V7H9v1H8v1H7V8h1V7h1V6H8V5H7z"/></svg>',
  menu: '<svg viewBox="0 0 12 12" width="24" height="24" shape-rendering="crispEdges" fill="#ECF6F5"><path d="M1 1h10v2H1zM1 5h10v2H1zM1 9h10v2H1z"/></svg>',
};
function whole(on) { v.wholeGoal = on ? 1 : 0; pointer = null; hint(null); }
function muteIt() { kept.muted = !kept.muted; mute(kept.muted); keep(); corner(); }
function corner() {
  el("corner").innerHTML = `<button aria-label="The whole hill">${ICON.whole}</button><button aria-label="Sound">${kept.muted ? ICON.mute : ICON.loud}</button><button aria-label="Menu">${ICON.menu}</button>`;
  const [a, b, c] = el("corner").children;
  a.onclick = () => whole(v.wholeGoal === 0);
  b.onclick = () => { wake(); muteIt(); };
  c.onclick = () => { const m = el("menu"); m.style.display = m.style.display === "grid" ? "none" : "grid"; menu(); };
}
function menu() {
  el("menu").innerHTML = `<button class="flat">A new hill</button><button class="flat">This hill again</button><div class="two"><button class="flat ${kept.hard ? "" : "on"}">Regular</button><button class="flat ${kept.hard ? "on" : ""}">Hard</button></div><button class="flat">Watch a great dig</button>`;
  const all = [...el("menu").querySelectorAll("button")], shut = () => { el("menu").style.display = "none"; };
  const does = [() => next(), () => begin(begun.seed, begun), () => { kept.hard = false; begin(begun.seed, begun); }, () => { kept.hard = true; begin(begun.seed, begun); }, () => watch()];
  all.forEach((b, n) => { b.onclick = () => { if (digging) return; shut(); does[n](); }; });
}
/** Another hill, whose vein beside her hollow lies on another side than in this one. */
const next = () => { let seed; do seed = 1 + Math.floor(Math.random() * 1e6); while (seed % Q.OPENINGS === begun.seed % Q.OPENINGS); begin(seed); };
el("undo").onclick = undo;

function ending(won) {
  const fresh = [...found].filter((f) => kept.met[f] === undefined);
  kept.hills++;
  if (won) kept.won++;
  for (const f of found) kept.met[f] = kept.hills;
  keep();
  const early = s.rooms.filter((r) => r.done && r.gone).length, e = el("end"), tells = [
    won ? "" : s.rooms.some((r) => r.band === Q.BANDS - 1 && r.done) ? `She was ${s.short} health short in the hall.` : `She was ${s.short} health short in the ${s.rooms.filter((r) => r.done).length}${["", "st", "nd", "rd"][s.rooms.filter((r) => r.done).length] ?? "th"} room.`,
    s.breath > 0 ? `He slept through it all, with ${s.breath} breaths to spare.` : s.over > 0 ? `She woke him, and he heard ${s.over} more.` : "Her last swing woke him.",
    early > 0 ? `${["One fight was", "Two fights were", "Three fights were"][early - 1] ?? `${early} fights were`} over before she came in.` : "",
    best.ore > 2 ? `Best swing: ${best.ore} ore${best.quiet ? ", and nobody heard it" : ""}.` : "",
  ].filter(Boolean);
  e.innerHTML = `<h1>${won ? "She is through" : "She got no further"}</h1><div class="sums"><span>${img(pics.pick).replace("<img", '<img style="height:32px;image-rendering:pixelated"')}${s.level}</span><span>${EAR(5)}${v.breathAll - s.breath + s.over}</span><span style="gap:8px"><i style="width:30px;height:28px;display:block">${HEART}</i>${s.health}</span></div>
    <p>${tells.join("<br>")}</p>
    <div id="finds">${[...FINDS, "great"].map((f) => `<i class="${kept.met[f] === undefined ? "no" : fresh.includes(f) ? "new" : ""}" data-says="${kept.met[f] === undefined ? (f === "great" ? "A great dig: not made yet" : "Not found yet") : TELLS[f]}">${img(FINDPIC[f]())}</i>`).join("")}</div><button class="next">NEXT HILL</button>`;
  e.style.display = "grid";
  e.querySelector(".next").onclick = next;
}
const T = (name) => () => A.thing(name, v.place, 0);
/** Water, and a keg beside it. */
const greatPic = () => { const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 24; g.drawImage(A.thing("keg", v.place, 0), 4, 0); g.drawImage(A.thing("spring", v.place, 0), 0, 0, 9, 24, 0, 0, 9, 24); return c; };
const FINDPIC = { great: greatPic, geode: T("geode"), loose: T("loose"), water: T("spring"), keg: T("keg"), sleeper: () => A.dozer(1, 0).img, gallery: () => A.foe("enemy/delve_hallminer", "idle", 21).img, rail: T("cart"), anvil: T("anvil"), chest: T("chest"), lamp: T("lamp"), moss: T("moss") };

/** The lesson, on the first hill somebody opens: four things, each done once on the hill itself. */
const teach = {
  at: -1,
  steps: [
    { says: "Press a block beside her", mark: () => [22 + W], done: (ev) => ev.some((e) => e.e === "breaks") },
    { says: "Three ore make a level. Take one", mark: () => { const i = s.has.findIndex((h, n) => h === HAS.ORE && s.seen[n] === 2); return i < 0 ? [] : [i]; }, done: (ev) => ev.some((e) => e.e === "takes" && e.ore > 0) },
    { says: "He hears each swing. When his sleep is gone, he gets up", mark: () => ["den"], done: (ev) => ev.some((e) => e.e === "hears") },
    { says: "Dig down to a room and break in", mark: () => { const { cost } = Q.reach(Q.known(s)), far = (r) => Math.min(...r.cells.map((i) => cost[i])); return s.rooms.filter((x) => x.band === 0 && !x.open).sort((a, b) => far(a) - far(b))[0]?.cells ?? []; }, done: (ev) => ev.some((e) => e.e === "room") },
  ],
  since: 0,
  start() { this.at = kept.taught || params.has("taught") ? this.steps.length : 0; this.show(); },
  show() {
    const o = this.steps[this.at], e = el("teach");
    if (o === undefined) { e.style.display = "none"; v.mark = null; el("den").classList.remove("mark"); if (!kept.taught) { kept.taught = true; keep(); } return; }
    const mark = o.mark();
    if (e.style.display !== "flex" || e.firstElementChild.textContent !== o.says) this.since = performance.now();
    e.style.display = "flex";
    e.firstElementChild.textContent = o.says;
    v.mark = mark.filter((i) => i !== "den");
    el("den").classList.toggle("mark", mark.includes("den"));
  },
  did(ev) {
    const o = this.steps[this.at];
    if (o === undefined) return;
    // The third is there to be read, and any swing does it in passing: it stands for a while.
    if (o.done(ev) && (this.at !== 2 || performance.now() - this.since > 2400)) this.at++;
    this.show();
  },
};
el("teach").lastElementChild.onclick = () => { teach.at = teach.steps.length; teach.show(); };

// ---- the clock -------------------------------------------------------------------------------------------------------------------

function fit() {
  const phone = innerHeight <= 500, side = phone ? { left: 104, right: 146 } : { left: 128, right: 292 }, small = innerWidth - side.left - side.right;
  if (phone && small < W * 40) { side.left = 98; side.right = innerWidth - 98 - W * 40; }
  v.size(innerWidth, innerHeight, Math.min(3, devicePixelRatio || 1), side);
  const d = el("den").getBoundingClientRect();
  v.window = { x: d.left, y: d.top, w: d.width, h: d.height };
  el("undo").style.top = `${Math.round(d.top - el("undo").offsetHeight - 12)}px`;
}
addEventListener("resize", () => { fit(); look(); });
let last = performance.now();
function frame(now) {
  const dt = Math.min(60, now - last);
  last = now;
  const moved = v.moves();
  v.frame(now, dt);
  // It has come to rest, and another block than before lies under the pointer.
  if (moved && !v.moves()) look();
  requestAnimationFrame(frame);
}
let near = 0;
setInterval(() => { if (!s) return; let best = 0; for (let i = 0; i < s.wet.length; i++) if (s.wet[i]) best = Math.max(best, 1 - Math.hypot((i % W) - v.her.x, Math.floor(i / W) - v.her.y) / 7); if (best !== near) { near = best; rushing(Math.max(0, best)); } }, 300);

if (params.get("hard")) kept.hard = params.get("hard") === "1";
dress();
corner();
mute(kept.muted);
fit();
begin(Number(params.get("seed")) || (kept.hills === 0 ? 1 : 1 + Math.floor(Math.random() * 1e6)), params.has("act") ? { act: Number(params.get("act")) } : {});
document.fonts?.ready.then(() => fit());
requestAnimationFrame(frame);
// For whoever looks at it from outside: the state, and a way to press by block.
window.__hill = { get s() { return s; }, get busy() { return digging; }, v, go, Q, wayTo, at: (i) => v.on((i % W) + 0.5, Math.floor(i / W) + 0.5).map((n) => n / v.dpr) };
