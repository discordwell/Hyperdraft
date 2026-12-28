// What the page says of a foe: his next move and the sign over his head say one thing with one number, his own rule stands
// on him from the first turn, and he has one name wherever he is named.

import { describe, expect, it } from "vitest";
import type { CaseId, EnemyView, EventBlock, GameEvent, LogEntry, MovesView } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { FOE_KEYS } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { CRACKS } from "../../content/statuses.ts";
import { edit } from "../../test/helpers/course-fixture.ts";
import type { FoePut } from "../../test/helpers/foe-fight.ts";
import { foeFight, headOf, press } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import { afterListed } from "../fight.tsx";
import type { MovesRow } from "../foe-moves.tsx";
import { movesRow } from "../foe-moves.tsx";
import { meantBy } from "../meant.ts";
import { ruleSign } from "../rule-signs.ts";
import type { DelveObs, DelveState } from "../shape.tsx";
import { KEY, VALUE, foeFigure } from "../shape.tsx";
import { calledOf } from "../../mechanics/course/foes/called.ts";
import { NOTCHED, notchNext, notchTold } from "../../mechanics/course/foes/counts.ts";
import { NONE_BEFORE } from "../../mechanics/course/foes/hound.ts";
import { rowOf } from "../../mechanics/course/row.ts";
import { courseLines } from "../../mechanics/course/words.ts";
import type { NoiseFight } from "../../mechanics/noise/index.ts";
import { NOISE } from "../../mechanics/types.ts";
import { FOE_WORDS, bothSides, courseOf, encounterOf, figuresOf, foeSaid, intentLine, wordsIn } from "../table.tsx";
import { rowOf as laidWhole, obsOf } from "./deep-run.ts";
import { FORMS, draw, frame, pageOf, readOf, storeAt, valuesOf, words } from "./drawn.tsx";

const movesOf = (key: string) => game.content.enemies[`delve_${key}` as keyof typeof game.content.enemies]!.pattern.actions;
/** A foe alone on `move`, lit, with nothing laid. */
function on(key: string, move: string, hard: boolean): { readonly o: DelveObs; readonly e: EnemyView; readonly f: NonNullable<ReturnType<typeof courseOf>>["foes"][number] } {
  const o = engine.observe({ inner: foeFight([{ key, move } as FoePut], [null], { hard, lit: true }).s, row: [] });
  return { o, e: encounterOf(o.inner)!.enemies[0]!, f: courseOf(o)!.foes[0]! };
}
/** The part of a page that is one foe's. */
const partOf = (page: string, attr: string, uid: number): string => page.split(`${attr}="${foeFigure(uid)}"`)[1]?.split("</div>")[0] ?? "";

