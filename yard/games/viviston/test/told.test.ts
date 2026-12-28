// What the board of a fight says is what comes: the numbers on it, its icons and the words of its cards; and all of it can be read. That it can be done is in `stage.test.ts` and `played.test.ts`.

import { expect, test, vi } from "vitest";
import { rules } from "../client/fight/rules.ts";
import { moveOf, type Fight } from "../client/fight/seam.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { step } from "../fight/engine.ts";
import { plans } from "../fight/words.ts";
import type { Act, State } from "../fight/types.ts";
import { ICONS } from "../look/icons.ts";
import { ask, board, K } from "./board.ts";
import { acts, keysOf } from "./boards.ts";
import { browser, draw, goes, page, phones, seen, spot, tamed } from "./page.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));
browser();

// Regression (2026-12-22): Everybody Pull over a ship that two others hold said 3, and would have had 7.
test("the number on a hand in the air is the grip it will have there, for every part whose grip depends on where it is", async () => {
  const hangs = Object.keys(PARTS).filter((id) => { const p = PARTS[id as keyof typeof PARTS] as unknown as Record<"fight" | "own" | "metal", { readonly on?: object } | undefined>; return [p.fight, p.own, p.metal].some((q) => q?.on !== undefined && ["power", "lend", "counts"].some((hook) => hook in q.on!)); }); expect(hangs.length).toBeGreaterThan(5);
  let changed = 0;
  for (const id of hangs) for (const way of ["", "+both"]) {
    const s = board({ hand: [`${id}${way}`, "palm:2", "palm:2", "palm:3"], foes: [{ kind: "picket", hull: 90, pull: 30 }], things: [{ kind: "wreck", n: 5 }], crates: 4, wounds: { 1: 8, 3: 4 }, on: { a1: "f1", a2: "f1", a3: "w3" }, turn: 2 }), { stage, written } = await page(s), had = ask(s).power(s.arms[0]!);
    for (const to of ["f1", "w1"]) {
      const m = stage.legalFor("a0").find((q) => q.to === to), at = m === undefined ? null : stage.spot(m); if (m === undefined || at === null) continue; goes(stage, spot(stage.p("a0")), at);
      const it = ask(step(K, s, stage.aimed ?? m.key).state), a = it.s.arms.find((q) => q.id === "a0"), will = a?.on == null ? had : it.power(a), own = stage.own; if (will !== had) changed++;
      expect(written().filter((q) => own !== null && Math.abs(q.y + q.h / 2 - own.y) < 3 && Math.abs(q.x + q.w / 2 - own.x) < 1).map((q) => q.s), `${id}${way} over ${to}, and it had ${had}`).toContain(String(will)); stage.cancel(); draw(5);
    }
    stage.dispose();
  }
  expect(changed).toBeGreaterThan(1);
});

// Reported 2026-12-22: a Cutter that was caught still had its red line to the strongest hand, and "Cuts the strongest hand".
test("a caught ship leaves nothing on the board or its card of an act it will not do", async () => {
  const waits = (a: Act): boolean => (a.in ?? 0) > 0 || a.t === "load" || a.t === "none", quiet = new Set<string>(), { stage, shows, written } = await page(board({ hand: ["palm"], foes: ["picket", "picket"], turn: 2 }));
  const says = (at: State): unknown => { shows(at); draw(10); return { words: written().map((q) => q.s).filter((q) => /* the word of a demonstration comes and goes with it */ !/^((Hold|Take|Throw|Stow) it|Set it here|Move the hand)$/.test(q)).sort(), icons: stage.icons.map((q) => `${q.id}: ${q.says}`).sort(), cards: ["f1", "f2"].map((id) => rules.tell(seen(at), id)) }; };
  for (const kind of Object.keys(KINDS)) for (const turn of [2, 3]) {
    const free = board({ hand: [`palm:${KINDS[kind]!.pull + 3}`, "palm:4", "palm"], foes: [{ kind, hull: 400 }, { kind: "picket", hull: 400 }], crates: 3, turn, wounds: { 2: 3 }, on: { a1: "f2" } }); if (kind === "oyster" /* it is open to a hit while it means to shoot, caught or not */ || !keysOf(free).includes("grab:a0:f1")) continue;
    const s = step(K, free, "grab:a0:f1").state, bare: State = { ...s, foes: s.foes.map((f) => ({ ...f, acts: f.acts.filter((a) => (f.id === "f1" ? a.always === true || waits(a) : a.if !== "f1")) })) }, gone = s.foes.flatMap((f, i) => f.acts.filter((a) => !bare.foes[i]!.acts.includes(a)).map((a) => a.t)); if (gone.length === 0 || !rules.caught(seen(s), seen(s).foes[0]!)) continue;
    expect(step(K, s, "end").events, `${kind}: so it goes`).toEqual(step(K, bare, "end").events); expect(says(s), `${kind}, turn ${turn}: ${gone.join()}`).toEqual(says(bare)); for (const t of gone) quiet.add(t);
  }
  stage.dispose();
  for (const t of ["shot", "snip", "press"]) expect([...quiet]).toContain(t);
});

