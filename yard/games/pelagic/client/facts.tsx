// What a page says that the DOM does not (packages/shell/src/game.ts `FactsTable`), and the frames the graphics loop
// draws before anyone plays (`FrameSource`). Pelagic's (the T7 frames unit, round 1, 2026-12-20; the contract is
// shape.tsx, the page that explains it the run's run/results/T7/r1/p0/architect.md).
//
// - The facts read the client's observation (`PgObs`): the pack's, the turn being set (`turn`) and the fall's own view
//   (`mech.fall`). Every number the page marks with `data-value-of` (shape.tsx `VALUE`, the plates'
//   `valueField`) is given here from the observation, never from a view. A card is where the state holds it: in the
//   hand, spent, out of the fight, or standing on Maren's side, a follower's card on the floor and a laid source among
//   the sources (the module's `standing`; LN222's check reads each such card drawn there).
// - The frames are `PgState`s: the pack's state as the client's engine holds it (`engine.pack.enter`), a change of the
//   draft made by the engine's own keys. A seeded run is played by a fixed policy, Maren made tough to see the whole
//   descent and drawn at her own health, with the first page of each kind it meets, and the run won; a run at her own
//   health to its loss; every case's first turn, with a blow staged at each motion level; the composed screens T6
//   rendered (shape.tsx `COMPOSED`, `compose:<name>`); and fights changed to show what the pack seldom deals (statuses,
//   a hand of fifteen, the spend step), and the new rules' own (stones waiting, an Act, a fish that rises, an ink,
//   a full floor, a crowded round, a hunter in the dark).