describe("what a foe does next", () => {
  // Regression (a player, 2026-12-28): the wiki's Turn by turn had The Geode take 39 "if you stop none of it", its throws alone. A blow that
  // batters walls was no blow there, for no foe that has one, since it got a sign of its own.
  it("the wiki's table of turns counts every blow of a move into what it takes", () => {
    let two = 0;
    for (const key of FOE_KEYS) for (const hard of [false, true]) for (const a of movesOf(key)) {
      const { o, e } = on(key, a.name, hard), hits = (e.intent?.parts ?? []).filter((p) => p.part === "hit");
      const takes = (meantBy(o, e.uid as unknown as number) ?? []).reduce((n, m) => (m.hurts === "you" ? n + (m.n ?? 0) * m.times : n), 0);
      expect(takes, `${key}${hard ? " on Hard" : ""}, ${a.name}`).toBe(hits.reduce((n, p) => n + p.perHit * p.hits, 0));
      if (hits.length > 1) two++;
    }
    expect(two).toBeGreaterThan(3);
  });

  // 2026-12-12 (LN37, LN53, LN94), 12-22 and 12-23: a Snatch that passed three walls said nothing of it; a move's number over
  // his head was another than in his words. As asked, 2026-12-23: two sentences and the row of his moves, never over 45 words.
  it("the sign over his head and his words give one number, his row has every move of his order, one of them next, and no more than 45 words say it", () => {
    let blows = 0, past = 0, often = 0;
    for (const key of FOE_KEYS) for (const hard of [false, true]) for (const a of movesOf(key)) {
      const { o, e, f } = on(key, a.name, hard), where = `${key}${hard ? " on Hard" : ""}, ${a.name}`, intent = bothSides(e.intent, courseOf(o));
      const line = intentLine(intent, calledOf(e.enemy), false) ?? "", chips = (figuresOf(o)[1]!.intent?.chips ?? []).filter((c) => ["hit", "reach", "behind"].includes(c.glyph) && c.n !== null);
      for (const c of chips) {
        blows++;
        expect(line, where).toMatch(c.n === 0 ? /\b0\b|do nothing now/ : new RegExp(`\\b${c.n}\\b`));
        if (c.times > 1 && ++often) expect(line, where).toContain(`${c.times} times `);
      }
      if (chips.some((c) => c.glyph === "reach") && ++past) expect(line, where).toContain("past your walls");
      const m = e.moves as MovesView, at = m.then.kind === "pick" ? -1 : [...m.opener, ...m.then.order].lastIndexOf(a.name);
      const row = movesRow(o.inner, e.enemy, at < 0 ? m : { ...m, next: at }, { intent, course: courseOf(o), uid: e.uid as unknown as number, held: false }) as MovesRow;
      expect(row.round.length, where).toBe(m.then.kind === "cycle" ? m.then.order.length : m.then.options.length);
      expect([...row.once, ...row.round].some((x) => x.next), `${where}: none is the next`).toBe(true);
      for (const [justIn, dark] of [[false, false], [true, false], [false, true]] as const) {
        const said = foeSaid(e.name, intent, dark, justIn, e.moves, { rule: f.brief ?? f.says ?? "", has: f.has ?? "", lights: false }, e.enemy).line;
        expect(wordsIn(said), said).toBeLessThanOrEqual(45);
        expect(said, where).not.toMatch(/undefined|NaN/);
      }
    }
    expect([blows > 50, past > 3, often > 3]).toEqual([true, true, true]);
    // Regression (2026-12-23): beside an eel a Hod-carrier wore "Guard 0" for a Stair Watch who was not there.
    const shoresUp = (beside: string) => figuresOf(engine.observe({ inner: foeFight([{ key: "hod", move: "Shore Up" }, { key: beside }], [null], { lit: true }).s, row: [] }))[1]!.intent!.chips.map((c) => [c.glyph, (c.n ?? 0) > 0]);
    expect([shoresUp("eel"), shoresUp("watch")]).toEqual([[["void", false]], [["guard", true]]]);
  });

  // Regression (2026-12-26): while The King showed another move, his Great Blow stood in the row as a heal, with none of its damage.
  it("his row says the same of each of his moves, whichever of them he shows", () => {
    let several = 0;
    for (const key of FOE_KEYS) for (const hard of [false, true]) {
      const { s } = foeFight([{ key }], [null], { hard, lit: true }), moves = movesOf(key);
      if (moves.length > 1) several++;
      const rows = moves.map((a) => courseOf(engine.observe({ inner: edit(s, (es) => void (es.enc.enemies[0]!.intent = { action: a.id, hesitate: false })), row: [] }))!.foes[0]!.moves);
      for (const [i, row] of rows.entries()) expect(row, `${key}${hard ? " on Hard" : ""}, showing ${moves[i]!.name}`).toEqual(rows[0]);
    }
    expect(several).toBeGreaterThan(50);
  });
});

