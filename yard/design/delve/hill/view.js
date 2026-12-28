// The hill on the canvas. What is shown is a copy of the rules' state (`v.s`) that the events of a swing change one after the
// other, so a stone is seen to fall before the light is seen to run in. page.js says when; here is only what it looks like.
//
// The rock is painted once, a cell of the picture for each of the 24 cells of a block, and again where something changes.
// Light, people, bits and water are drawn over it on every frame.

import * as Q from "./rules.mjs";
import * as A from "./art.ts";

const { W, H, R, HAS, S = A.S } = { ...Q, S: A.S };
const NAME = { [HAS.ORE]: "ore", [HAS.GOLD]: "gold", [HAS.GEODE]: "geode", [HAS.MOSS]: "moss", [HAS.CHEST]: "chest", [HAS.LAMP]: "lamp", [HAS.ANVIL]: "anvil", [HAS.HEAP]: "heap", [HAS.SEAM]: "seam" };
const ROCK = { [R.EARTH]: "earth", [R.STONE]: "stone", [R.SLATE]: "slate", [R.LOOSE]: "stone", [R.SPRING]: "earth", [R.KEG]: "earth", [R.CART]: "earth", [R.ROOM]: "slate", [R.HALL]: "slate" };
export const GLINT = { blue: A.I.bluesilver, gold: A.I.crown, eyes: A.I.litEye, odd: A.I.paper };
const lerp = (a, b, u) => a + (b - a) * u, clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const hash = (i) => A.noise(i, 3);

/** Who stands in the rooms and in the hall of each place, as the game has them there. */
const FOES = {
  fell: { fight: ["wolf", "stone", "delver", "hound", "ringstone"], hard: ["bear", "foreman"], boss: ["tor", "badger", "geode", "toad", "adder"] },
  salt: { fight: ["shell", "crawler", "eel", "noonman", "gnawer"], hard: ["climber", "thaw"], boss: ["maren", "toad", "geode"] },
  hall: { fight: ["hallminer", "watch", "bearer", "hornblower", "toll"], hard: ["hungry", "foreman"], boss: ["stowe", "kinggold"] },
};
export const bandOf = (y) => clamp(Math.floor((y - 1) / (Q.ROWS + Q.SHELF)), 0, Q.BANDS - 1);

