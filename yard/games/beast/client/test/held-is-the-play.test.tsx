// What the page shows of a card before it is let go is what the play then does (KEPT.md B2, B4, B5, B7, R15): its numbers
// for every card of the pack at both faces, its signs for every thing of the pack, on a desk and on a phone.

import { describe, expect, it } from "vitest";
import type { GameState, LegalAction } from "../../../../packages/core/src/index.ts";
import { observe, step } from "../../../../packages/core/src/index.ts";
import { game as pack } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS } from "../../mechanics/cage/cards.ts";
import { cageIn } from "../../test/helpers/cage-fixture.ts";
import type { FoeFight } from "../../test/helpers/foe-fight.ts";
import { foeFight, keyBy, plain, playIn } from "../../test/helpers/foe-fight.ts";
import client from "../index.tsx";
import type { CageTurn, PlayPreview } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { turnFrom, turnOf } from "../turn.tsx";
import { FORMS, around, local, pageOf, plainly, readOf, storeAt } from "./page.tsx";

const FACES = KIND_KEYS.flatMap((k) => [0, 1].map((tier): readonly [KindKey, number] => [k, tier]));
/** Some of them, others for each thing of the pack, so that all of them come up. */
const facesAt = (i: number, n: number) => Array.from({ length: n }, (_, k) => FACES[(i * n + k) % FACES.length]!);
const turn = (s: GameState): CageTurn => turnFrom(pack, s, observe(pack, s), false)!;
type Told = Readonly<Record<string, unknown>>;
const ends = (of: PlayPreview["ends"], held: PlayPreview["ends"]): Told => Object.fromEntries((held ?? []).map((e) => [`ends ${e.payload}`, of?.find((x) => x.payload === e.payload)]));

/** What the page has of a card in the air, and the same things of the fight once it is played. */
const inTheAir = (p: PlayPreview): Told => ({
  bars: p.bars, push: p.push, short: p.door.short, pays: p.pays, block: p.block, health: p.hp, hype: p.hype, noise: p.noise, chalk: p.chalk, air: p.air,
  signs: p.signs, typed: p.typed, alone: p.alone, doorGives: p.doorGives, runs: p.runs, kept: p.kept, tramples: p.tramples, doors: p.doors, ...ends(p.ends, p.ends),
  ...Object.fromEntries(Object.entries(p.things).map(([uid, x]) => [`thing ${uid}`, [x.fright, x.push, x.panic, x.inCage]])),
});
function played(s: GameState, p: PlayPreview): Told {
  const t = turn(s), { cage } = t;
  return {
    bars: cage.bars, push: cage.push, short: cage.door.short, pays: cage.pays, block: s.screen.screen === "encounter" ? s.screen.enc.player.block : 0, health: s.run.hp, hype: cageIn(s, pack).hype, noise: cage.noise, chalk: t.chalk, air: cage.air,
    signs: t.signs, typed: t.typed, alone: t.alone, doorGives: t.doorGives, runs: t.runs, kept: t.kept, tramples: t.tramples, doors: t.doors, ...ends(t.ends, p.ends),
    // Of a stampede it shows where each stands once the cage has burst.
    ...Object.fromEntries(cage.things.map((x) => [`thing ${x.uid}`, t.tramples[String(x.uid)] === undefined ? [x.fright, x.push, x.panic, x.inCage] : (inTheAir(p) as never)[`thing ${x.uid}`]])),
  };
}

type Play = { readonly key: string; readonly card: number; readonly on: number | null; readonly pv: PlayPreview; readonly after: GameState };
/** A card that lays one back has been played before he picks which: the fight as it stands once he has. */
const picked = (s: GameState): GameState => {
  const enc = s.screen.screen === "encounter" ? s.screen.enc : null, r = enc?.pending?.choice.choice === "topdeck" ? step(pack, s, observe(pack, s).legal[0]!.action, { events: false }) : null;
  return r?.ok === true ? r.state : s;
};
/** Those of the plays that leave him in the fight with nothing else to choose. */
function plays(f: FoeFight, t: CageTurn, legal: readonly LegalAction[]): readonly Play[] {
  return legal.flatMap((l): readonly Play[] => {
    if (l.action.t !== "play") return [];
    const { card, target } = l.action as unknown as { readonly card: number; readonly target: number | null }, r = step(pack, f.s, l.action, { events: false }), after = r.ok ? picked(r.state) : null;
    if (after?.screen.screen !== "encounter" || after.screen.enc.outcome !== null || after.screen.enc.pending !== null) return [];
    const pv = t.previews[l.key as string];
    if (pv === undefined) throw new Error(`${l.key} has no preview`);
    return [{ key: l.key as string, card, on: target ?? null, pv, after }];
  });
}
const json = (x: unknown): string => JSON.stringify(x) ?? "nothing";
const lies = (name: string, { key, pv, after }: Play): readonly string[] => {
  const held = inTheAir(pv), then = played(after, pv);
  return [...new Set([...Object.keys(held), ...Object.keys(then)])].filter((k) => json(held[k]) !== json(then[k])).map((k) => `${name}, ${key}: ${k} held ${json(held[k])}, then ${json(then[k])}`.slice(0, 400));
};