describe("a foe's own rule", () => {
  /** The foes whose rule is told by another thing on the page: ore under him, or the block it rolls down. */
  const ELSEWHERE = ["noonman", "pebble", "veined"];
  const alone = (key: string, hard: boolean): { readonly s: DelveState; readonly uid: number } => {
    const f = foeFight(key.startsWith("tender") ? [{ key: "wolf" }, { key }] : key === "ringstone" ? [{ key }, { key }] : [{ key }], [null], { hard, lit: true });
    return { s: { inner: f.s, row: [] }, uid: f.foes[key.startsWith("tender") ? 1 : 0]! };
  };
  const rulesOn = (plate: string): readonly string[] => [...plate.matchAll(/data-rule="([^"]*)"/g)].map((m) => m[1]!);

  // Regression (a stranger, 2026-12-24): under each foe stood "4 more", read as four more foes, "and the rule that decides the
  // fight lies in there"; "Snaps back 6" was learned by being hit.
  it("stands on his plate from the first turn, by one sign of its own, in two sentences", () => {
    const whose = new Map<string, Set<string>>();
    for (const key of FOE_KEYS) for (const hard of [false, true]) {
      const { s, uid } = alone(key, hard), o = engine.observe(s), f = courseOf(o)!.foes.find((x) => x.uid === uid)!, e = encounterOf(o.inner)!.enemies.find((x) => (x.uid as unknown as number) === uid)!;
      const asks = (f.ask !== undefined || f.snaps > 0) && !ELSEWHERE.includes(key), plate = partOf(draw(s, FORMS[hard ? 1 : 0]!), "data-marks-of", uid), rules = rulesOn(plate);
      expect(rules.length, `${key}: ${asks ? "a rule and no sign of it" : "a sign and no rule"}`).toBe(asks ? 1 : 0);
      expect(plate.replace(/<[^>]*>/g, " "), key).not.toMatch(/more|\+\d/);
      if (rules[0] !== undefined) whose.set(rules[0], (whose.get(rules[0]) ?? new Set()).add((f.ask ?? "snaps").replace(/\d$/, "")));
      const own = ruleSign(f, { hard, elite: false, hp: e.hp, max: e.maxHp, ring: 2, ore: 3, signs: [] });
      if (own === null) continue;
      expect(own.tip.line.split(/(?<=[.!?])\s+/).length, own.tip.line).toBeLessThanOrEqual(2);
      expect(wordsIn(`${own.tip.title} ${foeSaid(e.name, e.intent, false, false, e.moves, { rule: own.tip.line, has: "" }, e.enemy).line}`), key).toBeLessThanOrEqual(FOE_WORDS + 3);
    }
    expect([...whose].filter(([, asks]) => asks.size > 1).map(([sign, asks]) => `${sign}: ${[...asks]}`), "one sign for two rules").toEqual([]);
    expect(whose.size).toBeGreaterThan(20);
  });

  // Two players, 2026-12-22: a fight that stood still took Rise turn by turn and nothing had said it would, or what stops it.
  it("the dark that draws in stands on each foe that must fall, with the turns until it does, and not on who the noise woke", () => {
    const after = (still: number): DelveState => {
      const f = foeFight([{ key: "wolf" }, { key: "stone" }, { key: "wolf" }], ["pick", null], { hard: true, lit: true, before: (es) => {
        const noise = es.enc.mech![NOISE] as unknown as NoiseFight, woken = es.enc.enemies.at(-1)!;
        noise.still = still;
        noise.came = [{ uid: woken.uid as unknown as number, level: 1 }];
        Object.assign(woken, { origin: `t1p/${woken.enemy}#0` });
      } });
      return { inner: f.s, row: [] };
    };
    for (const form of FORMS) {
      const marks = [0, 4, 5].map((still) => [...draw(after(still), form).matchAll(/<[^>]*data-mark="closing"[\s\S]*?<\/span><\/span>/g)].map((m) => words(m[0])));
      expect(marks.map((m) => m.length), form).toEqual([0, 2, 2]);
      expect(marks.slice(1).map((m) => new Set(m).size), `${form}: ${marks}`).toEqual([1, 1]);
      expect(Number(/\d+/.exec(marks[1]![0]!)![0]) - Number(/\d+/.exec(marks[2]![0]!)![0]), form).toBe(1);
    }
  });

  // As asked, 2026-12-23, after a stranger who read "a hit of 22, a wall of 16, and I lose 12", the rest a tiny 6 on his plate:
  // "beside his blow over his head, as large as his blow, as long as this Work will bring it".
  it("what he snaps back for stands beside his blow over his head, as often as the Work as laid brings it", () => {
    for (const form of FORMS) for (const [row, times] of [[[], 0], [["pick"], 1], [["pick", "pick"], 2], [["wall", "pick"], 0]] as const) {
      const f = foeFight([{ key: "wolf", hp: 60 }], row, { meadow: true, lit: true, len: 4 }), s: DelveState = { inner: f.s, row: rowOf(f.payload)! };
      const snaps = courseOf(engine.observe(s))!.foes[0]!.snaps, head = partOf(draw(s, form), "data-intent-of", f.foes[0]!), chips = [...head.matchAll(/data-chip-glyph="([^"]*)"(?: data-chip-n="(\d+)")?[^>]*data-chip-times="(\d+)"/g)].map((m) => m.slice(1));
      expect(chips.map((c) => c[0]), `${form}, ${row}`).toEqual(times === 0 ? ["hit"] : ["hit", "snap"]);
      if (times > 0) expect(chips[1], `${form}, ${row}`).toEqual(["snap", `${snaps}`, `${times}`]);
    }
  });

  // As asked, 2026-12-24: "a card laid that will stick shows ON HIM that it will"; and the sleeper's count, before the press.
  it("says on him, before the press, what the row as laid makes of it", () => {
    const lay = (s: DelveState, uid: number, at: number): DelveState => {
      const r = engine.step(s, KEY.lay(uid, at));
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    };
    const on = (s: DelveState, uid: number, form: (typeof FORMS)[number]) => ((plate) => [...plate.matchAll(/data-(?:rule|sign)="([^"]*)"/g)].map((m) => [m[1], />(\d\/\d)</.exec(plate.slice(m.index))?.[1]]))(partOf(draw(s, form), "data-marks-of", uid));
    const stone = foeFight([{ key: "stone", hp: 40 }], ["drive", null, null, null], { meadow: true, lit: true, len: 4 }), risen: DelveState = { inner: stone.s, row: [] };
    const badger = foeFight([{ key: "badger", full: 400, hp: 260, move: "Sleep" }], ["fold", "pick", null, null], { meadow: true, lit: true, len: 4, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { own: { dug: 1 }, asleep: { heals: 10, turns: 3, woken: 0, heard: 1 } }) });
    const sleeper: DelveState = { inner: badger.s, row: [] }, [fold, pick] = badger.uids as unknown as number[];
    for (const form of FORMS) {
      expect([on(risen, stone.foes[0]!, form), on(lay(risen, stone.uids[0]! as unknown as number, 3), stone.foes[0]!, form)], form).toEqual([[["halves", "0/3"]], [["sticks", "1/3"]]]);
      expect([on(sleeper, badger.foes[0]!, form), on(lay(sleeper, fold!, 1), badger.foes[0]!, form), on(lay(sleeper, pick!, 1), badger.foes[0]!, form)], form).toEqual([[["noise", "1/3"]], [["stirs", "2/3"]], [["wakes", undefined]]]);
    }
  });

  // 2026-12-24: "On which nothing happens THIS turn wears no sign this turn", and a number that comes next turn stood in the colour of harm.
  it("draws no sign on the course for what does not happen this turn", () => {
    /** Drawn under another name than it comes by: what sticks breaks him, and what a wall holds. */
    const AS: Readonly<Record<string, readonly string[]>> = { splits: ["sticks"], holds: ["heaves"], trips: ["stomps", "kicks"] };
    let drawn = 0;
    // Three foes to a fight; a Ringstone stands with another.
    const each = FOE_KEYS.filter((k) => k !== "ringstone"), groups = [["ringstone", "ringstone"], ...each.flatMap((k, i) => (i % 3 === 0 ? [[k, each[i + 1] ?? "wolf", each[i + 2] ?? "wolf"]] : []))];
    for (const keys of groups) {
      const f = foeFight(keys.map((key) => ({ key })), ["pick", null, { stands: "wall" }, null, "brace", null], { hard: true, lit: true });
      let s: DelveState = { inner: f.s, row: rowOf(f.payload)! };
      for (let turn = 1; turn <= 2; turn++) {
        const o = engine.observe(s);
        if (o.turn === null || encounterOf(o.inner) === null) break;
        const comes = new Set<string>(o.turn.after.signs.map((x) => x.kind)), ore = o.turn.course.foes.some((x) => x.ask === "pebble" && (x.n ?? 0) > 0);
        for (const [, kind] of draw(s, FORMS[turn % 2]!).matchAll(/data-sign="([\w-]+)"/g)) {
          drawn++;
          expect(comes.has(kind!) || AS[kind!]?.some((k) => comes.has(k)) === true || (kind === "faces" && ore) || kind === "foot-next", `${keys}, turn ${turn}: ${kind} is drawn and nothing of it happens`).toBe(true);
        }
        if (turn === 2) break;
        const r = engine.step(s, KEY.work);
        if (!r.ok) break;
        s = r.state;
      }
    }
    expect(drawn).toBeGreaterThan(15);
  });
});