export function makeView(canvas) {
  const g = canvas.getContext("2d", { alpha: false });
  const ground = document.createElement("canvas"), gg = ground.getContext("2d");
  ground.width = W * S; ground.height = H * S;
  const dark = document.createElement("canvas"), dg = dark.getContext("2d");
  dark.width = W + 2; dark.height = H + 2;
  const v = {
    s: null, place: "fell", canvas, g, dpr: 1, w: 0, h: 0, k: 3, left: 0, cam: 0, camGoal: 0, whole: 0, wholeGoal: 0,
    lum: new Float32Array(W * H), goal: new Float32Array(W * H),
    her: { x: 7, y: 1, right: true, pose: "rest", t: 0, from: null }, bits: [], rings: [], flies: [], says: [], glows: [], shake: 0,
    way: null, /** Whose hearing is shown: the stone men a way comes near, or the one pointed at. */ hear: [], /** Where no word may stand, in points of the canvas. */ solid: [], shut: false, /** A room to look at, and until when. */ rim: null, den: { ear: 0, eye: 0, jolt: 0 }, /** Where the bear is and how it holds itself. */ bear: null, /** Its way to her, `{ comes, cost, stands }`, once it is up. */ trail: null, /** Whether it lies beside running water. */ deaf: false, claws: [], /** Where the signs stand in this frame, in points of the canvas. */ boards: [], room: null, time: 0, still: false,
  };

  // ---- the rock ---------------------------------------------------------------------------------------------------------

  const isOpen = (i) => v.s.rock[i] === R.OPEN || v.s.rock[i] === R.HOLLOW;
  /** What a block looks like to her: what no lamp has shown is plain rock. */
  const face = (i) => {
    const k = v.s.rock[i];
    if (v.s.seen[i] < 2 && k !== R.ROOM && k !== R.HALL && k !== R.SLATE && k !== R.STONE && k !== R.OPEN) return "earth";
    return ROCK[k] ?? null;
  };
  const wall = (i) => (i < 0 || i >= W * H ? "slate" : isOpen(i) && (v.s.seen[i] === 2 || v.s.rock[i] === R.OPEN) ? null : face(i) ?? "earth");
  /** On which sides of a slab the slate goes on; beyond the hill's two sides there is nothing else. */
  const goesOn = (x, y) => [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]].reduce((n, [a, b], bit) => n + (a < 0 || a >= W || v.s.rock[b * W + a] === R.SLATE ? 1 << bit : 0), 0);
  const at = (x, y) => (x < 0 || x >= W ? "slate" : wall(y * W + x));

  function paint(i) {
    const x = i % W, y = Math.floor(i / W), px = x * S, py = y * S, s = v.s, k = s.rock[i], band = bandOf(y), lit = s.seen[i] === 2 || k === R.OPEN;
    if (y >= Q.HALL_Y || k === R.ROOM || v.rooms.has(i)) return;
    if (y === 0) { gg.drawImage(A.rock(v.place, "earth", 0, hash(i)), px, py); grass(px, py, i); return; }
    if (k === R.SLATE) { gg.drawImage(A.slab(v.place, band, goesOn(x, y), hash(i)), px, py); if (s.has[i] === HAS.SEAM) gg.drawImage(A.thing("seam", v.place, hash(i)), px, py); return; }
    if (isOpen(i) && lit) gg.drawImage(A.open(v.place, band, at(x - 1, y), at(x, y + 1), at(x - 1, y + 1), hash(i)), px, py);
    else gg.drawImage(A.rock(v.place, face(i) ?? "earth", band, hash(i)), px, py);
    if (!lit) return;
    if (k === R.LOOSE) gg.drawImage(A.thing("loose", v.place, hash(i)), px, py);
    if (k === R.SPRING) gg.drawImage(A.thing("spring", v.place, 0), px, py);
    if (k === R.KEG) gg.drawImage(A.thing("keg", v.place, 0), px, py);
    if (!isOpen(i) && s.rails.some((r) => i >= Math.min(r.from, r.to) && i <= Math.max(r.from, r.to))) gg.drawImage(A.thing("rail", v.place, 0), px, py);
    if (k === R.CART) gg.drawImage(A.thing("cart", v.place, 0), px, py);
    const name = NAME[s.has[i]];
    if (name !== undefined && k !== R.LOOSE) gg.drawImage(A.thing(name, v.place, hash(i)), px, py);
    if (k === R.STONE && s.left[i] === 1 && s.has[i] !== HAS.GEODE) gg.drawImage(A.cracks(1, hash(i)), px, py);
  }
  const grass = (px, py, i) => { gg.fillStyle = A.I.turf; gg.fillRect(px, py, S, 7); gg.fillStyle = A.I.turfLit; for (let a = 0; a < S; a += 2) gg.fillRect(px + a, py + 5, 2, 2 + (A.noise(i, a) % 4)); gg.fillRect(px, py, S, 2); };
  v.repaint = (i) => { for (const j of [i, i - W, i + 1, i - 1, i - W + 1, i + W]) if (j >= 0 && j < W * H) paint(j); };

  function paintRoom(r) {
    const n = v.s.rooms.indexOf(r), x = r.x * S, y = r.y * S, w = 3 * S, h = 2 * S, open = r.open;
    const c = new A.Raster(w, h), ink = A.backOf(v.place, r.band);
    c.box(-S, -S, A.DEEP, w + 2 * S, h + 2 * S, 3, ink, "rock", open ? -3 : -8, n);
    c.box(-S, 0, 0, S, h, A.DEEP, ink, "bed", 0, n);
    c.box(-S, -S, 0, w + 2 * S, S + 1, A.DEEP, A.inkOf(v.place, "stone", r.band), "rock", open ? 0 : -6, n);
    gg.drawImage(A.canvasOf(c), x, y);
    // Who or what is in it, a dark shape until she is.
    // The bear lies in its den for all to see, and is drawn on every frame; what it lies on is painted here.
    if (r.kind === "den") { gg.drawImage(A.lair(w, h), x, y); return; }
    if (r.kind === "vault") {
      if (!open) { gg.drawImage(A.ironDoor(v.place, w, h, Q.NUM.knocks - r.knocks), x, y); return; }
      gg.drawImage(A.frame(w, h, false), x, y);
      return;
    }
    const who = r.kind === "fight" || r.kind === "hard" ? who_(r) : null;
    if (who !== null && !r.done) shape(A.foe(who, "idle", r.kind === "hard" ? 40 : 32), x + w / 2 + 4, y + h - 3, open);
    if (who !== null && r.done) felled(A.foe(who, "defeat", r.kind === "hard" ? 40 : 32), x + w - 8, y + h - 6);
    if (who === null) { const f = A.furnished(r.kind, w, h); if (open) gg.drawImage(f, x, y); else shape({ img: f, x: w / 2, y: h }, x + w / 2, y + h, false); }
    // Its timbers; and boards over it until it is broken into.
    gg.drawImage(A.frame(w, h, !open), x, y);
  }
  /** Whoever has lost a fight lies on the floor of the room, its feet to the wall, and nobody takes it for one still to be fought. */
  function felled(p, right, floor) {
    const { width: w, height: h } = p.img;
    gg.save();
    gg.filter = "brightness(.62) saturate(.55)";
    // What stands on four feet lies on its back.
    if (w > h * 1.2) { gg.translate(0, floor); gg.scale(1, -1); gg.drawImage(p.img, right - w, 0); }
    else { gg.translate(right, floor); gg.rotate(-Math.PI / 2); gg.drawImage(p.img, 0, -h); }
    gg.restore();
  }
  const who_ = (r) => `enemy/delve_${A.pickOf(FOES[v.place][r.kind], v.s.seed + v.s.rooms.indexOf(r) * 7)}`;
  v.foeOf = who_;
  v.bossKey = () => `enemy/delve_${A.pickOf(FOES[v.place].boss, v.s.seed)}`;
  function shape(p, x, y, lit) {
    gg.save();
    if (!lit) gg.filter = "brightness(.28) saturate(.5)";
    gg.drawImage(p.img, Math.round(x - p.x), Math.round(y - p.y));
    gg.restore();
  }
  v.paintRoom = paintRoom;

  /** A whole hill anew. */
  v.lay = (s) => {
    v.s = structuredClone(s);
    v.place = A.PLACES[(s.act ?? 0) % 3];
    v.rooms = new Set(s.rooms.flatMap((r) => r.cells));
    for (let i = 0; i < W * H; i++) paint(i);
    for (const r of v.s.rooms) paintRoom(r);
    gg.drawImage(A.hall(v.place, W * S, Q.HALL_H * S), 0, Q.HALL_Y * S);
    v.settle();
    relight(true);
  };
  /** Puts the bear where the state has it: asleep in its den, up on its cell, or beside her. */
  v.settle = () => {
    const b = v.s.bear;
    v.bear = { x: b.at % W, y: Math.floor(b.at / W), turn: 0, right: b.at % W < v.her.x, pose: !b.up && !b.hers ? "sleep" : "stand", t: v.time, scarf: b.hers, big: false };
  };

  // ---- light -------------------------------------------------------------------------------------------------------------

  /** How dark each cell is to be: near open ground it is lit, further in only its shape is seen. */
  function relight(now = false) {
    const far = new Int16Array(W * H).fill(99), todo = [];
    for (let i = 0; i < W * H; i++) if (v.s.rock[i] === R.OPEN) { far[i] = 0; todo.push(i); }
    for (let a = 0; a < todo.length; a++) for (const j of Q.sides(todo[a])) if (far[j] === 99) { far[j] = far[todo[a]] + 1; todo.push(j); }
    for (let i = 0; i < W * H; i++) {
      const d = far[i], seen = v.s.seen[i];
      v.goal[i] = i < W ? 1 : v.rooms.has(i) || i >= Q.HALL_Y * W ? 0.62 : seen === 2 ? 1 - Math.min(3, d) * 0.11 : seen === 1 ? 0.42 : 0.24;
      if (v.s.rock[i] === R.SLATE) v.goal[i] = Math.max(0.46, v.goal[i]);
      if (d === 0) v.goal[i] = 0.96;
    }
    for (const r of v.s.rooms) if (r.open || r.kind === "den") for (const i of r.cells) v.goal[i] = 1;
    if (now) v.lum.set(v.goal);
  }
  v.relight = relight;

  // ---- one frame ---------------------------------------------------------------------------------------------------------

  v.size = (w, h, dpr, side) => {
    v.dpr = dpr; v.w = Math.round(w * dpr); v.h = Math.round(h * dpr);
    canvas.width = v.w; canvas.height = v.h;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    const wide = (w - side.left - side.right) * dpr;
    // Whole cells of the picture on whole points of the screen, unless that would make a block too small for a finger.
    v.k = Math.max(1, Math.floor(wide / W / 12) * 12 / S);
    if (v.k * S < 40 * dpr) v.k = Math.floor(wide / W) / S;
    v.left = Math.round(side.left * dpr + (wide - W * S * v.k) / 2);
    v.wholeK = Math.min(v.k, v.h / ((H + 0.6) * S));
  };
  const k = () => lerp(v.k, v.wholeK, v.whole);
  const top = () => lerp(-v.cam * S * v.k + v.h * 0.42, v.h * 0.01, v.whole);
  const left = () => v.left + ((W * S) / 2) * (v.k - k());
  /** Where a place of the hill, in blocks, is on the canvas. */
  v.on = (x, y) => [left() + x * S * k(), top() + y * S * k()];
  v.cellAt = (px, py) => { const x = Math.floor((px * v.dpr - left()) / (S * k())), y = Math.floor((py * v.dpr - top()) / (S * k())); return x < 0 || x >= W || y < 0 || y >= H ? null : y * W + x; };
  /**
   * The hill stands still while she digs in a layer, so what is about to be pressed stays where it is. It moves when she is
   * through a room, to the layer under it: the room at the top of the page, the next shelf at its foot.
   */
  v.follow = (y, now = false) => {
    const layer = y < Q.shelfAt(0) ? 0 : 1 + Math.floor((y - Q.shelfAt(0)) / (Q.ROWS + Q.SHELF));
    const rows = v.h / (S * v.k), first = v.camGoal - rows * 0.42;
    // Unless somebody has turned the hill until she is out of sight.
    if (layer === v.layer && !now && y >= first - 0.5 && y < first + rows - 0.5) return;
    v.layer = layer; v.byHand = false;
    const above = layer === 0 ? -0.9 : Q.shelfAt(layer - 1) - Math.max(0.1, Math.min(0.6, (rows - 9) / 2));
    v.camGoal = Math.min(above, H + 0.15 - rows) + rows * 0.42;
    if (now) v.cam = v.camGoal;
  };

  function put(p, x, y, scale = k(), flip = false) {
    const [a, b] = v.on(x, y);
    if (flip) { g.save(); g.translate(a, 0); g.scale(-1, 1); g.drawImage(p.img, -p.x * scale, b - p.y * scale, p.img.width * scale, p.img.height * scale); g.restore(); }
    else g.drawImage(p.img, Math.round(a - p.x * scale), Math.round(b - p.y * scale), p.img.width * scale, p.img.height * scale);
  }

  /** So long after she begins a swing the pick meets the block. */
  v.HIT = 118;
  /** The block that has just been struck: it gives way by a cell or two, away from her, and flares. */
  let hit = null;
  v.strikes = (i, dx, dy, hard) => {
    hit = { i, dx, dy, t: v.time, long: hard ? 90 : 60 };
    for (let n = 0; n < (hard ? 3 : 5); n++) puffs.push({ x: (i % W) + 0.5 - dx * 0.45 + (Math.random() - 0.5) * 0.7, y: Math.floor(i / W) + 0.5 - dy * 0.45 + (Math.random() - 0.5) * 0.4, t: v.time, big: 3 + Math.random() * 4, long: 260 + Math.random() * 200 });
  };
  let puffs = [];
  function struck(now) {
    const K = k(), c = S * K;
    if (hit !== null) {
      const u = (now - hit.t) / hit.long, x = hit.i % W, y = Math.floor(hit.i / W);
      if (u >= 1 || v.rooms.has(hit.i) || y >= Q.HALL_Y) hit = null;
      else if (!isOpen(hit.i)) {
        const [a, b] = v.on(x, y), give = Math.round(2 * (1 - u)) * K;
        g.drawImage(ground, x * S, y * S, S, S, a + hit.dx * give, b + hit.dy * give, c, c);
        g.globalAlpha = 0.5 * (1 - u); g.fillStyle = A.I.rime; g.fillRect(a + hit.dx * give, b + hit.dy * give, c, c); g.globalAlpha = 1;
      }
    }
    puffs = puffs.filter((o) => now - o.t < o.long);
    for (const o of puffs) { const u = (now - o.t) / o.long, [a, b] = v.on(o.x, o.y - 0.25 * u), r = o.big * (0.6 + u) * K; g.globalAlpha = 0.34 * (1 - u); g.fillStyle = A.I.dust ?? A.I.ash; g.fillRect(Math.round(a - r / 2), Math.round(b - r / 2), Math.round(r), Math.round(r)); }
    g.globalAlpha = 1;
  }

  /** Whether the hill is on its way to another layer. What is under a pointer then is not what somebody meant to press. */
  v.moves = () => Math.abs(v.cam - v.camGoal) > 0.03 || Math.abs(v.whole - v.wholeGoal) > 0.01;
  /** A block's side on the canvas, near by. */
  v.side = () => S * v.k;
  /** Turns the hill to a row, as far as it goes: at once under a finger, else by itself. */
  v.roll = (y, now = false) => {
    const rows = v.h / (S * v.k);
    v.byHand = true;
    v.camGoal = clamp(y, rows * 0.42 - 0.9, v.foot());
    if (now) v.cam = v.camGoal;
  };
  /** Where the hill stands when its hall is at the foot of the page. */
  v.foot = () => H + 0.15 - (v.h / (S * v.k)) * 0.58;

  v.frame = (now, dt) => {
    v.time = now; v.boards = [];
    const u = v.still ? 1 : 1 - Math.exp(-dt / 130), quick = v.still ? 1 : 1 - Math.exp(-dt / 90);
    v.cam = lerp(v.cam, v.camGoal, v.still ? 1 : 1 - Math.exp(-dt / 240));
    v.whole = Math.abs(v.whole - v.wholeGoal) < 0.002 ? v.wholeGoal : lerp(v.whole, v.wholeGoal, u);
    v.shake *= Math.exp(-dt / 90);
    for (let i = 0; i < v.lum.length; i++) v.lum[i] = lerp(v.lum[i], v.goal[i], quick);
    g.imageSmoothingEnabled = v.whole > 0.02 || v.k % 0.5 !== 0;
    const K = k();
    g.save();
    if (v.shake > 0.3) g.translate(Math.round((Math.random() - 0.5) * v.shake * v.dpr), Math.round((Math.random() - 0.5) * v.shake * v.dpr));
    outside(K);
    const [x0, y0] = v.on(0, 0);
    g.drawImage(ground, x0, y0, W * S * K, H * S * K);
    water(now);
    hollows(now);
    struck(now);
    moving(now);
    boss();
    // It sleeps as long as the bear does.
    if (!v.s.bear.up && !v.shut && v.bossPose === undefined) { const [a, b] = v.on(9.1, H - 2.5); zeds(a, b, k(), now, 14); }
    drawBits(dt);
    bear(now, dt);
    her(now);
    shade(K);
    if (v.whole > 0.4) known(K);
    if (v.rim && now < v.rim.till) rimmed(v.rim.cells, A.I.flame, 0.14);
    for (const i of v.hear) rimmed(new Set(Q.round(i, Q.NEAR)), A.I.lamp, 0.07);
    way(now);
    comes(now);
    pips(now);
    // Over the marks of a way, since they are what is to be read.
    if (!v.shut) signs();
    marks(now);
    glints(now);
    rings(now);
    says(now);
    flies(now);
    pane(now);
    g.restore();
  };

  /** What lies beyond the hill's two sides: slate, and over it the evening. */
  let beyond = null;
  function outside(K) {
    const [, y0] = v.on(0, 0), sky = A.GROUND[v.place];
    if (beyond === null || beyond.place !== v.place) {
      const c = document.createElement("canvas"), q = c.getContext("2d");
      c.width = c.height = 8 * S;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) q.drawImage(A.slab(v.place, 1, 15, hash(x * 9 + y * 31)), x * S, y * S);
      q.fillStyle = "rgba(14,32,46,.66)"; q.fillRect(0, 0, c.width, c.height);
      beyond = { place: v.place, pattern: g.createPattern(c, "repeat") };
    }
    g.fillStyle = sky.sky;
    g.fillRect(-20, -20, v.w + 40, v.h + 40);
    g.save();
    g.beginPath(); g.rect(-20, Math.max(-20, y0), v.w + 40, v.h + 60); g.clip();
    g.translate(...v.on(0, 0)); g.scale(K, K);
    g.fillStyle = beyond.pattern;
    g.fillRect(-v.w, 0, 3 * v.w, H * S + v.h);
    g.restore();
    if (y0 > 0) {
      // Her house stands on the grass, its window lit.
      g.fillStyle = A.I.turf; g.fillRect(-20, y0, v.w + 40, 7 * K);
      g.fillStyle = A.I.turfLit; g.fillRect(-20, y0, v.w + 40, 2 * K);
      put(A.house(v.place), 3.2, 0.05);
      put(A.tree(v.place), 11.6, 0.05);
      put(A.tree(v.place), 13.4, 0.05, K * 0.8);
    }
  }

  function water(now) {
    const s = v.s;
    for (let i = 0; i < s.wet.length; i++) if (s.wet[i]) {
      const x = i % W, y = Math.floor(i / W), [a, b] = v.on(x, y), c = S * k(), step = Math.floor(now / 70), foot = !s.wet[i + W];
      if (b > v.h || b + c < 0) continue;
      g.fillStyle = A.I.water; g.fillRect(a + c * 0.18, b, c * 0.64, c + 1);
      for (let n = 0; n < 7; n++) {
        const fx = (A.noise(n, 9) % 12) / 12, fy = ((A.noise(n, 4) % 24) + step * 2) % 24;
        g.fillStyle = n % 3 ? A.I.ice : A.I.rime;
        g.fillRect(a + c * (0.2 + 0.55 * fx), b + (fy * c) / 24, c / 24 * 2, (c / 24) * (4 + (n % 3) * 2));
      }
      if (foot) for (let n = 0; n < 6; n++) { const h = (A.noise(n, step) % 5) + 1; g.fillStyle = n % 2 ? A.I.rime : A.I.ice; g.fillRect(a + ((n * 4 + (step % 3)) * c) / 24, b + c - (h * c) / 24, (3 * c) / 24, (h * c) / 24); }
    }
  }

  /** Who lies or walks in a hollow of the rock. */
  function hollows(now) {
    const s = v.s;
    for (let i = 0; i < s.has.length; i++) if (s.seen[i] === 2 && s.rock[i] !== R.ROOM && (s.has[i] === HAS.SLEEPER || s.has[i] === HAS.MINER)) {
      const x = i % W, y = Math.floor(i / W);
      if (s.has[i] === HAS.SLEEPER) put(A.dozer(3 - s.left[i], Math.floor(now / 700) % 2), x + 0.5, y + 0.96);
      else put(A.foe("enemy/delve_hallminer", Math.floor(now / 420) % 2 ? "idle" : "attack", 21), x + 0.5, y + 0.98);
    }
  }
  /** Over a stone man, the three noises he sleeps through: those he has heard are lit, those of the way she thinks of go on and off. */
  function pips(now) {
    const s = v.s, K = k();
    for (let i = 0; i < s.has.length; i++) if (s.seen[i] === 2 && s.has[i] === HAS.SLEEPER) {
      const [a, b] = v.on(i % W, Math.floor(i / W)), will = v.way?.stirs?.get(i) ?? s.left[i];
      for (let n = 0; n < 3; n++) {
        const x = a + (4 + n * 6) * K, heard = n < 3 - s.left[i], soon = !heard && n < 3 - will;
        g.fillStyle = A.I.key; g.fillRect(x - K, b, 6 * K, 6 * K);
        g.fillStyle = heard || (soon && Math.floor(now / 260) % 2) ? A.I.hit : "#5C7C8E"; g.fillRect(x, b + K, 4 * K, 4 * K);
      }
    }
  }
  /** One rim round a group of blocks, and a breath of its ink over them. */
  function rimmed(cells, ink, fill) {
    const K = k(), c = S * K, rim = Math.max(2, 1.4 * K);
    g.fillStyle = ink;
    for (const i of cells) {
      const [a, b] = v.on(i % W, Math.floor(i / W));
      g.globalAlpha = fill;
      g.fillRect(a, b, c, c);
      g.globalAlpha = 0.9;
      if (!cells.has(i - W)) g.fillRect(a, b, c, rim);
      if (!cells.has(i + W)) g.fillRect(a, b + c - rim, c, rim);
      if (i % W === 0 || !cells.has(i - 1)) g.fillRect(a, b, rim, c);
      if (i % W === W - 1 || !cells.has(i + 1)) g.fillRect(a + c - rim, b, rim, c);
    }
    g.globalAlpha = 1;
  }

  function her(now) {
    const h = v.her, t = now - h.t, right = h.right;
    if (h.pose === "fallen") {
      const q = A.her("r0", { ...A.REST, y: 0 }, true, 0.68), [a, b] = v.on(h.x + 0.5, h.y + 0.97), c = k();
      g.save(); g.translate(a, b); g.rotate(-Math.PI / 2); g.drawImage(q.img, 0, (-q.img.height * c) / 2, q.img.width * c, q.img.height * c); g.restore();
      return;
    }
    let p;
    if (h.pose === "swing") {
      // Back, over, and then the pick stands in the block for a moment before it comes out.
      const hit = v.HIT, at = t < hit - 34 ? lerp(0.12, 0.38, t / (hit - 34)) : t < hit ? lerp(0.38, 0.5, (t - hit + 34) / 34) : t < hit + 70 ? lerp(0.5, 0.6, (t - hit) / 70) : lerp(0.6, 0.95, clamp((t - hit - 70) / 170)), blow = h.blow ?? "side";
      p = A.her(`${blow}${Math.round(at * 24)}`, A.digPose(Math.round(at * 24) / 24, blow), right, 0.68);
    } else if (h.pose === "walk") p = A.stride(Math.floor(now / 75) % 4, right, 0.68);
    else p = A.her(`r${Math.floor(now / 900) % 2}`, { ...A.REST, y: Math.floor(now / 900) % 2 ? -0.7 : 0 }, right, 0.68);
    const cx = h.x + 0.5, cy = h.y + 0.97;
    // A peg in the wall where she stands over nothing.
    const below = Math.round(h.y + 1) * W + Math.round(h.x);
    if (h.pose !== "walk" && below < W * H && v.s.rock[below] === R.OPEN && !v.s.wet[below]) { const [a, b] = v.on(Math.round(h.x), Math.round(h.y) + 0.97), c = k(); g.fillStyle = A.I.oak; g.fillRect(a + 2 * c, b, 20 * c, 3 * c); g.fillStyle = A.I.wood; g.fillRect(a + 2 * c, b, 20 * c, c); }
    put(p, cx, cy);
  }

  function shade(K) {
    const d = dg.createImageData(W + 2, H + 2), [hx, hy] = [v.her.x + 0.5, v.her.y + 0.5];
    for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
      const i = clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1), a = ((y + 1) * (W + 2) + x + 1) * 4;
      const near = clamp(1.25 - Math.hypot(x + 0.5 - hx, y + 0.5 - hy) / 7), l = x < 0 || x >= W ? 0.5 : v.lum[i];
      const lum = clamp(l * (0.76 + 0.26 * near));
      d.data[a] = 10; d.data[a + 1] = 26; d.data[a + 2] = 42; d.data[a + 3] = Math.round(255 * (1 - lum) * 0.98);
    }
    dg.putImageData(d, 0, 0);
    const was = g.imageSmoothingEnabled, [a, b] = v.on(-1, -1);
    g.imageSmoothingEnabled = true;
    g.save(); g.beginPath(); const [x0, y0] = v.on(0, 0.3); g.rect(x0, y0, W * S * K, H * S * K); g.clip();
    g.drawImage(dark, a, b, (W + 2) * S * K, (H + 2) * S * K);
    g.restore();
    g.imageSmoothingEnabled = was;
  }

  /** In the view of the whole hill a block is small: what is known in the dark and matters from afar stands there larger than its block, as itself. */
  function known(K) {
    const s = v.s, z = 1.7 * S * K, e = 1.5 * K;
    s.rock.forEach((k, i) => {
      const name = s.seen[i] === 2 ? { [R.KEG]: "keg", [R.SPRING]: "spring", [R.LOOSE]: "loose" }[k] : undefined;
      if (name === undefined) return;
      const [a, b] = v.on((i % W) + 0.5, Math.floor(i / W) + 0.5);
      g.fillStyle = A.I.key; g.fillRect(a - z / 2 - e, b - z / 2 - e, z + 2 * e, z + 2 * e);
      g.drawImage(A.thing(name, v.place, 0), a - z / 2, b - z / 2, z, z);
    });
  }
  /** What only glints: two or four cells of light that come and go. */
  function glints(now) {
    const s = v.s, K = k();
    for (let i = 0; i < s.seen.length; i++) if (s.seen[i] === 1) {
      const what = Q.glint(s, i);
      if (what === null) continue;
      const [a, b] = v.on(i % W, Math.floor(i / W)), t = (now / 1000 + (hash(i) % 100) / 37) % 2.6, on = t < 0.9 ? Math.sin((t / 0.9) * Math.PI) : 0;
      // Ore glints in its own colour (a player, 2026-12-28: it glinted blue in a hill whose ore is green).
      g.fillStyle = what === "blue" ? A.tone(A.oreInk(v.place), v.place === "fell" ? 0 : 2) : GLINT[what];
      if (what === "eyes") { if (t > 0.25) for (const x of [7, 14]) g.fillRect(a + x * K, b + 11 * K, 3 * K, 2 * K); continue; }
      const arm = Math.round(1 + on * 4), cx = a + (9 + (hash(i) % 6)) * K, cy = b + (9 + (hash(i * 3) % 6)) * K;
      g.globalAlpha = 0.55 + 0.45 * on;
      g.fillRect(cx - arm * K, cy, (2 * arm + 1) * K, K);
      g.fillRect(cx, cy - arm * K, K, (2 * arm + 1) * K);
      if (what === "odd") { g.fillRect(cx - K, cy - K, 3 * K, 3 * K); }
      g.globalAlpha = 1;
    }
  }

  /** The way she would dig: a pick mark on each block, one for each swing. */
  function way(now) {
    const w = v.way;
    if (w === null) return;
    const K = k(), c = S * K, beat = Math.floor(now / 160);
    w.blocks.forEach((i, n) => {
      if (i === "b") return;
      const [a, b] = v.on(i % W, Math.floor(i / W));
      g.strokeStyle = w.live ? A.I.flame : A.I.moss;
      g.lineWidth = Math.max(2, 1.4 * K);
      g.globalAlpha = (n - beat) % 6 === 0 ? 1 : 0.75;
      const e = 2.5 * K, l = 6 * K;
      g.beginPath();
      for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = a + (sx ? c - e : e), Y = b + (sy ? c - e : e), dx = sx ? -l : l, dy = sy ? -l : l; g.moveTo(X + dx, Y); g.lineTo(X, Y); g.lineTo(X, Y + dy); }
      g.stroke();
      const swings = w.swings[n];
      g.fillStyle = A.I.paper;
      for (let q = 0; q < swings; q++) g.fillRect(a + c / 2 - (swings * 5 * K) / 2 + q * 5 * K + K, b + c / 2 - 1.5 * K, 3 * K, 3 * K);
      g.globalAlpha = 1;
    });
    // What comes of it by itself: what blows open or falls, the rooms with it, and where the water runs.
    const beats = 0.16 + 0.06 * Math.sin(now / 160);
    rimmed(new Set(w.changes.filter((o) => o.wet).map((o) => o.at)), A.I.ice, beats);
    rimmed(new Set([...w.changes.filter((o) => !o.wet).map((o) => o.at), ...w.rooms.filter((o) => o.by).flatMap((o) => v.s.rooms[o.room].cells)]), A.I.flame, beats);
    for (const i of w.sets) {
      // Whom it wakes, or does away with.
      const [a, b] = v.on(i % W, Math.floor(i / W));
      g.globalAlpha = 0.35 + 0.25 * Math.sin(now / 160);
      g.fillStyle = A.I.hit; g.fillRect(a + K, b + K, c - 2 * K, c - 2 * K);
      g.globalAlpha = 1;
    }
  }

  /** What the lesson speaks of: corners round it that go in and out. */
  function marks(now) {
    if (!v.mark || v.mark.length === 0) return;
    const xs = v.mark.map((i) => i % W), ys = v.mark.map((i) => Math.floor(i / W)), K = k(), e = (2 + 2 * Math.sin(now / 180)) * K, l = 9 * K;
    const [a, b] = v.on(Math.min(...xs), Math.min(...ys)), [c, d] = v.on(Math.max(...xs) + 1, Math.max(...ys) + 1);
    g.lineWidth = 2.4 * K;
    g.strokeStyle = A.I.flame;
    g.beginPath();
    for (const [x, y, sx, sy] of [[a - e, b - e, 1, 1], [c + e, b - e, -1, 1], [a - e, d + e, 1, -1], [c + e, d + e, -1, -1]]) { g.moveTo(x + sx * l, y); g.lineTo(x, y); g.lineTo(x, y + sy * l); }
    g.stroke();
  }

  function drawBits(dt) {
    const K = k(), s = v.s;
    v.bits = v.bits.filter((b) => {
      b.age += dt;
      if (!b.rests) {
        b.vy += dt * 0.00006;
        const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt, cell = Math.floor(ny) * W + Math.floor(nx), out = nx < 0 || nx + b.w / S > W;
        if (ny >= H || s.rock[cell] === undefined || b.x < 0 || b.x >= W) return false;
        // The hill's two sides are walls: beyond them the next number is a cell of another row (a player, 2026-12-28: pieces hung in the dark beside it).
        if (out) b.vx *= -0.4;
        else if (isOpen(cell)) { b.x = nx; b.y = ny; }
        else if (b.vy > 0 && isOpen(Math.floor(b.y) * W + Math.floor(b.x)) && Math.floor(ny) > Math.floor(b.y)) { b.y = Math.floor(ny) - 0.04 - (b.h / S) * 0.5; if (Math.abs(b.vy) < 0.0035) b.rests = true; b.vy *= -0.32; b.vx *= 0.55; }
        else b.vx *= -0.4;
      } else {
        // It lies there until the ground goes from under it.
        const row = Math.floor(b.y + 0.16);
        if (row !== Math.floor(b.y) && isOpen(row * W + Math.floor(b.x))) b.rests = false;
        if (!isOpen(Math.floor(b.y) * W + Math.floor(b.x))) return false;
      }
      const [a, c] = v.on(b.x, b.y);
      if (c > -9 && c < v.h + 9) { g.fillStyle = b.ink; g.fillRect(Math.round(a), Math.round(c), Math.ceil(b.w * K), Math.ceil(b.h * K)); }
      return b.age < b.life;
    });
    if (v.bits.length > 420) v.bits.splice(0, v.bits.length - 420);
  }
  /** Bits of a broken block. */
  v.crumbs = (i, inks, many, push = 1) => {
    const x = i % W, y = Math.floor(i / W);
    for (let n = 0; n < many; n++) v.bits.push({ x: x + 0.2 + Math.random() * 0.6, y: y + 0.2 + Math.random() * 0.6, vx: (Math.random() - 0.5) * 0.006 * push, vy: (-0.002 - Math.random() * 0.004) * push, ink: A.tone(inks[n % inks.length], [2, 0, -2, -3][n % 4]), w: 2 + Math.floor(Math.random() * 3), h: 2 + Math.floor(Math.random() * 3), rests: false, age: 0, life: 9000 + Math.random() * 30000 });
  };

  // ---- noise -------------------------------------------------------------------------------------------------------------

  /** Where the one who hears it lies on the canvas. */
  const ears = () => {
    const [a, b] = v.on(v.bear.x + (v.bear.pose === "sleep" ? 1 : 0.5), v.bear.y + 0.5), box = v.window;
    // Out of sight it is heard in its window.
    return b > -40 && b < v.h + 40 || !box ? [a, b] : [(box.x + box.w * 0.45) * v.dpr, (box.y + box.h * 0.6) * v.dpr];
  };
  v.ring = (i, n, quiet) => { v.rings.push({ x: (i % W) + 0.5, y: Math.floor(i / W) + 0.5, t: v.time, n, quiet }); };
  /** How long a noise takes to get to him. */
  v.RING = 430;
  function rings(now) {
    v.rings = v.rings.filter((r) => now - r.t < (r.quiet ? 320 : v.RING + 160));
    for (const r of v.rings) {
      const u = (now - r.t) / v.RING, [a, b] = v.on(r.x, r.y);
      if (r.quiet) { g.strokeStyle = r.quiet === "water" ? A.I.ice : A.I.moss; g.globalAlpha = clamp(1 - u * 1.3) * 0.9; g.lineWidth = 2 * k(); arc(a, b, (8 + 16 * u) * k(), 20, 0.5); g.globalAlpha = 1; continue; }
      const [ex, ey] = ears(), far = Math.hypot(ex - a, ey - b), to = Math.atan2(ey - b, ex - a);
      for (let q = 0; q < Math.min(5, r.n); q++) {
        const w = u - q * 0.09;
        if (w <= 0 || w > 1.05) continue;
        g.strokeStyle = r.n > 1 ? A.I.flame : A.I.paper;
        g.lineWidth = Math.max(2, (r.n > 1 ? 3 : 2) * k() * (1 - w * 0.5));
        // All round near the block, and a bow of it on down to him.
        g.globalAlpha = clamp(1 - w * 2.6) * 0.8;
        arc(a, b, far * w, 40, 1);
        g.globalAlpha = 0.85 * clamp(1.4 - w);
        const half = 0.42 * (1 - w * 0.6);
        g.beginPath(); g.arc(a, b, Math.max(1, far * w), to - half, to + half); g.stroke();
      }
      g.globalAlpha = 1;
    }
  }
  function arc(x, y, r, parts, share) { g.beginPath(); if (share === 1) g.arc(x, y, Math.max(1, r), 0, Math.PI * 2); else for (let i = 0; i < parts; i += 2) { const p = (i / parts) * Math.PI * 2; g.moveTo(x + Math.cos(p) * r, y + Math.sin(p) * r); g.arc(x, y, Math.max(1, r), p, p + (Math.PI * 2) / parts); } g.stroke(); }

  // ---- the bear, and the boss in the hall -----------------------------------------------------------------------------------

  /** What the bear is about: asleep, on its way, sitting there after a blow, without a sound of her beside water, or hers. */
  v.mood = () => { const b = v.s.bear; return v.s.where === "bear" ? "comes" : b.hers ? "hers" : v.bear.pose === "fallen" ? "down" : !b.up ? (v.deaf ? "deafens" : "sleeps") : b.daze > 0 ? (b.deaf ? "deaf" : "dazed") : "comes"; };
  const boss = () => put(A.foe(v.bossKey(), v.bossPose ?? "idle", 70), 10.6, H - 0.35);
  /** How large it is in the hill beside her, and when it stands up. */
  const BODY = 0.7, REARS = 1.15;
  const BEATS = { stand: [2, 900], walk: [4, 62], claw: [2, 80], sit: [2, 600], shake: [2, 70] };
  function bodyOf(now, pose, right, scale, hers) {
    const d = v.den;
    if (pose === "sleep" || pose === "fallen") {
      const share = v.s.breath / (v.breathAll || 1), down = pose === "fallen";
      return A.sleeper(down ? 0 : Math.floor(now / 850) % 2, !down && d.ear > 0 ? 1 : 0, !down && (d.eye > 0 || share < 0.12) ? 1 : 0, !down && share < 0.35 ? 1 : 0, scale);
    }
    const beat = BEATS[pose];
    return A.bear(beat === undefined ? pose : `${pose}${Math.floor(now / beat[1]) % beat[0]}`, right, scale, hers);
  }
  /** How far under its cell the floor is: in the upper half of a room it stands on the floor of the lower one. */
  function under(x, y) {
    for (const r of v.s.rooms) if (r.open && x > r.x - 0.5 && x < r.x + 2.5) { if (y >= r.y && y < r.y + 1) return r.y + 1 - y; if (y > r.y - 1 && y < r.y) return y - r.y + 1; }
    return 0;
  }
  function bear(now, dt) {
    const b = v.bear, d = v.den, K = k();
    d.ear = Math.max(0, d.ear - dt / 420); d.eye = Math.max(0, d.eye - dt / 900); d.jolt = Math.max(0, d.jolt - dt / 260);
    if (b.pose === "sleep") {
      const r = v.s.rooms.find((x) => x.kind === "den");
      put(bodyOf(now, "sleep", false, 0.8, false), r.x + 1.5, r.y + 1.83);
      const [zx, zy] = v.on(r.x + 0.55, r.y + 1.1);
      if (!v.deaf) zeds(zx, zy, K, now, 12);
      return;
    }
    const pose = b.pose === "stand" && v.mood() === "dazed" ? "sit" : b.pose, p = bodyOf(now, pose, b.turn !== 0 ? false : b.right, b.big ? REARS : pose === "fallen" ? 0.62 : BODY, b.scarf);
    if (b.turn !== 0) {
      // Up or down a shaft it goes with its back to the wall.
      const [a, c] = v.on(b.x + 0.5, b.y + 0.5);
      g.save(); g.translate(a, c); g.rotate((b.turn * Math.PI) / 180); g.drawImage(p.img, -p.x * K, (-p.img.height * K) / 2, p.img.width * K, p.img.height * K); g.restore();
    } else put(p, b.x + 0.5, b.y + 0.97 + under(b.x, b.y));
    if (pose === "sit") { const [a, c] = v.on(b.x + 0.5 + (b.right ? 0.3 : -0.3), b.y - 0.15); stars(a, c, 9 * K, K, now); }
    // Her bear strikes with her, and one sees where.
    v.claws = v.claws.filter((o) => now - o.t < 260);
    for (const o of v.claws) { const [a, c] = v.on(o.at % W, Math.floor(o.at / W)), u = (now - o.t) / 260; g.globalAlpha = 1 - u * u; g.fillStyle = A.I.rime; for (let n = 0; n < 3; n++) for (let m = 0; m < 14 * Math.min(1, u * 3); m++) g.fillRect(a + (4 + n * 6 + m * 0.35) * K, c + (4 + m) * K, 2 * K, K); g.globalAlpha = 1; }
  }
  /** The Zs over one who sleeps. */
  function zeds(x, y, u, now, up) {
    g.fillStyle = A.I.paper;
    for (let n = 0; n < 3; n++) {
      const q = (now / 2600 + n / 3) % 1, a = x + n * 3 * u + q * 8 * u, b = y - q * up * u, z = Math.round(3 + q * 3);
      g.globalAlpha = Math.sin(q * Math.PI) * 0.9;
      g.fillRect(a, b, z * u, u); g.fillRect(a, b + z * u, z * u, u);
      for (let m = 0; m < z; m++) g.fillRect(a + (z - 1 - m) * u, b + m * u, u, u);
    }
    g.globalAlpha = 1;
  }
  /** What goes round a head that has been hit. */
  function stars(x, y, r, u, now) {
    for (let n = 0; n < 3; n++) {
      const p = now / 420 + (n / 3) * Math.PI * 2, a = x + Math.cos(p) * r, b = y + Math.sin(p) * r * 0.34;
      g.fillStyle = A.I.key; g.fillRect(a - 2.5 * u, b - 1.5 * u, 5 * u, 3 * u); g.fillRect(a - 1.5 * u, b - 2.5 * u, 3 * u, 5 * u);
      g.fillStyle = A.I.flame; g.fillRect(a - 1.5 * u, b - 0.5 * u, 3 * u, u); g.fillRect(a - 0.5 * u, b - 1.5 * u, u, 3 * u);
    }
  }

  /**
   * A print of its paw where it stands after each noise, so that the prints can be counted. The nearest ones are the plainest.
   * What waits for it on its way has a sign there: what hits it with what it would take after that, and the water where it loses her.
   */
  function prints(from, o, last, strong) {
    const K = k(), p = A.paw(A.I.rose), { stands } = o, u = Math.max(v.dpr * (v.whole > 0.4 ? 0.55 : 0.85), K / 4);
    let was = from;
    stands.forEach((i, n) => {
      const dx = (i % W) - (was % W), dy = Math.floor(i / W) - Math.floor(was / W);
      was = i;
      if (i === last) return;
      const [a, b] = v.on((i % W) + 0.5, Math.floor(i / W) + 0.5), z = K * (v.whole > 0.4 ? 1.5 : 1);
      g.save(); g.globalAlpha = strong * Math.max(0.5, 1 - n * 0.06);
      g.translate(a, b); g.rotate(dx > 0 ? Math.PI / 2 : dx < 0 ? -Math.PI / 2 : dy > 0 ? Math.PI : 0); g.translate((n % 2 ? 3.5 : -3.5) * K, 0);
      g.drawImage(p, (-p.width * z) / 2, (-p.height * z) / 2, p.width * z, p.height * z);
      g.restore();
    });
    const at = (i) => v.on((i % W) + 0.5, Math.floor(i / W) + 0.5);
    // The sign of a stone stands on the stone, so that it is not on the sign of a room under it.
    o.hits.forEach((i, n) => { const keg = v.known.rock[i] === R.KEG; board(...at(keg ? i : i - W), u, [[keg ? "keg" : "loose", ""], ["heart", `−${o.blows[n]}`]], "#DDF3D2", 1); });
    for (const i of o.wets) board(...at(i), u, [["spring", ""], ["ear", "0"]], "#D5F0FA", 1);
  }
  /** Its way to her, once it is up; and while a way of hers is thought of, what it will have dug by then, and where it will be. */
  function comes(now) {
    const o = v.way?.bear, K = k();
    if (o === undefined || o === null) { if (v.trail && v.trail.stands.length > 0) prints(v.s.bear.at, v.trail, v.s.at, 1); return; }
    if (o.dug.length > 0) rimmed(new Set(o.dug), A.I.rose, 0.16 + 0.05 * Math.sin(now / 160));
    if (o.at !== v.s.bear.at) {
      const [x, y] = [o.at % W, Math.floor(o.at / W)];
      g.globalAlpha = 0.62; put(bodyOf(now, "stand", o.at % W < o.her % W, BODY, false), x + 0.5, y + 0.97 + under(x, y)); g.globalAlpha = 1;
    }
    if (o.meets === null) { if (o.trail) prints(o.at, o.trail, o.her, 0.9); }
    // Where they meet, and what it takes from her there. In its den the den's own sign says so.
    else if (v.way.den === undefined) { const [a, b] = v.on((o.meets.at % W) + 0.5, Math.floor(o.meets.at / W) + 0.1), u = Math.max(v.dpr * (v.whole > 0.4 ? 0.6 : 1), K / 3); board(a, b, u, [["paw", ""], ["heart", `−${o.meets.cost}`]], "#FFB9A6", 1); }
  }

  /** The window at the side: what the bear is about, wherever in the hill it is. */
  function pane(now) {
    const box = v.window, d = v.den, mood = v.mood();
    if (!box) return;
    const [x, y, w, h] = [box.x, box.y, box.w, box.h].map((n) => Math.round(n * v.dpr)), u = Math.max(1, Math.floor(((box.h * v.dpr) / 64) * 2) / 2), foot = y + h - 9 * u, e = 4 * u;
    g.save();
    g.beginPath(); g.moveTo(x + e, y); g.lineTo(x + w - e, y); g.lineTo(x + w - e, y + e); g.lineTo(x + w, y + e); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.lineTo(x, y + e); g.lineTo(x + e, y + e); g.closePath(); g.clip();
    g.imageSmoothingEnabled = false;
    for (let a = 0; a * S * u < w; a++) for (let b = 0; b * S * u < h; b++) g.drawImage(A.open(v.place, 3, null, null, null, a + b * 3), x + a * S * u, y + b * S * u, S * u, S * u);
    for (let a = 0; a * S * u < w; a++) g.drawImage(A.rock(v.place, "stone", 3, a), x + a * S * u, foot - 2 * u, S * u, S * u);
    if (mood === "sleeps" || mood === "deafens" || mood === "down") {
      const p = bodyOf(now, mood === "down" ? "fallen" : "sleep", false, 1, false), jump = d.jolt > 0 ? Math.round(Math.sin(d.jolt * Math.PI) * 3) * u : 0;
      g.drawImage(A.lair(72, 48), x + w * 0.42 - 36 * u, foot - 46 * u, 72 * u, 48 * u);
      g.drawImage(p.img, x + w * 0.46 - p.x * u, foot - p.y * u - jump, p.img.width * u, p.img.height * u);
      if (mood === "sleeps") zeds(x + w * 0.2, foot - 26 * u, u, now, 26);
      if (mood === "deafens") falls(x + w * 0.06, y, 13 * u, foot - y, u, now);
    } else {
      // The nearer it is the larger it stands there.
      const near = v.trail?.comes ?? 9, size = mood === "hers" ? 1.1 : near <= 2 ? 1.35 : near <= 5 ? 1.15 : 0.95, pose = mood === "dazed" ? "sit" : v.bear.pose === "sleep" || v.bear.pose === "fallen" ? "stand" : d.jolt > 0.3 && mood === "comes" ? "claw" : ["rear", "strike", "hurt", "shake"].includes(v.bear.pose) ? v.bear.pose : "stand";
      const p = bodyOf(now, pose, mood === "hers", size, mood === "hers"), mid = x + w * (mood === "deaf" ? 0.6 : 0.5);
      g.drawImage(p.img, mid - p.x * u, foot - p.y * u, p.img.width * u, p.img.height * u);
      if (mood === "dazed") stars(mid - 11 * u, foot - 34 * u, 11 * u, u, now);
      if (mood === "deaf") falls(x + w * 0.1, y, 15 * u, foot - y, u, now);
    }
    g.restore();
  }
  /** Running water in the window: it hears nothing beside it. */
  function falls(x, y, w, h, u, now) {
    g.fillStyle = A.I.water; g.fillRect(x, y, w, h);
    for (let n = 0; n < 16; n++) { g.fillStyle = n % 3 ? A.I.ice : A.I.rime; g.fillRect(x + ((A.noise(n, 9) % 12) / 12) * (w - 2 * u), y + ((A.noise(n, 4) + Math.floor(now / 22) * u) % h), 2 * u, (4 + (n % 3) * 3) * u); }
  }

  /** A stone on its way down, a cart on its rail, and the flash where something blew up or showed itself. */
  function moving(now) {
    const K = k();
    if (v.stone) { const [a, b] = v.on(v.stone.x, v.stone.y); g.drawImage(v.stone.pic, 0, 0, S, S, Math.round(a), Math.round(b), S * K, S * K); }
    if (v.cart) {
      const u = (now - v.cart.t) / v.cart.ms, x = v.cart.x + (v.cart.to - v.cart.x) * clamp(u);
      if (u > 1.15) v.cart = null;
      else { const [a, b] = v.on(x, v.cart.y + (Math.floor(now / 45) % 2) * 0.03); g.drawImage(A.cartAlone(v.place).img, Math.round(a), Math.round(b), S * K, S * K); }
    }
    v.glows = v.glows.filter((o) => now - o.t < (o.long ?? (o.new ? 620 : 420)));
    for (const o of v.glows) {
      const [a, b] = v.on((o.at % W) + 0.5, Math.floor(o.at / W) + 0.5);
      if (o.new) {
        // Four corners close on what has just come to light.
        const u = clamp((now - o.t) / 620), out = (now - o.t) / (o.long ?? 620), r = (o.lit ? 12 : 8) * K * (1 + 1.6 * (1 - u) ** 3), l = 5 * K;
        g.strokeStyle = o.lit ? A.I.lamp : A.I.dim ?? A.I.paper; g.lineWidth = Math.max(2, 1.6 * K); g.globalAlpha = out < 0.7 ? 1 : (1 - out) / 0.3;
        g.beginPath(); for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.moveTo(a + x * r - x * l, b + y * r); g.lineTo(a + x * r, b + y * r); g.lineTo(a + x * r, b + y * r - y * l); } g.stroke(); g.globalAlpha = 1;
      } else {
        const u = (now - o.t) / 420, r = (18 + 60 * Math.sqrt(u)) * K;
        g.globalAlpha = (1 - u) ** 1.4; g.fillStyle = u < 0.25 ? A.I.rime : A.I.flame; g.beginPath(); for (let q = 0; q < 16; q++) { const p = (q / 16) * Math.PI * 2, e = r * (q % 2 ? 0.66 : 1); g.lineTo(a + Math.cos(p) * e, b + Math.sin(p) * e); } g.fill(); g.globalAlpha = 1;
      }
    }
  }

  /** The board on a room that is still shut, and on the hall: what it takes from her and what it gives, as things stand. */
  function signs() {
    const K = k(), small = v.whole > 0.4;
    {
      const [a, b] = v.on(W / 2, Q.HALL_Y + (small ? 2 : 0.5)), f = Q.forecast(v.known), text = `−${v.way?.hall ?? f.boss + f.ahead}`, u = Math.max(v.dpr * (small ? 0.7 : 1.25), K / 3);
      if (b > -60 && b < v.h + 60) board(a, b, u, [["heart", text]], "#FFDCC8", 1);
    }
    for (const r of v.s.rooms) if (!r.open && !(r.kind === "den" && v.s.bear.up)) {
      // The den's board stands over its bear, and in the whole hill under it, where the room is too low for both.
      // A room her way opens says what it will take when she gets there, with the ore she takes on the way; and what was there before her.
      const n = v.s.rooms.indexOf(r), now = Q.sign(v.known, r), o = { ...now, ...v.way?.rooms.find((x) => x.room === n) }, [a, b] = v.on(r.x + 1.5, r.y + (r.kind !== "den" ? 1.02 : small ? 2.9 : 0.34)), u = Math.max(v.dpr * (small ? 0.55 : 1), K / 3);
      if (b < -60 || b > v.h + 60) continue;
      // A stall she can't pay, and a bed she has no need of, are pale.
      const pale = (r.kind === "stall" && o.levels === 0) || (r.kind === "bunk" && o.heals === 0), levels = Math.max(1, o.levels ?? 0);
      const parts = r.kind === "den" ? [[(v.way?.lulled ?? Q.lulled(v.known)) ? "deaf" : "paw", ""], ["heart", `−${v.way?.den ?? Q.bearSign(v.known).cost}`]] : r.kind === "vault" ? [["ore", `+${Q.NUM.vault}`], ...(v.s.bear.hers ? [] : [["ear", `${Q.NUM.iron * r.knocks}`]])] : r.kind === "fight" || r.kind === "hard" ? [...(o.by ? [[o.by, ""]] : []), ["heart", o.cost > 0 ? `−${o.cost}` : "0"], ["ore", `+${o.ore}`], ["coin", `+${o.gold}`]] : r.kind === "bunk" ? [["heart", `+${pale ? Q.NUM.sleep : o.heals}`]] : r.kind === "stall" ? [["pick", `+${levels}`], ["coin", `−${levels * Q.NUM.price}`]] : [["", "?"]];
      // In the whole hill on a phone there is only room for what it takes.
      if (small && 3 * S * K < 90 * u) { if (r.kind === "den") parts.shift(); parts.length = 1; }
      board(a, b, u, parts, r.kind === "hard" || r.kind === "den" ? "#FFDCC8" : A.I.paper, pale ? 0.42 : 1, r.kind === "ask" ? 26 : 19, 4 * S * K);
    }
  }
  /** Rooms are four blocks apart at the least: a sign that is wider than `most` would lie on the next one. It is drawn a little smaller, and leaves out what it names last where that is not enough. */
  function board(a, b, u, parts, ink, strong, size = 19, most = Infinity) {
      const px = Math.round(size * u), gap = (parts.length > 3 ? 6 : 9) * u;
      g.font = `900 ${px}px "Delve Names", sans-serif`; g.textBaseline = "middle"; g.textAlign = "left";
      const wide = parts.map(([pic, text]) => (pic ? 17 * u : 0) + g.measureText(text).width + (pic && text ? 3 * u : 0)), all = wide.reduce((n, w) => n + w, 0) + (parts.length - 1) * gap;
      if (parts.length > 1 && all + 18 * u > most) { const fits = (0.99 * u * most) / (all + 18 * u); return fits >= 0.74 * v.dpr ? board(a, b, fits, parts, ink, strong, size, most) : board(a, b, u, parts.slice(0, -1), ink, strong, size, most); }
      const x0 = Math.round(a - all / 2 - 7 * u), y0 = Math.round(b - 14 * u);
      v.boards.push([x0, y0, x0 + all + 14 * u, y0 + 28 * u]);
      g.fillStyle = A.I.key; g.fillRect(x0 - 2 * u, y0 - 2 * u, all + 18 * u, 32 * u);
      g.fillStyle = ink; g.fillRect(x0, y0, all + 14 * u, 28 * u);
      let x = x0 + 7 * u;
      g.globalAlpha = strong;
      parts.forEach(([pic, text], n) => {
        if (pic) { const p = SIGN[pic](v.place), z = Math.min((17 * u) / p.width, (20 * u) / p.height); g.drawImage(p, Math.round(x), Math.round(y0 + 14 * u - (p.height * z) / 2), p.width * z, p.height * z); }
        g.fillStyle = A.I.text; g.fillText(text, x + (pic ? 20 * u : 0), y0 + 15 * u);
        x += wide[n] + gap;
      });
      g.globalAlpha = 1;
  }
  const SIGN = { spring: (p) => A.thing("spring", p, 0), paw: () => A.paw(A.I.rose), ear: () => A.ear(), deaf: () => A.deaf(), keg: (p) => A.thing("keg", p, 0), loose: (p) => A.thing("loose", p, 0), heart: () => A.heart(), ore: (p) => A.bit(p), coin: () => A.item("coin", 1).img, pick: () => A.item("pick", 1).img };
  // ---- numbers that fly ------------------------------------------------------------------------------------------------------

  /** Out from under every plate and card: down from one at the top of the page, up from one at its foot. */
  const clear = (a, b, half, px) => { for (const [x, y, p, q] of v.solid) if (a + half > x && a - half < p && b + px / 2 > y && b - px / 2 < q) return y + q < v.h ? q + px * 0.6 : y - px * 0.6; return b; };
  v.say = (x, y, text, ink, big = 1) => v.says.push({ x, y, text, ink, t: v.time, big });
  function says(now) {
    v.says = v.says.filter((o) => now - o.t < 1250);
    for (const o of v.says) {
      const u = (now - o.t) / 1250, [a, y] = v.on(o.x, o.y - 0.9 * (1 - (1 - u) ** 3)), px = Math.round(15 * v.dpr * o.big * (u < 0.1 ? 0.7 + u * 5 : 1.2 - Math.min(0.2, (u - 0.1))));
      g.font = `900 ${px}px "Delve Names", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      const b = clear(a, y, g.measureText(o.text).width / 2, px);
      g.globalAlpha = clamp((1 - u) * 3); g.lineWidth = px / 4; g.lineJoin = "round"; g.strokeStyle = A.I.key; g.strokeText(o.text, a, b); g.fillStyle = o.ink; g.fillText(o.text, a, b); g.globalAlpha = 1;
    }
  }
  /** Something she has got goes from its place in the hill to where it is kept on the page, and `lands` when it is there. */
  v.fly = (i, pic, to, lands, wait = 0) => v.flies.push({ x: (i % W) + 0.5, y: Math.floor(i / W) + 0.5, pic, to, lands, t: v.time + wait, long: 420 });
  function flies(now) {
    v.flies = v.flies.filter((f) => {
      const u = (now - f.t) / f.long;
      if (u < 0) return true;
      if (u >= 1) { f.lands(); return false; }
      const [a, b] = v.on(f.x, f.y), at_ = f.to(), e = u * u * (3 - 2 * u), x = lerp(a, at_.x * v.dpr, e), y = lerp(b, at_.y * v.dpr, e) - Math.sin(u * Math.PI) * 70 * v.dpr, z = k() * lerp(1, 0.75, e);
      g.drawImage(f.pic, Math.round(x - (f.pic.width * z) / 2), Math.round(y - (f.pic.height * z) / 2), f.pic.width * z, f.pic.height * z);
      return true;
    });
  }
  /** Whether anything on the page still moves by itself but for breath, water and glints. */
  v.busy = () => v.flies.length > 0 || v.rings.length > 0;
  return v;
}
