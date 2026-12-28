// The page: what a press does, and in what order what it did is seen and heard. The rules are rules.mjs's; the drawing view.js's.

import * as Q from "./rules.mjs";
import * as A from "./art.ts";
import { FINDS } from "./ground.mjs";
import { HEAP } from "./grid.mjs";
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
const kept = { hills: 0, won: 0, hard: false, muted: false, taught: false, met: {}, ways: {}, /** The kinds of hills there have been. */ kinds: {}, seed: 1 };
try { Object.assign(kept, JSON.parse(localStorage.getItem(KEY) ?? "{}")); } catch { /* A browser that keeps nothing begins anew each time. */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* as above */ } };
const params = new URLSearchParams(location.hash.slice(1));

// ---- the hill being played ----------------------------------------------------------------------------------------------

/** How fast everything goes; UNDO hurries what it breaks off. */
const PACE = Number(params.get("pace") ?? 1);
/** `s` is the state the rules are in; `past` what UNDO goes back to, one entry a way; `todo` the blocks still to dig, and `asked` the block that was asked for meanwhile. */
let s, past = [], todo = [], asked = null, digging = false, undoing = false, pace = PACE, held = false, pointer = null, preview = null, found = new Set(), over = false, watching = null;

function begin(seed, how = {}) {
  opening?.();
  kept.seed = seed;
  keep();
  s = Q.start({ seed, hard: kept.hard, met: how.met ?? { ...kept.met } });
  s.act = how.act ?? kept.hills % 3;
  if (s.kind) { kept.kinds[s.kind] = true; keep(); }
  // What it says of the next hill has come true with this one.
  menu();
  begun = { seed, kind: s.kind, act: s.act, met: how.met ?? { ...kept.met } };
  past = []; todo = []; found = new Set(); over = false; preview = null; v.way = null; v.bossPose = undefined; v.bits = []; v.whole = v.wholeGoal = 0;
  v.breathAll = s.breath;
  best = { ore: 0, quiet: false, heard: 0 };
  el("end").style.display = "none";
  Object.assign(v.her, { x: 7, y: 1, right: false, pose: "rest" });
  lay();
  v.follow(1, true);
  undoes();
  teach.start();
  if (s.kind) lines(nameOf(s.kind), "", 2000);
}
/** A hill has its kind's name, which is all that is said of the kind. The first hill anybody opens is of none, and has no name (2026-12-28). */
const nameOf = (kind) => ({ powder: "Powder Hill", wet: "The Wet Hill", deep: "The Deep Hill" })[kind] ?? "", titled = () => (s.kind ? `<div class="named">${nameOf(s.kind)}</div>` : "");
/**
 * As the page opens: the hall at the very bottom, where all of this goes, and from there up to her. It says what she is after
 * (2026-12-28: one short line as the page opens). A press hurries it, and `opening` is that press while it lasts.
 */