// Regression (a player by hand, 2026-12-27): two Fieldstones with 3 ore in them each fell from the other's block, and until the press
// both blocks said "3 ore". He counted on 6 and none came.
it("the ore on the block a stone faces goes from there once the row as laid fells that stone, and stands on the card that has it out", () => {
  const fight = (row: Parameters<typeof foeFight>[1]) => foeFight([{ key: "pebble", hp: 5 }, { key: "pebble", hp: 5 }], row, { room: "delve_a1_vein", len: 4, lit: true });
  const signs = (row: Parameters<typeof foeFight>[1]) => {
    const s = fight(row);
    return FORMS.map((form) => [...draw({ inner: s.s, row: rowOf(s.payload)! }, form).matchAll(/data-sign="(faces|opens|crumbles)"/g)].map((x) => x[1]!).sort());
  };
  // The first faces block 4 and the second block 3; a Pick fells the first that stands.
  expect(signs(["pick", "pick", null, null]), "from two other blocks").toEqual([["crumbles", "crumbles"], ["crumbles", "crumbles"]]);
  expect(signs([null, null, null, "chisel"])[0], "the last foe, from the first one's block").not.toContain("opens");
  expect(signs([null, null, "chisel", null])[0], "the last foe, from its own").toContain("opens");
  // And its words told twice over how it rolls.
  const o = engine.observe({ inner: fight([null]).s, row: [] }), e = encounterOf(o.inner)!.enemies[0]!, f = courseOf(o)!.foes[0]!;
  const said = foeSaid(e.name, e.intent, false, false, e.moves, { rule: f.brief ?? f.says ?? "", has: f.has ?? "" }, e.enemy).line.split(/(?<=[.!?])\s+/);
  expect([f.has, new Set(said).size], said.join(" ")).toEqual([f.brief, said.length]);
});