// Regression (2026-12-22): under a Reading Lamp the lines went to other ribs than the shots.
test("where the board says a shot goes is where it goes, whatever her hands hold", async () => {
  let turned = 0; const { stage, shows } = await page(board({ hand: ["palm"], foes: ["picket", "picket"], crates: 3 })), bay = (id: string): number => { const { x } = stage.landings(stage.view as Fight).get(id)!, away = [0, 1, 2, 3, 4].map((r) => Math.min(...[stage.rib(r), stage.frontOf(r)].map((q) => Math.abs(q.x - x)))); return away.indexOf(Math.min(...away)); };
  for (let seed = 0; seed < 20; seed++) {
    const s = board({ hand: [seed % 3 === 0 ? "readingLamp+own" : "readingLamp", "palm:9", "palm"], foes: [0, 1].map((i) => ({ kind: "picket", hull: 90, pull: 5, acts: [{ t: "shot", n: 5 + i, rib: (seed * 7 + i * 3) % 5 }] })), wounds: { 1: 4, 3: 5 }, crates: 3, on: { a0: ["w1", "c0", "w3", "f1"][seed % 4]!, ...(seed % 5 === 0 ? { a1: "f2" } : {}) }, turn: 3, seed }), v = seen(s), end = rules.ends(v);
    shows(s); draw(12);
    for (const f of v.foes) for (const a of f.acts) { const to = bay(`x${f.id}.0`); if (to !== a.rib) turned++; for (const e of end.events) if (e.by === f.id && ["wound", "block", "blank"].includes(e.t)) expect(e.rib, `seed ${seed}, ${f.id}`).toBe(to); }
  }
  expect(turned).toBeGreaterThan(5); stage.dispose();
});

// Regression (2026-12-24): wounds bled after the last ship had broken, from 32 to 1, and nothing had said so.
test.each(phones)("what her wounds bleed as the turn ends stands at her blood before the last ship breaks, and is what a turn that wins costs her, on %s", async (_, phone) => {
  const s = tamed({ hand: ["palm:6", "palm:6"], foes: [{ kind: "picket", hull: 5, acts: [{ t: "shot", rib: 2, n: 8 }] }], things: [{ kind: "wreck", n: 9, in: "a0" }], wounds: { 1: 11, 3: 9 }, blood: 32, turn: 2 }), won = step(K, s, `throw:${s.arms[0]!.on}:f1`).state, over = step(K, won, "end").state, lost = s.blood - over.blood; expect([won.foes.length, over.over, lost > 0]).toEqual([0, "won", true]);
  const { stage, shows } = await page(s, { phone }), says = (): string => stage.icons.filter((q) => q.id === "blood" && q.icon === "bleeds").map((q) => q.says).join();
  expect(says()).toContain(` ${lost} `); shows(won); draw(10); expect(says(), "the ship is broken").toContain(` ${lost} `); stage.dispose();
});