describe("a card in the air", () => {
  // Bugs of 2026-12-17, 12-20 (LN675), 12-21 (LN743), 12-22 (three), 12-24 (six), 12-28 (Triple Dog Dare's noise, not told while it asks for a card).
  it("has every number the play then makes, for every card of the pack at both faces", () => {
    const soft = keyBy((nerve) => nerve < 12), hard = keyBy((nerve) => nerve > 25, soft), wrong: string[] = [];
    const rows = [[soft, hard], [{ key: soft, in: true as const, panic: 3 }, { key: hard, fright: 20 }, { key: soft, fright: 5 }]];
    let n = 0;
    const hold = (f: FoeFight, name: string): void => {
      // Each card on one of the things, the next card on the next.
      const o = observe(pack, f.s), legal = o.legal.filter((l) => l.action.t === "play" && (l.action.target === null || f.things.indexOf(Number(l.action.target)) === Number(l.action.card) % f.things.length));
      for (const p of plays(f, turnFrom(pack, f.s, { ...o, legal })!, legal)) {
        n++;
        wrong.push(...lies(name, p));
      }
    };
    // Each card in both rows, at one face in the one and at the other in the other. With the Stick of Chalk every thing is frightened
    // already as the first card lands, so what frightens whoever was left alone is seen in the row without it.
    for (const [r, row] of rows.entries()) {
      const faces = FACES.filter(([, tier], i) => (tier + (i >> 1)) % 2 === r);
      for (let i = 0; i < faces.length; i += 6) hold(foeFight(row, faces.slice(i, i + 6), { hp: 60, bars: 4, trophies: r === 1 ? ["chalk", "collector_shelf"] : [] }), json(faces.slice(i, i + 6)));
    }
    // And against every thing of the pack on Hard, loose and in the cage.
    for (const [i, d] of Object.values(pack.content.enemies).entries()) hold(foeFight([i % 2 === 0 ? d.id : { key: d.id, in: true }, "moth"], [...facesAt(i, 1), ["surprise", 0]], { bars: 6, hard: true }), d.id);
    expect(wrong.slice(0, 20), `${wrong.length} of ${n}`).toEqual([]);
    expect(n).toBeGreaterThan(FACES.length);
  });

  // Regression (2026-12-25): the cell A Hundred Days shuts counted as his dare's next door, and the page told him once it was lost by it.
  it.each([["hundred_days", "lost"], ["slam", "won"], ["duck", "open"]] as const)("with %s his dare's sign says how the card ends it: %s, and an end of the turn what that then costs or pays", (card, end) => {
    const small = { key: keyBy((nerve, push) => nerve <= 14 && push > 0), in: true } as const, dared = foeFight([small, small, keyBy((nerve) => nerve >= 25)], ["last_to_leave", card], { bars: 60, pile: [] });
    const f = playIn({ ...dared, s: plain(dared.s) }, 0), dares = (ends: PlayPreview["ends"]): unknown => ends!.map((e) => [e.payload, e.dare]);
    for (const form of FORMS) {
      const store = storeAt(f.s), sign = (): string | undefined => /data-dare-now="(\w+)"/.exec(pageOf(store, form))?.[1], open = sign();
      local(store, { t: "aim", card: Number(f.hand[1]) });
      expect([form, open, sign()]).toEqual([form, "open", end]);
    }
    if (card !== "duck") expect(dares(turnOf(f.game, f.s)!.previews[`play:${f.hand[1]}`]!.ends)).toEqual(dares(turnOf(f.game, playIn(f, 1).s)!.ends));
  });

  it("that puts out the last letter of a boss's name says under END TURN what he then loses, before it is played", () => {
    const f = foeFight(["grey"], ["surprise"], { before: ({ enc }) => void Object.assign(enc.enemies[0]!, { hp: 15, maxHp: 15 }) }), t = turnOf(f.game, f.s)!;
    const costs = (ends: PlayPreview["ends"]): unknown => ends?.map((e) => [e.payload, e.costs]), pv = t.previews[`play:${f.hand[0]}:e${f.things[0]}`]!;
    expect([costs(t.ends), pv.air?.off, costs(pv.ends)]).toEqual([[["press", expect.any(Number)]], true, costs(turnOf(f.game, playIn(f, 0, 0).s)!.ends)]);
    expect([t.ends[0]!.costs > 0, pv.ends![0]!.costs]).toEqual([true, 0]);
  });
});