// Regression (a player by hand, 2026-12-27): the Great Digger's "8" lay over "next card digs." on the Brace laid there.
// And (a player on a phone, 2026-12-28): a Lake Eel's "15" lay on the green "+1" over a card of the hand, which stands there up to 6 px over the blocks' feet.
it("a number at the foot of a block leaves the last line of the card laid there free on a desk, and the signs over the hand's cards on a phone", () => {
  const over: string[] = [], seen = new Set<string>(), onPhone = new Set<string>();
  /** How far under the foot of its blocks what a number hangs on ends: a stretch's line, a shield's rim. */
  const UNDER: Readonly<Record<string, number>> = { stretch: 4, turns: 9, lowers: 9 }, PHONE_UNDER: Readonly<Record<string, number>> = { stretch: -1, turns: 1.2, lowers: 1.2 };
  const AT_FOOT = /data-sign="([\w-]+)"[^>]*?[;"]height:([\d.]+)px[^>]*?;bottom:(-?[\d.]+)(?:px)?;transform:translate\(-50%, (-?[\d.]+)%\)/g;
  for (const key of FOE_KEYS) for (const move of movesOf(key)) {
    const f = foeFight([{ key, move: move.name, hp: 900, full: 900 }], ["pick", "pick", "pick", "pick", "pick"], { hard: true, lit: true, before: (es, c) => void (key === "delver" && Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { under: true, at: 1 })) }), page = draw({ inner: f.s, row: rowOf(f.payload)! }, "desk");
    for (const [, kind, height, up, down] of page.matchAll(AT_FOOT)) {
      seen.add(kind!);
      const covers = Number(height) * (1 - Number(down) / 100) + Number(up) - (UNDER[kind!] ?? 0);
      if (covers > 5) over.push(`${key}, ${move.name}: ${kind} covers ${covers.toFixed(1)}`);
    }
    if (page.search(AT_FOOT) >= 0) for (const [, kind, height, up, down] of draw({ inner: f.s, row: rowOf(f.payload)! }, "phone").matchAll(AT_FOOT)) {
      onPhone.add(kind!);
      const ends = Number(height) * Number(down) / 100 - Number(up) + (PHONE_UNDER[kind!] ?? 0);
      if (ends > -4) over.push(`${key}, ${move.name}, on a phone: ${kind} ends ${ends.toFixed(1)} under the foot`);
    }
  }
  expect(over).toEqual([]);
  for (const kinds of [seen, onPhone]) expect([...kinds].sort()).toEqual(expect.arrayContaining(["bursts", "stretch"]));
});

// Regression (a player on a phone, 2026-12-28): a yellow arrow and "1" stood beside "→ 0" on an eel's plate, and in the sheet a press on it opened no line had that sign.
// Regression (a player on a phone, 2026-12-28): the eel at the act's end had 50 health on the map and 65 after the next fight, and no word said why.
it("he who waits at the act's end says what the last Work gave him, on the page after the fight", () => {
  const base = frame("reward"), { run } = base.inner, was = { kind: "delve_wolf", level: 2 }, own = { act: run.act, count: 0, waits: { ...was, level: 4 } };
  for (const grew of [{ by: "delve_wolf", was }, undefined]) for (const form of FORMS) {
    const s = { ...base, inner: { ...base.inner, run: { ...run, mech: { ...run.mech, [NOISE]: { ...own, ...(grew === undefined ? {} : { grew }) } } } } } as unknown as DelveState;
    const his = readOf(draw(s, form)).els.filter((e) => "data-waits-for" in e.attrs || "data-boss-wait" in e.attrs).map((e) => e.attrs["aria-label"]!);
    expect(his.map((x) => /What your last Work woke gave it \d+ health/.test(x)), form).toEqual([grew !== undefined]);
  }
});

it("what the last to fall lets in has one sign on its plate and in its sheet", () => {
  const rows = [{}, { comes: 1 }].map((x) => afterListed({ hp: 0, block: 0, down: true, lost: false, hit: null, back: [], ...x }, calledOf("delve_eel"), false));
  expect(rows.map((r) => [r.glyph, r.lead])).toEqual([["", "→"], ["arrive", undefined]]);
  expect(rows[1]!.line).toMatch(/one more comes in/);
});

