// The proofs of what a newcomer asks in the first evening, by a question's id (wiki/questions.ts): fights of the pack through
// the game's real `step` (test/helpers/water.ts), runs between fights through it too (test/helpers/run.ts), and, for what is
// the page's and no rule's (a card in Maren's arms, an order kept, UNDO), the client's own engine. test/helpers/proof.ts says
// what a proof is, and test/wiki-questions.test.ts plays them all.

import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalAction, legalActions, step } from "../../../../packages/core/src/index.ts";
import { NAMED_CARDS } from "../../content/cards.ts";
import { FIGHT_SPECS } from "../../content/fights.ts";
import type { FightKey } from "../../content/foes.ts";
import { HUNTER_SPECS } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { SLICE_KEEPSAKES } from "../../content/keepsakes.ts";
import { FIGHTS, STOP } from "../../content/keys.ts";
import { ahead } from "../../mechanics/fall/ahead.ts";
import { shownStrikes } from "../../mechanics/fall/block.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { byHand, deckView, goneOn } from "../../mechanics/fall/home.ts";
import { fallTuning } from "../../mechanics/fall/tuning.ts";
import type { FallView } from "../../mechanics/fall/observe.ts";
import { fallView } from "../../mechanics/fall/observe.ts";
import type { FallPayload, Order } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";
import { DROPS, FEEDS, FREES, NEEDS } from "../../wiki/questions.ts";
import { nextFight, packWith } from "../helpers/fight.ts";
import type { Proofs } from "../helpers/proof.ts";
import { refused } from "../helpers/proof.ts";
import { down, fresh, id, offered, plain, runOf, take, taking, uidOf } from "../helpers/run.ts";
import type { Given } from "../helpers/water.ts";
import { Water } from "../helpers/water.ts";

const t = fallTuning(game);
const eco = game.content.economy;
/** What the water's own hunters strike for, with Through: `lone` on turn 2 (its strike of turn 3 is heavy, and has none), `twice` on turn 2 and twice on turn 3. */
const LIGHT = 4;
/** So many of one card. */
const many = (key: string, n: number): string[] => Array<string>(n).fill(key);
/** Mana of these colours and no other. */
const mana = (w: Water, has: Partial<Water["s"]["mana"]>): Water => (Object.assign(w.s.mana, { glow: 0, drift: 0, heat: 0, any: 0, ...has }), w);
/** The hunter's strikes of this turn as they land, in the order they come; its kin's are not among them. */
const strikes = (w: Water): readonly number[] => shownStrikes(w.es).flatMap((x) => (typeof x.ref === "string" ? [x.amount] : []));
const screen = (w: Water): string => w.state.screen.screen;
/** What Maren loses in this turn alone. */
const costs = (w: Water, orders: Parameters<Water["end"]>[0] = []): number => ((was) => w.end(orders).hurt - was)(w.hurt);

// ---- between the fights ------------------------------------------------------------------------------------------------

const SETTING = `setting:${FALL}`;
/** A run played by hand, which is asked who stays home. */
const hers = (s: GameState): GameState => ({ ...s, run: byHand(s.run) });
const onBoard = (s: GameState): GameState => ({ ...s, screen: { screen: "board" } });
const can = (s: GameState, key: string): boolean => legalAction(game, s, key) !== null;
const asked = (s: GameState): string[] => deckView(game, s.run, runOf(s)).asks.map((a) => s.run.deck[a.uid as never]!["card"] as string).sort();
const stands = (s: GameState): number => Object.values(plain(s)).reduce((a, b) => a + b, 0);
/** The run on this kind of stop, the last of the act's or the first of its kind, with this much health. */
function standing(kind: "boss" | "rest", hp: number): GameState {
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const stop = kind === "boss" ? map.stops.at(-1)! : map.stops.find((x) => x.kind === STOP.rest)!;
  s.run = { ...s.run, hp, day: stop.row + 1, map: { ...map, at: stop.id } };
  return onBoard(s);
}
/** The next fight of the run a won fight leaves. */
function after(w: Water, key: FightKey): Water {
  expect(screen(w)).toBe("reward");
  return Object.assign(Object.create(Water.prototype) as Water, w, { state: nextFight(w.game, w.state, idOf(key)) });
}

// ---- the page ----------------------------------------------------------------------------------------------------------

// The client's modules, by what is asked of them here: their own types need the DOM's and JSX, which the pack's project has not.
type PageState = { readonly inner: GameState; readonly draft: FallPayload | null };
type PageObs = {
  readonly screen: { readonly mech?: { readonly fall: FallView } };
  readonly turn: null | { readonly choices: Readonly<Record<number, readonly { readonly order: Omit<Order, "follower">; readonly key: string | null }[]>>; readonly end: { readonly key: string }; readonly outcome: { readonly after: { readonly hp: number } } | null };
};
type PageStep = { readonly ok: true; readonly state: PageState; readonly action: unknown; readonly log: unknown } | { readonly ok: false; readonly reason: string };
type InkCard = { readonly card: number; readonly colour?: "glow" | "drift" | "heat" };
type PageEngine = {
  readonly step: (s: PageState, key: string) => PageStep;
  readonly observe: (s: PageState) => PageObs;
  readonly shown: (log: unknown, before: PageObs, after: PageObs) => unknown;
  readonly pack: { readonly enter: (s: GameState) => PageState };
  readonly profiles: { readonly fresh: unknown };
};
type Local = { readonly arms: readonly InkCard[] };
type Session = { readonly act: (key: string) => { readonly ok: boolean }; readonly undo: () => boolean; readonly undoDepth: () => number; readonly obs: () => PageObs };
type Page = {
  readonly engine: PageEngine;
  readonly slice: { readonly init: () => Local; readonly onStep: (c: object, l: Local) => Local };
  /** The ink that the cards in Maren's arms make, null while they want one more or a colour. */
  readonly inkOf: (fall: FallView, arms: readonly InkCard[]) => string | null;
  readonly session: (state: PageState) => Session;
  readonly settles: (step: { readonly undoable: boolean; readonly act: boolean }, difficulty: Difficulty) => boolean;
};
let loaded: Promise<Page> | undefined;
const module = async (file: string): Promise<Record<string, never>> => (await import(/* @vite-ignore */ fileURLToPath(new URL(`../../${file}`, import.meta.url)))) as Record<string, never>;
/** The client, loaded once: it takes seconds. */
const page = (): Promise<Page> =>
  (loaded ??= (async () => {
    const [{ engine }, { slice }, { inkOf }, { Session: Kept }, { settles }] = (await Promise.all(["client/engine.tsx", "client/slice.tsx", "client/play.ts", "../../packages/shell/src/session/session.ts", "../../packages/shell/src/session/way.ts"].map(module))) as unknown as readonly [Pick<Page, "engine">, Pick<Page, "slice">, Pick<Page, "inkOf">, { readonly Session: new (g: object, s: PageState, init: object) => Session }, Pick<Page, "settles">];
    return { engine, slice, inkOf, settles, session: (s) => new Kept({ id: "pelagic", engine, ns: { game: "pelagic" } }, s, { mode: "fixture", store: null, profile: engine.profiles.fresh }) };
  })());