let opening = null;
function arrive() {
  const home = v.camGoal, foot = v.foot(), t0 = performance.now(), e = el("goal"), stays = 1500 * PACE, glides = 2300 * PACE;
  let ends = false;
  opening = () => { ends = true; v.camGoal = home; opening = null; e.style.display = "none"; teach.show(); };
  e.firstElementChild.textContent = nameOf(s.kind);
  e.style.display = "block";
  el("teach").style.display = el("great").style.display = "none";
  v.cam = v.camGoal = foot;
  const go = (now) => {
    if (ends) return;
    const u = Math.max(0, Math.min(1, (now - t0 - stays) / glides));
    v.cam = v.camGoal = foot + (home - foot) * u * u * (3 - 2 * u);
    if (u === 1) opening(); else requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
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
  pics.coin = A.item("coin", 1).img; pics.pick = A.item("pick", 1).img;
  el("health").firstElementChild.innerHTML = HEART;
  el("level").firstElementChild.innerHTML = img(pics.pick);
  el("gold").firstElementChild.innerHTML = img(pics.coin);
  el("moss").firstElementChild.innerHTML = img(A.thing("moss", "fell", 0));
  el("takes").firstElementChild.innerHTML = HEART;
  el("ends").querySelector(".heart").innerHTML = HEART;
  el("ends").firstElementChild.innerHTML = img(A.her("face", A.REST, true, 1).img);
}

/** What the sides show. It follows the rules' state, but each number changes as what changed it is seen. */
let shown = {};
/** The way of the bear to her in a state, once it is up: in how many noises it is there, what it takes, and where it stands after each of them. */
function trailOf(k) {
  if (!k.bear.up || k.bear.hers || k.end) return null;
  const o = Q.bearSign(k), wet = (i) => Q.byWater(k, i), last = o.path.length - 1;
  // Where it comes beside running water it loses her for a while.
  // What it takes after each blow that waits for it on its way.
  const blows = o.hits.map((_, n) => Q.bearSign({ ...k, bear: { ...k.bear, hurt: k.bear.hurt + n + 1 } }).cost);
  return { ...o, blows, wets: o.path.filter((i, n) => n < last && wet(i) && !wet(n === 0 ? k.bear.at : o.path[n - 1])) };
}
/**
 * What there is to know of a bear that sleeps, before the last noise is spent (a player, 2026-12-28: the race is only a choice for somebody
 * who knows this in time): in how many noises it is with her once the next one has woken it, if she stays where she is, and what it takes.
 */
function woken(k) {
  if (k.bear.up || k.end) return "";
  // Beside running water no noise does (2026-12-28).
  if (Q.lulled(k)) return "Beside running water it hears nothing. Only what hits it wakes it";
  const t = Q.woken(k), o = trailOf(t);
  if (o === null) return `Awake, it is with her at once, and takes ${Q.bearSign(k).cost}`;
  return o.comes === Infinity ? "Awake, it has no way to her" : `Awake, it is with her after ${noises(o.comes)}, and takes ${o.cost}`;
}
/** What the bear is about in a state, in two numbers: how many noises are left, of its sleep or of its way, and what it would take. */
function bearIn(k) {
  const b = k.bear;
  // They have met, and it is what stands there last.
  if (k.where === "bear") return { icon: "paw", left: "", cost: 0, up: true };
  if (b.hers) return { icon: "hers", left: "", cost: 0, up: false };
  if (!b.up) return { ...(Q.lulled(k) ? { icon: "deaf", left: "" } : { icon: "z", left: `${k.breath}` }), cost: 0, up: false };
  const o = trailOf(k) ?? { comes: Infinity, cost: 0 };
  return { icon: b.deaf || o.comes === Infinity ? "deaf" : "paw", left: o.comes === Infinity ? "" : o.comes === 0 ? "!" : `${o.comes}`, cost: o.cost, up: true };
}
/** The window of the bear: its number as it is, and with a way in sight what it will be. */
function bearBox() {
  const now = shown.bear, then = preview === null || preview.after.end ? null : bearIn(preview.after), t = then ?? now, e = el("breath"), [was, icon, n] = e.children;
  was.textContent = then !== null && now.left !== "" && `${now.icon}${now.left}` !== `${then.icon}${then.left}` ? `${now.left} →` : "";
  was.classList.toggle("up", now.up);
  if (icon.dataset.is !== t.icon) { icon.dataset.is = t.icon; icon.innerHTML = { z: `<div style="width:.8em;height:.8em">${ZED}</div>`, paw: img(A.paw(A.I.rose)), hers: img(A.paw(A.I.moss)), deaf: DEAF }[t.icon]; }
  n.textContent = t.left;
  e.classList.toggle("up", t.up);
  const c = el("takes");
  c.style.display = t.up && t.cost > 0 ? "" : "none";
  c.lastElementChild.textContent = `−${t.cost}`;
}
const DEAF = `<svg viewBox="0 0 14 14" width="1em" height="1em" shape-rendering="crispEdges"><path fill="#13293B" d="M0 3h3V2h2V0h5v14H5v-2H3v-1H0zM9 3h5v8H9z"/><path fill="#ECF6F5" d="M1 5h2v4H1zM3 4h2v6H3zM5 2h2v10H5z"/><path fill="#87D9F2" d="M9 4h1v1h1v1h1V5h1V4h1v1h-1v1h-1v2h1v1h1v1h-1V9h-1V8h-1v1h-1v1H9V9h1V8h1V6h-1V5H9z"/></svg>`;
/** What is on its way to the cart or the purse, and not yet counted there. */
const air = { ore: 0, gold: 0 };
function bars(state, now = false) {
  if (now) air.ore = air.gold = 0;
  shown = { ...shown, ore: state.ore - air.ore, gold: state.gold - air.gold, health: state.health, level: state.level, moss: state.moss, ahead: state.ahead, kings: state.carried / HEAP, kept: state.kept.slice(), lamp: state.lamp, ...(now ? { breath: state.breath } : {}), bear: bearIn(Q.known(state)) };
  v.trail = trailOf(Q.known(state));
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
  const full = `${v.place}${n.ore > 0}`, per = Q.NUM[s.hard ? "hard" : "regular"];
  if (el("cart").dataset.full !== full) { el("cart").dataset.full = full; el("cart").firstElementChild.src = url(A.cartOf(v.place, n.ore > 0)); }
  el("cart").dataset.says = `Her ore: ${n.ore}. ${Q.forgeAt} of it make a level at the next anvil, and every room has one`;
  el("level").dataset.says = `Her pick, level ${n.level}. Each level takes ${per.per} off every fight, down to 1, and ${per.bossPer} off the hall, down to ${per.least}.${lowered(1) === 0 ? " The hall takes its least already" : ""}${to > 0 ? ` The +${to} is ore for the next anvil, and the signs count it already` : ""}`;
  el("den").dataset.says = bearSays();
  // Who waits for her has his own face: the King's men bring ore, a stone man none (a player, 2026-12-28: both had looked the same, and one of them "brought no ore").
  el("ahead").innerHTML = Array.from({ length: n.ahead }, (_, i) => (i < n.kings ? `<span data-says="One of the King's men, awake. He waits in her next fight, with three ore">${img(FINDPIC.gallery())}</span>` : `<span data-says="A stone man, awake. He waits in her next fight, and has no ore">${img(A.dozer(2, 0).img)}</span>`)).join("");
  // Bread and wool are used up as they are found, so they are no longer hers to look at (a player, 2026-12-28: the loaf had stayed there to the last page).
  el("kept").innerHTML = [...n.kept.filter((k) => k !== "bread" && k !== "wool").map((k) => `<span class="pic" data-says="${SAYS[k]}">${img(KEEP[k]())}</span>`), ...(n.lamp ? [`<span class="pic" data-says="Her lamp lights four blocks round">${img(A.thing("lamp", "fell", 0))}</span>`] : [])].join("");
  ends();
  retell();
}
const noises = (n) => `${n} ${n === 1 ? "noise" : "noises"}`;
/** So many steps of hers through open ground are as good as a noise to the bear, once it is up. */
const stepsSay = `${Q.NUM.steps === 2 ? "two" : Q.NUM.steps} steps`;
/** What there is to say of the bear as it is now. */
function bearSays() {
  // Said of one that sits as of one that comes (a player, 2026-12-28): somebody had read of it only once it walked.
  const b = s.bear, o = v.trail, steps = `${stepsSay[0].toUpperCase()}${stepsSay.slice(1)} of hers are as good as a noise`;
  if (b.hers) return "Her bear. It goes through any rock, slate too, and nobody hears her any more";
  if (!b.up) return `The bear, in its den. ${WORTH}. ${Q.lulled(s) ? "" : s.breath > 0 ? `It sleeps through ${noises(s.breath)} more, and the next one wakes it. ` : "The next noise wakes it. "}${woken(Q.known(s))}`;
  if (o === null) return "The bear";
  if (b.daze > 0) return `${b.deaf ? "The bear has lost her beside running water" : "The bear is hit, and a third weaker"}. It sits there for ${noises(b.daze)}. ${steps}. It takes ${o.cost}`;
  if (o.comes === Infinity) return "The bear has no way to her";
  return `The bear. ${o.comes === 0 ? "The next noise, and it is on her" : `${noises(o.comes)} more, and it is with her`}. ${steps}. It takes ${o.cost}`;
}
const KEEP = { steel: () => A.item("pick", 1, "#FFFFFF").img, boots: A.boots, wool: () => A.item("sack", 1).img, bread: () => A.item("bread", 1).img };
const SAYS = { steel: "Steel pick: stone breaks at the first swing", boots: "Felt boots: no stone man hears her", wool: `Wool: the bear sleeps for ${Q.NUM.wool} noises more`, bread: `Bread: ${Q.NUM.bread} health back` };
const HALL = Array.from({ length: W }, (_, x) => Q.HALL_Y * W + x);
/**
 * What becomes of her if she goes straight down with the bear after her: by the quietest way she knows, from room to room and into the hall,
 * played as a preview is. If it gets her on that way, or she beats it there, the plate says so at rest and not only while she points (two
 * players, 2026-12-28: both had steered by a number that left the bear out). Else it is the state itself, and the hall's forecast says the
 * rest, as it does while the bear sleeps and once it is hers: what the rooms on the way take and give is on their signs. Worked out once for a state.
 */
const straights = new WeakMap();
function straight(x) {
  if (x.end || !x.bear.up || x.bear.hers) return x;
  if (!straights.has(x)) {
    let k = Q.known(x), last = null, legs = 0;
    while (k !== last && !k.end && !k.bear.hers) {
      const under = Q.deep(k), r = Q.route(k, HALL) ?? Q.route(k, k.rooms.filter((o) => !o.open && o.band === under && o.kind !== "den" && o.kind !== "vault").flatMap((o) => o.cells));
      last = k;
      if (r !== null) { const to = planned(k, r.blocks).state; if (to.swings > k.swings || to.end || to.bear.hers) { k = to; legs++; } }
    }
    straights.set(x, k.bear.hers || k.where === "bear" || (legs === 1 && k.where === "hall") ? k : x);
  }
  return straights.get(x);
}
/**
 * How the hall would end: now, and, with a way in sight, after it. It is one number, what she has left, and below nought it is
 * what she would have needed (2026-12-28). At nought she falls, and the plate says so and shows her lying.
 */
function ends() {
  const after = preview?.after ?? null, at = after ?? s, to = straight(at);
  // Once it is over there is nothing more to foretell: the plate keeps how it went.
  const left = (x) => { const f = x.end ? x : Q.forecast(x); return f.health > 0 ? f.health : -f.short; }, f = left(straight(s)), g = left(to), e = el("ends"), tells = (n) => (n < 0 ? `−${-n}` : `${n}`);
  const [, says, was, , now] = e.querySelectorAll("span");
  says.textContent = g > 0 ? "Wren after the hall" : `Wren ${s.end ? "fell" : "falls"} ${to.fell === null ? "in the hall" : to.where === "bear" ? "to the bear" : "there"}`;
  // What is left in a room, or in a den she goes into, is no more or less of what is left in the hall. With the bear after her both numbers have it in them.
  was.textContent = f !== g && (at.fell === s.fell || (s.bear.up && at.where === "bear")) ? `${tells(f)} →` : "";
  was.classList.toggle("bad", f <= 0);
  now.textContent = tells(g);
  e.classList.toggle("bad", g <= 0);
  // From falling to getting through, or back, as things are and not as they would be: it jumps once, and there is one soft tone (2026-12-28).
  if (after === null && !s.end) {
    if (stood.of === round && stood.up !== f > 0) { now.classList.remove("jumps"); void now.offsetWidth; now.classList.add("jumps"); sound("turned", { up: f > 0 }); }
    stood = { of: round, up: f > 0 };
  }
  bearBox();
}
/** Whether she would have got through the hall when it was last looked at, and on which hill. */
let stood = { of: -1, up: false };
/** Whether UNDO has something to go back to; and if not, why. What she did last can always be taken back (2026-12-28), what she did before that only as long as nothing had come to light. */
const undoable = () => past.length > 0 && watching === null && !undoing;
function undoes() {
  const e = el("undo");
  e.classList.toggle("off", !undoable());
  // How many ways it can take back stands at its corner, and drops as something comes to light (two players, 2026-12-28).
  e.lastElementChild.textContent = undoable() ? past.length : "";
  e.dataset.says = undoable() ? `Takes back her last way${past.length > 1 ? `. ${past.length} ways can go back` : ""}` : s.swings === 0 ? "Nothing to take back yet" : "No further back. What has come to light stays known";
  retell();
}

// ---- a swing, as it is seen and heard ------------------------------------------------------------------------------------

const seat = (id) => { const r = el(id).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const inks = (i, k) => { const band = Math.max(0, Math.min(4, Math.floor((Math.floor(i / W) - 1) / 7))); return [A.inkOf(v.place, k === R.STONE || k === R.LOOSE ? "stone" : "earth", band)]; };

/** The way over her own ground from where she stands on the page to the nearest of these cells. */
function walkTo(goals) {
  const from = Math.round(v.her.y) * W + Math.round(v.her.x), far = new Map([[from, null]]), queue = [from], mine = Q.ground(s);
  for (let a = 0; a < queue.length; a++) {
    const j = queue[a];
    if (goals.includes(j)) { const path = []; for (let q = j; q !== null; q = far.get(q)) path.unshift(q); return path; }
    for (const n of Q.sides(j)) if (!far.has(n) && mine[n]) { far.set(n, j); queue.push(n); }
  }
  return [from];
}
/** Where she stands to strike a block: beside it, on the nearest of her ground, as in the rules. */
const stance = (i) => { const mine = Q.ground(s); return walkTo(Q.sides(i).filter((j) => mine[j])); };
async function walk(path, fast = 1) {
  const step = Math.max(26, Math.min(72, 420 / path.length)) * fast, b = v.bear;
  for (const j of path.slice(1)) {
    const x = j % W, y = Math.floor(j / W), h = v.her, [x0, y0] = [h.x, h.y], t0 = performance.now(), [bx, by] = [b.x, b.y];
    if (x !== Math.round(x0)) h.right = x > x0;
    h.pose = "walk";
    v.follow(y);
    // Her bear goes where she has just been.
    if (b.scarf) turns(x0 - bx, y0 - by, "walk");
    for (;;) { const u = Math.min(1, (performance.now() - t0) / (step * pace)); h.x = x0 + (x - x0) * u; h.y = y0 + (y - y0) * u; if (b.scarf) { b.x = bx + (x0 - bx) * u; b.y = by + (y0 - by) * u; } if (u === 1) break; await new Promise(requestAnimationFrame); }
  }
  v.her.pose = "rest";
  if (b.scarf) { b.pose = "stand"; b.turn = 0; }
}
/** The bear turns to where it goes: along a tunnel, or up or down a shaft. */
function turns(dx, dy, pose) {
  const b = v.bear;
  if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) return;
  b.pose = pose;
  if (Math.abs(dx) >= Math.abs(dy)) { b.right = dx > 0; b.turn = 0; } else b.turn = dy < 0 ? 90 : -90;
}
/** Which of the stones that hit the bear lay over its den and came down as that opened: those are `by` its den, and no swing of hers has touched them. */
function offDen(ev) {
  const from = ev.findIndex((e) => e.e === "opens" && s.rooms[e.room].kind === "den"), on = ev.findIndex((e, n) => n > from && (e.e === "comes" || e.e === "swing"));
  return from === -1 ? ev : ev.map((e, n) => (n > from && (on === -1 || n < on) && e.e === "struck" && e.by === "stone" ? { ...e, by: "den" } : e));
}
/**
 * Who hits the bear, always by name, and what comes of it (a player, 2026-12-28: "A bed, and an anvil. It hits the bear" had read as if the
 * bed did, and a stone over its den had come down far from where she dug, and no word said why). `woke` is what gets it up on the way: a
 * noise, the bang itself, or nothing.
 */
const BLOWS = { den: "the stone over its den falls on", stone: "a loose stone falls on", bang: "the keg hits", cart: "the cart hits" };
function blows(hits, woke) {
  const by = [...new Set(hits.map((e) => e.by))].sort((a, b) => (woke === "bang" ? (b === "bang") - (a === "bang") : 0)), stones = hits.filter((e) => e.by === "den").length;
  const says = by.map((b, n) => `${b === "den" && stones > 1 ? `${stones} stones over its den fall on` : BLOWS[b]} ${n === 0 && woke !== "noise" ? "the bear" : "it"}${b === "bang" && woke === "bang" ? " and wakes it" : ""}`);
  if (woke === "noise") says.unshift("the bear wakes");
  const all = says.length === 1 ? says[0] : `${says.slice(0, -1).join(", ")}, and ${says.at(-1)}`;
  return `${all[0].toUpperCase()}${all.slice(1)}: a third weaker${hits.length > 1 ? " each time" : ""}, and it sits`;
}
/** What hits the bear is seen to fall before it is seen to hit. */
function inOrder(ev) {
  const out = offDen(ev);
  for (let n = 0; n + 1 < out.length; n++) if (out[n].e === "struck" && (out[n].by === "stone" || out[n].by === "den") && out[n + 1].e === "falls") { [out[n], out[n + 1]] = [out[n + 1], out[n]]; n++; }
  return out;
}

/** She swings, and it is as far as the blow. */
function strike() { v.her.pose = "swing"; v.her.t = performance.now(); return later(v.HIT); }
/** A step, and where she fell if she did: the page says so while it is still to be seen. */
function done(r) { r.state.where = r.events.find((e) => e.e === "over")?.where; return r; }
/** She goes for the bear herself: up to it, and then it is as when it had come to her. */
async function charges() {
  const before = s, r = done(Q.step(s, "b")), at = s.bear.at;
  await walk(stance(at));
  s = r.state;
  v.her.right = at % W >= v.her.x;
  for (const e of r.events) await SEEN[e.e]?.(e, { after: s, before, light: () => reveal(s), quiet: null });
  sync(s);
  note(r.events);
  return r.events;
}
/** One swing: the rules' step, and then everything it did, one after another. */
async function swing(i) {
  if (i === "b") return charges();
  const before = s, r = done(Q.step(s, `d${i}`)), ev = inOrder(r.events), after = r.state;
  // Once it is up the bear comes on while she walks, and may be there before she has swung at all.
  const blow = ev.findIndex((e) => e.e === "swing"), way = stance(i), early = blow === -1 ? ev : ev.slice(0, blow), met = early.findIndex((e) => e.e === "meets"), told = { after, before, light: () => reveal(after), quiet: null };
  s = after;
  await Promise.all([walk(way), (async () => { for (const e of met === -1 ? early : early.slice(0, met)) await SEEN[e.e]?.(e, told); })()]);
  if (blow === -1) {
    for (const e of met === -1 ? [] : early.slice(met)) await SEEN[e.e]?.(e, told);
    sync(after);
    note(ev);
    return ev;
  }
  const h = v.her, dx = (i % W) - Math.round(h.x), dy = Math.floor(i / W) - Math.round(h.y);
  if (dx !== 0) h.right = dx > 0;
  h.blow = dy > 0 ? "down" : dy < 0 ? "up" : "side";
  if (before.bear.hers) { turns(i % W - v.bear.x, 0, "claw"); v.bear.pose = "claw"; }
  await strike();
  if (before.bear.hers) { v.claws.push({ at: i, t: performance.now() }); setTimeout(() => { if (v.bear.pose === "claw") v.bear.pose = "stand"; }, 160); }
  const k = before.rock[i], quiet = ev.find((e) => e.e === "noise")?.quiet ?? null;
  v.shake = k === R.STONE ? 5 : 3;
  sound(k === R.STONE || k === R.LOOSE || k === R.CART ? "stone" : k === R.KEG ? "fuse" : "earth", { soft: quiet !== null });
  if (k !== R.KEG) { v.crumbs(i, inks(i, k), k === R.STONE ? 5 : 4, 0.8); v.strikes(i, Math.sign(dx), Math.sign(dy), k === R.STONE); }
  // The blow stands for a moment before the block goes.
  await later(k === R.STONE ? 46 : 24);
  let lit = false;
  const light = () => { if (lit) return; lit = true; reveal(after); };
  let noted = false;
  for (const e of ev.slice(blow)) {
    // A bang may have opened a room too: what it did is looked at before she goes in.
    if (e.e === "room" && ev.some((o) => o.e === "bang")) { note(ev); noted = true; await later(Q.isGreat(ev) ? 2600 : 1000); }
    await SEEN[e.e]?.(e, { after, before, light, quiet });
  }
  sync(after);
  if (h.pose === "swing") setTimeout(() => { if (h.pose === "swing" && performance.now() - h.t > 300) h.pose = "rest"; }, 340);
  // She goes in after it, to where the rules have her.
  const on = after.end || v.room !== null ? [] : walkTo([after.at]);
  if (on.length > 1) { await later(40); await walk(on, 1.1); }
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
  v.s.bear = { ...after.bear }; v.s.where = after.where; v.s.at = after.at; v.s.breath = after.breath; v.s.over = after.over;
  v.deaf = Q.lulled(after);
  after.rooms.forEach((r, n) => { if (r.open !== v.s.rooms[n].open || r.done !== v.s.rooms[n].done || r.knocks !== v.s.rooms[n].knocks) { v.s.rooms[n] = structuredClone(r); v.paintRoom(v.s.rooms[n]); } });
  v.relight();
  v.known = Q.known(after);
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
    // What the bear goes through is lost, and one sees it go.
    if (how === "bear" && has > 0) v.crumbs(at, [A.I.bluesilver, A.I.crown], 8, 1.8);
    v.crumbs(at, inks(at, k), how === "bang" ? 9 : how === "bear" ? 8 : 15, how === "bang" ? 2.6 : 1.25);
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
  keepsake({ what }) { sound("heals"); v.say(v.her.x + 0.5, v.her.y - 0.4, { steel: "Steel pick", boots: "Felt boots", wool: `Wool +${Q.NUM.wool}`, bread: `Bread +${Q.NUM.bread}` }[what], A.I.flame, 1.5); },
  noise({ at, n, quiet }, { after }) {
    v.ring(at, n, quiet ?? (Q.lulled(after) ? "lulled" : null));
    if (n > 1 && v.s.rock[at] !== R.KEG) sound("bell", { soft: quiet !== null });
  },
  hears({ breath, over: more, rises }) {
    const of = round;
    if (more > 0 && !rises) { v.den.jolt = 1; return; }
    setTimeout(() => {
      if (of !== round) return;
      v.s.breath = breath; v.den.ear = 1; v.den.jolt = 0.35;
      shown.bear = { ...shown.bear, left: `${breath}` };
      bearBox();
      sound("ear", { near: 1 - breath / v.breathAll }); if (breath % 10 === 0 || breath === 5) { v.den.eye = 1; sound("turns"); }
    }, v.RING * pace);
    if (rises) return risesUp();
  },
  /** It goes one block further, on its way to her. */
  async comes({ from, to, digs }) {
    const b = v.bear, [x0, y0, x1, y1] = [from % W, Math.floor(from / W), to % W, Math.floor(to / W)], t0 = performance.now(), ms = 74 * pace;
    turns(x1 - x0, y1 - y0, digs ? "claw" : "walk");
    sound("paws", { near: Math.max(0, 1 - Math.hypot(x1 - v.her.x, y1 - v.her.y) / 12), digs });
    for (;;) { const u = Math.min(1, (performance.now() - t0) / ms); b.x = x0 + (x1 - x0) * u; b.y = y0 + (y1 - y0) * u; if (u === 1) break; await new Promise(requestAnimationFrame); }
    b.pose = "stand"; v.s.bear.at = to;
    v.shake = Math.max(v.shake, 2);
  },
  /** Through a room: whoever or whatever was in it is gone, and so is what she would have had of it. */
  tramples({ room }, { after }) {
    const r = (v.s.rooms[room] = structuredClone(after.rooms[room]));
    for (const i of r.cells) { v.s.rock[i] = after.rock[i]; v.s.has[i] = after.has[i]; }
    v.paintRoom(r);
    for (const i of r.cells.slice(0, 3)) v.crumbs(i, [A.I.wood, A.I.oak, A.I.furDeep], 10, 2);
    v.shake = 8; sound("breaks", { stone: false }); sound("blow");
    tag(r.cells, `${pic(A.paw("#E2503F"), 22)}<small>Nothing is left in there</small>`, 2200);
    return later(120);
  },
  /** Something of the hill has hit it: it takes less from then on, and sits. */
  async struck({ by, hurt }, { after }) {
    // What hits it in its sleep wakes it, whether it can hear or not.
    const wakes = !v.s.bear.up && after.bear.up && !after.bear.hers && !after.end;
    if (wakes) { v.s.bear.up = true; v.deaf = false; shown.bear = { ...shown.bear, icon: "paw", left: "", up: true }; bearBox(); }
    // As strong as it is with so many hits and no stone over its den any more, so that the tag ends with what its window says (a player, 2026-12-28: the stone had been counted twice).
    const cost = (n) => Q.bearSign({ ...after, bear: { ...after.bear, hurt: n } }).cost, b = v.bear, at = Math.round(b.y) * W + Math.round(b.x), c = v.cart;
    // The cart is as far as the bear, and no further.
    if (by === "cart" && c !== null) { const there = c.t + (c.ms * Math.abs(b.x - c.x)) / Math.max(1, Math.abs(c.to - c.x)); while (performance.now() < there && v.cart === c) await later(16); v.cart = null; v.crumbs(at, [A.I.iron, A.I.oak], 14, 2); }
    b.pose = "hurt"; b.turn = 0; v.shake = 12; sound("blow"); sound("roar");
    v.crumbs(at, [A.I.furDeep, A.I.mane], 16, 1.8);
    v.s.bear.hurt = hurt; v.s.bear.daze = Q.NUM.daze;
    tag([at], `${pic(A.thing({ den: "loose", stone: "loose", bang: "keg", cart: "cart" }[by], v.place, 0))}<b class="n">−${cost(hurt - 1)} → −${cost(hurt)}</b><small>${blows([{ by }], by === "den" && hurt === 1 && after.bear.up && !after.bear.hers ? "noise" : wakes ? "bang" : null)}</small>`, 3400);
    await later(620);
    b.pose = "stand";
    if (wakes) await risesUp(0);
  },
  deaf({ at }, { before, after }) {
    if (after.bear.up) v.s.bear.deaf = true;
    else {
      v.deaf = true; shown.bear = bearIn(after); bearBox();
      // It is said once, as the water comes, and not at every swing after it.
      if (Q.lulled(before)) return;
    }
    tag([at], `<small>${after.bear.up ? `Beside water it has lost her. It sits for ${noises(Q.NUM.daze)}` : "Beside running water it hears nothing"}</small>`, 2600); sound("turns");
    return later(200);
  },
  /** They meet, wherever that is: it rears up, and they strike. */
  async meets({ cost }) {
    const b = v.bear, h = v.her;
    untag();
    // From here on it is on its feet, there is no way left to draw, and its window says so.
    v.trail = null; Object.assign(v.s.bear, { up: true, daze: 0, deaf: false }); shown.bear = { icon: "paw", left: "!", cost, up: true }; bearBox();
    b.turn = 0; b.right = h.x > b.x || (h.x === b.x && h.right); h.right = b.x > h.x || (h.x === b.x && !b.right);
    if (Math.abs(b.x - h.x) < 0.5) b.x += b.right ? -0.8 : 0.8;
    b.big = true; b.pose = "rear";
    v.shake = 22; sound("roar"); v.den.jolt = 1;
    v.crumbs(Math.round(b.y) * W + Math.max(0, Math.min(W - 1, Math.round(b.x))), [A.inkOf(v.place, "stone", 2), A.I.peat], 26, 2.4);
    await later(620);
    const blows = Math.min(4, 2 + Math.floor(cost / 14));
    for (let a = 0; a < blows; a++) {
      const share = Math.round((cost * (a + 1)) / blows) - Math.round((cost * a) / blows);
      h.blow = "side";
      await strike();
      sound("blow"); v.shake = 9; v.crumbs(Math.round(b.y) * W + Math.max(0, Math.min(W - 1, Math.round(b.x))), [A.I.furDeep, A.I.mane], 7, 1.4);
      await later(120);
      b.pose = "strike";
      await later(80);
      sound("hurt"); shown.health = Math.max(0, shown.health - share); draw(); bump("health"); v.shake = 12;
      v.say(h.x + 0.5, h.y - 0.1, `−${share}`, A.I.rose, 1.9);
      await later(170);
      if (shown.health <= 0) return;
      b.pose = "rear";
      await later(110);
    }
  },
  /** Beaten, and it is hers: it lies there, it gets up, it shakes itself, and it has her scarf on (2026-12-28). */
  async hers() {
    const b = v.bear, of = round;
    b.big = false; b.pose = "fallen"; v.shake = 16; sound("thud"); sound("fells");
    v.crumbs(Math.round(b.y) * W + Math.max(0, Math.min(W - 1, Math.round(b.x))), [A.I.peat, A.I.stone], 18, 1.6);
    await later(900);
    b.pose = "shake"; sound("grumbles");
    v.crumbs(Math.round(b.y) * W + Math.max(0, Math.min(W - 1, Math.round(b.x))), [A.I.furDeep, A.I.ash], 12, 1.2);
    await later(560);
    b.pose = "stand"; b.scarf = true; v.s.bear.hers = true; v.trail = null;
    shown.bear = bearIn(v.s); draw();
    lines("The bear is hers", "Slate is no wall any more, and nobody hears her", 3000);
    sound("great");
    if (of === round) await later(900);
  },
  /** A blow on the iron door, and the whole hill hears it. */
  knocks({ room, left }) {
    const r = v.s.rooms[room];
    r.knocks = left; v.paintRoom(r);
    v.shake = 12; sound("iron");
    v.crumbs(r.y * W + r.x + 1, [A.I.iron, A.I.flame], 10, 1.6);
    return later(140);
  },
  stirs({ at, left }) { v.s.left[at] = left; v.glows.push({ at, t: performance.now(), new: true, lit: true }); },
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
    shown.ahead++; shown.kings++; draw();
    return later(260);
  },
  gone({ at, who }) {
    // Who is in a room is struck when the stone is down.
    if (who === "room") return;
    v.s.has[at] = 0;
    v.crumbs(at, who === HAS.MINER ? [A.I.mantleDeep, A.I.crown] : [A.I.slate, A.I.turf, A.I.stone], 14, 1.5);
    sound("blow");
    v.say(at % W + 0.5, Math.floor(at / W), "×", A.I.moss, 2.4);
  },
  async falls({ from, to, bits }, { after }) {
    // It hangs for a moment, and then it comes. On the floor of a room it goes to bits.
    const pic = A.thing("loose", v.place, 1), x = from % W, y0 = Math.floor(from / W), y1 = Math.floor(to / W);
    opened(from);
    await fallsIn(pic, x, y0, y1);
    if (!bits) { v.s.rock[to] = R.LOOSE; v.s.left[to] = 1; v.repaint(to); }
    v.shake = 9; sound("thud"); v.crumbs(to, [A.inkOf(v.place, "stone", 0)], bits ? 22 : 8, bits ? 1.6 : 1.1);
    const room = after.rooms.findIndex((r) => r.cells.includes(to));
    if (bits && room >= 0 && after.rooms[room].gone && !v.s.rooms[room].done) { felled(room, "loose"); return later(900); }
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
    // What the bear has been through has been seen already.
    if (r.open) { light(); return; }
    Object.assign(r, { open: true });
    // Its den stands open once it is up: nobody has broken in there.
    if (r.kind === "den" && after.bear.up && !after.bear.hers) { for (const i of r.cells) { v.s.rock[i] = R.OPEN; v.s.has[i] = 0; } v.paintRoom(r); light(); return; }
    if (r.kind === "vault") sound("iron");
    for (const i of r.cells) { v.s.rock[i] = R.OPEN; v.s.has[i] = 0; }
    v.paintRoom(r);
    for (const i of r.cells.slice(0, 3)) v.crumbs(i, [A.I.wood, A.I.oak], blown ? 14 : 8, blown ? 2.5 : 1.3);
    sound("breaks", {});
    light();
    if (blown && (r.kind === "fight" || r.kind === "hard")) felled(room, "keg");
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
    // What she has just hewn lies in the cart before the anvil takes it out.
    while (air.ore > 0) await later(40);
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
    if (gone) await walk([at - 1, at], 1.2);
    else {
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
    if (!gone) { sound("fells"); r.done = true; v.paintRoom(r); v.shake = 7; v.crumbs(at + 1, [A.I.peat], 10, 1.2); }
    for (let n = 0; n < ore; n++) gets("ore", 1, at + 1, A.bit(v.place), () => sound("ore", { n }), 120 + n * 90);
    if (gold) gets("gold", gold, at, pics.coin, () => sound("coin"), 200);
    await later(420 + ore * 60);
  },
  async sleeps({ heals }) { sound("heals"); v.say(v.her.x + 0.5, v.her.y, `+${heals}`, A.I.health, 1.7); shown.health += heals; draw(); bump("health"); await later(700); },
  async trades({ levels, pays }) { if (levels === 0) { sound("no"); await later(250); return; } sound("coin"); shown.gold -= pays; for (let n = 0; n < levels; n++) { shown.level++; draw(); bump("level"); sound("anvil", { n }); v.say(v.her.x + 0.5, v.her.y, "+1", A.I.moss, 1.5); await later(260); } },
  async asked({ what }) { sound("heals"); if (what !== "chest") v.say(v.her.x + 0.8, v.her.y, { moss: `Moss +${Q.NUM.muffled}`, ore: "Ore +3", coins: `Coins +${Q.NUM.price}` }[what], A.I.flame, 1.4); await later(650); },
  async vault({ ore }) {
    const r = v.room, at = (r.y + 1) * W + r.x + 1;
    await walk([at - 1, at], 1.2);
    for (let n = 0; n < ore; n++) gets("ore", 1, at + 1, A.bit(v.place), () => sound("ore", { n }), n * 80);
    r.done = true; v.paintRoom(r);
    await later(300 + ore * 80);
  },
  async hall({ boss, bear, ahead, health }) {
    v.follow(H - 2);
    await walk([Math.round(v.her.y) * W + Math.round(v.her.x), (H - 2) * W + Math.round(v.her.x), (H - 2) * W + 6], 3);
    v.her.y = H - 1.4; v.her.right = true; v.her.blow = "side";
    await later(350);
    const hit = async (n, x) => { if (n <= 0 || shown.health <= 0) return; await strike(); sound("blow"); v.shake = 9; await later(140); sound("hurt"); v.shake = 11; shown.health = Math.max(0, shown.health - n); draw(); bump("health"); v.say(v.her.x + 0.5 + x, v.her.y - 0.5, `−${n}`, A.I.rose, 2.2); await later(420); };
    // Her bear is there first, and takes its half of it.
    if (bear > 0) {
      const b = v.bear;
      Object.assign(b, { y: H - 1.4, turn: 0, right: true, pose: "walk" });
      const x0 = b.x, t0 = performance.now();
      for (;;) { const u = Math.min(1, (performance.now() - t0) / (420 * pace)); b.x = x0 + (7.9 - x0) * u; if (u === 1) break; await new Promise(requestAnimationFrame); }
      b.big = true; b.pose = "rear"; sound("roar"); await later(420);
      b.pose = "strike"; sound("blow"); v.shake = 14; v.crumbs((H - 2) * W + 10, [A.I.stone, A.I.crown], 16, 2);
      v.say(10.6, H - 2.4, `−${bear}`, A.I.moss, 2.2);
      await later(520);
      b.big = false; b.pose = "stand";
    }
    const parts = Math.min(3, Math.max(1, Math.ceil(boss / 9)));
    for (let n = 0; n < parts; n++) { v.bossPose = "attack"; await hit(Math.round((boss * (n + 1)) / parts) - Math.round((boss * n) / parts) + (n === 0 ? ahead : 0), 1); v.bossPose = "idle"; }
    if (health > 0) { await strike(); sound("bang"); v.shake = 22; v.bossPose = "defeat"; v.crumbs((H - 2) * W + 10, [A.I.stone, A.I.crown], 40, 2.4); await later(500); }
  },
  async over({ won }) { if (undoing) return; over = true; if (!won) v.her.pose = "fallen"; await later(500); if (undoing) return; sound(won ? "won" : "lost"); ending(won); },
};
/** A fight that is over before she comes in: whoever stood there falls, and the page says by what (2026-12-28). */
function felled(room, by) {
  const r = v.s.rooms[room];
  r.done = true; v.paintRoom(r); sound("fells"); v.shake = 9; v.crumbs((r.y + 1) * W + r.x + 1, [A.I.peat, A.I.stone], 16, 1.6);
  tag(r.cells, `${pic(A.thing(by, v.place, 0))}<small>This fight was over before she came</small>`, 3400);
}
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

/** One line across the hill, and a small one under it, for so long. */
let line = 0;
function lines(big, small, ms, bad = false) {
  const e = el("great"), n = ++line;
  e.innerHTML = `${big}<small>${small}</small>`;
  e.classList.toggle("bad", bad);
  e.style.display = "none"; void e.offsetWidth; e.style.display = "block";
  setTimeout(() => { if (n === line) e.style.display = "none"; }, ms * pace);
}
/** Nine ore and more in one swing, and nobody has heard it: it is said across the hill. */
function great(ore) {
  const of = round;
  setTimeout(() => { if (of !== round) return; lines("A great dig", `${ore} ore, and nobody heard it`, 2600); sound("great"); }, 700 * pace);
}
/** Its sleep is gone: it stands up in its den, wherever that is, and one knows from then on that it comes. */
async function risesUp(heard = v.RING + 60) {
  const b = v.bear;
  await later(heard);
  b.pose = "rear"; b.big = true; b.t = performance.now(); v.s.bear.up = true; v.shake = 16; v.den.jolt = 1; sound("rises"); sound("roar");
  shown.bear = { ...shown.bear, icon: "paw", left: "", up: true }; bearBox();
  // That her steps bring it too is said here, where it begins (a player, 2026-12-28). That the boss is awake too stays (2026-12-28).
  lines("The bear is up", `Each noise, or ${stepsSay} of hers, brings it nearer, and the boss is awake too`, 3200, true);
  await later(900);
  b.big = false; b.pose = "stand"; b.x = v.s.bear.at % W; b.y = Math.floor(v.s.bear.at / W);
}

/** So many noises of these the bear hears. Asleep beside running water it hears none, and that is said right after the noise. A way's tag and the last page both count by this (a player, 2026-12-28: the last page had counted 100 more than any tag). */
const heardIn = (ev) => ev.reduce((sum, e, n) => (e.e === "noise" && e.quiet === null && ev.slice(n + 1).find((o) => o.e === "noise" || o.e === "hears" || o.e === "deaf")?.e !== "deaf" ? sum + e.n : sum), 0);
/** What of all this she had never found before. */
const FOUND = { falls: "loose", bursts: "water", bang: "keg", rolls: "rail", flees: "gallery", wakes: "sleeper" };
function note(ev) {
  const b = Q.brings(ev), heard = best.heard + heardIn(ev);
  // Counted as they are heard: the bear's sleep may have grown by wool meanwhile (2026-12-28: 53 stood there for 74).
  best = b.ore > best.ore ? { ...b, heard } : { ...best, heard };
  if (Q.isGreat(ev)) { if (watching === null) found.add("great"); great(b.ore); }
  for (const e of ev) {
    const name = e.e === "takes" ? { [HAS.GEODE]: "geode", [HAS.MOSS]: "moss", [HAS.CHEST]: "chest", [HAS.LAMP]: "lamp", [HAS.ANVIL]: "anvil", [HAS.HEAP]: "sleeper" }[e.has] : e.e === "gone" ? (e.who === HAS.MINER ? "gallery" : e.who === HAS.SLEEPER ? "sleeper" : null) : FOUND[e.e];
    if (name && watching === null) found.add(name);
  }
}

// ---- a way, one swing after another ----------------------------------------------------------------------------------------

/** What UNDO brings back: the hill, where she stood in it, and what the page kept of it. */
const mark = () => ({ s, her: { x: v.her.x, y: v.her.y, right: v.her.right }, best, kept: { hills: kept.hills, won: kept.won, met: { ...kept.met }, ways: { ...kept.ways } } });
/** Where she goes on when a way is dug: to the block that was pressed meanwhile, or to where a held mouse is by now. */
function further() {
  const i = asked ?? (held && !pointer.touch ? v.cellAt(pointer.x, pointer.y) : null);
  asked = null;
  return wayTo(i)?.blocks ?? [];
}
/** A block pressed while she digs is dug after this way, and never in its place (2026-12-28: a second press had dropped the last block of the first one). */
function ask(i) { if (wayTo(i) !== null) asked = i; else sound("no"); }
/**
 * What made her break off a way, and where that way ended. Whoever points there reads it for as long as she stands there (a player, 2026-12-28: a
 * way of eleven noises had ended after two blocks, and the words that said why were gone after a moment).
 */
let broke = null;
async function go(blocks) {
  todo = blocks.slice();
  if (digging) return;
  digging = true;
  hint(null);
  untag();
  past.push(mark());
  undoes();
  asked = broke = null;
  while (!s.end && !undoing) {
    if (todo.length === 0) { todo = further(); if (todo.length > 0) { past.push(mark()); undoes(); } }
    if (todo.length === 0) break;
    const i = todo[0];
    if (i === "b" ? !Q.canMeet(s) : !Q.targets(s).includes(i)) { todo.shift(); continue; }
    v.way = null;
    const ev = await swing(i), stops = Q.stops(s, ev);
    teach.did(ev);
    v.room = null;
    if (i === "b" || s.rock[i] === R.OPEN || s.rock[i] === R.HOLLOW) todo.shift();
    // What has come to light is known for good: only the way that showed it can still be taken back.
    if (ev.some((e) => e.e === "shows" || e.e === "asked" || e.e === "keepsake")) { past = past.slice(-1); undoes(); }
    if (stops && !undoing) {
      const what = sees(ev), left = [...new Set([todo.at(-1), asked])].filter((j) => Number.isInteger(j) && !s.end), under = pointer === null || pointer.touch ? null : wayTo(v.cellAt(pointer.x, pointer.y));
      if (what !== "") broke = { left, what };
      // Where a mouse points the words at it say so.
      for (const j of left) if (what === "" || under?.blocks.at(-1) !== j) tag([j], "<small>Not dug yet. She stopped to look</small>", 2600);
    }
    if (stops || ev.some((e) => e.e === "room")) break;
  }
  todo = [];
  digging = false;
  if (past.at(-1)?.s === s) past.pop();
  if (undoing) { undoing = false; pace = PACE; back(); return; }
  if (v.her.pose !== "rest" && !s.end) setTimeout(() => { if (!digging) v.her.pose = "rest"; }, 200);
  undoes();
  look();
}
/** Why she stands still: what has just come to light keeps its corners and says its name (2026-12-28). Gives back the names. */
function sees(ev) {
  // A keg by a room and a stone on it are worth a whole fight, and that is said as soon as they are seen, with a rim round the room.
  const fight = (cells, says) => { const r = s.rooms.find((x) => !x.open && (x.kind === "fight" || x.kind === "hard") && x.cells.some((j) => cells.includes(j))); if (r === undefined) return ""; v.rim = { cells: new Set(r.cells), till: performance.now() + 2600 }; return says; };
  const own = s.ahead > 0 ? "the room's own fight" : "the fight", more = { keg: (i) => fight(Q.round(i, Q.NEAR), `. It would end ${own}`), loose: (i) => fight([i + W], ` on that room. It ends ${own}`) };
  const news = ev.filter((e) => e.e === "shows" && e.lit && s.has[e.at] !== HAS.ORE && s.has[e.at] !== HAS.GOLD).map((e) => [e.at, named(s, e.at)]).filter(([, what]) => NAMES[what] !== undefined).map(([at, what]) => [at, NAMES[what] + (more[what]?.(at) ?? "")]);
  if (news.length === 0) return "";
  v.say(v.her.x + 0.5, v.her.y - 0.1, "!", A.I.lamp, 2);
  for (const [at, name] of news.slice(0, 3)) { v.glows.push({ at, t: performance.now(), new: true, lit: true, long: 6000 }); tag([at], `<small>${name}</small>`, 2600); }
  return [...new Set(news.map(([at]) => NAMES[named(s, at)].replace(/^./, (c) => c.toLowerCase())))].slice(0, 3).join(", ");
}
const NAMES = { geode: "A geode", loose: "A loose stone", water: "Water", keg: "A keg of powder", rail: "A cart on its rail", moss: "Moss", chest: "A box", lamp: "A better lamp", anvil: "An old anvil", heap: "A heap of ore", sleeper: "A stone man, asleep", gallery: "One of the King's men" };
/** Another state on the page: nothing that was on its way in the one before lands in it. */
function lay() {
  round++; broke = v.rim = null; v.glows = []; v.flies = []; v.rings = []; v.says = []; v.cart = v.stone = v.room = null; v.claws = [];
  untag();
  v.lay(s);
  v.deaf = Q.lulled(s);
  v.known = Q.known(s);
  bars(s, true);
  el("great").style.display = "none";
}
/** While she digs it breaks her way off, and then takes it back. */
function undo() {
  if (!undoable()) return;
  if (digging) { undoing = true; pace = PACE * 0.12; undoes(); } else back();
}
function back() {
  const was = past.pop();
  if (was === undefined) { undoes(); return; }
  s = was.s; best = was.best; Object.assign(kept, was.kept); keep();
  over = false; v.bossPose = undefined;
  el("end").style.display = "none";
  Object.assign(v.her, was.her, { pose: "rest" });
  lay();
  v.follow(v.her.y);
  teach.show();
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
  untag();
  undoes(); v.mark = null; v.bossPose = undefined; v.bits = [];
  s = Q.start({ seed: Q.SHOWN.seed });
  v.breathAll = s.breath;
  for (const o of Q.SHOWN.before) s = Q.dig(s, o, false).state;
  s.act = 0;
  const r = s.rooms.findLast((x) => x.open);
  lay();
  Object.assign(v.her, { x: r.x, y: r.y + 1, right: true, pose: "rest" });
  v.follow(r.y + 2, true);
  el("watch").style.display = "block"; el("undo").style.visibility = "hidden";
  const goes = () => watching === mine && !mine.stop;
  await later(900);
  for (const o of Q.SHOWN.orders) {
    if (!goes()) break;
    // As anybody would: pointing first, which says what will come of it.
    pointer = null;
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
  el("watch").style.display = "none"; el("undo").style.visibility = "";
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
  // The bear itself, once it is up and beside her ground: she goes for it.
  if (k.bear.up && !k.bear.hers && i === k.bear.at) return Q.canMeet(k) ? foretold(k, i, i, ["b"]) : null;
  if (rock === R.OPEN || (rock === R.SLATE && !k.bear.hers)) return null;
  const goals = rock === R.ROOM ? s.rooms.find((x) => x.cells.includes(i)).cells
    : rock === R.HALL ? HALL
    : rock === R.SPRING || rock === R.HOLLOW ? Q.sides(i).filter((j) => k.rock[j] !== R.OPEN) : [i];
  const r = goals.length === 0 ? null : Q.route(k, goals);
  if (r === null || r.blocks.length === 0) return null;
  return foretold(k, i, r.to, r.blocks);
}
/** A way to its end, or to where it ends early, as it does when she digs it: once she has been in a room, or the bear is hers. */
function planned(state, blocks) {
  const events = [];
  for (const i of blocks) while (i === "b" ? Q.canMeet(state) : Q.targets(state).includes(i)) {
    const r = done(Q.step(state, i === "b" ? "b" : `d${i}`));
    state = r.state; events.push(...r.events);
    if (r.events.some((e) => e.e === "room" || e.e === "hers")) return { state, events };
  }
  return { state, events };
}
/** What a way does, the bear's part in it told by itself: what it will have dug, where it will be, and where they meet. */
function foretold(k, at, to, blocks) {
  const { state: after, events: all } = planned(k, blocks), events = offDen(all), meets = events.find((e) => e.e === "meets") ?? null, moved = events.filter((e) => e.e === "comes"), hits = events.filter((e) => e.e === "struck");
  const up = after.bear.up && !after.bear.hers, trail = up && !after.end ? trailOf(after) : null;
  const bear = !k.bear.hers && (up || meets !== null) ? { dug: moved.filter((e) => e.digs).map((e) => e.to), at: after.bear.at, her: after.at, trail, meets, hits } : null;
  return { at, to, blocks, known: k, after, events, bear };
}
function look(asked = false) {
  if (digging || watching !== null || opening !== null) return;
  const i = pointer === null || over ? null : v.cellAt(pointer.x, pointer.y);
  hint(wayTo(i));
  // Words that nobody has asked for by pointing do not come up because the hill has moved.
  if (i === null || preview !== null || !asked) return;
  // Where no way goes there may still be something to say.
  // Whom one points at in open ground, and what lies under a shelf she is not through yet.
  // A stall she has been in still lies there with its wares, and she may have coins again (a player, 2026-12-28: it had said nothing).
  const man = s.has[i] === HAS.SLEEPER && s.seen[i] === 2, room = s.rooms.find((r) => !r.open && r.cells.includes(i)), stall = s.rooms.find((r) => r.kind === "stall" && r.done && r.cells.includes(i)), bear = s.bear.up && !s.bear.hers && i === s.bear.at;
  const what = room ? roomSays(room) + (room.kind === "den" ? `. ${woken(Q.known(s))}` : "") : i >= Q.HALL_Y * W ? hallSays() : saysOf(i) ?? "", says = bear ? bearSays() : stall ? "A stall sells once, as she comes in" : slate(i) ? (s.has[i] === HAS.SEAM ? "A thick seam, in slate. Only a bear gets through slate" : "No way through") : man ? saysOf(i) : what ? `${what}. First through a room above it` : i >= W && s.rock[i] !== R.OPEN ? "First through a room above it" : null;
  if (says === null) return;
  v.hear = man && !s.kept.includes("boots") ? [i] : [];
  speak(`<small>${says}</small>`, boxOf((room ?? (bear ? undefined : stall))?.cells ?? [i]));
}
/** Whose words are in the box at the pointer: the hill's, a plate's or button's, or nobody's. */
let told = null;
function speak(html, at, soft = [], by = hill) {
  const tip = el("tip");
  told = by;
  tip.innerHTML = html;
  tip.style.display = "flex";
  place(tip, at, soft);
}
function hush(by) { if (told === by) { told = null; el("tip").style.display = "none"; } }
/** What a plate says may have changed while it is being read. */
function retell() { if (told === null || told === hill) return; if (told.isConnected) el("tip").firstElementChild.textContent = told.dataset.says; else hush(told); }
/** A picture in a line of words. Its size is given, since the line is measured before the picture is there. */
const pic = (c, high = 24) => `<i class="pic">${img(c).replace("<img", `<img style="width:${Math.round((c.width * high) / c.height)}px;height:${high}px"`)}</i>`;
function hint(w) {
  preview = w;
  v.hear = [];
  if (w === null) { v.way = null; hush(hill); if (s) ends(); return; }
  const heard = heardIn(w.events);
  const wakes = w.after.bear.up && !w.known.bear.up && !w.after.bear.hers;
  const sets = new Set(), stirs = new Map();
  for (const e of w.events) if (e.e === "stirs" || e.e === "wakes") { stirs.set(e.at, e.left ?? 0); if (s.seen[e.at] === 2) v.hear.push(e.at); }
  v.hear = [...new Set(v.hear)];
  for (const e of w.events) if ((e.e === "wakes" || e.e === "flees" || e.e === "gone") && s.seen[e.at] === 2) sets.add(e.at);
  // Everything that will be otherwise without a swing at it.
  const changes = [];
  for (let i = W; i < Q.HALL_Y * W; i++) if (!w.blocks.includes(i) && w.known.rock[i] !== R.ROOM && w.known.rock[i] !== R.HOLLOW && !w.bear?.dug.includes(i) && (w.after.rock[i] !== w.known.rock[i] || w.after.wet[i] !== w.known.wet[i])) changes.push({ at: i, wet: w.after.wet[i] === 1 });
  // Every room the way opens, with what the fight in it takes, and what was there before her if it is over by then.
  const rooms = [];
  for (const e of w.events) { if (e.e === "room") rooms.push({ room: e.room }); if (e.e === "fight") Object.assign(rooms.at(-1), { cost: e.cost, ore: e.ore, gold: e.gold, by: e.gone ? (w.events.some((o) => o.e === "gone" && o.who === "room") ? "loose" : "keg") : null }); }
  const room = s.rooms.find((r) => r.cells.includes(w.to) && !r.open), beside = rooms.find((o) => s.rooms[o.room] !== room);
  if (beside !== undefined) beside.by ??= "keg";
  v.way = { bear: w.bear, den: s.rooms.find((r) => r.cells.includes(w.to))?.kind === "den" ? w.bear?.meets?.cost : undefined, blocks: w.blocks, swings: w.blocks.map((i) => (w.known.rock[i] === R.STONE ? (s.kept.includes("steel") ? 1 : w.known.left[i]) : 1)), sets: [...sets], changes, stirs, rooms, hall: hallTakes(w.after, w.events), lulled: Q.lulled(w.after), live: false };
  ends();
  // All that the way brings: what lies on it, and what a fight she wins or the strongroom at its end pays (a player, 2026-12-28: a fight's coins had stood nowhere).
  const pays = (e, n) => e.e === "takes" || e.e === "vault" || (e.e === "fight" && w.events[n + 1]?.e !== "over"), sum = (what) => w.events.reduce((n, e, m) => n + (pays(e, m) ? e[what] ?? 0 : 0), 0);
  // What only glints yet and comes to her too (a player, 2026-12-28: a keg's number had left it out). What is surely ore counts as the least
  // it can be. Gold may be coins or a box, and of two eyes in a bang one of the King's men leaves his ore: of those she reads that there is more.
  const glints = w.events.filter((e) => e.e === "breaks" && e.how !== "bear" && w.known.has[e.at] === 0 && s.has[e.at] !== 0 && (s.seen[e.at] === 1 || s.has[e.at] === HAS.SEAM)).map((e) => ({ is: Q.glint(s, e.at), ore: s.has[e.at] === HAS.SEAM ? HEAP : 1, how: e.how }));
  const some = (what) => w.events.some((e) => e.e === what), ore = sum("ore") + glints.reduce((n, o) => n + (o.is === "blue" ? o.ore : 0), 0), gold = sum("gold"), hall = w.known.rock[w.to] === R.HALL;
  const more = glints.some((o) => o.is === "gold" || (o.is === "eyes" && o.how !== "swing")) ? "<small>and more</small>" : "";
  // Whom she has woken waits in her next fight all the same, and costs what the sign says.
  const early = rooms.find((o) => o.by), left = early?.cost > 0 ? ". Only who waits for her there still fights" : "";
  const says = [
    broke?.left.includes(w.blocks.at(-1)) ? `She stopped to look: ${broke.what}` : "",
    room !== undefined ? roomSays(room) : hall ? hallSays() : saysOf(w.at),
    beside === undefined ? "" : beside.cost === undefined ? "It opens the room too, and she goes in" : `It opens the room too, and its fight is over before she comes in${left}`,
    w.bear?.hits.length > 0 ? blows(w.bear.hits, !wakes ? null : w.events.some((e) => e.rises) ? "noise" : "bang") : "",
    Q.lulled(w.after) && !Q.lulled(w.known) ? "The water runs down beside the bear, and it hears nothing any more" : "",
    w.bear?.trail && wakes ? (w.bear.trail.comes === Infinity ? "It wakes, and has no way to her" : `${w.bear.hits.length > 0 ? "It" : "It wakes, and"} is with her after ${noises(w.bear.trail.comes)}. It takes ${w.bear.trail.cost}`) : "",
    room !== undefined && early ? `The stone falls in first, and the fight is over before she comes in${left}` : "",
  ].filter(Boolean).join(". ");
  speak([
    `<span class="${heard === 0 ? "hush" : ""}">${EAR(heard)}<b class="n">${heard}</b></span>`,
    ore > 0 ? `<span>${pic(A.bit(v.place))}<b class="n">+${ore}</b>${more}</span>` : "",
    gold > 0 ? `<span>${pic(pics.coin)}<b class="n">+${gold}</b>${ore > 0 ? "" : more}</span>` : "",
    wakes || w.events.some((e) => e.rises) ? `<span>${pic(A.bear("rear", false, 1).img, 34)}!</span>` : "",
    w.bear?.meets ? `<span>${pic(A.paw("#E2503F"), 24)}<b class="n">−${w.bear.meets.cost}</b></span>` : "",
    some("wakes") ? `<span>${pic(A.dozer(2, 0).img, 26)}!</span>` : "",
    some("flees") ? `<span>${pic(FINDPIC.gallery(), 30)}!</span>` : "",
    named(w.known, w.at) === "chest" ? pic(KEEP[boxed()](), 30) : "",
    says ? `<small>${says}</small>` : "",
  ].join(""), boxOf(room === undefined ? [w.at] : room.cells), [...w.blocks, ...changes.map((o) => o.at)]);
}
/** What stands on the hall's sign: what the fight in it takes from her, as things stand after a way. */
const hallTakes = (x, events = []) => { const f = events.find((e) => e.e === "hall") ?? Q.forecast(x); return f.boss + f.ahead; };
/** What the next box holds. She is told before she spends a noise on it. */
const boxed = () => s.chests[s.kept.length % s.chests.length];
/** How much less the hall takes with so many levels more. It never takes less than its least, and then more levels do nothing there (a player, 2026-12-28: two bought levels had changed nothing, and no word said why). */
const lowered = (levels) => Q.forecast(s).boss - Q.forecast({ ...s, level: s.level + levels }).boss;
/** What there is to say of a block: of what glints in it, or of what her lamp has shown in it. */
function saysOf(i) {
  // A seam lies there for everybody to see.
  if (s.has[i] === HAS.SEAM) return "A thick seam. Three ore at once";
  if (s.seen[i] < 2) { const what = s.seen[i] === 1 ? Q.glint(s, i) : null; return what === "blue" ? `Something ${A.ORE_IS[v.place]}: ore, one or more` : GLINTS[what] ?? null; }
  const what = named(s, i);
  if (what === "sleeper" && s.has[i] === HAS.SLEEPER) return s.kept.includes("boots") ? "The stone man. He does not hear felt boots" : `The stone man, asleep. ${noises(s.left[i])} more near him, and he is up and in her next fight. He has no ore`;
  return what === "chest" ? `A box. ${SAYS[boxed()]}` : TELLS[what];
}
const GLINTS = { gold: "Something golden: coins, or a box", eyes: "Two eyes. Whoever it is, awake he is in her next fight", odd: "Something white. She can't tell from here" };
/** What a block that her lamp has lit holds, by the name of the find. */
const named = (k, i) => (k.seen[i] < 2 ? null : { [R.KEG]: "keg", [R.SPRING]: "water", [R.LOOSE]: "loose", [R.CART]: "rail" }[k.rock[i]] ?? { [HAS.GEODE]: "geode", [HAS.MOSS]: "moss", [HAS.CHEST]: "chest", [HAS.LAMP]: "lamp", [HAS.ANVIL]: "anvil", [HAS.HEAP]: "heap", [HAS.GOLD]: "gold", [HAS.SLEEPER]: "sleeper", [HAS.MINER]: "gallery" }[k.has[i]] ?? null);
/** Each find's one rule, in one breath. */
const TELLS = {
  geode: "A geode. Three ore at once, and it rings", loose: "A loose stone. Falls once nothing is under it", water: "Water. Runs down through earth. Beside it nobody hears a swing",
  keg: "A keg of powder. Blows open two blocks round it", sleeper: "The stone man. Three noises near him, and he is in her next fight. He has no ore", gallery: "The King's man. Break in, and he is in her next fight, with three ore",
  gold: `Coins. ${Q.NUM.price} buy a level at a stall`, heap: "",
  rail: "A cart. Runs to its rail's end, through rock", anvil: "An old anvil. A level for nothing", chest: "A box with something she keeps", lamp: "A better lamp. Lights four blocks round", great: `A great dig: ${Q.greatAt} ore and more in one swing, and nobody hears it`, moss: `Moss. Nobody hears her next ${Q.NUM.muffled} swings`,
};
/** The hall, and whether its boss is awake (2026-12-28: one short line, so that one sees what getting past the bear unheard is worth). */
function hallSays() {
  const f = Q.forecast(s);
  return `The hall, and the end of this hill. ${f.asleep > 0 ? `Its boss sleeps, like the bear: ${f.asleep} less` : s.bear.hers ? `Her bear takes ${f.bear} of it` : "The bear woke its boss"}`;
}
/** What beating the bear is worth, before anybody pays for it (2026-12-28: it was said only once the bear was hers, and nobody ever went for it). */
const WORTH = "Beaten, it digs for her";
const ROOMSAYS = { den: `The bear's den. She fights it there. ${WORTH}`, vault: "An iron door. Three blows open it, and the whole hill hears each", fight: "A fight, and an anvil", hard: "A hard fight, and an anvil", ask: "Could be anything but a fight. And an anvil" };
const roomSays = (r) => (r.kind === "vault" && s.bear.hers ? "An iron door. Her bear opens it" : r.kind === "bunk" ? `A bed, and an anvil${s.health === s.most ? ". Her health is full" : ""}` : r.kind === "stall" ? stallSays() : ROOMSAYS[r.kind]);
/** What the coins she has now do for her at a stall. */
function stallSays() {
  const levels = Math.floor(s.gold / Q.NUM.price), less = lowered(levels);
  return `A stall, and an anvil. ${Q.NUM.price} coins buy a level, and she has ${s.gold}${levels === 0 ? "" : less > 0 ? `. The hall then takes ${less} less` : ". The hall takes its least already, so this does nothing there"}`;
}

// ---- where a word stands -------------------------------------------------------------------------------------------------------

const boxOf = (cells) => { const xs = cells.map((i) => i % W), ys = cells.map((i) => Math.floor(i / W)), on = (x, y) => v.on(x, y).map((n) => n / v.dpr); return [...on(Math.min(...xs), Math.min(...ys)), ...on(Math.max(...xs) + 1, Math.max(...ys) + 1)]; };
const rectOf = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
/** Everything on the page that is to be read or pressed itself: no word lies on it, and none under it. */
const solids = (but) => [...document.querySelectorAll("#has > .row, #kept .pic, #cart, #corner button, #undo, #den, #ends, #menu, #teach, #goal, #great, #watch, #end, #tip, .tag")].filter((e) => e !== but && e.offsetWidth > 0).map(rectOf);
/**
 * The one rule for where a word stands, whatever it speaks of (2026-12-28): in the free place nearest to it, inside
 * the page, on no plate, button, card or other word, away from the finger; and where there is a choice, not over her, what
 * her lamp has found, the blocks in `soft`, or a sign.
 */
function place(e, at, soft = []) {
  const w = e.offsetWidth, h = e.offsetHeight, [l, t, r, b] = at, mx = (l + r - w) / 2, my = (t + b - h) / 2, gap = 8, grid = 10;
  const hand = pointer?.touch ? [[pointer.x - 34, pointer.y - 34, pointer.x + 34, innerHeight]] : [], hard = [...solids(e), at.map((n, i) => n + (i < 2 ? -gap : gap) * 0.9), ...hand];
  const mild = [[boxOf([Math.round(v.her.y) * W + Math.round(v.her.x)]), 160], ...soft.map((i) => [boxOf([i]), 45]), ...v.boards.map((x) => [x.map((n) => n / v.dpr), 260]), ...s.rooms.filter((x) => !x.open).map((x) => [boxOf(x.cells), 60]), [boxOf([Q.HALL_Y * W + 6, Q.HALL_Y * W + 8]), 60], ...s.has.flatMap((h, i) => (h > 0 && s.seen[i] === 2 ? [[boxOf([i]), h === HAS.SLEEPER || h === HAS.MINER ? 70 : 40]] : []))];
  const over = ([p, q, x, y], a, d) => a < x && a + w > p && d < y && d + h > q;
  // Lines that go through where it would stand best: over it, beside it, under it.
  const line = (mid, ends, size, all) => { const out = ends.filter((n) => n >= 6 && n <= all - size - 6); for (let n = mid - Math.floor((mid - 6) / grid) * grid; n <= all - size - 6; n += grid) if (n >= 6) out.push(n); return out.length > 0 ? out : [6]; };
  let best = [Math.max(6, Math.min(innerWidth - w - 6, mx)), Math.max(6, t - h - gap)], least = Infinity;
  for (const d of line(my, [t - h - gap, b + gap], h, innerHeight)) for (const a of line(mx, [l - w - gap, r + gap], w, innerWidth)) {
    const far = Math.hypot(Math.max(0, l - a - w, a - r), Math.max(0, t - d - h, d - b)), cost = far + 0.25 * Math.min(Math.abs(a - mx), Math.abs(d - my)) + (d > my ? 6 : 0);
    if (cost >= least || hard.some((o) => over(o, a, d))) continue;
    const all = mild.reduce((n, [o, c]) => n + (over(o, a, d) ? c : 0), cost);
    if (all < least) { least = all; best = [a, d]; }
  }
  e.style.transform = `translate(${Math.round(best[0])}px, ${Math.round(best[1])}px)`;
  return best;
}
/** Words that stand by themselves for a while beside what they speak of. They go with the hill when it moves. */
let tags = [];
function tag(cells, html, ms) {
  const e = document.createElement("div");
  e.className = "tag"; e.innerHTML = html;
  document.body.append(e);
  const [l, t] = boxOf(cells), [x, y] = place(e, boxOf(cells));
  tags.push({ e, cells, x: x - l, y: y - t, till: performance.now() + ms * PACE });
}
function untag(which = () => true) { tags = tags.filter((t) => { if (!which(t)) return true; t.e.remove(); return false; }); }
function carry() {
  for (const t of tags) { const [l, y] = boxOf(t.cells); t.e.style.transform = `translate(${Math.round(l + t.x)}px, ${Math.round(Math.max(6, Math.min(innerHeight - t.e.offsetHeight - 6, y + t.y)))}px)`; }
}

// ---- the press -----------------------------------------------------------------------------------------------------------------

/**
 * A finger lifted at once presses. One that rests for `READS` reads, may slide on and read there, and does nothing when it is
 * lifted (2026-12-28). One that is pulled before that turns the hill. A mouse reads by pointing and presses by pressing.
 */
const READS = 280, PULLS = 9;
/** Whether a finger was lifted at once, by its own time. A slow page may have begun to read before it sees it lift (2026-12-28: one tap of 24 was lost so). */
const brief = (up, down) => up.timeStamp - down.began < READS;
let finger = null;
/**
 * When the hill came to rest. A press that began before that, or within `SETTLES` of it, was meant for what lay there before, and digs
 * nothing (a player, 2026-12-28). It shows what lies there now, as a first look would.
 */
let rested = -1e9, glance = null;
const SETTLES = 900;
/** What lies under a press that came too early, for a while. */
function glances(x, y) {
  pointer = { x, y, touch: pointer?.touch ?? matchMedia("(pointer: coarse)").matches };
  look(true);
  if (!pointer.touch) return;
  const mine = pointer;
  clearTimeout(glance);
  glance = setTimeout(() => { if (pointer === mine) { pointer = null; hint(null); } }, 1800);
}
const hill = el("hill");
const seen = (e) => { pointer = { x: e.clientX, y: e.clientY, touch: e.pointerType === "touch" }; };
/** What a press on a block does, by whatever it is pressed; `began` is when. */
function does(x, y, began) {
  const i = v.cellAt(x, y);
  if (v.wholeGoal === 1) { whole(false, i === null ? null : Math.floor(i / W)); return; }
  // Where somebody has turned the hill himself he presses what he sees (a player, 2026-12-28: such a press did nothing, and nothing said why).
  if (over || v.room !== null) return;
  if (!v.byHand && (v.moves() || began < rested + SETTLES)) { glances(x, y); return; }
  if (digging) { ask(i); return; }
  const w = wayTo(i);
  if (w !== null) go(w.blocks);
  else if (slate(i)) { sound("no"); v.crumbs(i, [A.I.slate], 2, 0.5); if (pointer === null) { untag(); tag([i], "<small>No way through</small>", 900); } }
}
hill.addEventListener("pointerdown", (e) => {
  wake();
  el("menu").style.display = "none";
  if (opening !== null) { opening(); return; }
  if (watching !== null || finger !== null) return;
  hill.setPointerCapture(e.pointerId);
  if (e.pointerType !== "touch") { seen(e); held = v.wholeGoal === 0; if (!digging) look(true); does(e.clientX, e.clientY, e.timeStamp); return; }
  finger = { id: e.pointerId, x: e.clientX, y: e.clientY, cam: v.cam, as: "tap", began: e.timeStamp, speed: 0, t: e.timeStamp, last: e.clientY };
  finger.reads = setTimeout(() => { finger.as = "read"; seen(e); look(true); }, READS);
});
hill.addEventListener("pointermove", (e) => {
  if (finger !== null) {
    if (e.pointerId !== finger.id) return;
    if (finger.as === "tap" && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > PULLS) { finger.as = "pull"; clearTimeout(finger.reads); hint(null); }
    if (finger.as === "pull" && v.whole === 0) {
      v.roll(finger.cam - ((e.clientY - finger.y) * v.dpr) / v.side(), true);
      const dt = Math.max(1, e.timeStamp - finger.t);
      finger.speed = 0.6 * finger.speed + 0.4 * ((e.clientY - finger.last) / dt); finger.t = e.timeStamp; finger.last = e.clientY;
    }
    if (finger.as !== "read") return;
  } else if (e.pointerType === "touch") return;
  const was = pointer && v.cellAt(pointer.x, pointer.y);
  seen(e);
  const now = v.cellAt(pointer.x, pointer.y);
  if (watching !== null) return;
  if (digging) { if (held && now !== was && wayTo(now) !== null) asked = now; return; }
  if (now !== was || told !== hill) {
    look(true);
    // Held and pulled through the rock, a mouse digs what it comes to.
    if (held && preview !== null) go(preview.blocks);
  }
});
hill.addEventListener("pointerup", (e) => {
  held = false;
  if (finger === null || e.pointerId !== finger.id) return;
  const f = finger;
  lets();
  if (f.as === "tap" || (f.as === "read" && brief(e, f) && Math.hypot(e.clientX - f.x, e.clientY - f.y) <= PULLS)) does(f.x, f.y, f.began);
  // It runs on a little when it is let go in full swing.
  if (f.as === "pull" && v.whole === 0 && e.timeStamp - f.t < 60) v.roll(v.cam - (f.speed * 160 * v.dpr) / v.side());
});
/** The finger is gone, and what it read with it. */
function lets() { clearTimeout(finger?.reads); finger = null; held = false; pointer = null; hint(null); }
hill.addEventListener("pointercancel", lets);
hill.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch" && !held) { pointer = null; if (!digging) hint(null); } });
hill.addEventListener("wheel", (e) => { if (opening !== null) return; hint(null); v.roll(v.camGoal + e.deltaY / 90); }, { passive: true });
document.addEventListener("contextmenu", (e) => e.preventDefault());

// Plates and buttons say what they are where one points at them. A finger reads a button by resting on it, and then lifting it presses nothing.
let rests = null;
function says(e) {
  if (e !== null && el("end").contains(e)) { el("said").textContent = e.dataset.says; return; }
  if (e === told && e !== null) return;
  if (told !== hill && told !== null) hush(told);
  if (e !== null && e.dataset.says) speak(`<small>${e.dataset.says}</small>`, rectOf(e), [], e);
}
const sayer = (ev) => ev.target.closest?.("[data-says]") ?? null;
document.addEventListener("pointerover", (ev) => { if (ev.pointerType !== "touch") says(sayer(ev)); });
document.addEventListener("pointerdown", (ev) => {
  if (ev.pointerType !== "touch") return;
  const e = sayer(ev), button = e?.closest("button") ?? null;
  clearTimeout(rests?.timer); rests = null;
  if (button === null || button.classList.contains("off")) { says(e); return; }
  says(null);
  rests = { button, read: false, began: ev.timeStamp }; rests.timer = setTimeout(() => { rests.read = true; says(e); }, READS);
}, true);
// A finger that has begun on a plate and slides onto the hill reads there.
document.addEventListener("pointermove", (ev) => {
  if (ev.pointerType !== "touch" || finger !== null || rests !== null || opening !== null || watching !== null || document.elementFromPoint(ev.clientX, ev.clientY) !== hill) return;
  says(null);
  finger = { id: ev.pointerId, as: "read" };
  hill.setPointerCapture(ev.pointerId);
  seen(ev); look(true);
}, true);
document.addEventListener("pointerup", (ev) => { if (rests !== null) { clearTimeout(rests.timer); if (rests.read) says(null); if (brief(ev, rests)) rests.read = false; } }, true);
document.addEventListener("click", (ev) => { if (rests?.read && rests.button.contains(ev.target)) { ev.stopPropagation(); ev.preventDefault(); } rests = null; }, true);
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
/** The whole hill; and back from it to a row of it, or to her. */
function whole(on, row = null) { v.wholeGoal = on ? 1 : 0; pointer = null; hint(null); untag(); el("teach").style.visibility = on ? "hidden" : ""; if (on) return; if (row === null) v.follow(v.her.y, false); else v.roll(row); }
function muteIt() { kept.muted = !kept.muted; mute(kept.muted); keep(); corner(); }
function corner() {
  el("corner").innerHTML = `<button aria-label="The whole hill" data-says="The whole hill">${ICON.whole}</button><button aria-label="Sound" data-says="${kept.muted ? "Sound is off" : "Sound is on"}">${kept.muted ? ICON.mute : ICON.loud}</button><button aria-label="Menu" data-says="Another hill, Hard, and a great dig to watch">${ICON.menu}</button>`;
  const [a, b, c] = el("corner").children;
  a.onclick = () => whole(v.wholeGoal === 0);
  b.onclick = () => { wake(); muteIt(); };
  c.onclick = () => { const m = el("menu"); m.style.display = m.style.display === "grid" ? "none" : "grid"; hush(told); menu(); };
}
/** Regular and Hard only set what the next hill is, and the one under way stays as it is (2026-12-28). The words say what is harder. */
function menu() {
  const [easy, hard] = [Q.NUM.regular, Q.NUM.hard], waits = kept.hard !== s.hard;
  el("menu").innerHTML = `${titled()}<button class="flat">A new hill</button><button class="flat">This hill again</button><div class="two"><button class="flat ${kept.hard ? "" : "on"}">Regular</button><button class="flat ${kept.hard ? "on" : ""}">Hard</button></div><small>${waits ? "<b>From the next hill on.</b> " : ""}${kept.hard ? `Hard: ${hard.health} health, not ${easy.health}. The bear sleeps through ${hard.breath} noises, not ${easy.breath}. Fights cost more` : `Regular: ${easy.health} health, and the bear sleeps through ${easy.breath} noises`}</small><button class="flat">Watch a great dig</button>`;
  const all = [...el("menu").querySelectorAll("button")], shut = () => { el("menu").style.display = "none"; };
  const set = (hard) => () => { kept.hard = hard; keep(); menu(); };
  const goes = [next, () => begin(begun.seed, begun), set(false), set(true), watch];
  all.forEach((b, n) => { b.onclick = () => { if (digging) return; if (n !== 2 && n !== 3) shut(); goes[n](); }; });
}
/**
 * The hill after this one: of another kind, and its vein beside her hollow lies on another side. Whoever has had no kind yet gets Powder
 * Hill, once. It is chosen as the last page opens, whose button says its name (2026-12-28).
 */
let coming = null;
function another() {
  const { seed, kind } = begun, first = Object.keys(kept.kinds).length === 0;
  let to;
  // The hills that were chosen block for block, and are of no kind, have small numbers.
  do to = 1000 + Math.floor(Math.random() * 1e6); while (to % Q.OPENINGS === seed % Q.OPENINGS || (first ? Q.kindOf(to) !== "powder" : Q.kindOf(to) === kind));
  return (coming = { seed: to, name: nameOf(Q.kindOf(to)) });
}
const next = () => { const { seed } = coming ?? another(); coming = null; begin(seed); };
el("undo").onclick = undo;

function ending(won) {
  const fresh = [...found].filter((f) => kept.met[f] === undefined);
  kept.hills++;
  const way = !won ? null : s.bear.hers ? "with" : s.bear.up ? "away" : "past", behind = Q.bearSign(s).comes;
  if (won) { kept.won++; kept.ways[way] = (kept.ways[way] ?? 0) + 1; }
  for (const f of found) kept.met[f] = kept.hills;
  keep();
  const early = s.rooms.filter((r) => r.done && r.gone).length, e = el("end"), lack = s.short > 0 ? `She had ${s.short} health too little` : "She had just too little health", tells = [
    won ? "" : s.where === "bear" ? `The bear got her. ${lack} for it.` : s.fell === null ? `${lack} for the hall.` : `${lack} for the ${["first", "second", "third", "fourth", "fifth"][s.fell]} room.`,
    way === "past" ? `The bear slept through it all, with ${noises(s.breath)} to spare.` : way === "away" ? (behind === Infinity ? "The bear had no way to her." : `The bear was ${noises(behind)} behind her.`) : "",
    early > 0 ? `${["One fight was", "Two fights were", "Three fights were"][early - 1] ?? `${early} fights were`} over before she came in.` : "",
    best.ore > 2 ? `Best swing: ${best.ore} ore${best.quiet ? ", and nobody heard it" : ""}.` : "",
    s.gold > 0 ? `${s.gold === 1 ? "1 coin" : `${s.gold} coins`} left over. Only a stall takes them.` : "",
  ].filter(Boolean), all = [...FINDS, "great"], has = all.filter((f) => kept.met[f] !== undefined);
  e.innerHTML = `<div class="head"><h1>${won ? "She is through" : "She got no further"}</h1><div class="sums"><span>${img(pics.pick).replace("<img", '<img style="height:32px;image-rendering:pixelated"')}${s.level}</span><span>${EAR(5)}${best.heard}</span><span style="gap:8px"><i style="width:30px;height:28px;display:block">${HEART}</i>${s.health}</span></div></div>
    ${titled()}${won ? `<div id="ways">${WAYS.map(([key, name, says]) => `<i class="${kept.ways[key] ? "" : "no"} ${way === key ? "new" : ""}" data-says="${kept.ways[key] ? says : `${name}: not yet`}">${img(wayPic(key))}<b>${name}</b></i>`).join("")}</div>` : ""}
    <p class="tells">${tells.map((t) => `<span>${t}</span>`).join(" ")}</p>
    <h2>Found in the hills so far: ${has.length} of ${all.length}</h2>
    <div id="finds">${all.map((f) => (kept.met[f] === undefined ? `<i class="no" data-says="${f === "great" ? "A great dig: not made yet" : "Not found yet"}">?</i>` : `<i class="${fresh.includes(f) ? "new" : ""}" data-says="${TELLS[f]}">${img(FINDPIC[f]())}</i>`)).join("")}</div>
    <p id="said">${fresh.length > 0 ? `New: ${TELLS[fresh[0]].replace(/^./, (c) => c.toLowerCase())}` : ""}</p><div class="on"><button class="next">NEXT HILL<small>${another().name}</small></button>${won ? "" : '<button class="flat again">This hill again</button>'}</div>`;
  e.style.display = "grid";
  e.querySelector(".next").onclick = next;
  // Who has just learnt what to do wants the same one once more (2026-12-28).
  if (!won) e.querySelector(".again").onclick = () => begin(begun.seed, begun);
}
/** The three ways through a hill, each a picture that stays once it has been done (2026-12-28). The page of a lost hill leaves them out: "With the bear" had stood there lit when the bear had just got her. */
const WAYS = [["past", "Past the bear", "Past the bear: it slept until she was through"], ["away", "Away from the bear", "Away from the bear: it was up, and she was faster"], ["with", "With the bear", "With the bear: she beat it, and it came with her"]];
function wayPic(way) {
  const c = document.createElement("canvas"), g = c.getContext("2d"), foot = 45;
  c.width = 92; c.height = 48; g.imageSmoothingEnabled = false;
  const put = (p, x) => g.drawImage(p.img, Math.round(x - p.x), Math.round(foot - p.y));
  for (let x = 0; x < 92; x += 24) g.drawImage(A.rock("fell", "stone", 1, x / 24), x, foot - 1);
  if (way === "past") { put(A.sleeper(0, 0, 0, 0, 0.72), 58); put(A.stride(0, false, 0.62), 15); }
  if (way === "away") { put(A.bear("walk1", true, 0.72), 28); put(A.stride(0, true, 0.62), 74); }
  if (way === "with") { put(A.bear("stand0", true, 0.72, true), 56); put(A.her("r0", { ...A.REST, y: 0 }, true, 0.62), 18); }
  return c;
}
const T = (name) => () => A.thing(name, v.place, 0);
/** Water, and a keg beside it. */
const greatPic = () => { const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 24; g.drawImage(A.thing("keg", v.place, 0), 4, 0); g.drawImage(A.thing("spring", v.place, 0), 0, 0, 9, 24, 0, 0, 9, 24); return c; };
const FINDPIC = { great: greatPic, geode: T("geode"), loose: T("loose"), water: T("spring"), keg: T("keg"), sleeper: () => A.dozer(1, 0).img, gallery: () => A.foe("enemy/delve_hallminer", "idle", 21).img, rail: T("cart"), anvil: T("anvil"), chest: T("chest"), lamp: T("lamp"), moss: T("moss") };

/** The lesson, on the first hill somebody opens: four things, each done once on the hill itself. The first card says once more what she is after. */
const teach = {
  at: -1,
  steps: [
    { says: matchMedia("(pointer: coarse)").matches ? "Tap a block beside her. Rest a finger on one to read it" : "Press a block beside her", mark: () => [22 + W], done: (ev) => ev.some((e) => e.e === "breaks") },
    { says: "Three ore make a level. Take one", mark: () => { const i = s.has.findIndex((h, n) => h === HAS.ORE && s.seen[n] === 2); return i < 0 ? [] : [i]; }, done: (ev) => ev.some((e) => e.e === "takes" && e.ore > 0) },
    { says: "The bear hears each swing. When its sleep is gone, it comes for her", mark: () => ["den"], done: (ev) => ev.some((e) => e.e === "hears") },
    { says: "Dig down to a room and break in", mark: () => { const { cost } = Q.reach(Q.known(s)), far = (r) => Math.min(...r.cells.map((i) => cost[i])); return s.rooms.filter((x) => x.band === 0 && !x.open).sort((a, b) => far(a) - far(b))[0]?.cells ?? []; }, done: (ev) => ev.some((e) => e.e === "room") },
  ],
  since: 0, shown: -1,
  start() { this.at = kept.taught || params.has("taught") ? this.steps.length : 0; this.show(); },
  show() {
    const o = this.steps[this.at], e = el("teach");
    if (o === undefined) { e.style.display = "none"; v.mark = null; el("den").classList.remove("mark"); if (!kept.taught) { kept.taught = true; keep(); } return; }
    const mark = o.mark();
    if (this.shown !== this.at) { this.shown = this.at; this.since = performance.now(); }
    e.style.display = "flex";
    e.firstElementChild.innerHTML = this.at === 0 ? `<b>${el("goal").lastElementChild.textContent}</b><br>${o.says}` : o.says;
    e.classList.toggle("first", this.at === 0);
    v.mark = mark.filter((i) => i !== "den");
    el("den").classList.toggle("mark", mark.includes("den"));
  },
  did(ev) {
    const o = this.steps[this.at];
    if (o === undefined) return;
    // The third is there to be read, and any swing does it in passing: it stands for a while.
    if (o.done(ev) && (this.at !== 2 || performance.now() - this.since > 2400)) this.at++;
    // Who has been in a room has nothing more to be told.
    if (ev.some((e) => e.e === "room")) this.at = this.steps.length;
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
  el("undo").style.top = el("watch").style.top = `${Math.round(d.top - el("undo").offsetHeight - 12)}px`;
}
addEventListener("resize", () => { fit(); look(); });
let last = performance.now();
function frame(now) {
  const dt = Math.min(60, now - last);
  last = now;
  const moved = v.moves();
  if (tags.length > 0) { untag((t) => now > t.till); if (moved) carry(); }
  if (v.says.length > 0) v.solid = solids(null).map((r) => r.map((n) => n * v.dpr));
  // No sign shines through the last page or lies under the first line.
  v.shut = over || opening !== null;
  v.frame(now, dt);
  // It has come to rest, and another block than before lies under the pointer.
  if (moved && !v.moves()) { rested = now; look(); }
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
if (!params.has("taught")) arrive();
document.fonts?.ready.then(() => fit());
requestAnimationFrame(frame);
// For whoever looks at it from outside: the state, and a way to press by block.
window.__hill = { get s() { return s; }, get busy() { return digging; }, says: () => bearSays(), straight, /** The last page of a hill, with what it would have to tell. */ ends(state, won, how) { s = state; found = new Set(how.found); best = how.best; kept.met = {}; ending(won); }, v, go, Q, wayTo, /** Another moment of a hill, with her on that cell. */ put(state, i) { s = state; over = false; v.bossPose = undefined; el("end").style.display = "none"; v.breathAll = Math.max(v.breathAll, s.breath); lay(); Object.assign(v.her, { x: i % W, y: Math.floor(i / W), pose: "rest" }); v.follow(v.her.y, true); past = []; undoes(); }, at: (i) => v.on((i % W) + 0.5, Math.floor(i / W) + 0.5).map((n) => n / v.dpr) };
