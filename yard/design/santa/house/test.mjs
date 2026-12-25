// node test.mjs  (under a minute)
import assert from "node:assert/strict";
import { start, legal, step, forecast, over, up, held, FIGHTS, DECKS, ROOF, DESK } from "./rules.mjs";
import { play, plans, LAZY } from "./players.mjs";

const FI = Object.keys(FIGHTS).flatMap((f) => [f, f + "!"]), DE = Object.keys(DECKS), J = JSON.stringify;
let r = 1; const any = (k) => ((r = (Math.imul(r, 1664525) + 1013904223) >>> 0) >>> 8) % k;
const t0 = Date.now(); let steps = 0, turns = 0;

// On hundreds of random turns: the forecast is what happens, step leaves its input alone, and every fight ends.
for (let i = 0; i < 480; i++) {
  const o = { seed: i, fight: FI[i % FI.length], deck: DE[(i >> 2) % DE.length] };
  let s = start(o), g = 0; assert.equal(J(s), J(start(o)), "the same seed gives the same fight");
  while (!over(s)) {
    assert.ok(++g < 400, "a fight that locks up"); const ks = legal(s); assert.equal(ks.filter((k) => k.kind === "end").length, 1);
    const key = any(4) ? ks[any(ks.length)].key : "end", was = J(s), said = forecast(s); assert.equal(J(s), was);
    const n = step(s, key); steps++; assert.equal(J(s), was, "step changed its input");
    if (key === "end") { turns++; assert.equal(J(n), J(said), "the forecast is not what happened"); const hits = n.events.filter((e) => e.t === "hit").reduce((a, e) => a + e.k - e.kept, 0); assert.equal(n.state.hp, Math.max(0, s.hp - hits)); }
    for (const f of n.state.foes) assert.ok(f.at >= 1 && f.at <= DESK && f.left >= 0); assert.ok(n.state.energy >= 0 && n.state.coat >= 0);
    s = n.state;
  }
  assert.throws(() => step(start(o), "walk:r5"));
}
console.log(`ok  ${turns} random turns foretold, ${steps} steps, every fight ends`);

// A fair hand gets two rooms in on turn one and is not hurt; no turn goes on for ever.
let most = 0;
for (const fight of FI) for (const deck of DE) for (let seed = 1; seed <= 12; seed++) {
  const s = start({ seed, fight, deck }), all = plans(s, 6000); most = Math.max(most, all.length);
  assert.ok(all.some((p) => p.s.at >= 2 && forecast(p.s).state.hp === s.hp), `hurt on turn one: ${fight} ${deck} ${seed}`);
}
assert.ok(most < 6000); console.log(`ok  turn one is free of hurt two rooms in; at most ${most} positions in a first turn`);

// Noise: the room and next door, no further. Whoever wakes holds you. A bump dazes both.
const base = start({ seed: 1, fight: "small", deck: "plain" }), foe = (id, o) => ({ id, kind: "follower", dir: 1, asleep: 1, daze: 0, size: 0, lo: 1, hi: 6, pace: 2, ears: 4, left: 4, hit: 7, ...o });
let s = step({ ...base, at: 1, foes: [foe(0, { at: 3 }), foe(1, { at: 4 })] }, "walk:r2").state; assert.deepEqual(s.foes.map((f) => f.left), [2, 4]);
s = step(s, "walk:r3").state; assert.deepEqual(s.foes.map((f) => up(f)), [true, false]); assert.equal(held(s), 1); assert.equal(s.energy, 1); assert.ok(!legal(s).some((k) => k.kind === "walk"));
s = step({ ...base, at: 2, hand: [{ u: 9, c: "shove" }], foes: [foe(0, { at: 3, asleep: 0 }), foe(1, { at: 4 })] }, "card:9:f0>").state; assert.ok(s.foes.every((f) => f.daze === 1 && f.at === 4 && !f.asleep)); assert.equal(step(s, "end").state.hp, 40);
s = step({ ...base, at: 1, gave: false }, "walk:r0").state; assert.equal(s.over, null); assert.equal(step({ ...base, at: 1, gave: true }, "walk:r0").state.over, "won");
console.log("ok  noise, hold, bump, out by the roof");

const s1 = start({ seed: 4, fight: "full!", deck: "storm" }); let q = s1, n = 0; const t1 = Date.now(); while (Date.now() - t1 < 400) { const ks = legal(q); q = step(q, ks[n % ks.length].key).state; if (over(q)) q = s1; n++; }
console.log(`ok  ${Math.round((n / (Date.now() - t1)) * 1000)} legal and step a second`); assert.ok(n / (Date.now() - t1) > 10);

// The lazy plans against the player that looks three turns ahead, the plain deck, every house on Hard.
const N = +(process.argv[2] ?? 8), HARD = FI.filter((f) => f.endsWith("!")), rate = (who, deck = "plain") => { let w = 0; for (const fight of HARD) for (let seed = 1; seed <= N; seed++) if (play(start({ seed, fight, deck }), who).over === "won") w++; return Math.round((100 * w) / (N * HARD.length)); };
const ahead = rate("looks ahead"); console.log(`looks three turns ahead: ${ahead} of 100`);
for (const who of Object.keys(LAZY)) { const k = rate(who); console.log(`${who}: ${k} of 100`); assert.ok(k < 50 && k < ahead - 25, who); }
for (const d of ["snow", "storm"]) { const k = rate("looks ahead", d); console.log(`${d}, looking ahead: ${k} of 100`); assert.ok(k >= ahead); }
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