// Regression (a player by hand, 2026-12-28): Crack It Open beside two Crawlers showed the first one's loss and nothing on the second, which had just come in.
it("one that has just come in shows the Cracks a Work gives it, though they take nothing this turn", () => {
  const f = foeFight([{ key: "crawler", hp: 200, full: 200 }, { key: "crawler", hp: 200, full: 200 }], ["faultline", null, null, null], { lit: true, before: (es) => void (es.enc.enemies[1]!.justIn = true) }), row = rowOf(f.payload)!;
  const after = engine.observe({ inner: f.s, row }).turn!.after.foes, came = press(f).next.screen;
  const cracks = came.screen === "encounter" ? came.enc.enemies.map((e) => e.statuses[CRACKS]) : [];
  expect([after[0]!.waits, after[1]!.waits, after[1]!.bite]).toEqual([undefined, cracks[1], 0]);
  expect(cracks[1]).toBeGreaterThan(0);
  for (const form of FORMS) expect(partOf(draw({ inner: f.s, row }, form), "data-after-waits", f.foes[1]!), form).toContain(`>${cracks[1]}<`);
});

// Regression (a player on a phone, 2026-12-28): "1" and "-> 9", one sign under the other, covered a standing Rampart whole, and so with the Ring Wall beside it.
it("a standing wall on a phone has one sign, with what it is and what it will be", () => {
  const f = foeFight([{ key: "wolf", move: "Bite", hp: 900, full: 900 }], [{ stands: { kind: "wall", health: 9 } }, null, { stands: { kind: "fold", health: 9 } }, null], { lit: true, before: (_, c) => void ((c.built as { flat?: boolean }[])[1]!.flat = true) });
  const page = pageOf(storeAt({ inner: f.s, row: [] }), "phone"), on = (at: number): string => page.split(`data-block="${at}"`)[1]!.split("data-block=")[0]!;
  for (const at of [0, 2]) expect([on(at).match(/data-glyph="wall"/g)?.length, valuesOf(on(at), VALUE.wallAfter(at)).length], `block ${at + 1}`).toEqual([1, 1]);
  expect(valuesOf(on(0), VALUE.wall(0))).toEqual(["9"]);
});

// Regression (a player by hand, 2026-12-27): what stands would have felled the foe at the next Work, so its move was crossed out over its
// head. A card laid beside it kept the foe on its feet, its blow came off her health, and the crossed-out sign stayed.
it("a move that what stands would keep from coming is over the foe's head again once the row laid lets it come", () => {
  const head = (row: Parameters<typeof foeFight>[1]) => {
    const f = foeFight([{ key: "wolf", hp: 2, move: "Bite" }], row, { lit: true });
    return { comes: headOf(f)!.nothing === null, pages: FORMS.map((form) => partOf(draw({ inner: f.s, row: rowOf(f.payload)! }, form), "data-intent-of", f.foes[0]!).match(/data-glyph="(?:void|late)"/) !== null) };
  };
  const stone = { stands: "foot" } as const;
  expect(head([null, null, stone, null, null]), "the stone balances, and fells it").toEqual({ comes: false, pages: [true, true] });
  expect(head([null, null, stone, null, "brace"]), "a card on one side of it").toEqual({ comes: true, pages: [false, false] });
});

// Regression (a reader, 2026-12-26): The King's hover said "Call the Rows: it heals 5." beside "Each turn he takes the card that hurt
// most": what is written once for every foe called him an it, and the Den Mother and fourteen others with him.
it("whoever is a he or a she in his own rule is one in every other sentence about him", () => {
  const sentences = (text: string): string[] => words(text).split(/(?<=[.!?])\s+/), wrong = new Set<string>(), whom = new Set<string>();
  /** He stands in the light; in the dark; his move is stilled; he has one left; he has only just come in. */
  const SO: readonly (readonly [Partial<FoePut>, NonNullable<Parameters<typeof foeFight>[2]>])[] = [[{}, { lit: true }], [{}, {}], [{ stilled: true }, { lit: true }], [{ hp: 1 }, { lit: true }], [{}, { lit: true, before: (es) => void (es.enc.enemies[0]!.justIn = true) }]];
  let read = 0;
  for (const key of FOE_KEYS) {
    const { he } = calledOf(`delve_${key}`);
    if (he === "it") continue;
    whom.add(he);
    // Each of his moves in the light, and each of the rest on one of them: on Regular and on Hard by turns.
    const moves = movesOf(key), rows = [...moves.map((a) => [a, SO[0]!] as const), ...SO.slice(1).map((x, i) => [moves[i % moves.length]!, x] as const)];
    for (const [i, [a, [put, opts]]] of rows.entries()) {
      const f = foeFight([{ key, move: a.name, ...put } as FoePut], ["pick", null], { hard: i % 2 === 1, ...opts }), s: DelveState = { inner: f.s, row: rowOf(f.payload)! }, figure = foeFigure(f.foes[0]!), page = draw(s, FORMS[i % FORMS.length]!);
      const rule = courseOf(engine.observe(s))!.foes[0]!, own = new Set(sentences(`${rule.brief ?? ""} ${rule.says ?? ""}`));
      // His figure, his plate, the sign over his head and his marks.
      const his = [...[...page.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((tag) => ["data-figure-tip", "data-plate-of", "data-plate-tip"].some((x) => tag.includes(`${x}="${figure}"`))), partOf(page, "data-intent-of", f.foes[0]!), partOf(page, "data-marks-of", f.foes[0]!)];
      for (const part of his) for (const [, line] of part.matchAll(/data-tip-line="([^"]*)"/g)) for (const one of sentences(line!)) {
        read++;
        if (!own.has(one) && /(?:^|[:;,] (?:and |but )?)its?\b/i.test(one)) wrong.add(`${key}: ${one}`);
      }
    }
  }
  expect([...wrong]).toEqual([]);
  expect([[...whom].sort(), read > 150]).toEqual([["he", "she"], true]);
});