// Asked for so, 2026-12-23: icons and numbers, no sentence; and each icon explains itself.
test("no sentence stands on the board, and every icon says what it is when it is pointed at", async () => {
  /* whom a ship calls is named: its outline with a plus was taken for a white hand (2026-12-27) */ const names = new Set(Object.keys(KINDS).map((k) => rules.who(k).replace(/^The /, ""))), words: string[] = [], dumb: string[] = [], said = new Set<string>(), { stage, shows, written, told } = await page(board({ hand: ["palm"], foes: ["picket"], turn: 2 }));
  for (const kind of Object.keys(KINDS)) {
    let s = board({ hand: ["palm", "greatArm", "sling"], deck: ["palm", "palm", "palm"], gone: ["palm"], foes: kind === "bumboat" || kind === "tagalong" ? [kind, "picket"] : kind === "properDistance" ? [kind, "cable"] : [kind], on: { a0: "c1", a1: "f1" }, crates: 4, turn: 2, things: [{ kind: "wreck", n: 5, of: "picket" }] });
    for (let turn = 2; turn < 4 && s.over === null; turn++, s = step(K, s, "end").state) {
      shows(s); draw(10); for (const q of written()) if (/[a-z]{2}/i.test(q.s) && /* four of five took the hands that come for those of this turn (2026-12-26) */ q.s !== "Next turn" && /* one dot was read as this turn and as the next, and "in 2" as the next and the one after (2026-12-26) */ !/^(next|after next|later)$/.test(q.s) && /* nor was either picture of a hand that opens read (2026-12-26) */ q.s !== "lets go" && /* a struck-through hand was read as "no hand can grab it" (2026-12-26) */ q.s !== "can't be caught" && !names.has(q.s.replace(/ ×\d$/, ""))) words.push(`${kind}, turn ${turn}: "${q.s}"`);
      for (const q of [...stage.icons]) { const at = { x: q.x + q.w / 2, y: q.y + q.h / 2 }; stage.move(at); draw(1); said.add(q.says); if (!stage.icons.some((i) => Math.abs(at.x - i.x - i.w / 2) <= i.w / 2 + 8 && Math.abs(at.y - i.y - i.h / 2) <= i.h / 2 + 8 && told().startsWith(i.says))) dumb.push(`${kind}, turn ${turn}: "${q.says}" is answered with "${told()}"`); }
    }
  }
  stage.dispose();
  expect(words).toEqual([]); expect(dumb).toEqual([]); expect(said.size).toBeGreaterThan(25);
});

// Asked for so, 2026-12-24.
test("every act of every ship has an icon, and the number of hands that let go is how many then do", () => {
  const signs = (s: State): ReturnType<typeof rules.signs> => rules.signs(seen(s), seen(s).foes[0]!, rules.ends(seen(s))), does = (kind: string, act: Act): State => board({ hand: ["palm", "palm"], foes: [{ kind, acts: [act] }, "picket"], crates: 3, on: { a0: "c1" } });
  const own = Object.entries(KINDS).flatMap(([kind, k]) => Object.entries(k.does ?? {}).flatMap(([t, d]) => (d.text === "" || t === "graze" || t === "haul" || t === "sends" || /* what Talok is ready for is written beside him (2026-12-27) */ kind === "talok" ? [] : [[`${kind}: ${t}`, does(kind, { t, n: 2, always: true })] as const]))); expect(own.length).toBeGreaterThan(15);
  const all = ([{ t: "call", of: "picket" }, { t: "seize", id: "c0" }, { t: "stick", id: "a1" }, { t: "cut", id: "a0", n: 1 }, { t: "lift" }, { t: "mend", n: 1 }, { t: "light" }, { t: "leave" }] as Act[]).map((a) => [a.t, does("picket", a)] as const);
  for (const [what, s] of [...own, ...all]) { const { icons, words } = signs(s); expect(words, what).toBeNull(); expect(icons.length, what).toBeGreaterThan(0); for (const q of icons) expect(ICONS[q.icon], what).toBeDefined(); }
  for (const on of [{}, { a0: "f1" }, { a0: "f1", a1: "f1" }] as Readonly<Record<string, string>>[]) { const s = step(K, board({ hand: ["palm:9", "palm:9"], foes: ["wipeYourFeet"], crates: 3, on }), "end").state; expect(signs(s).icons.find((q) => q.icon === "drops")?.n).toBe(rules.ends(seen(s)).events.filter((e) => e.t === "letgo" && e.why === "made").length); }
});