import type { CaseDef, GameState, Observation, PartView } from "../../../packages/core/src/index.ts";
import { createLog, gameForRun, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import type { ActionKey, FactsTable, FrameRecord, FrameSource, Legal } from "../../../packages/shell/src/game.ts";
import { introScreens } from "../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import type { FallState } from "../mechanics/types.ts";
import { COLOURS, FALL } from "../mechanics/types.ts";
import { behindCount } from "./behind.ts";
import { CREDITS } from "./credits.ts";
import { engine } from "./engine.tsx";
import { INTRO } from "./intro.ts";
import type { Composed, PgObs, PgState, Shape } from "./shape.tsx";
import { COMPOSED, DEPTH_OF_ACT, FIG, KEY, VALUE, ZONE, composeTag, draftOf, mechOf, stingTaken } from "./shape.tsx";
import { orderOf, sameOrder } from "./turn.tsx";

// ---- the facts -----------------------------------------------------------------------------------------------------

/** Numbers the pages draw that shape.tsx's `VALUE` does not name: the deck's size, the piles, a choice's count. */
export const FIELD = { deck: "deck", draw: "draw", discard: "discard", choiceLeft: "choice-left", leftBehind: "left-behind", restHeal: "rest-heal" } as const;

/** A flag of a strike (core AttackOp `flags`) as the glyph that marks it (shape.tsx GLYPHS). */
const FLAG_GLYPH: Readonly<Record<string, string>> = { through: "through", beckon: "beckon", gape: "gape" };

/**
 * The fall's words to an intent (a mech part's `ev`) as their glyphs; an Eat and a Grow carry their number. A kin's
 * Wait is a follower's wait (LN2088).
 */
const MECH_GLYPH: Readonly<Record<string, { readonly glyph: string; readonly counted: boolean }>> = { eat: { glyph: "eat", counted: true }, grow: { glyph: "grow", counted: true }, wait: { glyph: "wait", counted: false }, rest: { glyph: "wait", counted: false }, air: { glyph: "air", counted: false }, tail: { glyph: "tail", counted: false }, swallow: { glyph: "swallow", counted: false }, stir: { glyph: "fall", counted: true } };

/**
 * One part of a foe's intent as the state holds it, by the glyphs the fight draws it with (LN74: a symbol and a number):
 * a strike's number and how many times, and each of its marks (Through,
 * Beckon, Gape); an Eat and a Grow with their number, a Wait, a Tail; a Call with how many come; a status by its id;
 * anything else the hidden mark. Read off the observation's parts, never off the fight's chips.
 */
export function heldChips(p: PartView): { readonly glyph: string; readonly n: number | null; readonly times: number }[] {
  switch (p.part) {
    case "hit": {
      const marks = (p.flags ?? []).flatMap((f) => {
        const g = FLAG_GLYPH[f.split(":")[0]!];
        return g === undefined ? [] : [{ glyph: g, n: null, times: 1 }];
      });
      return [{ glyph: "strike", n: p.perHit, times: p.hits }, ...marks];
    }
    case "mech": {
      const m = MECH_GLYPH[p.ev];
      return [m === undefined ? { glyph: "hidden", n: null, times: 1 } : { glyph: m.glyph, n: m.counted ? p.n : null, times: 1 }];
    }
    case "arrives":
    case "call":
      return [{ glyph: "call", n: p.arrivals.reduce((s, a) => s + a.count, 0), times: 1 }];
    case "status":
      return [{ glyph: p.status as string, n: p.stacks, times: 1 }];
    default:
      return [{ glyph: "hidden", n: null, times: 1 }];
  }
}

/** What of a hunter's move the water writes beside its strike's lane: what it grows, eats, taps and swallows has its own sign, and so has a wait where it has a rule of its own (board/signs.ts). */
const BESIDE: ReadonlySet<string> = new Set(["air", "call", "wait", "fall", "hidden"]);

/** A status table with only the statuses held (a count of 0 is not held). */
const held = (s: Readonly<Record<string, number>>): Record<string, number> => Object.fromEntries(Object.entries(s).filter(([, n]) => n !== 0));

/**
 * The board's numbers before END TURN (board/water.tsx, shape.tsx `VALUE.strikes` and the rest; the owner, 2026-12-21): each
 * a forecast of END TURN on the figure it is about, not the state, so not in `truth` either. test/after.test.tsx holds
 * each to the turn the engine plays.
 */
export const isAfterField = (field: string): boolean => /^(f[0-9]+:(strikes|takes|then:power|then:toughness)|ghost[0-9]+:(power|toughness)|e[0-9]+:(loses|eats|after|reaches)|h[0-9]*:reaches|hp:after|fall:after)$/.test(field);

/** The hero's name as the fight's plate gives it. */
const HERO_NAME = game.words?.hero ?? "Maren";

export const facts: FactsTable<Shape> = {
  // The client template's budgets for the pages between fights; the fight's is the owner's, from the targets, never
  // the game's. The title's is one over the template's for the shell's RULES, which the shell draws on the title of a
  // game that gives its terms (LN2092): the owner's hook (LN2064d, twelve words), the name, NEW RUN and SETTINGS were
  // the template's sixteen (T7 r2's fixer, 2026-12-20; ask T7-title-budget for the template's).
  budgets: { title: 17, newRun: 16, run: 40, reward: 30, service: 40, rest: 20, ending: 12 },
  // Heat is a colour of mana here and no clock (LN2055; ask T6-heat-word): no word of Pelagic's names a turn clock.
  clockWords: [],
  truth: (o) => {
    const t: Record<string, number> = {
      [valueField.hp(FIG.hero)]: o.run.hp,
      [valueField.maxHp(FIG.hero)]: o.run.maxHp,
      [VALUE.hp]: o.run.hp,
      [VALUE.gold]: o.run.gold,
      [FIELD.deck]: o.run.deck.length,
    };
    const behind = behindCount(game, o);
    if (behind !== null) t[FIELD.leftBehind] = behind;
    const sc = o.screen;
    if (sc.view === "board") t[FIELD.restHeal] = sc.restHeals;
    if (sc.view !== "encounter") return t;
    t[valueField.block(FIG.hero)] = sc.block;
    t[FIELD.draw] = sc.unseenCount;
    t[FIELD.discard] = sc.discard.length;
    if (sc.pending !== null && sc.pending.choice !== "scryPlace") t[FIELD.choiceLeft] = sc.pending.remaining;
    for (const e of sc.enemies) {
      const uid = e.uid as number;
      const id = FIG.foe(uid);
      Object.assign(t, { [valueField.hp(id)]: e.hp, [valueField.maxHp(id)]: e.maxHp, [valueField.block(id)]: e.block, [VALUE.foeHp(uid)]: e.hp });
    }
    const mech = mechOf(o);
    if (mech !== null) {
      const f = mech.fall;
      Object.assign(t, { [VALUE.fall]: f.fall, [VALUE.putDown]: f.putDown, [VALUE.manaNow]: f.manaNow, [VALUE.handLimit]: f.handLimit });
      // Each colour's mana in the pool, and how many laid sources give it.
      for (const c of COLOURS) Object.assign(t, { [VALUE.mana(c)]: f.mana[c], [VALUE.sources(c)]: f.sources.filter((s) => s.colours.includes(c)).length });
      for (const x of f.followers) Object.assign(t, { [VALUE.power(x.id)]: x.plate.power, [VALUE.toughness(x.id)]: x.plate.toughness });
      for (const x of f.kin) t[VALUE.kinPower(x.uid)] = x.plate.power;
      if (f.hunter?.body != null) Object.assign(t, { [VALUE.ownPower]: f.hunter.body.power, [VALUE.ownHealth]: f.hunter.body.left });
      for (const [uid, n] of Object.entries(f.grown)) t[VALUE.grown(Number(uid))] = n;
    }
    return t;
  },
  // Where each card of the fight is (page.ts `Says` names `card:<uid>`): in the hand, spent, out of the fight, or
  // standing on Maren's side, a follower's card on the floor and a laid source among the sources (the module's
  // `standing`, read off its view; LN222's check holds each drawn in its zone).
  where: (o) => {
    const sc = o.screen;
    if (sc.view !== "encounter") return {};
    const fall = mechOf(o)?.fall ?? null;
    const floor = new Set((fall?.followers ?? []).flatMap((f) => (f.card === null ? [] : [f.card])));
    const laid = new Set((fall?.sources ?? []).map((s) => s.card));
    const at: Record<string, string> = {};
    for (const c of sc.hand) at[`card:${c.uid}`] = ZONE.hand;
    for (const c of sc.discard) at[`card:${c.uid}`] = ZONE.discard;
    for (const c of fall?.covered ?? []) at[`card:${c.card}`] = ZONE.inked;
    const lost = new Set((fall?.inked ?? []).map((c) => c.card)), loot = new Set((fall?.loot ?? []).map((x) => x.card));
    for (const c of sc.exhausted) {
      const uid = c.uid as number;
      if (lost.has(uid)) continue;
      at[`card:${uid}`] = loot.has(uid) ? ZONE.loot : floor.has(uid) ? ZONE.floor : laid.has(uid) ? ZONE.sources : ZONE.exhausted;
    }
    return at;
  },
  reach: [ZONE.hand],
  // Maren, each follower and each foe as the observation holds them: the statuses written beside a figure. New and Tapped
  // are bodies on the water (a bubble, a creature lying over) and a kin's Grown is in its power and toughness; a strike is
  // its lane, and a kin's move is where it stands, so the one intent written is what a hunter does beside its strike. A
  // foe's Sting is written as what it will take, which this turn's strikes may have raised by then.
  figures: (o) => {
    const sc = o.screen;
    if (sc.view !== "encounter") return [];
    const kin = new Set((mechOf(o)?.fall.kin ?? []).map((k) => k.uid));
    const told = o.plan?.outcome?.told ?? [];
    return [
      { figure: FIG.hero, statuses: held(sc.statuses), intent: null },
      ...sc.enemies.map((x) => {
        // A hunter's strike is its lane in the water, and a kin's move is where it stands: only the rest of a hunter's move is a chip.
        const seen = kin.has(x.uid as number) || x.intentHidden === true || x.intent === null || x.intent.hesitate ? [] : x.intent.parts;
        const chips = seen.flatMap(heldChips).filter((c) => BESIDE.has(c.glyph) && (c.glyph !== "wait" || mechOf(o)?.fall.hunter?.own == null));
        const stung = stingTaken(told, x.uid as number);
        return { figure: FIG.foe(x.uid as number), statuses: held({ ...x.statuses, ...(kin.has(x.uid as number) ? { grown: 0 } : {}), ...(stung === null ? {} : { stung }) }), intent: chips.length === 0 ? null : { unread: false, chips } };
      }),
    ];
  },
  pending: (o) => (o.screen.view === "encounter" ? (o.screen.pending?.choice ?? null) : null),
  // On a fight at rest Maren acts, on the foes standing, by the names the screen gives them; her gang are fighters.
  staging: (o) => (o.screen.view !== "encounter" ? null : { actor: HERO_NAME, on: [...new Set(o.screen.enemies.map((e) => e.name))], by: [] }),
};

// ---- states for the frames -----------------------------------------------------------------------------------------

/** The health a walk is played with: the policy is no player, so Maren is made tough to see the whole descent. */
const TOUGH = 999;

/** The steps a walk may take before it stops, ended or not. */
const WALK = 4000;

/** A state of the pack's as the client's engine holds it: every follower waiting, no spend step. */
const enter = (inner: GameState): PgState => engine.pack!.enter!(inner);

/** The state after a key of the client's engine (the pack's, or a change of the draft), or null when it refuses it. */
function go(s: PgState, key: ActionKey | null | undefined): PgState | null {
  if (key === null || key === undefined) return null;
  const r = engine.step(s, key);
  return r.ok ? r.state : null;
}

/** The pack's action of a legal action of the client's, or null for a client key. */
const packOf = (l: Legal<Shape>) => (l.action.t === "pack" ? l.action.action : null);

/** The game a frame's state plays under: the pack, or the pack under a variant (core `gameForRun`). */
const under = (variant: string | null) => (variant === null ? game : gameForRun(game, { tuning: variant }));

/** A new run's first state of the pack, from seed `n`, under a variant when one is named (the run names it, as a save does). */
const firstInner = (variant: string | null, n = 1): GameState => newRun(game, { seed: seed(n), difficulty: "regular", ...(variant === null ? {} : { tuning: variant }) });

const withHealth = (s: GameState, hp: number, maxHp: number): GameState => ({ ...s, run: { ...s.run, hp, maxHp } });

/** A state with Maren drawn at her own health: what she has lost under the tough count, from her own, never under half. */
function own(s: PgState, maxHp: number): PgState {
  if (s.inner.run.maxHp !== TOUGH) return s;
  return { ...s, inner: withHealth(s.inner, Math.max(Math.ceil(maxHp / 2), maxHp - (TOUGH - s.inner.run.hp)), maxHp) };
}

/**
 * A state whose fight's hand holds `n` cards: the deck's, then copies of them past its size, every other pile empty (the
 * client template's). A frame of a hand larger than the pack deals, and of a hand over its limit (the spend step).
 */
export function withHand(s: GameState, n: number): GameState {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const deck = out.run.deck as unknown as Record<number, { readonly uid: number }>;
  const standing = new Set(out.screen.enc.piles.exhausted.map((x) => x as unknown as number));
  const all = Object.values(deck).filter((c) => !standing.has(c.uid));
  const top = Math.max(...Object.values(deck).map((c) => c.uid));
  for (let i = 1; all.length + i <= n; i++) deck[top + i] = { ...all[i % all.length]!, uid: top + i };
  const piles = out.screen.enc.piles;
  piles.hand = Object.values(deck)
    .filter((c) => !standing.has(c.uid))
    .slice(0, n)
    .map((c) => ({ uid: c.uid as never, paired: false }));
  piles.unseen = [];
  piles.window = [];
  piles.discard = [];
  return out;
}

/** A fight's state with statuses set, as a frame of what the pack seldom deals at once: Stung on both sides, the foes' own. */
function withStatuses(s: GameState): GameState {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const enc = out.screen.enc;
  enc.player.statuses = { ...enc.player.statuses, stung: 2 } as typeof enc.player.statuses;
  enc.enemies.forEach((e, k) => (e.statuses = { ...e.statuses, grown: 2 + k, dazzled: k === 0 ? 1 : 0, stung: k === 1 ? 2 : 0 } as typeof e.statuses));
  return out;
}

const kindsWith = (what: (f: NonNullable<ReturnType<typeof cardOf>>["faces"][number]) => boolean): readonly string[] => Object.keys(game.content.cards).filter((id) => { const c = cardOf(game, id); return c !== null && what(c.faces[0]); });
/** The followers with an Act, and the guests. */
const ACTING = kindsWith((f) => f.rule.some((l) => l.startsWith("act")));
const GUESTS = kindsWith((f) => f.keywords.some((k) => k.kw === "guest"));
const RISING = kindsWith((f) => f.keywords.some((k) => k.kw === "rise"));

/** A fight's state with `kind` in place of the first of hers, and nothing in the way of its Act. */
function withFirst(s: GameState, kind: string): GameState {
  const out = structuredClone(s);
  const f = out.screen.screen === "encounter" ? (out.screen.enc.mech as unknown as Record<string, FallState>)[FALL]?.followers[0] : undefined;
  if (f !== undefined) Object.assign(f, { key: kind, tier: 0, tapped: false, isNew: false, young: null });
  return out;
}

/** A fight's state with a guest played onto the first of hers from the hand's first card, once for each of `kinds`. */
function withGuests(s: PgState, kinds: readonly string[]): PgState | null {
  let at: PgState | null = s;
  for (const kind of kinds) {
    const inner = structuredClone((at as PgState).inner);
    if (inner.screen.screen !== "encounter") return null;
    const { enc } = inner.screen;
    const card = enc.piles.hand[0]?.uid as unknown as number | undefined;
    const fall = (enc.mech as unknown as Record<string, FallState>)[FALL];
    if (card === undefined || fall === undefined) return null;
    Object.assign((inner.run.deck as unknown as Record<number, object>)[card]!, { card: kind, tier: 0 });
    Object.assign(fall.mana, { glow: 9, drift: 9, heat: 9, any: 9 });
    at = go(enter(inner), `play:${card}>on=f${fall.followers[0]!.id}` as ActionKey);
    if (at === null) return null;
  }
  return at;
}

/** What a player with no wish of its own presses in the open spend step: the newest card not named yet while DONE is shut, then DONE. Null where the step is not open. */
export function spendKey(o: PgObs): ActionKey | null {
  const t = o.turn;
  if (t?.spend?.open !== true || o.screen.view !== "encounter") return null;
  const { short, marked, comes } = t.spend;
  const card = short === 0 ? undefined : [...o.screen.hand.map((h) => h.uid as number), ...comes].reverse().find((c) => c !== null && !marked.includes(c));
  return card == null ? t.end.key : KEY.spend(card);
}

/** The fight waiting on Maren's turn with no choice open and no spend step, or null. */
const onTurn = (o: PgObs) => (o.screen.view === "encounter" && o.screen.pending === null && o.turn !== null && o.turn.spend?.open !== true ? o.turn : null);

/** The map stop a travel key goes to: its kind, by the map's own word. */
function kindOf(o: Observation, l: Legal<Shape>): string | null {
  const a = packOf(l);
  if (a?.t !== "travel") return null;
  return o.run.map?.stops.find((x) => x.id === a.stop)?.kind ?? null;
}

/**
 * The next key that puts her fish where the fall proposes they act (`FallView.proposed`, the module's own plan), or null
 * once they are there: a fixed player's orders, for a walk of the fights. The page proposes nothing to a player.
 */
export function proposedKey(o: PgObs): ActionKey | null {
  const text = mechOf(o)?.fall.proposed ?? null;
  const plan = text === null || o.turn === null ? null : draftOf(text);
  if (plan === null) return null;
  for (const [id, ways] of Object.entries(o.turn!.choices)) {
    const want = orderOf(plan, Number(id));
    if (sameOrder(want, orderOf(o.turn!.draft, Number(id)))) continue;
    const key = ways.find((w) => sameOrder(w.order, want))?.key ?? null;
    if (key !== null) return key;
  }
  return null;
}

/**
 * The fixed policy's key, whatever the page. In a fight: a scry's first answer; a choice's first pick, else done; in the
 * spend step the newest cards, then its DONE; else a play with no foe, then one with a foe, then her fish where the fall proposes, then END TURN. On
 * the board: the way to a stop of a kind not met yet, else the first way; at a Rest, rest (Study once); at an Unknown,
 * its first way. A reward's first card or keepsake; the cleaners left; Study finished. Null when the run is over.
 */
function policyKey(s: PgState, met: ReadonlySet<string>): ActionKey | null {
  const o = engine.observe(s);
  const legal = engine.legal(o);
  const first = (t: string) => legal.find((l) => packOf(l)?.t === t)?.key;
  const sc = o.screen;
  switch (sc.view) {
    case "encounter": {
      if (sc.pending?.choice === "scryPlace") return first("scryPlace") ?? null;
      if (sc.pending !== null) return first("chooseCard") ?? first("doneChoosing") ?? null;
      const t = o.turn;
      if (t === null) return legal[0]?.key ?? null;
      if (t.spend?.open === true) return spendKey(o);
      // Her stones' colours come before anything else (the engine lists nothing beside them).
      const stones = legal.find((l) => l.key.startsWith(`mech:${FALL}:stones:`))?.key;
      if (stones !== undefined) return stones;
      const plays = legal.filter((l) => packOf(l)?.t === "play");
      const play = plays.find((l) => (packOf(l) as { readonly target: unknown }).target === null) ?? plays[0];
      return play?.key ?? proposedKey(o) ?? t.end.key;
    }
    case "board": {
      const ways = legal.filter((l) => packOf(l)?.t === "travel");
      if (ways.length > 0) return (ways.find((l) => !met.has(`kind:${kindOf(o, l)}`)) ?? ways[0]!).key;
      const off = (what: string) => legal.find((l) => { const a = packOf(l); return a?.t === "offDuty" && a.what === what; })?.key;
      const rest = met.has("study") ? (off("rest") ?? off("study")) : (off("study") ?? off("rest"));
      if (rest !== undefined) return rest;
      const way = legal.find((l) => /^mech:[^:]+:(way|out):/.test(l.key));
      return way?.key ?? legal.find((l) => packOf(l) !== null && packOf(l)!.t !== "setting")?.key ?? null;
    }
    case "reward":
      return first("takeCard") ?? first("takeRelic") ?? first("skipCard") ?? first("leaveRelic") ?? legal[0]?.key ?? null;
    case "fence":
      return first("leaveFence") ?? legal[0]?.key ?? null;
    case "study":
      return first("finishStudy") ?? legal.find((l) => packOf(l)?.t !== "upgrade")?.key ?? legal[0]?.key ?? null;
    case "over":
      return null;
    default:
      return legal[0]?.key ?? null;
  }
}

/** A page's kind as a tag (`page:fight`, `page:board`), so a reader can find the frames of a kind. */
const pageTag = (s: PgState): string => (s.inner.screen.screen === "encounter" ? "page:fight" : `page:${engine.observe(s).screen.view}`);

/** A fight's encounter and its act (`case:<id>`, `act:<n>`), so the wiring check and a reader find it; none off a fight. */
const caseTags = (s: GameState): readonly string[] => (s.screen.screen === "encounter" ? [encounterTag(s.screen.enc.caseId), `act:${s.run.act}`] : []);

/** The cases of the pack, by act, then by id. */
const casesInOrder = (): readonly CaseDef[] => Object.values(game.content.cases).sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

/** The first turn of a case, entered from a new run's first state in the case's own act; null when it ends as it starts. */
function atEncounter(variant: string | null, c: CaseDef): PgState | null {
  const state = structuredClone(firstInner(variant));
  state.run.act = c.act;
  startEncounter({ game: under(variant), state, log: createLog(false) }, { caseId: c.id, soured: false, street: c.street ? { act: c.act, day: 2 } : null });
  if (state.screen.screen !== "encounter" || state.screen.enc.outcome !== null) return null;
  return enter(state);
}

/**
 * A case's fight played by the policy, Maren tough, until a turn opens on a state `wanted` holds: that state at her own
 * health, or null when the fight ends first.
 */
function fightUntil(variant: string | null, c: CaseDef, wanted: (o: PgObs) => boolean): PgState | null {
  const start = atEncounter(variant, c);
  if (start === null) return null;
  const maxHp = start.inner.run.maxHp;
  let s = enter(withHealth(start.inner, TOUGH, TOUGH));
  for (let i = 0; i < 200; i++) {
    if (s.inner.screen.screen !== "encounter") return null;
    const o = engine.observe(s);
    if (onTurn(o) !== null && wanted(o)) return own(s, maxHp);
    const next = go(s, policyKey(s, new Set()));
    if (next === null) return null;
    s = next;
  }
  return null;
}

/** How many followers stand on Maren's floor. */
const standing = (o: PgObs): number => mechOf(o)?.fall.followers.length ?? 0;

/** Whether a map's stop kind is a harder fight (content map kinds: a fight of the elite tier). */
const harderKind = (kind: string): boolean => {
  const d = game.content.map?.kinds[kind]?.does;
  return d?.does === "fight" && d.tier === "elite";
};

/** Whether a board offers a harder fight among its ways on beside a plain one: the choice `screen.harder-way` reads. */
export function offersHarder(o: Observation): boolean {
  const map = o.run.map;
  if (o.screen.view !== "board" || map === undefined || map.next.length < 2) return false;
  const kinds = map.next.map((id) => map.stops.find((x) => x.id === id)?.kind ?? "");
  return kinds.some(harderKind) && kinds.some((k) => !harderKind(k));
}

/** The seeds a walk tries for a board that offers a harder fight beside a plain one. */
const HARDER_SEEDS = 12;

/**
 * The first board of a walk that offers a harder fight beside a plain one, from seed 1 up, Maren tough and drawn at her
 * own health; null when no walk meets one. The slice's fixer, 2026-12-20: the walk of seed 1 recorded each act's first
 * board alone, none offered a hard fight, and `screen.harder-way` read no harder way on any recorded page.
 */
export function harderBoard(variant: string | null): PgState | null {
  for (let n = 1; n <= HARDER_SEEDS; n++) {
    const start = firstInner(variant, n);
    const maxHp = start.run.maxHp;
    let s = enter(withHealth(start, TOUGH, TOUGH));
    const met = new Set<string>();
    for (let i = 0; i < WALK && s.inner.screen.screen !== "over"; i++) {
      const o = engine.observe(s);
      if (offersHarder(o)) return own(s, maxHp);
      const key = policyKey(s, met);
      const taken = engine.legal(o).find((x) => x.key === key);
      const kind = taken === undefined ? null : kindOf(o, taken);
      if (kind !== null) met.add(`kind:${kind}`);
      const next = go(s, key);
      if (next === null) break;
      s = next;
    }
  }
  return null;
}

/** The motion levels a blow is staged at. */
const LEVELS = ["light", "off", "lively"] as const;

/**
 * A blow of Maren's on the case's first turn, held where it lands (MOMENT_TAG) at each motion level: the first source
 * laid, then a card at a foe. The save is the turn at rest before it; null when no card of the hand goes at a foe.
 */
function blowOf(start: PgState): { readonly at: PgState; readonly key: ActionKey } | null {
  let s = start;
  for (let k = 0; k < 3; k++) {
    const legal = engine.legal(engine.observe(s));
    const aimed = legal.find((l) => { const a = packOf(l); return a?.t === "play" && a.target !== null; });
    if (aimed !== undefined) return { at: s, key: aimed.key };
    const laid = go(s, legal.find((l) => { const a = packOf(l); return a?.t === "play" && a.target === null; })?.key);
    if (laid === null) return null;
    s = laid;
  }
  return null;
}

/** A composed screen's boss name: `boss-<the last word of the boss's name>` ("Auntie Glim" is `boss-glim`). */
const bossCompose = (name: string): Composed | null => {
  const c = `boss-${name.trim().split(/\s+/).at(-1)!.toLowerCase()}`;
  return (COMPOSED as readonly string[]).includes(c) ? (c as Composed) : null;
};

/** The frames of each variant, made once: the shell, the loops and the sweep each ask for them many times. */
const made = new Map<string | null, readonly FrameRecord[]>();

/**
 * The frames: the title (T6's `home`), its settings, the new-run page and the credits (when any); the introduction's
 * screens; a seeded run walked by the fixed policy, Maren tough and drawn at her own health, with the first page of
 * each kind it meets (the board of each act, the Gang and the keepsakes over it, each stop's page, the shop and its
 * clean-out opened, the reward, a keepsake offered and taken, a boss's keepsake, Study; in a fight, its first turn,
 * the map and the Gang over it, a card played, followers on the floor, the fish at work, one picked up, a card picked up
 * with its foes ringed, a scry, the stones waiting for their colours, an ink, an Act and a rise, a full floor, a dark
 * strike, the most crowded turn, the turn's strikes held where they land at each motion level),
 * the run won, and the same policy at her own health to its loss; every case's first turn, a blow staged on
 * the first case of each act and each boss's; the composed screens; and fights changed (statuses, fifteen in hand,
 * the spend step). Under a variant (the graphics loop's `--variant`), every state is that variant's.
 */
function scripted(variant: string | null = null): readonly FrameRecord[] {
  const cached = made.get(variant);
  if (cached !== undefined) return cached;
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "title-settings", tags: ["drawer:settings"], save: null },
    { id: "new-run", tags: ["page:newRun"], save: null },
    // The credits page, for a game that credits what it takes (credits.ts).
    ...(CREDITS.length > 0 ? [{ id: "title-credits", tags: ["drawer:credits"], save: null }] : []),
  ];
  const ids = new Set<string>(out.map((f) => f.id));
  const push = (id: string, s: PgState | null, tags: readonly string[] = []): void => {
    if (s === null || ids.has(id)) return;
    ids.add(id);
    out.push({ id, tags: [pageTag(s), ...caseTags(s.inner), ...tags], save: s });
  };
  const has = (id: string): boolean => ids.has(id);

  // The run's introduction over its first page, as a new run opens it: one frame of each of its screens, in order (page.ts
  // INTRO_TAG and INTRO_SCREEN_TAG; the intro question reads the last).
  const first = enter(firstInner(variant));
  // The composed home is the first of them, the gang on its ledge at the shelf's edge: the title draws no picture, so a
  // home composed from it read one hue (the slice's fixer, 2026-12-20; the verifier's finding 8).
  introScreens(INTRO).forEach((_, i) => push(i === 0 ? "intro" : `intro-${i + 1}`, first, [INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`, ...(i === 0 ? [composeTag("home")] : [])]));

  // ---- the walk: the whole descent, Maren tough
  const maxHp = first.inner.run.maxHp;
  const met = new Set<string>();
  let s = enter(withHealth(first.inner, TOUGH, TOUGH));
  let played = false;
  let alive = s;
  let crowd: { readonly n: number; readonly at: PgState | null } = { n: 0, at: null };
  for (let i = 0; i < WALK && s.inner.screen.screen !== "over"; i++) {
    const o = engine.observe(s);
    const legal = engine.legal(o);
    const sc = o.screen;
    const at = own(s, maxHp);
    // The picture an act begins on, over the act's first page.
    if (sc.view === "board" && o.run.act > 1 && o.run.map?.at === null) push(`scene-${o.run.act}`, at, [`scene:${o.run.act}`]);
    if (sc.view === "encounter") {
      const t = onTurn(o);
      if (sc.pending?.choice === "scryPlace") push("fight-scry", at);
      else if (sc.pending !== null) push("fight-choice", at);
      else if (legal.some((l) => l.key.startsWith(`mech:${FALL}:stones:`))) push("fight-stones", at);
      else if (t !== null) {
        push("fight", at);
        push("fight-map", at, ["drawer:map"]);
        push("fight-gang", at, ["drawer:gang"]);
        if (played) push("fight-played", at);
        if (standing(o) >= 2) {
          push("fight-followers", at);
          // The fish at work: each put to the first thing it may do that is not waiting, a different one each where it can.
          let busy: PgState | null = at;
          (mechOf(o)?.fall.followers ?? []).forEach((f, i) => {
            const ways = (engine.observe(busy!).turn?.choices[f.id] ?? []).filter((c) => c.key !== null && c.order.kind !== "w");
            busy = go(busy!, ways[i % Math.max(1, ways.length)]?.key) ?? busy;
          });
          push("fight-orders", busy);
          push("fight-pick", at, [`pick:${(mechOf(o)?.fall.followers ?? [])[0]!.id}`]);
        }
        // A card with more than one foe to go to, picked up (`hand:<uid>`): its foes ringed for a press.
        const aimed = legal.flatMap((l) => { const a = packOf(l); return a?.t === "play" && a.target !== null ? [a.card as number] : []; });
        const many = aimed.find((c) => aimed.filter((x) => x === c).length > 1);
        if (many !== undefined) push("fight-aim", at, [`hand:${many}`]);
        // The rules of 2026-12-22, each the first time the walk could use it: an ink and an Act done, a fish that
        // rose, a floor with no place left; and the most crowded turn of all.
        const done = (what: string): PgState | null => go(at, legal.find((l) => l.key.startsWith(`mech:${FALL}:${what}:`))?.key);
        if (!has("fight-ink")) push("fight-ink", done("ink"));
        if (!has("fight-act")) push("fight-act", done("act"));
        if (!has("fight-rise")) push("fight-rise", done("rise"));
        const fall = mechOf(o)!.fall;
        if (fall.followers.length >= fall.floor) push("fight-full", at);
        const here = fall.strikes.length * 2 + fall.kin.length + fall.followers.length;
        if (here > crowd.n) crowd = { n: here, at };
        // The turn's end with a follower set to strike, held where the blows land at each motion level.
        if (!has("fight-strike-light") && t.draft.orders.some((x) => x.kind === "s") && t.end.key.startsWith("endTurn:"))
          for (const level of LEVELS) push(`fight-strike-${level}`, at, [`${MOMENT_TAG}:${t.end.key}`, `${MOTION_TAG}:${level}`]);
      }
    } else if (sc.view === "board") {
      const here = o.run.map?.stops.find((x) => x.id === o.run.map?.at)?.kind ?? null;
      const choosing = (o.run.map?.next.length ?? 1) === 0 && here !== null;
      if (choosing) {
        // A stop being chosen at: the Rest's page (rest or practise), an Unknown's ways.
        push(here, at);
      } else {
        const act = s.inner.run.act;
        push(`run-${act}`, at, act === 1 ? [composeTag("run")] : []);
        if (act === 1) push("run-gang", at, ["drawer:gang", composeTag("gang")]);
        if (act === 1 && o.run.map?.at !== null) push("run-walked", at);
        if (o.run.relics.length > 0) push("run-keepsakes", at, ["drawer:keepsakes"]);
      }
    } else if (sc.view === "reward") {
      const c = sc.choice.choice;
      if (c === "card") push("reward", at);
      else if (c === "prizeRelic") push("treasure", at);
      else {
        const id = c === "bossRelic" ? "boss-relic" : "reward-relic";
        push(id, at);
        if (id === "reward-relic") push("relic-taken", go(at, legal.find((l) => packOf(l)?.t === "takeRelic")?.key));
      }
    } else if (sc.view === "fence") {
      push("shop", at);
      // The clean-out's list, shown on a click (LN539, LN2064b): the Local the page opens it by.
      push("shop-removal", at, ["removal:open"]);
    } else if (sc.view === "study") push("study", at);
    const key = policyKey(s, met);
    if (key === null) break;
    const taken = legal.find((x) => x.key === key);
    if (sc.view === "board") {
      const kind = taken === undefined ? null : kindOf(o, taken);
      if (kind !== null) met.add(`kind:${kind}`);
      if (/^offDuty:study/.test(key)) met.add("study");
    }
    const next = go(s, key);
    if (next === null) break;
    alive = s;
    played = sc.view === "encounter" && taken !== undefined && packOf(taken)?.t === "play";
    s = next;
  }
  push("fight-crowd", crowd.at);
  // The run won: the walk's own ending when it wins. The policy is no player and loses to the deep's growing packs
  // (seed 1 falls in act 3), so else its last state before the end with the run won (core state.ts `over`): the page
  // the pack draws when the last hunter falls.
  const won = s.inner.screen.screen === "over" && s.inner.screen.result === "won" ? s : enter({ ...alive.inner, screen: { screen: "over", result: "won" } });
  push("ending-won", own(won, maxHp));

  // ---- the same policy at Maren's own health, to the run's loss
  let lost = first;
  for (let i = 0; i < WALK && lost.inner.screen.screen !== "over"; i++) {
    const next = go(lost, policyKey(lost, met));
    if (next === null) break;
    lost = next;
  }
  if (lost.inner.screen.screen === "over") push(`ending-${lost.inner.screen.result}`, lost);

  // ---- a board that offers a harder fight beside a plain one (`screen.harder-way`): the walk's own when it meets one
  push("run-harder", harderBoard(variant));

  // ---- what the walk may not meet, built on its first fight
  const fight = out.find((f) => f.id === "fight")?.save as PgState | undefined;
  if (fight !== undefined) {
    push("fight-hand-15", enter(withHand(fight.inner, 15)));
    push("fight-statuses", enter(withStatuses((out.find((f) => f.id === "fight-followers")?.save as PgState | undefined)?.inner ?? fight.inner)));
    // The spend step: the hand two over its limit as END TURN is pressed, none named yet.
    const limit = mechOf(engine.observe(fight))?.fall.handLimit ?? 0;
    const over = enter(withHand(fight.inner, limit + 2));
    push("fight-spend", go(over, engine.observe(over).turn?.end.key));
    // An Act done and a fish that rose, where the walk had none to do it; and two guests on one of hers.
    const pack = out.find((f) => f.id === "fight-followers")?.save as PgState | undefined;
    if (pack !== undefined) {
      for (const kind of has("fight-act") ? [] : ACTING) {
        const at = enter(withFirst(pack.inner, kind));
        push("fight-act", go(at, engine.legal(engine.observe(at)).find((l) => l.key.startsWith(`mech:${FALL}:act:`))?.key));
        if (has("fight-act")) break;
      }
      const awake = enter(withFirst(pack.inner, RISING[0]!));
      if (!has("fight-rise")) push("fight-rise", go(awake, engine.legal(engine.observe(awake)).find((l) => l.key.startsWith(`mech:${FALL}:rise:`))?.key));
      push("fight-guests", withGuests(pack, GUESTS.slice(0, 2)));
    }
  }

  // ---- every case's first turn; a blow staged on the first case of each act and each boss's
  const staged = new Set<number>();
  for (const c of casesInOrder()) {
    const at = atEncounter(variant, c);
    if (at === null) continue;
    push(`encounter-${c.id}`, at);
    const ao = engine.observe(at).screen;
    const boss = ao.view === "encounter" && ao.enemies.some((e) => game.content.enemies[e.enemy]?.role === "boss");
    if (staged.has(c.act) && !boss) continue;
    // On the first turn; else on the first turn the fight comes to with a card at a foe in hand (Carmine's opening hand
    // holds none).
    const aims = (o: PgObs) => engine.legal(o).some((l) => { const a = packOf(l); return a?.t === "play" && a.target !== null; });
    let blow = blowOf(at);
    if (blow === null) {
      const later = fightUntil(variant, c, aims);
      blow = later === null ? null : blowOf(later);
    }
    if (blow === null) continue;
    if (!boss) staged.add(c.act);
    for (const level of LEVELS) push(`encounter-${c.id}-blow-${level}`, blow.at, [STAGING_TAG, `${MOMENT_TAG}:${blow.key}`, `${MOTION_TAG}:${level}`]);
  }

  // ---- the composed screens T6 rendered (`compose:<name>`): each depth's fight and each boss's, followers on the floor
  const twoUp = (o: PgObs) => standing(o) >= 2;
  for (const c of casesInOrder()) {
    const start = atEncounter(variant, c);
    if (start === null || start.inner.screen.screen !== "encounter") continue;
    const so = engine.observe(start);
    const hunter = so.screen.view === "encounter" ? so.screen.enemies.find((e) => game.content.enemies[e.enemy]?.role === "boss") : undefined;
    const name: Composed | null = hunter !== undefined ? bossCompose(hunter.name) : (`fight-${DEPTH_OF_ACT[c.act] ?? "blue"}` as Composed);
    if (name === null || has(`compose-${name}`)) continue;
    push(`compose-${name}`, fightUntil(variant, c, twoUp) ?? start, [composeTag(name)]);
  }
  made.set(variant, out);
  return out;
}

/** A tag's value (`hand:12` gives "12"), or undefined. */
const tagValue = (tags: readonly string[], name: string): string | undefined => tags.find((t) => t.startsWith(`${name}:`))?.slice(name.length + 1);

export const frames: FrameSource<Shape> = {
  scripted,
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`), the new-run page (`page:newRun`) and the introduction itself. Here:
  // `hand:<uid>` picks up that card, its places lit; `pick:<id>` that follower, waiting for its place; `scene:<act>` puts the picture that act begins on over the page;
  // `removal:open` opens the shop's clean-out list, as its click does.
  place: (tags, send) => {
    const card = tagValue(tags, "hand");
    if (card !== undefined) send({ kind: "local", msg: { t: "hand", card: Number(card) } });
    const pick = tagValue(tags, "pick");
    if (pick !== undefined) send({ kind: "local", msg: { t: "pick", follower: Number(pick) } });
    const act = tagValue(tags, "scene");
    if (act === "2" || act === "3") send({ kind: "local", msg: { t: "scene", act: act === "2" ? 2 : 3 } });
    if (tagValue(tags, "removal") === "open") send({ kind: "local", msg: { t: "removal", open: true } });
  },
};