// 2026-12-20: "Starving Wolf takes 5. Starving Wolf 2 snaps back at you.", of one wolf. As asked, 2026-12-23: "A foe has
// a number only while two of his kind stand, counted from the left."
it("the log, the course's lines, each plate and each hover name every foe one way, by a number only while two of a kind stand", () => {
  const KINDS = Object.values(game.content.enemies).map((d) => d.name).sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  /** Every foe a line names, less a kind said with "a", which is one still to come. */
  const NAMED = new RegExp(`(?<!\\b(?:[Aa]n?) )\\b(?:${KINDS.join("|")})(?: \\d+)?\\b`, "g");
  const ARRIVES = new RegExp(`((?:${KINDS.join("|")})(?: \\d+)?) arrives \\(`);
  const flat = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
  const kindOf = (name: string): string => name.replace(/ \d+$/, "");
  const seen = { lines: 0, twins: 0, cameIn: 0, twinFell: 0 };
  let drew = "";
  /** The names a page gives those who stand on it, each on its plate and on its figure too, drawn as often as who stands there changes. */
  const standing = (o: DelveObs, s: DelveState | null, where: string): string[] => {
    const all = encounterOf(o.inner)?.enemies.map((e) => ({ uid: e.uid as unknown as number, name: o.foes!.find((f) => f.uid === (e.uid as unknown as number))!.name })) ?? [];
    for (const x of all) {
      const twins = all.filter((y) => kindOf(y.name) === kindOf(x.name));
      expect(x.name, where).toBe(twins.length > 1 ? `${kindOf(x.name)} ${twins.indexOf(x) + 1}` : kindOf(x.name));
      if (twins.length > 1) seen.twins++;
    }
    if (s !== null && drew !== (drew = all.map((x) => `${x.uid} ${x.name}`).join())) {
      const page = draw(s);
      for (const x of all) for (const attr of ["data-plate-of", "data-figure-tip"]) expect(words(/data-tip="([^"]*)"/.exec([...page.matchAll(/<[a-z][^>]*>/g)].find((m) => m[0].includes(`${attr}="${foeFigure(x.uid)}"`) && m[0].includes("data-tip="))?.[0] ?? "")?.[1] ?? ""), `${where}: ${attr}`).toBe(x.name);
    }
    return all.map((x) => x.name);
  };
  const play = (s0: DelveState, where: string, works: number): void => {
    let s = s0;
    for (let n = 0; n < works && s.inner.screen.screen === "encounter"; n++) {
      s = { inner: s.inner, row: rowOf(laidWhole(s.inner, obsOf(s.inner)))! };
      const before = engine.counted!(s), r = engine.step(s, KEY.work);
      if (!r.ok) throw new Error(`${where}: ${r.reason}`);
      const o = engine.counted!(r.state);
      s = r.state;
      const events = flat(r.log as unknown as readonly EventBlock[]), lines = engine.narrate(r.log, before, o);
      const came = lines.flatMap((l) => ARRIVES.exec(l)?.[1] ?? []);
      const names = new Set([...standing(before, null, where), ...came]);
      standing(o, s, where);
      seen.lines += lines.length;
      seen.cameIn += came.length;
      const fell = events.flatMap((e) => (e.e === "defeated" ? [e.enemy as unknown as number] : [])), foes = [...(before.foes ?? [])];
      if (fell.some((u) => foes.some((x) => x.uid === u && foes.some((y) => y.uid !== u && y.enemy === x.enemy)))) seen.twinFell++;
      expect(names.size, `${where}: two foes share a name`).toBe((encounterOf(before.inner)?.enemies.length ?? 0) + came.length);
      for (const l of lines) for (const m of l.matchAll(NAMED)) expect([...names], `${where}: "${l}"`).toContain(m[0]);
    }
  };
  const deck = (game.content as unknown as { readonly starterDeck: readonly string[] }).starterDeck.map((c) => ({ card: c as never, upgraded: false, tier: 1 }));
  for (const [i, c] of Object.values(game.content.cases).entries()) if (i % 6 === 0) play({ inner: encounterState(game, { caseId: c.id as CaseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 300 }, 900 + i), row: [] }, c.id, 4);
  expect(Object.entries(seen).filter(([, n]) => n === 0)).toEqual([]);
});