/** Whether an action is no card's, or a card's that can go to this thing. */
const reaches = ({ action }: { readonly action: unknown }, uid: number): boolean => { const a = action as { readonly t: string; readonly target: number | null }; return a.t !== "play" || a.target === null || Number(a.target) === uid; };
/** The game with one thing alone that a card can go to, so a card taken up shows what it does there, as with the mouse on it. */
const pointedAt = (uid: number) => ({ ...client, engine: { ...client.engine, legal: (o: Parameters<typeof client.engine.legal>[0]) => client.engine.legal(o).filter((l) => reaches(l, uid)) } }) as typeof client;
type Mark = { readonly name: string; readonly is: string; readonly faint: boolean };
/** What is written on a page's tags and is no part of its layout, its words or its controls. */
const marks = (page: string): readonly Mark[] =>
  [...page.matchAll(/<[a-z][^>]*>/g)].flatMap(([tag]) => [...tag.matchAll(/ data-([a-z0-9-]+)="([^"]*)"/g)].map(([, name, v]) => ({ name: name!, is: `${name}=${v}`, faint: tag.includes(" data-preview=") })));
/** The words a held card puts on a thing's plate, faint: "→17". */
const onPlate = (page: string, uid: number): readonly string[] => {
  const { texts } = readOf(page), fig = thingFigure(uid);
  return texts.filter((x) => { const up = around(x.el); return up.some((e) => "data-preview" in e.attrs) && up.some((e) => [e.attrs["data-thing-line"], e.attrs["data-line-of"], e.attrs["data-plate-of"], e.attrs["data-line-in-cage"]].includes(fig)); }).map((x) => (x.text === "→" ? x.text : `${x.text};`)).join("").replaceAll(" ", "").split(/(?=→)|;/);
};
/** The signs over a thing's head, each its glyph, its number and how often; not the Grey Man's price, which is this card's while one is held and the next one's after it (grey-man). */
const over = (page: string, uid: number): string => (page.split(`data-intent-of="${thingFigure(uid)}"`)[1] ?? "").split(/data-intent-of=|data-line-of=/)[0]!.split(" data-chip-glyph=").slice(1).map((c) => [/^"([a-zA-Z]+)"/.exec(c)?.[1], /data-chip-n="(\d+)"/.exec(c)?.[1], /data-chip-times="(\d+)"/.exec(c)?.[1]].join(" ")).filter((c) => !c.startsWith("takes")).join();
/** What the cage pays, as it is lit or as a held card rings it. */
const rungs = (page: string, how: string): string => [...page.replace(/<title>[^<]*<\/title>/g, "").matchAll(/<span data-rung="(\d+)"([^>]*)>(.*?)(?=<span data-rung|<\/div>)/g)].filter((x) => x[2]!.includes(how)).map((x) => `${x[1]} pays ${x[3]!.replace(/<[^>]*>/g, "")}`).join();

/** What is no sign: words behind one, a control's own thing, and what END TURN says (end-is-the-press). */
const NO_SIGN = /^(tip.*|preview|thing|costs|door-breaks|panic-run|to-burst)$/;

describe("the page with a card in the air", () => {
  // Bugs of 2026-12-21 (LN746), 12-22 (five), 12-23, 12-24 (nine).
  it("shows on every thing of the pack, on a desk and on a phone, what then stands there, and no sign that does not come", () => {
    const wrong: string[] = [], met = new Set<string>(), lit = new Set<string>();
    for (const [i, d] of Object.values(pack.content.enemies).entries()) for (const form of i % 4 === 0 ? FORMS : ["desk"] as const) {
      // SCP-1661 takes of the bars a card puts up, so he holds one that does.
      const hand = form === "desk" ? (["surprise", d.id.endsWith("_scrap") ? "put_up_bars" : (["duck", "put_up_bars", "duck", "hello"] as const)[i % 4]!] as const).map((k) => [k, 0] as const) : facesAt(i, 4);
      // Cards beside them: SCP-3125 takes one for each that is played, and Red Right Hand's net holds what is past four.
      const more = Array.from({ length: d.id === "beast_a2_security" ? 3 : 2 }, () => "duck" as const);
      const f = foeFight([{ key: d.id, fright: Math.max(0, d.hp - 3) }, "moth"], [...hand, ...more], { bars: 6 }), first = Number(f.things[0]);
      const store = storeAt(f.s, pointedAt(first)), unpointed = form === "phone" ? storeAt(f.s) : null, t = (store.obs() as unknown as { readonly turn: CageTurn }).turn;
      const drawn = (from: typeof store, card: number): string => {
        local(from, { t: "aim", card });
        const page = pageOf(from, form);
        local(from, { t: "drop" });
        return page;
      };
      for (const p of plays(f, t, observe(pack, f.s).legal.filter((l) => reaches(l, first)))) if (p.card < Number(f.hand[hand.length])) {
        const lie = (what: string, held: unknown, then: unknown): void => void (json(held) !== json(then) && wrong.push(`${d.id} on a ${form}, ${hand[f.hand.findIndex((u) => Number(u) === p.card)]!.join("+")}: ${what} ${json(held)}, then ${json(then)}`));
        const after = storeAt(p.after, plainly), held = drawn(store, p.card), then = pageOf(after, form), H = marks(held), A = marks(then), now = (after.obs() as unknown as { readonly turn: CageTurn }).turn, was = new Map(t.cage.things.map((x) => [x.uid, x]));
        // Who runs in: the way they go, and on a desk the mark on each of their plates.
        const ran = now.cage.things.filter((x) => x.inCage && was.get(x.uid)?.inCage === false).map((x) => thingFigure(x.uid)).sort();
        lie("goes in", Number(H.find((m) => m.name === "goes")?.is.split("=")[1] ?? 0), ran.length);
        if (form === "desk") lie("runs in", [...new Set(H.filter((m) => m.name === "runs-in").map((m) => m.is.split("=")[1]))].sort(), ran);
        for (const x of now.cage.things) {
          const old = was.get(x.uid), fright = t.tramples[String(x.uid)] ?? x.fright;
          if (old === undefined || p.pv.things[String(x.uid)]?.atLeast === true) continue;
          if (old.fright !== x.fright) lie(`${x.uid}'s Fright of ${fright}`, onPlate(held, x.uid).includes(`→${fright}`), true);
          // A finger has no place to point from: each thing shows what a tap there would do.
          if (unpointed !== null && x.uid === p.on && old.fright !== x.fright) lie(`${x.uid}'s Fright of ${fright} before a tap`, onPlate(drawn(unpointed, p.card), x.uid).includes(`→${fright}`), true);
          if (old.inCage === x.inCage) lie(`${x.uid}'s next move`, over(held, x.uid), over(then, x.uid));
        }
        lie("the cage pays", rungs(held, "data-preview") || rungs(held, "data-lit"), rungs(then, "data-lit"));
        const faint = H.filter((m) => m.faint && !NO_SIGN.test(m.name)), stood = new Set(H.map((m) => m.is)), stands = new Set(A.map((m) => m.is));
        for (const m of faint) {
          met.add(m.name);
          if (form === "desk") lit.add(m.name === "sign" ? m.is : m.name);
        }
        // What it lights either stands there afterwards or is done as the card plays.
        if (p.pv.does.length + p.pv.runsIn.length === 0 && p.pv.moves === undefined && p.pv.bonus === undefined) lie("signs", faint.filter((m) => !stands.has(m.is)).map((m) => m.is), []);
        // But for a sign on one who has just come, and where it is quiet now that the quiet one has changed sides.
        lie("new signs", A.filter((m) => met.has(m.name) && !stood.has(m.is) && m.name !== "hushed" && !(m.name === "sign-on" && !was.has(Number(/\d+/.exec(m.is)?.[0])))).map((m) => m.is), []);
      }
    }
    expect(wrong.slice(0, 20), String(wrong.length)).toEqual([]);
    // Each of these is there before the card is let go, for the thing it is about.
    expect("aim-over barks-n barks-on blank blanks blanks-of burns burns-n cap comes-back comes-in cut due due-of eats fingers-would gets-out goes hush hushed offer-cards offer-fan pops rolls rolls-to rung runs-after runs-in short-then sign-on sign=draw sign=into sign=prize sign=quiet sign=runs sign=scare sign=waits sign=winds stays-open stripped too-new".split(" ").filter((x) => !lit.has(x)), "signs no card lit").toEqual([]);
  });
});