// No other check sees what is written on the board, for it is a canvas.
test.each(phones)("nothing that is read on the board lies on anything else that is read, on %s", async (_, phone) => {
  const wrong = new Set<string>(), kinds = Object.keys(KINDS), looks = (where: string, all: readonly { readonly s: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number }[]): void => all.forEach((a, i) => { for (const b of all.slice(0, i)) { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (w > 0 && h > 0 && w * h > 0.1 * Math.min(a.w * a.h, b.w * b.h)) wrong.add(`${where}: "${b.s}" and "${a.s}" at ${Math.round(a.x)},${Math.round(a.y)}`); } });
  for (const [foes, on] of [...kinds.flatMap((_, i) => (i % 3 === 0 ? [[kinds.slice(i, i + 3).filter((k) => !/^(sentence|glasshouse|lightsOutAtNine|everythingInItsPlace|station|cable|turret.)$/.test(k)), {}] as const] : [])), [["sentence"], { a0: "f1", a1: "f1" }], [["glasshouse"], { a0: "f1", a1: "f1", a2: "f1" }], [["monitor", "picket", "cutter"], { a0: "f1", a1: "f1", a2: "f1", a3: "f1", a4: "f1" }]] as readonly (readonly [readonly string[], Readonly<Record<string, string>>])[]) {
    if (foes.length === 0) continue; const s = board({ hand: ["palm", "greatArm", "sling", "seam", "palm+own"], deck: ["palm", "palm"], gone: ["palm"], foes, on, crates: 4, turn: 8, lights: 13, wounds: { 2: 4 }, things: [{ kind: "wreck", n: 5, of: "picket" }] }), { stage, written } = await page(s, { phone }); looks(foes.join(), written());
    const m = acts(s).map((k) => moveOf(k)!).find((q) => q.who === "a0" && q.to === "f1"), to = m === undefined ? null : stage.spot(m); if (to !== null) { goes(stage, spot(stage.p("a0")), to); draw(10); looks(`${foes.join()}, a hand over the first`, written()); } stage.dispose();
  }
  expect([...wrong]).toEqual([]);
});

// Regression (reported 2026-12-26): what the bar says of her blood lay on the first digit of a Barrier's 176, and it read 76.
test("the place that the words of the page keep off has every digit of a ship's number in it", async () => {
  for (const hull of [8, 64, 176]) {
    const { stage, written } = await page(board({ hand: ["palm:2"], foes: [{ kind: "picket", hull, pull: 9 }] })), at = stage.hullNumbers()[0]!, n = written().find((q) => q.s === String(hull))!;
    expect([at.x <= n.x, at.y <= n.y + 1, at.x + at.w >= n.x + n.w, at.y + at.h >= n.y + n.h - 1], `${hull}: ${JSON.stringify([at, n])}`).toEqual([true, true, true, true]);
  }
});

// Regression (reported 2026-12-26): "11 in 2" and "In 2 turns it strikes for 11" were the next turn or the one after it, to three of three.
test("when a blow comes, or what drifts goes, is said of the very turn on which it does", () => {
  const WHEN = ["as this turn ends", "next turn", "the turn after next", "on the third turn after this one"], says = (s: State, id: string): string => { const it = rules.tell(seen(s), id)!; return `${it.words} ${it.now ?? ""}`.toLowerCase(); };
  const until = (s: State, t: string): number => { for (let n = 0, at = s; n < 9; n++) { const { state, events } = step(K, at, "end"); if ((events as readonly { t: string }[]).some((e) => e.t === t)) return n; at = state; } return -1; };
  for (const waits of [0, 1, 2]) { const s = board({ hand: ["palm"], foes: [{ kind: "picket", hull: 99, acts: [] }], things: [{ kind: "wreck", n: 5 }] }), x = s.things.find((q) => q.kind === "wreck")!; x.left = waits; expect(says(s, x.id)).toContain(WHEN[waits]); expect(until(s, "gone"), `drifts ${waits}`).toBe(waits); }
  for (const waits of [1, 2, 3]) { const s = board({ hand: ["palm"], foes: [{ kind: "picket", hull: 99, acts: [{ t: "blast", n: 9, rib: 2, in: waits, always: true }] }], blood: 900 }); expect(says(s, "f1")).toContain(WHEN[waits]); expect(until(s, "blast"), `goes off ${waits}`).toBe(waits); }
});

// The Lurker's plate had one sentence three times over, and hid half of her on a phone (a player, 2026-12-27).
test("what a ship does several times is said once, with how often", () => {
  const blow = { t: "lob", n: 3, in: 1 } as const, s = board({ hand: ["palm"], foes: [{ kind: "tagalong", acts: [blow, blow, blow] as never }] }), f = s.foes[0]!, said = plans(K, s, f, f.acts);
  expect(said).toMatch(/^Lets three missiles of 3 go/); expect(said.match(/missile/g)).toHaveLength(1); expect(said.match(/gets through/g)).toHaveLength(1);
});