// Regression (2026-12-26): a piece of the King's house was "Piece of the House" on its block and "Drystone Wall" in the marks and
// in the log, which had it join her deck, go to the discard pile as it broke, and leave her deck as the fight was won.
it("a piece of the King's house has one name on its block, in the marks and in the log, and is at no time a card of hers", () => {
  const f = foeFight([{ key: "kinghouse", move: "Step", full: 400, hp: 301 }], ["pick"], { lit: true, len: 5, before: (es) => void (es.run.hp = es.run.maxHp = 900) });
  let s: DelveState = { inner: f.s, row: rowOf(f.payload)! };
  const lines: string[] = [], pages: string[] = [], text: string[] = [];
  const work = (): void => {
    const before = engine.counted!(s), r = engine.step(s, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    lines.push(...engine.narrate(r.log, before, engine.counted!(r.state)));
    s = { inner: r.state.inner, row: [] };
    if (s.inner.screen.screen !== "encounter") return;
    pages.push(...FORMS.map((form) => draw(s, form)));
    text.push(...courseLines(courseOf(engine.observe(s))!));
  };
  // The first piece breaks under the house's feet, two more stand into the next turn, and the house is felled over them.
  work();
  for (const hp of [99, 1]) {
    const free = courseOf(engine.observe(s))!.blocks.find((b) => b.free && b.stands === null)!.at;
    s = { inner: edit(s.inner, (es) => void (es.enc.enemies[0]!.hp = hp)), row: hp === 1 ? [{ uid: f.uids[0]! as unknown as number, at: free }] : [] };
    work();
  }
  const named = (all: readonly string[]): readonly boolean[] => ["Piece of the House", "Drystone Wall"].map((name) => all.some((x) => x.includes(name)));
  expect([named(lines), named(pages), named(text)]).toEqual([[true, false], [true, false], [true, false]]);
  expect(lines.filter((l) => /(?:joins|leaves) your deck|^Piece of the House.*discard/.test(l))).toEqual([]);
  expect([lines.some((l) => /^Piece of the House.* breaks/.test(l)), lines.includes("Fight won.")]).toEqual([true, true]);
  expect(new Set(pages.flatMap((page) => valuesOf(page, VALUE.deck)))).toEqual(new Set([`${Object.keys(f.s.run.deck).length}`]));
});

describe("the next notch of a bar", () => {
  // Regression (a player by hand, 2026-12-28): the King's page had "At 1365 health He closes: the next notch of his bar.", which told
  // nobody what comes there. His own words for the move, "He closes", are asked for and stay.
  it("says at what health it is, and of the King's what closing does", () => {
    for (const ask of Object.keys(NOTCHED)) {
      const next = notchNext(ask, 900, 900)!, { title, line } = notchTold(next);
      expect(title, ask).toContain(`${next.at} health`);
      expect(line, ask).toMatch(new RegExp(`^${next.who.He} ${next.does}\\b`));
    }
    expect(notchTold(notchNext("kinggold", 900, 900)!).line).toMatch(/^He closes: his number is full again/);
  });
});

describe("a Stone Hound over block 1", () => {
  // Regression (a player on Hard, 2026-12-28): a Rampart, a Brace and a Double Shift laid on block 1 changed nothing of its bite, it felled
  // her, and the turn before the page had only said that it comes there.
  it("is met by no card laid there, by a wall that stood there, and the turn before the page says so", () => {
    const over = (at: number, row: Parameters<typeof foeFight>[1]) => {
      const f = foeFight([{ key: "hound", stilled: true }], row, { hard: true });
      return { ...f, s: edit(f.s, (es, c) => { Object.values(c.foes!)[0]!.at = at; for (const e of es.enc.enemies) Object.assign(e, { intent: { ...e.intent!, hesitate: false } }); }) };
    };
    const lost = (row: Parameters<typeof foeFight>[1]) => ((f) => f.s.run.hp - press(f).next.run.hp)(over(0, row));
    const bare = lost([null]);
    expect(bare).toBeGreaterThan(0);
    expect([lost(["rampart"]), lost(["brace"]), lost(["doubleshift"])]).toEqual([bare, bare, bare]);
    expect(lost([{ stands: { kind: "rampart", health: 99 } }])).toBe(0);
    for (const form of FORMS)
      for (const at of [1, 2]) expect(draw({ inner: over(at, [null]).s, row: [] }, form).includes(NONE_BEFORE), `${form}, over block ${at + 1}`).toBe(at === 1);
  });
});