/** A fight of the pack as the page holds it, everyone waiting. */
const opened = (p: Page, given: Given & { readonly hunt: FightKey }): { readonly w: Water; readonly s: PageState } => {
  const w = new Water(given, packWith());
  return { w, s: p.engine.pack.enter(w.state) };
};
const pressed = (p: Page, s: PageState, key: string): PageState => {
  const r = p.engine.step(s, key);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
/** The page's key that gives this follower this order. */
const orderKey = (p: Page, s: PageState, follower: number, kind: Order["kind"], guards?: Order["guards"]): string => {
  const key = p.engine.observe(s).turn!.choices[follower]!.find((c) => c.order.kind === kind && c.order.guards === guards)?.key;
  if (key == null) throw new Error(`the page offers no ${kind} ${guards ?? ""} to ${follower}`);
  return key;
};
const endKey = (p: Page, s: PageState): string => p.engine.observe(s).turn!.end.key;
const orderIn = (s: PageState, follower: number): string => {
  const o = s.draft!.orders.find((x) => x.follower === follower);
  return o === undefined ? "w" : `${o.kind}${o.guards === undefined ? "" : `>${o.guards}`}`;
};

/** Whether a fight, its hunter with health for all of these turns and Maren healed each turn, hits, sinks or takes one of three that only wait. */
function reached(key: FightKey, turns: number): boolean {
  const w = new Water({ hunt: key, first: "set", floor: ["wreckfish", "rockfish", "grouper"], health: 999, deck: many("nip", 40) });
  for (let i = 0; i < turns && screen(w) === "encounter"; i++) {
    w.state.run.hp = w.state.run.maxHp;
    w.end();
    if (screen(w) === "encounter" && (w.s.followers.length < 3 || w.s.followers.some((f) => f.damage > 0 || f.stung > 0 || (f.holes ?? 0) > 0))) return true;
  }
  return false;
}

export const PROOFS: Proofs = {
  // ---- the ink
  "ink-waits": {
    says: "fact",
    plays: [
      [{ hand: ["krill"] }, (w) => w.ink("krill"), { spent: ["krill"], also: (w) => expect(w.mark("hunter", "dazzled")).toBe(1) }],
      [{ hand: ["krill", "nip", "scraps"] }, refused((w) => w.ink("krill").end().ink("nip:h")), {}],
      [{ hand: ["krill", "nip", "scraps"], deck: [] }, (w) => w.ink("krill").end().ink("nip:h", "scraps:h"), { dealt: 2 * t.ink.hunter }],
    ],
    run: async () => {
      const p = await page();
      const { w } = opened(p, { hunt: "a1-first-fangs", hand: ["krill", "nip", "scraps"] });
      w.ink("krill").end();
      const { fall } = p.engine.observe(p.engine.pack.enter(w.state)).screen.mech!;
      const [a, b] = fall.hand.map((h) => h.card) as [number, number];
      expect(fall.ink.takes).toBe(2);
      expect(p.inkOf(fall, [{ card: a, colour: "heat" }])).toBeNull();
      expect(p.inkOf(fall, [{ card: a, colour: "heat" }, { card: b, colour: "heat" }])).toBe(`mech:${FALL}:ink:c${a}h.c${b}h`);
    },
  },
  "ink-cheaper": {
    says: "yes",
    plays: [
      [{ hand: ["krill", "nip", "scraps", "moray", "goatfish", "settle"] }, refused((w) => w.ink("krill").end().ink("nip:g", "scraps:g").end().ink("moray", "goatfish")), {}],
      [{ hand: ["krill", "nip", "scraps", "moray", "goatfish", "undertow"] }, (w) => w.ink("krill").end().ink("nip:g", "scraps:g").end().ink("moray", "goatfish", "undertow:g"), {}],
      [{ hand: ["krill", "nip", "scraps", "moray"], floor: ["vampire-squid+"] }, (w) => w.ink("krill").end().ink("moray").end().ink("nip:g", "scraps:g"), {}],
    ],
    run: () => {
      const takes = (x: Water): number => fallView(x.es, x.s).ink.takes;
      const w = new Water({ hunt: "a1-first-fangs", hand: ["krill", "nip", "scraps"], floor: ["wreckfish"], health: 4 });
      expect(takes(w)).toBe(1);
      expect(takes(w.ink("krill").end())).toBe(2);
      expect(takes(w.ink("nip:g", "scraps:g").end())).toBe(3);
      const then = after(w.end([["wreckfish", "s"]]), "a1-long");
      expect(takes(then)).toBe(1);
      // Nothing else in the pack makes one cheaper.
      const fewer = [...Object.entries(NAMED_CARDS).flatMap(([key, { data }]) => data.faces.flatMap((f, tier) => (f.rule.some((r) => r.includes("ink_less")) ? [`${key}${"+".repeat(tier)}`] : []))), ...Object.entries(SLICE_KEEPSAKES).flatMap(([key, k]) => (JSON.stringify(k.data).includes("ink_less") ? [key] : []))];
      expect(fewer).toEqual(["vampire-squid+"]);
    },
  },
  "ink-half": {
    says: "no",
    plays: [[{ hand: ["krill", "nip", "scraps"], deck: [] }, (w) => { w.ink("krill").end().end(); expect(w.hand).toEqual(expect.arrayContaining(["nip", "scraps"])); refused((x) => x.ink("nip:h"))(w); w.ink("nip:h", "scraps:h"); }, { dealt: 2 * t.ink.hunter }]],
    run: async () => {
      const p = await page();
      const { w } = opened(p, { hunt: "a1-first-fangs", hand: ["krill", "nip", "scraps", "undertow"], floor: ["wreckfish"] });
      const s = p.engine.pack.enter(w.ink("krill").end().state);
      const before = p.engine.observe(s);
      const given = before.screen.mech!.fall.hand[0]!.card;
      const arms = (key: string): readonly InkCard[] => {
        const r = p.engine.step(s, key);
        if (!r.ok) throw new Error(r.reason);
        const then = p.engine.observe(r.state);
        expect(then.screen.mech!.fall.hand.map((h) => h.card)).toContain(given);
        return p.slice.onStep({ before, after: then, action: r.action, shown: p.engine.shown(r.log, before, then) }, { ...p.slice.init(), arms: [{ card: given, colour: "heat" }] }).arms;
      };
      // Through a play it stays in her arms; the end of the turn sends it home.
      const another = before.screen.mech!.fall.hand.at(-1)!.card;
      expect([w.hand.length > 1, given === another]).toEqual([true, false]);
      expect(arms(orderKey(p, s, w.follower("wreckfish").id, "s"))).toHaveLength(1);
      expect(arms(endKey(p, s))).toEqual([]);
    },
  },
  "ink-recolour": {
    says: "yes",
    plays: [
      [{ hand: ["nip"] }, (w) => w.ink("nip:g"), { dealt: 0, also: (w) => expect(w.mark("hunter", "dazzled")).toBe(1) }],
      [{ hand: ["nip"] }, (w) => w.ink("nip:h"), { dealt: t.ink.hunter, also: (w) => expect(w.mark("hunter", "dazzled")).toBe(0) }],
      [{ hand: ["nip"] }, refused((w) => w.ink("nip")), {}],
    ],
    run: async () => {
      const p = await page();
      const { w } = opened(p, { hunt: "a1-first-fangs", hard: true, hand: ["krill", "nip", "scraps"] });
      const s = p.engine.pack.enter(w.ink("krill").end().state);
      const { fall } = p.engine.observe(s).screen.mech!;
      const [a, b] = [uidIn(w, "nip"), uidIn(w, "scraps")];
      // Let go on Maren herself it waits for a colour; one that has one takes another as long as the ink wants a card.
      expect(p.inkOf(fall, [{ card: a }, { card: b, colour: "heat" }])).toBeNull();
      expect(p.inkOf(fall, [{ card: a, colour: "glow" }])).toBeNull();
      const key = p.inkOf(fall, [{ card: a, colour: "heat" }, { card: b, colour: "heat" }])!;
      const session = p.session(s);
      const hunter = (): number => session.obs().screen.mech!.fall.hunter!.dazzled;
      expect(session.act(key).ok).toBe(true);
      expect([hunter(), session.undo(), session.obs().screen.mech!.fall.ink.done]).toEqual([0, true, false]);
    },
  },
  "ghost-gone": {
    says: "fact",
    plays: [
      [{ floor: many("moray", t.floor - 1), hand: ["krill", "grouper", "undertow"] }, (w) => w.ink("krill").end().ink("grouper", "undertow:d"), { floor: [...many("moray 3/2", t.floor - 1), `ghost 0/${t.ink.ghost}`] }],
      [{ floor: many("moray", t.floor - 2), hand: ["krill", "grouper", "undertow"] }, (w) => w.ink("krill").end().ink("grouper", "undertow:d"), { floor: [...many("moray 3/2", t.floor - 2), ...many(`ghost 0/${t.ink.ghost}`, 2)] }],
      [{ floor: ["fry", ...many("moray", t.floor - 1)], hand: ["grouper"] }, (w) => w.ink("grouper"), { floor: [...many("moray 3/2", t.floor - 1), `ghost 0/${t.ink.ghost}`] }],
      [{ floor: ["fry^1", ...many("moray", t.floor - 1)], hand: ["grouper"] }, (w) => w.ink("grouper"), { floor: ["fry 2/2", ...many("moray 3/2", t.floor - 1)] }],
    ],
  },
  "ghost-lasts": {
    says: "fact",
    plays: [
      [{ hand: ["grouper"] }, (w) => w.ink("grouper").end().end().end(), { floor: [`ghost 0/${t.ink.ghost}`] }],
      // The Barracudinas bite for 1, then for 2: it guards both turns.
      [{ hunt: "a1-barracudinas", hand: ["grouper"] }, (w) => { w.ink("grouper"); const [one] = strikes(w); const all = strikes(w).reduce((a, b) => a + b, 0); expect(costs(w, [["ghost", "g>h"]])).toBe(all - one!); const [two] = strikes(w); const next = strikes(w).reduce((a, b) => a + b, 0); expect(costs(w, [["ghost", "g>h"]])).toBe(next - two!); }, { floor: [`ghost 0/${t.ink.ghost}`] }],
      [{ hand: ["grouper"] }, (w) => w.ink("grouper").end([["ghost", "g>h"]]), { floor: [], hurt: 0 }],
    ],
  },
  // ---- sources, mana, the hand
  "source-fewer": {
    says: "no",
    run: () => {
      const s = onBoard(fresh(game));
      expect(stands(s)).toBe(t.sources.few);
      // None of them is offered to stay at home, with cards to spare too.
      const more = onBoard(taking(game, hers(s), ["krill"]));
      const plainUids = Object.values(more.run.deck).filter((c) => (c.card as string).startsWith("source_")).map((c) => c.uid);
      expect(plainUids.some((uid) => can(more, `${SETTING}:home:${uid}`))).toBe(false);
      const twelve = taking(game, hers(s), many("krill", t.sources.from - down(game, s).length));
      expect([down(game, twelve).length, stands(twelve)]).toEqual([t.sources.from, t.sources.more]);
      const special = taking(game, hers(s), ["reef-edge"]);
      expect(stands(special) + 1).toBe(t.sources.few);
    },
  },
  "source-new-colour": {
    says: "fact",
    run: () => {
      const s = onBoard(fresh(game));
      const red = taking(game, hers(s), ["vent-shrimp"]);
      expect(plain(s).heat).toBe(0);
      expect(plain(red).heat).toBeGreaterThan(0);
      expect(stands(red)).toBe(stands(s));
    },
  },
  "mana-colour": {
    says: "fact",
    plays: [
      [{ hand: ["moray"] }, refused((w) => mana(w, { drift: 3 }).cast("moray")), {}],
      [{ hand: ["moray"] }, (w) => mana(w, { glow: 1, drift: 2 }).cast("moray"), { floor: ["moray 3/2"], also: (w) => expect(w.s.mana).toEqual({ glow: 0, drift: 0, heat: 0, any: 0 }) }],
      [{ hand: ["moray"] }, refused((w) => mana(w, { glow: 1, drift: 1 }).cast("moray")), {}],
    ],
  },
  "numb-both": {
    says: "no",
    plays: [
      [{ hand: ["numb"] }, refused((w) => mana(w, { glow: 2 }).cast("numb", { at: "hunter" })), {}],
      [{ hand: ["numb"] }, refused((w) => mana(w, { heat: 2 }).cast("numb", { at: "hunter" })), {}],
      [{ hand: ["numb"] }, (w) => mana(w, { glow: 1, heat: 1 }).cast("numb", { at: "hunter" }), { spent: ["numb"] }],
    ],
  },
  "hand-kept": {
    says: "yes",
    run: () => {
      const kept = (act: 1 | 3, held: number): { readonly hand: number; readonly there: boolean } => {
        const w = new Water({ hunt: "a1-first-fangs", hand: ["krill", ...many("nip", held - 1)], deck: many("scraps", 9) });
        w.state.run.act = act;
        w.end();
        return { hand: w.hand.length, there: w.hand.includes("krill") };
      };
      expect(kept(1, 2)).toEqual({ hand: 2 + t.draw.perTurn, there: true });
      expect(kept(1, t.hand.limit + 2).hand).toBe(t.hand.limit + t.draw.perTurn);
      expect(kept(3, t.hand.limit + 2).hand).toBe(t.hand.late + t.draw.perTurn);
    },
  },
  // ---- followers
  "sunk-card": {
    says: "no",
    plays: [
      [{ floor: ["grouper"], deck: many("nip", 8) }, (w) => w.end([["grouper", "g>h"]]), { floor: [], spent: ["grouper"] }],
      [{ floor: ["grouper"], deck: [] }, (w) => { w.end([["grouper", "g>h"]]); }, { hand: ["grouper"] }],
    ],
    run: () => {
      // Sunk in the fight that is won: Let Go hits the hunter for his 2, and the Wreckfish ends it.
      const w = new Water({ hunt: "a1-first-fangs", floor: ["wreckfish", "grouper"], hand: ["let-go"], health: 6 }).cast("let-go", { name: ["grouper"] });
      expect(w.spent).toContain("grouper");
      const then = after(w.end([["wreckfish", "s"]]), "a1-long");
      expect([...then.deck, ...then.hand]).toContain("grouper");
    },
  },
  "floor-next-fight": {
    says: "no",
    run: () => {
      const w = new Water({ hunt: "a1-first-fangs", floor: ["wreckfish^3", "krill"], health: 7 }).end([["wreckfish", "s"]]);
      const then = after(w, "a1-long");
      expect(then.floor).toEqual([]);
      expect([...then.deck, ...then.hand]).toEqual(expect.arrayContaining(["wreckfish", "krill"]));
      // Cast again it has the body printed on it.
      const { piles } = then.es.enc;
      const uid = uidOf(then.state, "wreckfish");
      piles.unseen = piles.unseen.filter((u) => u !== uid);
      piles.window = piles.window.filter((u) => u !== uid);
      if (!piles.hand.some((h) => h.uid === uid)) piles.hand.push({ ...piles.hand[0]!, uid });
      mana(then, { any: 9 }).cast("wreckfish");
      expect(then.floor).toEqual(["wreckfish 4/4"]);
      // A keepsake that says so keeps some of it: half, with the Whale Tooth.
      const kept = after(new Water({ hunt: "a1-first-fangs", floor: ["wreckfish^4"], keepsakes: ["whale-tooth"], health: 8 }).end([["wreckfish", "s"]]), "a1-long");
      expect(runOf(kept.state).next?.[String(uidOf(kept.state, "wreckfish"))] ?? 0).toBe(2);
    },
  },
  "orders-kept": {
    says: "no",
    run: async () => {
      const p = await page();
      const { w, s } = opened(p, { hunt: "a1-first-fangs", floor: ["wreckfish", "goatfish", "rockfish^5", "grouper^12"], food: 2, health: 400 });
      const of = (k: string): number => w.follower(k).id;
      let at = s;
      // Four ways to spend the turn; the hunter bites for 5 now, and next turn for 8 and 5.
      for (const [k, kind, guards] of [["wreckfish", "s"], ["goatfish", "e"], ["rockfish", "g", "h"]] as const) at = pressed(p, at, orderKey(p, at, of(k), kind, guards));
      const next = pressed(p, at, endKey(p, at));
      expect(orderIn(next, of("wreckfish"))).toBe("s");
      expect(orderIn(next, of("goatfish")), "no food is left").toBe("w");
      expect(orderIn(next, of("rockfish")), "it would sink there").toBe("w");
      expect(orderIn(next, of("grouper"))).toBe("w");
      const guard = pressed(p, s, orderKey(p, s, of("grouper"), "g", "h"));
      expect(orderIn(pressed(p, guard, endKey(p, guard)), of("grouper")), "one that lives stays a guard").toBe("g>h");
      // The Snake Mackerel dives every other turn: there is no strike to guard.
      const dives = opened(p, { hunt: "a1-mackerel", floor: ["grouper^12"] });
      const stays = pressed(p, dives.s, orderKey(p, dives.s, dives.w.follower("grouper").id, "g", "h"));
      expect(orderIn(pressed(p, stays, endKey(p, stays)), dives.w.follower("grouper").id)).toBe("w");
    },
  },
  "rockfish-pricks": {
    says: "yes",
    plays: [
      [{ floor: ["rockfish^4"] }, (w) => w.end([["rockfish", "g>h"]]), { dealt: 1, floor: ["rockfish 6/6"] }],
      [{ floor: ["rockfish"] }, (w) => w.end([["rockfish", "g>h"]]), { dealt: 1, floor: [] }],
      [{ floor: ["grouper"] }, (w) => w.end([["grouper", "g>h"]]), { dealt: 0, floor: [] }],
    ],
  },
  "young-meals": {
    says: "no",
    plays: [
      [{ hand: ["wreckfish"], food: NEEDS }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]), { floor: ["wreckfish 1/1"], food: NEEDS - t.eat }],
      [{ hand: ["wreckfish"], food: NEEDS }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end().end([["wreckfish", "e"]]), { floor: ["wreckfish 4/4"] }],
    ],
    run: () => expect([NEEDS > t.eat, NEEDS <= 2 * t.eat]).toEqual([true, true]),
  },
  "wreckfish-feeds": {
    says: "yes",
    plays: [
      [{ hand: ["wreckfish"], floor: ["grouper"], food: NEEDS }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end([["wreckfish", "e"], ["grouper", "e"]]), { floor: [`grouper ${2 + DROPS}/${3 + DROPS}`, "wreckfish 4/4"], food: 0 }],
      // Sent first, the other one eats what the young one needed.
      [{ hand: ["wreckfish"], floor: ["grouper"], food: NEEDS }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]).end([["grouper", "e"], ["wreckfish", "e"]]), { floor: ["grouper 3/4", "wreckfish 1/1"], food: 0 }],
    ],
  },
  "nip-food": {
    says: "fact",
    plays: [
      [{ hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { kin: [], food: 2 + 1 }],
      [{ hand: ["nip", "nip"], kin: ["kin-thread-1"] }, (w) => { expect(w.kin).toEqual(["kin-thread-1 1/3"]); w.cast("nip", { at: "kin-thread-1" }).cast("nip", { at: "kin-thread-1" }); }, { kin: [], food: t.deathMost + 1 }],
      [{ hand: ["nip"], kin: ["kin-thread-1"] }, (w) => w.ink("nip:h"), { kin: [], food: t.deathMost }],
      // One printed with 4 toughness leaves no more than one with 3.
      [{ hand: ["nip", "nip", "nip", "nip"], kin: ["kin-isopod-1"] }, (w) => { for (let i = 0; i < 4; i++) w.cast("nip", { at: "kin-isopod-1" }); }, { kin: [], food: t.deathMost + 1 }],
    ],
  },
  "bosun-before": {
    says: "no",
    plays: [
      [{ hand: ["scraps", "nip", "grouper"] }, (w) => w.cast("scraps").cast("nip", { at: "hunter" }).cast("grouper"), { floor: ["grouper 2/3"] }],
      [{ hand: ["scraps", "nip", "grouper"] }, (w) => w.cast("scraps").cast("grouper").cast("nip", { at: "hunter" }), { floor: ["grouper 3/3"] }],
      [{ hand: ["scraps", "nip", "grouper"] }, (w) => w.cast("grouper").cast("scraps").cast("nip", { at: "hunter" }).end(), { floor: ["grouper 2/3"] }],
    ],
  },
  "barreleye-when": {
    says: "yes",
    plays: [
      [{ floor: ["barreleye", "grouper"], hand: [], deck: ["krill", "nip", "scraps", "moray"] }, (w) => { w.take({ t: "endTurn", payload: `${w.follower("barreleye").id}:s,${w.follower("grouper").id}:s` }); }, { hand: ["krill", "nip", "scraps"], also: (w) => expect(w.es.enc.turn).toBe(3) }],
      [{ floor: ["barreleye", "grouper"], hand: [], deck: ["krill", "nip", "scraps", "moray"] }, (w) => w.end([["grouper", "s"]]), { hand: ["krill", "nip"] }],
      [{ floor: ["barreleye", "grouper"], hand: ["punch", "punch"], deck: ["krill", "nip", "scraps", "moray"] }, (w) => w.cast("punch", { name: ["grouper"] }).cast("punch", { name: ["grouper"] }).cast("krill"), { floor: ["barreleye 2/3", "grouper 6/5", "krill 1/1"] }],
    ],
  },
  // ---- the hunt
  "waiting-safe": {
    says: "no",
    run: () => {
      const act1 = FIGHTS.filter((f) => f.act === 1);
      expect(act1.filter((f) => reached(f.key, 9)).map((f) => f.key)).toEqual([]);
      // Whoever does later says so: with a Beckon, or in its own rule.
      const later = FIGHTS.filter((f) => f.act > 1 && f.undrawn !== true && reached(f.key, 6));
      expect(later.length).toBeGreaterThan(0);
      for (const f of later) {
        const { own, turns, frenzy } = HUNTER_SPECS[f.key]!;
        const beckons = [...turns, ...frenzy].flat().some((m) => m.does === "strike" && m.flags.includes("beckon"));
        expect(beckons || /your (?:smallest|biggest)|smallest/i.test(own?.says ?? ""), `${f.key}: ${own?.says}`).toBe(true);
      }
      // One that guards is hit.
      expect(new Water({ floor: ["wreckfish"] }).end([["wreckfish", "g>h"]]).floor).toEqual([]);
    },
  },
  "through-lost": {
    says: "fact",
    plays: [
      [{ floor: ["fry"] }, (w) => { expect(shownStrikes(w.es)[0]!.flags).toContain("through"); w.end([["fry", "g>h"]]); }, { hurt: LIGHT - 1 - t.through[0]! }],
      [{ floor: ["rockfish^1"] }, (w) => w.end([["rockfish", "g>h"]]), { hurt: LIGHT - 3 - t.through[0]! }],
      [{ floor: ["fry"] }, (w) => { w.end(); expect(shownStrikes(w.es)[0]!.flags).not.toContain("through"); expect(costs(w, [["fry", "g>h"]])).toBe(0); }, {}],
    ],
  },
  "kin-left": {
    says: "no",
    run: () => {
      const w = new Water({ hunt: "a1-first-stragglers", floor: ["wreckfish", "moray"], health: 3 });
      expect(w.kin.length).toBeGreaterThan(0);
      w.end([["wreckfish", "s"], ["moray", "s"]]);
      expect([screen(w), w.state.run.lastEncounter?.result]).toEqual(["reward", "victory"]);
      // The kin sunk and the hunter not: the fight goes on.
      const u = new Water({ hunt: "a1-first-stragglers", hand: many("nip", 3) });
      while (u.kin.length > 0) u.cast("nip", { at: "kin-squid-1" });
      expect(screen(u.end())).toBe("encounter");
    },
  },
  "punch-blocked": {
    says: "yes",
    plays: [
      [{ hand: ["punch"], floor: ["grouper"], kin: ["kin-isopod-1"] }, (w) => w.cast("punch", { name: ["grouper"] }), { dealt: 0, kin: ["kin-isopod-1 1/1"] }],
      [{ hand: ["punch"], floor: ["grouper"] }, (w) => w.cast("punch", { name: ["grouper"] }), { dealt: 3 + 1 }],
      [{ hand: ["punch+"], floor: ["grouper"], kin: ["kin-isopod-1"] }, (w) => w.cast("punch+", { name: ["grouper"] }), { dealt: 3 + 1, kin: ["kin-isopod-1 1/4"] }],
    ],
  },
  "plus-one": {
    says: "fact",
    run: () => {
      const grown = (w: Water): number => (w.es.enc.enemies[0]!.statuses as Readonly<Record<string, number | undefined>>)["grown"] ?? 0;
      const [, second] = HUNTER_SPECS["a1-tiger"]!.turns;
      const printed = second!.flatMap((m) => (m.does === "strike" ? [m.n - 1] : []));
      const w = new Water({ hunt: "a1-tiger", food: 9, deck: many("nip", 20) });
      expect([grown(w), strikes(w)]).toEqual([1, printed.map((n) => n + 1)]);
      // It eats 2, and is 3 stronger from the next turn on.
      expect(costs(w)).toBe(printed.reduce((a, n) => a + n + 1, 0));
      const third = HUNTER_SPECS["a1-tiger"]!.turns[2]!.flatMap((m) => (m.does === "strike" ? [m.n - 1] : []));
      expect([grown(w), strikes(w)]).toEqual([1 + FEEDS.each, third.map((n) => n + 1 + FEEDS.each)]);
      const grows = FIGHTS.filter((f) => HUNTER_SPECS[f.key]!.turns[0].some((m) => m.does === "grow" && m.n === 1));
      expect(grows.length).toBeGreaterThan(FIGHTS.length / 2);
    },
  },
  "win-costs": {
    says: "yes",
    run: () => {
      const last = (orders: Parameters<Water["end"]>[0]): readonly [string, number] => {
        const w = new Water({ hunt: "twice", floor: ["rockfish"], health: 1 }).end();
        return [screen(w), costs(w, orders)];
      };
      const won = (orders: Parameters<Water["end"]>[0]): string => screen(new Water({ hunt: "twice", floor: ["rockfish"], health: 1 }).end().end(orders));
      // The Rockfish guards the second strike and pricks it to death there: the first has landed by then.
      expect([last([["rockfish", "g>h2"]])[1], won([["rockfish", "g>h2"]])]).toEqual([LIGHT, "reward"]);
      expect([last([["rockfish", "s"]])[1], won([["rockfish", "s"]])]).toEqual([0, "reward"]);
    },
  },
  // ---- her health, and taking back
  "forecast-true": {
    says: "no",
    run: async () => {
      // What the engine is asked before the press, over whole fights of all three acts, each turn ended in several ways.
      let turns = 0;
      for (const f of FIGHTS.filter((x) => x.undrawn !== true)) {
        const w = new Water({ hunt: f.key, first: "set", floor: ["wreckfish", "rockfish^2", "grouper"], hand: ["krill", "moray"], food: FIGHT_SPECS[f.key]!.food ?? 2 }, packWith());
        for (let turn = 1; turn <= 5 && screen(w) === "encounter"; turn++) {
          const ends = legalActions(w.game, w.state).flatMap((l) => (l.action.t === "endTurn" ? [l.action] : []));
          for (const a of ends.slice(0, 4)) {
            const said = ahead(w.game, w.state, a)!.after.run.hp;
            const r = step(w.game, w.state, a);
            if (!r.ok) throw new Error(r.rejected.reason);
            expect(r.state.run.hp, `${f.key} turn ${turn} ${a.payload}`).toBe(Math.max(0, said));
            turns++;
          }
          w.state.run.hp = w.state.run.maxHp;
          w.take(ends[turn % ends.length]!);
        }
      }
      expect(turns).toBeGreaterThan(200);
      // And what stands on the page is that number, and moves with an order.
      const p = await page();
      const { w, s } = opened(p, { hunt: "a1-first-fangs", floor: ["wreckfish^3"] });
      const shown = (at: PageState): number => p.engine.observe(at).turn!.outcome!.after.hp;
      const guarded = pressed(p, s, orderKey(p, s, w.follower("wreckfish").id, "g", "h"));
      expect(shown(guarded)).toBeGreaterThan(shown(s));
      for (const at of [s, guarded]) expect(pressed(p, at, endKey(p, at)).inner.run.hp).toBe(shown(at));
    },
  },
  "health-after-fight": {
    says: "fact",
    run: () => {
      const w = new Water({ hunt: "a1-first-fangs", floor: ["wreckfish"], health: 4 }).end();
      const left = w.state.run.hp;
      expect(left).toBeLessThan(eco.maxHp);
      w.end([["wreckfish", "s"]]);
      expect([screen(w), w.state.run.hp]).toEqual(["reward", left]);
      expect(after(w, "a1-long").state.run.hp).toBe(left);
      const hurt = 30;
      const page = offered({ ...fresh(game), run: { ...fresh(game).run, hp: hurt } }, ["krill"], ["krill"]);
      expect(take(game, page, "skipCard").run.hp).toBe(hurt + t.pass.heal);
      expect(take(game, page, `takeCard:${id("krill")}`).run.hp).toBe(hurt);
      expect(take(game, standing("rest", hurt), "offDuty:rest").run.hp).toBe(hurt + (eco.maxHp * eco.restHeal) / 10_000);
      // The last page after an act's boss: the next act opens with nine tenths of what was lost.
      const boss: GameState = { ...standing("boss", hurt), screen: { screen: "reward", queue: [{ choice: "card", options: [{ card: id("krill"), tier: 0 }] }], later: [], followUps: [], bossClosed: true } };
      const then = step(game, boss, legalAction(game, boss, `takeCard:${id("krill")}`)!.action);
      if (!then.ok) throw new Error(then.rejected.reason);
      expect([then.state.run.act, then.state.run.hp]).toEqual([2, hurt + Math.floor(((eco.maxHp - hurt) * 9) / 10)]);
    },
  },
  "undo-turn": {
    says: "yes",
    run: async () => {
      const p = await page();
      /** A turn ended, and what UNDO then takes back. */
      const back = (hard: boolean, first?: string): { readonly depth: number; readonly undone: boolean; readonly same: boolean } => {
        const { w, s } = opened(p, { hunt: "a1-first-fangs", floor: ["wreckfish"], hand: ["little-fry"], deck: many("nip", 12), ...(hard ? { hard: true as const } : {}) });
        const session = p.session(s);
        const was = JSON.stringify(session.obs().screen);
        expect(session.act(first === undefined ? endKey(p, s) : `play:${uidIn(w, first)}`).ok).toBe(true);
        expect(JSON.stringify(session.obs().screen)).not.toBe(was);
        const depth = session.undoDepth();
        const undone = session.undo();
        return { depth, undone, same: JSON.stringify(session.obs().screen) === was };
      };
      const YES = { depth: 1, undone: true, same: true };
      const NO = { depth: 0, undone: false, same: false };
      expect([back(false), back(true)]).toEqual([YES, NO]);
      // Little Fry draws a card.
      expect([back(false, "little-fry"), back(true, "little-fry")]).toEqual([YES, NO]);
      // A whole fight, won, and back into it.
      const { w, s } = opened(p, { hunt: "a1-first-fangs", floor: ["wreckfish"], health: 4 });
      const session = p.session(s);
      const strike = orderKey(p, s, w.follower("wreckfish").id, "s");
      for (const key of [strike, endKey(p, pressed(p, s, strike))]) expect(session.act(key).ok).toBe(true);
      expect(session.obs().turn).toBeNull();
      expect([session.undo(), session.obs().turn !== null]).toEqual([true, true]);
      // On Regular the way back ends at an act's boss alone.
      expect([p.settles({ undoable: false, act: false }, "regular"), p.settles({ undoable: false, act: true }, "regular"), p.settles({ undoable: false, act: false }, "hard")]).toEqual([false, true, true]);
    },
  },
  // ---- two hunters of the first act
  "tiger-eats": {
    says: "fact",
    run: () => {
      const w = new Water({ hunt: "a1-tiger", first: "set", food: 20, deck: many("nip", 30), health: 999 });
      const eaten: number[] = [];
      while (screen(w) === "encounter") {
        w.state.run.hp = w.state.run.maxHp;
        const [turn, food] = [w.es.enc.turn, w.food];
        w.end();
        if (screen(w) === "encounter") eaten[turn] = food - w.food;
        else expect(turn).toBe(FEEDS.gone);
      }
      expect(eaten.slice(1)).toEqual([...Array<number>(FEEDS.from - 1).fill(0), ...Array<number>(FEEDS.gone - FEEDS.from).fill(FEEDS.each)]);
      expect(w.state.run.lastEncounter?.result).toBe("victory");
      // Food that comes after its turn is shown is not eaten in it; what the fight opens with is its first meal.
      expect(new Water({ hunt: "a1-tiger", hand: ["scraps"], food: 0 }).end().cast("scraps").end().food).toBe(2);
      expect(FIGHT_SPECS["a1-tiger"]!.food ?? 0).toBeGreaterThanOrEqual(FEEDS.each);
      // It eats before it strikes: on the turn of its last meal it strikes nobody.
      const v = new Water({ hunt: "a1-tiger", food: FEEDS.all, deck: many("nip", 30), health: 999 });
      while (v.es.enc.turn < FEEDS.gone) { v.state.run.hp = v.state.run.maxHp; v.end(); }
      v.s.fall = FEEDS.each;
      expect([costs(v), screen(v)]).toEqual([0, "reward"]);
    },
  },
  "tiger-pays": {
    says: "yes",
    run: () => {
      const paid = (given: Given, does: (w: Water) => unknown): { readonly catch: number; readonly cards: number } => {
        const w = new Water({ hunt: "a1-tiger", deck: many("nip", 30), ...given });
        const had = w.state.run.gold;
        does(w);
        if (w.state.screen.screen !== "reward") throw new Error(screen(w));
        const [first] = w.state.screen.queue;
        return { catch: w.state.run.gold - had, cards: first?.choice === "card" ? first.options.length : 0 };
      };
      const fed = (floor: readonly string[]) => paid({ floor, food: 20, health: 999 }, (w) => { while (screen(w) === "encounter") { w.state.run.hp = w.state.run.maxHp; w.end(); } });
      const sunk = (floor: readonly string[]) => paid({ floor, food: 0, health: 4 }, (w) => { w.end(); w.end([["wreckfish", "s"]]); });
      expect(fed(["wreckfish"])).toEqual({ catch: eco.gold.normal, cards: eco.offerSize });
      expect(sunk(["wreckfish"])).toEqual(fed(["wreckfish"]));
      // With Bosun and Whisk there, their deed pays too.
      expect(fed(["wreckfish", "grouper", "goatfish"])).toEqual({ catch: Number(eco.gold.normal) + t.deedPays, cards: eco.offerSize });
    },
  },
  "lancet-frees": {
    says: "yes",
    run: () => {
      const w = new Water({ hunt: "a1-first-fangs", floor: ["grouper", "wreckfish"], hand: ["nip"], deck: many("scraps", 20), health: 400 }).end([["grouper", "g>h"]]);
      expect([w.floor, w.spent, w.s.mouth?.map((f) => f.key)]).toEqual([["wreckfish 4/4"], [], ["grouper"]]);
      w.end([["wreckfish", "s"]]);
      expect([w.dealt < FREES, w.floor]).toEqual([true, ["wreckfish 4/4"]]);
      w.cast("nip", { at: "hunter" });
      expect([w.dealt, w.floor]).toEqual([FREES, ["wreckfish 4/4", "grouper 2/3"]]);
      // Won with him inside.
      const u = new Water({ hunt: "a1-first-fangs", floor: ["grouper", "wreckfish"], deck: many("scraps", 20), health: 4 }).end([["grouper", "g>h"]]).end([["wreckfish", "s"]]);
      const then = after(u, "a1-long");
      expect([...then.deck, ...then.hand]).toContain("grouper");
    },
  },
  // ---- between the fights
  "together-when": {
    says: "no",
    run: () => {
      const paid = (floor: readonly string[], does: (w: Water) => Water): number => {
        const w = new Water({ hunt: "a1-first-fangs", floor, hand: ["goatfish", "undertow"], deck: [], health: 4 });
        // Hit once, so that no other deed pays.
        w.end();
        does(w).end([["wreckfish", "s"]]);
        expect(screen(w)).toBe("reward");
        return w.state.run.gold - Number(eco.gold.normal);
      };
      const whisk = (w: Water): Water => {
        w.cast("goatfish");
        const look = legalActions(w.game, w.state).find((l) => l.action.t === "scryPlace");
        if (look !== undefined) w.take(look.action);
        return w;
      };
      expect(paid(["wreckfish", "grouper"], (w) => w)).toBe(0);
      expect(paid(["wreckfish", "grouper"], whisk)).toBe(t.deedPays);
      // He sinks (which takes 2 off the hunter), comes back out of the spent pile and is cast again.
      const v = new Water({ hunt: "a1-first-fangs", floor: ["wreckfish", "grouper"], hand: ["goatfish", "let-go"], deck: [], health: 6 }).cast("let-go", { name: ["grouper"] });
      expect(v.floor).toEqual(["wreckfish 4/4"]);
      whisk(v.end().cast("grouper")).end([["wreckfish", "s"]]);
      expect([screen(v), v.state.run.gold]).toEqual(["reward", Number(eco.gold.normal) + t.deedPays]);
    },
  },
  "deck-adds": {
    says: "no",
    run: () => {
      const s = hers(onBoard(fresh(game)));
      const n = down(game, s).length;
      const more = taking(game, s, many("krill", 8));
      expect([down(game, more).length, runOf(more).home]).toEqual([n + 8, []]);
      expect(asked(more).length).toBeGreaterThan(0);
      // And she goes on with all of them.
      const on = step(game, more, legalActions(game, more).find((l) => l.action.t === "travel")!.action);
      if (!on.ok) throw new Error(on.rejected.reason);
      expect(runOf(on.state).home).toEqual([]);
    },
  },
  "home-back": {
    says: "no",
    run: () => {
      const s = onBoard(taking(game, hers(fresh(game)), ["krill"]));
      const scraps = uidOf(s, "scraps");
      const without = take(game, s, `${SETTING}:home:${scraps}`);
      expect([down(game, without).includes(id("scraps")), Object.keys(without.run.deck).map(Number).includes(scraps)]).toEqual([false, true]);
      const back = take(game, without, `${SETTING}:down:${scraps}`);
      expect(down(game, back)).toContain(id("scraps"));
    },
  },
  "home-who": {
    says: "fact",
    run: () => {
      const s = onBoard(taking(game, hers(fresh(game)), ["krill"]));
      const starts = new Set(down(game, fresh(game)));
      for (const k of ["grouper", "goatfish"]) starts.delete(id(k));
      expect(asked(s)).toEqual([...starts].sort());
      // One sent home, and put back at a later stop, is asked about no more; and one that is practised neither.
      const scraps = uidOf(s, "scraps");
      const without = take(game, s, `${SETTING}:home:${scraps}`);
      const later: GameState = { ...without, run: { ...without.run, mech: { ...without.run.mech, [FALL]: goneOn(runOf(without)) as never } } };
      const kept = onBoard(taking(game, take(game, later, `${SETTING}:down:${scraps}`), ["moray"]));
      expect(asked(kept)).not.toContain(id("scraps"));
      const better = cloneState(s);
      Object.assign(better.run.deck[scraps]!, { tier: 1, upgraded: true });
      expect(asked(better)).not.toContain(id("scraps"));
      // By the deck's page any of them can stay, the new one too.
      for (const k of ["grouper", "goatfish", "scraps", "krill"]) expect(can(s, `${SETTING}:home:${uidOf(s, k)}`), k).toBe(true);
    },
  },
};

/** A card of the hand, by its key. */
function uidIn(w: Water, key: string): number {
  const h = w.es.enc.piles.hand.find((x) => (w.es.run.deck[x.uid] as { readonly card: string }).card === idOf(key));
  if (h === undefined) throw new Error(`no ${key} in the hand: ${w.hand.join(", ")}`);
  return h.uid as number;
}
