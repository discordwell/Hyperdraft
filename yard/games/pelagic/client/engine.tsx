// Pelagic's engine as the browser sees it (packages/shell/src/game.ts `Engine`): the chassis with Pelagic's pack, under
// the end of the turn being set, as Last Train's and delve's engines wrap theirs (the T7 engine unit, round 1,
// 2026-12-20; the contract is shape.tsx, the page that explains it the run's run/results/T7/r1/p0/architect.md).
//
// Pelagic's turn ends with a payload of orders (mechanics/types.ts `FallPayload`): each follower's order and the cards
// given up at the hand's limit. The page sets it a part at a time, so the payload being set is this
// engine's state beside the pack's (`PgState.draft`), with the spend step (`spending`). Every change to it is a key of the
// client's own (`order:`, `spend:`): a step that changes nothing of the pack's, recorded, replayed and undone as any step. END TURN is the pack's own
// `endTurn:<payload of the draft>`. The module's `problem` is the one rule for what may be set (B5.29-page-says): a key
// is offered and taken only when the module takes the draft it makes (turn.tsx `turnKeys`), so `legal` and `step` agree
// and a recorded run replays through the readers (shell node/replay.ts).
//
// Each follower stays where the player put it (turn.tsx `redraft`), through the turn's plays and into the next turn, while it still
// stands and may still act there; where it may not, it waits, and so does one that has just joined. The game gives no
// order of its own (the owner, 2026-12-21: the game never acts for the player), so none it hands on to a new turn is one
// its follower dies of there, but on a turn that wins (`safely`). A client step's log
// is one empty block labelled with its key: nothing replays (the presented view is the pack's), and the narration says
// it from the label.

import type { Action, EventBlock, GameEvent, GameState, LogEntry, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, andList, bossCase, contentHash, continueRetired, foldPlayerEvents, gameForRun, legalAction, newRun, observe, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, variantsOf } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Did, Engine, Legal, Log, Stepped, Variant } from "../../../packages/shell/src/game.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { strikeName } from "../mechanics/fall/payload.ts";
import { unknownAt, unknownsMet, waysHere } from "../mechanics/fall/gang.ts";
import { advised, byHand, deckView } from "../mechanics/fall/home.ts";
import { theHunter } from "../mechanics/fall/floor.ts";
import { withPlus } from "../mechanics/fall/say.ts";
import { fallOf, fallRunOf } from "../mechanics/state.ts";
import { inkOnce, isRefused, parseAct, parseHow } from "../mechanics/how.ts";
import type { FallPayload, Order, StrikeRef, Thing } from "../mechanics/types.ts";
import { COLOUR_WORD, FALL } from "../mechanics/types.ts";
import { actDid, inWords, lightDid, orderDid } from "./did.ts";
import { asEarlier, endAsEarlier, endsWithLight } from "./earlier.ts";
import type { ClientKey, Kept, OrderChoice, PgAction, PgObs, PgState, Shape, TurnView } from "./shape.tsx";
import { KEY, draftOf, mechOf, moveKey, readKey } from "./shape.tsx";
import { cameBy, lookedOn, sameStep, toldBy } from "./told.ts";
import { TRIAL } from "./trying.ts";
import { findsNone, turnedBy } from "./turned.ts";
import type { TurnKeys } from "./turn.tsx";
import { NO_DRAFT, drafting, endDraft, gangOf, goesByName, handUids, lightKey, onTurn, orderOf, ordered, outcomeOf, planned, played, pressed, quiet, redraft, sameFight, sameOrder, spendOf, toldNow, turnKeys, turnKeysOf, turnOf, unreadBy, winsOf } from "./turn.tsx";

const STATUSES = statusTableOf(game);
const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));
const REFUSED = "That is no longer possible.";
const END = "endTurn:";
const MECH = `mech:${FALL}:`;

// ---- the client's own actions -------------------------------------------------------------------------------------

const clientAction = (key: ClientKey): PgAction => ({ t: "client", key });
const clientOf = (a: PgAction): ClientKey | null => (a.t === "client" ? a.key : null);
/** A hunt's key by its case. */
const hunted = (id: string): string | null => FIGHTS.find((f) => fightId(f.key) === id)?.key ?? null;
const packOf = (a: PgAction): Action | null => (a.t === "pack" ? a.action : null);

/** Who a run was lost to: the hunter of the hunt it ended in; null where no hunt ended it. */
const beater = (s: GameState): string | null => {
  const last = s.run.lastEncounter;
  return s.screen.screen !== "over" || last === null || last.result !== "loss" ? null : (game.content.cases[last.case]?.enemies[0]?.enemy ?? null);
};

/**
 * A new turn's draft with each order carried into it that its follower would now die of let go: it comes home and waits,
 * and dies there only where she sends it again. Regression (Pelagic's screen, 2026-12-22): a Rockfish that had struck the
 * hunter opened the next turn held by a kin and dying, and END TURN alone would have killed it. One let go frees the kin
 * that held it, so the rest are read again. A turn that wins as it stands is left as it stands.
 */
function safely(d: FallPayload | null, inner: GameState): FallPayload | null {
  let now = d;
  for (;;) {
    if (now === null || now.orders.length === 0) return now;
    const outcome = outcomeOf(inner, now);
    if (winsOf(outcome, theHunter(quiet(inner)))) return now;
    const dies = Object.entries(outcome?.after.followers ?? {}).flatMap(([id, f]) => (f.dies === null ? [] : [Number(id)]));
    const left: Order[] = now.orders.filter((o) => o.kind === "w" || !dies.includes(o.follower));
    if (left.length === now.orders.length) return now;
    now = { ...now, orders: left };
  }
}

/** A state of the pack's as this engine holds it: every follower waiting, no spend step. */
const held = (inner: GameState): PgState => ({ inner, draft: redraft(null, inner), spending: false });

// ---- the legal actions ---------------------------------------------------------------------------------------------

const packLegal = (l: { readonly key: string; readonly action: Action }): Legal<Shape> => ({ key: l.key as ActionKey, action: { t: "pack", action: l.action } });

/** A key's action: the client's own by its key, or the pack's end of the turn for END TURN's pack key. */
function keyLegal(key: ActionKey): Legal<Shape> {
  const k = readKey(key);
  if (k !== null) return { key, action: clientAction(k) };
  return { key, action: { t: "pack", action: { t: "endTurn", payload: key.slice(END.length) } } };
}

/** A setting's action from its key, `setting:<module>:<payload>` (core legalAction reads it so). */
function settingLegal(key: ActionKey, by: string): Legal<Shape> {
  return { key, action: { t: "pack", action: { t: "setting", id: by, payload: key.slice(`setting:${by}:`.length) } } };
}

const handOf = (o: Observation): number[] => (o.screen.view === "encounter" ? o.screen.hand.map((h) => h.uid as number) : []);

/**
 * The legal actions, read off the observation. Off a turn, the pack's own and the settings between fights (core lists
 * them outside `legal`; each has its control, ask T4-settings-client). On a turn, the pack's plays (none in the spend
 * step), END TURN in place of every end of the turn the pack lists, where the module takes one now, and the client's own keys (`turnKeys`).
 */
function legalOf(o: PgObs): Legal<Shape>[] {
  const t = o.turn;
  const settings = (o.gang?.settings ?? []).map((s) => settingLegal(s.key as string as ActionKey, s.by));
  if (t === null) return [...o.legal.map(packLegal), ...settings];
  const plays = t.spend?.open === true ? [] : o.legal.filter((l) => l.action.t !== "endTurn").map(packLegal);
  return [...plays, ...(t.end.why === null ? [keyLegal(t.end.key)] : []), ...turnKeys(t, handOf(o)).map(keyLegal)];
}

// ---- the steps -----------------------------------------------------------------------------------------------------

/** The client's own step's log: one block with no events, labelled with the key it took. */
const DRAFT_BLOCK = "draft";
const draftLog = (key: ActionKey): Log<GameEvent> => [{ block: DRAFT_BLOCK, label: key, children: [] }];

const blocksOf = (log: Log<GameEvent>): readonly EventBlock[] => log as unknown as readonly EventBlock[];
const isDraft = (b: EventBlock): boolean => (b.block as string) === DRAFT_BLOCK;
/** The pack's blocks of a step's log: every block but the client's. */
const packBlocks = (log: Log<GameEvent>): EventBlock[] => blocksOf(log).filter((b) => !isDraft(b));
/** The keys of the client's own steps in a log. */
const draftKeys = (log: Log<GameEvent>): ActionKey[] => blocksOf(log).flatMap((b) => (isDraft(b) ? [b.label as ActionKey] : []));

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/** Of the cards she named in the spend step before she went back to this turn, those that can still go. */
const namedStill = (s: PgState, now: NonNullable<TurnView["spend"]>): readonly number[] => {
  const there = new Set<number | null>([...handUids(quiet(s.inner)), ...now.comes]);
  return (s.named ?? []).filter((c) => there.has(c)).slice(-now.extra);
};

/** A client step: what it changes of the draft or the spend step. The key was checked against `turnKeys`. */
function clientStep(s: PgState, d: FallPayload, k: ClientKey): PgState {
  const spend = (open: boolean) => spendOf(quiet(s.inner), d, open)!;
  switch (k.t) {
    case "order":
      return { ...s, draft: ordered(s.inner, d, k.follower, k.order) };
    case "light":
      return { ...s, draft: { ...d, light: k.on } };
    case "spendOpen":
      return { ...s, spending: true, draft: { ...d, spend: namedStill(s, spend(true)) } };
    case "spendBack": {
      const { named: _, ...rest } = s;
      return { ...rest, spending: false, draft: { ...d, spend: [] }, ...(d.spend.length > 0 ? { named: d.spend } : {}) };
    }
    case "spend":
      return { ...s, draft: { ...d, spend: pressed(spend(true), k.card) } };
  }
}

/**
 * A step of the pack's: its state, the draft carried on (`redraft`), no spend step. Every run on the page is played by
 * hand, one an earlier build began too: she is asked who stays home for a card she takes (mechanics/fall/home.ts).
 */
function packStep(s: PgState, a: Action, key: ActionKey): Stepped<Shape> | { readonly ok: false; readonly reason: string } {
  const { r, step: by } = lookedOn(() => step(played(s.inner), { ...s.inner, run: byHand(s.inner.run) }, a));
  if (!r.ok) return { ok: false, reason: (r.rejected.reason === "illegal" && r.rejected.why) || REFUSED };
  const carried = s.draft !== null && sameFight(s.inner, r.state) ? s.draft : null;
  // Her orders outlast the turn; a Dazzle lies on a strike of this one.
  const draft = redraft(carried === null || a.t !== "endTurn" ? carried : { ...NO_DRAFT, orders: carried.orders }, r.state);
  const loose = [s.inner, r.state].every((x) => x.screen.screen !== "encounter") && keptBy({ t: "pack", action: a }, r.events) === null;
  const now = cameBy(by, { ...(loose ? { undoable: [...(s.undoable ?? []), key] } : {}), inner: r.state, draft: a.t === "endTurn" ? safely(draft, r.state) : draft, spending: false, ...(s.named !== undefined && carried !== null && a.t !== "endTurn" ? { named: s.named } : {}) });
  const { state, events } = s.stands === true ? stoodOver(s.inner, r) : r;
  return { ok: true, state: s.stands === true ? { ...now, inner: state, stands: true } : now, action: { t: "pack", action: a }, log: [...events, ...litBy(s.inner, r.state)] as unknown as Log<GameEvent> };
}

/** The lesson's fight, which this step may have won or lost: it stands as its events left it, and no reward and no ending follow. */
function stoodOver(was: GameState, r: { readonly state: GameState; readonly events: readonly EventBlock[] }): { readonly state: GameState; readonly events: readonly EventBlock[] } {
  if (was.screen.screen !== "encounter" || r.state.screen.screen === "encounter") return r;
  const events = r.events.filter((b) => b.block !== "encounterEnd");
  const seen = foldPlayerEvents(playerView(was), events, STATUSES).encounter!.enemies;
  const { enc } = was.screen;
  const enemies = enc.enemies.flatMap((e) => seen.filter((x) => x.uid === e.uid).map((x) => ({ ...e, hp: x.hp, statuses: x.statuses })));
  return { events, state: { ...r.state, run: { ...r.state.run, gold: was.run.gold }, screen: { screen: "encounter", enc: { ...enc, enemies, outcome: enemies.length === 0 ? "victory" : "loss" } } } };
}

/**
 * The moves a step brought to light: a dark hunter's, once her floor glows. The pack tells of a move only as it is
 * chosen, so the step says here that it shows now, and undo cannot take the step back. Regression (the player of
 * 2026-12-22): Lanternfish cast, the strikes read, and UNDO put it back in the hand and the mana in the cup.
 */
function litBy(before: GameState, after: GameState): readonly EventBlock[] {
  if (!onTurn(before) || !drafting(after) || !sameFight(before, after)) return [];
  const still = unreadBy(after);
  const enc = quiet(after).enc;
  const children = unreadBy(before).flatMap((uid): GameEvent[] => {
    const intent = still.includes(uid) ? null : (enc.enemies.find((e) => e.uid === uid)?.intent ?? null);
    return intent === null ? [] : [{ e: "intent", actor: uid, action: intent.action, hesitate: intent.hesitate }];
  });
  return children.length === 0 ? [] : [{ block: "play", label: "light", children }];
}

/** END TURN's key as the page offers it: on a turn that wins, the end of it, with the hand over its limit too (turn.tsx `endOf`). Only that case asks for the forecast. */
function endNow(s: PgState, t: TurnKeys): ActionKey {
  return t.end.key === KEY.spendOpen && winsOf(outcomeOf(s.inner, t.draft), theHunter(quiet(s.inner))) ? KEY.endTurn(endDraft(t)) : t.end.key;
}

/**
 * One step by key. On a turn: a client key the page offers now (`turnKeys`), END TURN's own key, or a play of the
 * pack's outside the spend step; no other end of the turn. Anywhere else: the pack's key, a setting's included.
 */
function stepOf(s: PgState, key: ActionKey): Stepped<Shape> | { readonly ok: false; readonly reason: string } {
  const t = turnKeysOf(s.inner, s);
  const k = readKey(key);
  if (t !== null) {
    if (key === (key === KEY.spendOpen || key.startsWith(END) ? endNow(s, t) : t.end.key)) {
      if (t.end.why !== null) return { ok: false, reason: t.end.why };
      return k !== null ? { ok: true, state: clientStep(s, t.draft, k), action: clientAction(k), log: draftLog(key) } : packStep(s, { t: "endTurn", payload: key.slice(END.length) }, key);
    }
    const ends = key.slice(END.length);
    if (key.startsWith(END) && t.end.why === null && endNow(s, t) !== KEY.spendOpen && endsWithLight(ends, t.draft, t.lights)) return packStep(s, { t: "endTurn", payload: endAsEarlier(ends, t.lights.lit.length) ?? ends }, key);
    if (k !== null) {
      const hand = s.inner.screen.screen === "encounter" ? s.inner.screen.enc.piles.hand.map((h) => h.uid as number) : [];
      return turnKeys(t, hand).includes(key) ? { ok: true, state: clientStep(s, t.draft, k), action: clientAction(k), log: draftLog(key) } : { ok: false, reason: REFUSED };
    }
    if (key.startsWith(END) || s.spending) return { ok: false, reason: REFUSED };
  } else if (k !== null) return { ok: false, reason: REFUSED };
  const g = played(s.inner), earlier = asEarlier(key);
  const l = legalAction(g, s.inner, key) ?? (earlier === null ? null : legalAction(g, s.inner, earlier));
  return l === null ? { ok: false, reason: REFUSED } : packStep(s, l.action, key);
}

// ---- the names -----------------------------------------------------------------------------------------------------

/** What a follower does by its order, as UNDO, the log and a key's name say it. */
export const VERB = { s: "strikes", g: "guards", e: "eats", w: "waits" } as const;

/** A follower by the name the floor shows it under. */
const followerName = (o: Observation, id: number): string => mechOf(o)?.fall.followers.find((f) => f.id === id)?.name ?? "A follower";

/** A shown strike by whose it is. */
function strikeSaid(o: Observation, ref: StrikeRef): string {
  if (typeof ref === "string") return strikeName(ref);
  const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => (x.uid as number) === ref) : undefined;
  return e === undefined ? "a small one's strike" : `${e.cast ?? e.name}'s strike`;
}

const handName = (o: Observation, uid: number): string => (o.screen.view === "encounter" ? o.screen.hand.filter((h) => (h.uid as number) === uid).map((h) => withPlus(h.name, h.tier))[0] : undefined) ?? "a card";

/** A client key's name, in the module's own verbs (mechanics/fall/payload.ts `name`), with no number of the workshop's. */
function clientName(o: PgObs, k: ClientKey): string {
  switch (k.t) {
    case "order":
      return `${followerName(o, k.follower)} ${VERB[k.order.kind]}${k.order.guards === undefined ? "" : `${k.order.kind === "g" ? "" : " and guards"} ${strikeSaid(o, k.order.guards)}`}`;
    case "light": {
      const on = k.on.filter((x) => o.turn?.lights.lit.includes(x) !== true);
      return `Halve ${andList((on.length === 0 ? k.on : on).map((x) => strikeSaid(o, x)))}`;
    }
    case "spendOpen":
      return "End turn";
    case "spendBack":
      return "Back";
    case "spend":
      return `${o.turn?.draft.spend.includes(k.card) === true ? "Keep" : "Spend"} ${handName(o, k.card)}`;
  }
}

/** A foe by its name. */
const foeName = (o: Observation, uid: number): string => {
  const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => (x.uid as number) === uid) : undefined;
  return e === undefined ? "a foe" : (e.cast ?? e.name);
};
/** A card she owns by its name: one in her hand, in a pile, or laid. */
const cardName = (o: Observation, uid: number): string => o.run.deck.filter((c) => (c.uid as number) === uid).map((c) => withPlus(c.name, c.tier))[0] ?? "a card";
/** What a play or an Act names, by their names: " on Whisk and Bosun", " with Nip". */
function thingsSaid(o: Observation, target: number | null, things: readonly Thing[]): string {
  const mine = things.filter((x) => x.t === "f").map((x) => followerName(o, x.id));
  const cards = things.filter((x) => x.t !== "f").map((x) => cardName(o, x.id));
  const on = [...(target === null ? [] : [foeName(o, target)]), ...mine];
  return `${on.length === 0 ? "" : ` on ${andList(on)}`}${cards.length === 0 ? "" : ` with ${andList(cards)}`}`;
}

/**
 * A card played, an Act, an ink or her stones, named from the key itself, or null for any other key. The pack names only
 * the keys its menu lists, each thing by its inner number too, which the text game needs and no page shows; and a play of
 * several marked things is in no menu.
 */
function playSaid(o: Observation, key: string): string | null {
  const p = /^play:(\d+)(?::e(\d+))?(?:>(.*))?$/.exec(key);
  if (p !== null) {
    const how = parseHow(p[3] ?? "");
    if (isRefused(how)) return null;
    const { way } = how;
    return `Play ${cardName(o, Number(p[1]))}${way.way === "young" ? " young" : way.way === "guest" ? ` aboard ${followerName(o, way.host)}` : ""}${how.place === undefined ? "" : ` in the place of ${followerName(o, how.place)}`}${thingsSaid(o, p[2] === undefined ? null : Number(p[2]), how.things)}`;
  }
  if (!key.startsWith(MECH)) return null;
  const a = parseAct(key.slice(MECH.length));
  if (isRefused(a)) return null;
  if (a.act === "stones") return `Stones: ${andList(a.colours.map((c) => COLOUR_WORD[c]))}`;
  if (a.act === "ink") return `Ink with ${andList(inkOnce(a.cards).map(({ card, colours }) => `${cardName(o, card)}${colours.length === 0 ? "" : ` as ${andList(colours.map((c) => COLOUR_WORD[c]))}`}`))}${(a.places ?? []).length === 0 ? "" : ` in the place of ${andList(a.places!.map((id) => followerName(o, id)))}`}`;
  if (a.act === "rise") return `${followerName(o, a.follower)} rises`;
  return `${followerName(o, a.follower)} acts${thingsSaid(o, a.target, a.things)}`;
}

/** An action's name, read from its key, so a key no longer offered is still named (a step's, after it). */
function nameOf(o: PgObs, key: ActionKey): string {
  if (o.turn !== null && key === o.turn.end.key) return o.turn.end.name;
  const k = readKey(key);
  if (k !== null) return clientName(o, k);
  const setting = o.gang?.settings.find((x) => (x.key as string) === key);
  if (setting !== undefined) return setting.name;
  // An Unknown's step after the price is paid costs nothing more: its name was "Take Firefly Squid, for paid" (2026-12-24, UNDO says it now).
  // And one practised has its + in every name (say.ts `withPlus`): UNDO read "Take Greenland Shark (practised)" (2026-12-27).
  return playSaid(o, key) ?? spokenName(o, key).replace(/, for paid$/, "").replace(/ \(practised\)/g, "+");
}

/** What she did by it, where its name does not turn into that by itself. */
function didOf(o: PgObs, key: ActionKey): Did | null {
  const k = readKey(key);
  if (k?.t === "order") {
    const { kind, guards, at } = toldNow(orderOf(o.turn?.draft ?? NO_DRAFT, k.follower), k.order);
    return orderDid(kind, inWords(followerName(o, k.follower)), guards === undefined ? null : strikeSaid(o, guards), at === undefined ? null : foeName(o, at));
  }
  if (k?.t === "light") return lightDid(nameOf(o, key).replace(/^Halve /, ""));
  return actDid(key, nameOf(o, key), (id) => inWords(followerName(o, id)));
}

/** The lines a client step says: a change of the draft, never the spend step opened or left. */
function draftLines(log: Log<GameEvent>, before: PgObs): string[] {
  return draftKeys(log).flatMap((key) => {
    const k = readKey(key);
    return k === null || k.t === "spendOpen" || k.t === "spendBack" ? [] : [`${clientName(before, k)}.`];
  });
}

// ---- the pack's turn, made by this engine's keys --------------------------------------------------------------------

/**
 * The client keys that turn the draft into `target` and end the turn on it, each taken by the module when its turn
 * comes: every follower whose order changes, the spend step's cards, then END TURN. An order the module would take alike (a follower
 * not named waits) is left as it stands, so the end may name what the target leaves out.
 */
function turnRoute(start: PgState, target: FallPayload): { readonly keys: readonly ActionKey[]; readonly state: PgState } {
  const out: ActionKey[] = [];
  let q = start;
  const take = (key: ActionKey): boolean => {
    const r = stepOf(q, key);
    if (!r.ok) return false;
    q = r.state;
    out.push(key);
    return true;
  };
  if (q.spending) take(KEY.spendBack);
  const want = (id: number): OrderChoice => orderOf(target, id);
  const ids = q.inner.screen.screen === "encounter" ? (fallOf(quiet(q.inner))?.followers ?? []).map((f) => f.id) : [];
  for (const id of ids) if (q.draft !== null && !sameOrder(want(id), orderOf(q.draft, id))) take(KEY.order(id, want(id)));
  // Then where the Dazzles lie, one after another: from where they lie with those orders given. A target that names none has
  // them where they come down by themselves, also out of a draft that moved one (2026-12-24: it went on from there).
  const { light: moved, ...unmoved } = q.draft ?? NO_DRAFT;
  const light = target.light ?? (moved === undefined ? [] : (turnKeysOf(q.inner, { ...q, draft: unmoved })?.lights.lit ?? []));
  for (const to of light) {
    const lights = q.draft === null ? undefined : turnKeysOf(q.inner, q)?.lights;
    const key = lights === undefined ? null : lightKey({ lights }, to, lights.lit.find((x) => !light.includes(x)));
    if (key !== null) take(key);
  }
  const d = () => q.draft ?? NO_DRAFT;
  // Where those that strike, eat, or guard against one strike do it in another order than it wants, all are taken out and
  // put back, the first of them first: strikers before the guards, whose strike one of them may be the cause of.
  const as = (p: FallPayload, of: "s" | "e" | StrikeRef): readonly number[] => p.orders.flatMap((o) => (o.kind === of || o.guards === of ? [o.follower] : []));
  if ((["s", "e", ...new Set(target.orders.flatMap((o) => o.guards ?? []))] as const).some((of) => as(d(), of).join() !== as(target, of).join()))
    for (const kind of ["s", "e", "g"] as const) for (const { follower: id } of target.orders.filter((o) => o.kind === kind)) if (take(KEY.order(id, { kind: "w" }))) take(KEY.order(id, want(id)));
  if (turnKeysOf(q.inner, q)?.end.key === KEY.spendOpen && take(KEY.spendOpen)) {
    // Where the target names none, or too few, the page is given those the engine would take.
    const want = goesByName(quiet(q.inner), { ...d(), spend: target.spend });
    for (const c of d().spend) if (!want.includes(c)) take(KEY.spend(c));
    for (const c of want) if (!d().spend.includes(c)) take(KEY.spend(c));
  }
  const last = turnKeysOf(q.inner, q);
  const end = last === null ? undefined : endNow(q, last);
  if (end !== undefined && !take(end)) out.push(end);
  return { keys: out, state: q };
}

/** Whom the advice leaves at home for a card just taken: a player of the pack's has no view of its own on it, and its deck would only grow. */
const stays = (s: PgState): number | null => advised(played(s.inner), s.inner.run, fallRunOf(s.inner.run));

/**
 * Each of the pack's keys as this engine's, stepped on a copy so each later key meets the state the earlier made. A key
 * this engine refuses is handed on as it is: the player is asked again from where the keys lead.
 */
function route(s: PgState, keys: readonly string[]): ActionKey[] {
  const out: ActionKey[] = [];
  let q = s;
  for (const key of keys) {
    const target = onTurn(q.inner) && key.startsWith(END) ? draftOf(key.slice(END.length)) : null;
    if (target !== null) {
      const made = turnRoute(q, target);
      out.push(...made.keys);
      q = made.state;
      continue;
    }
    const r = stepOf(q, key as ActionKey);
    if (r.ok) q = r.state;
    out.push(key as ActionKey);
    for (let uid = stays(q); uid !== null; uid = stays(q)) {
      const home = moveKey(uid, "home");
      const sent = stepOf(q, home);
      if (!sent.ok) break;
      q = sent.state;
      out.push(home);
    }
  }
  return out;
}

// ---- the engine ----------------------------------------------------------------------------------------------------

/**
 * Undo (SPEC §6.9): a play, a hand choice or a look's answer is undoable when its events revealed nothing (the
 * template's rule). The owner, 2026-12-21: "when you draw a card (something that you couldn't know beforehand) you can't
 * do that and then undo". A look's answer only moves cards she has seen (one to her hand, the others to the bottom); it
 * was kept as if it drew, so an answer could not be taken back (Pelagic's undo, 2026-12-21; its regression test is
 * test/undo.test.tsx). One that draws after it still reveals, and is kept.
 *
 * The owner, 2026-12-24, for every roguelike: "It should also let you undo shopping decisions and choices when you haven't
 * moved on yet". So between two hunts whatever she chose at a stop can be taken back until she sets out for the next one:
 * a thing bought, a practice, a rest, a way of an Unknown, a card or keepsake taken or passed, and the page left. All of it
 * was told before she chose. What stays is the way itself (`travel`), and the step that opens the next act, whose slope is seen then.
 */
const STAYS: ReadonlySet<Action["t"]> = new Set(["endTurn", "travel"]);
/** What a step showed that was hidden before it (the first such event's kind), or null: what makes a step one undo cannot take back. */
function revealed(e: GameEvent): Kept | null {
  switch (e.e) {
    case "cardMoved":
      return e.from === "unseen" ? (e.to === "revealed" ? "look" : "draw") : e.to === "revealed" ? "look" : null;
    case "shuffled":
      return "shuffle";
    case "intent":
      return "intent";
    case "arrived":
      return "arrive";
    default:
      return null;
  }
}

/**
 * Why undo cannot take a step back, or null where it can (`undoable`): a change of the draft always can; a step of the
 * pack's can when its kind may be taken back and its events showed nothing hidden. The UNDO control says the why where
 * it stands (undo.tsx), read off the step's shown events by the slice (slice.tsx `onStep`).
 *
 * A step that opened a turn is no step of that turn, whatever its events showed first. Regression (the undo check,
 * 2026-12-21): a fight's start and most turns' starts bring kin in or show a move before the turn starts, and UNDO's
 * first word to a new player was "CAN'T UNDO / kin came in". Nor is one that opened an act, whose slope is seen then.
 */
export function keptBy(a: PgAction, blocks: readonly LogEntry[]): Kept | null {
  if (a.t === "client") return null;
  if (walk(blocks, (e) => e.e === "turnStarted" || e.e === "encounterEnded" || e.e === "actStarted" || e.e === "runEnded")) return "turn";
  let why: Kept | null = null;
  walk(blocks, (e) => (why = revealed(e)) !== null);
  return why ?? (!STAYS.has(a.action.t) ? null : a.action.t === "endTurn" ? "turn" : "step");
}

/**
 * What one press of UNDO takes back (2026-12-21, the owner's undo: one step a press; the undo check). The spend step is a
 * menu: opening or leaving it plans nothing. So a press goes past one opened and left again (its BACK), which left the
 * turn as it was; and with it standing open and nothing marked in it yet, shuts it alone.
 */
export function undoSpan(keys: readonly ActionKey[]): { readonly steps: number; readonly named: number } {
  const at = (i: number): ClientKey["t"] | null => (i < 0 ? null : (readKey(keys[i]!)?.t ?? null));
  let top = keys.length - 1;
  while (at(top) === "spendBack") {
    while (top >= 0 && at(top) !== "spendOpen") top--;
    top--;
  }
  return top < 0 ? { steps: keys.length, named: keys.length - 1 } : { steps: keys.length - top, named: top };
}

/**
 * The player's own steps: a press during their replay ends it and is taken; any other replay a press skips. Every step of a
 * stop is such. Regression (2026-12-23): a keepsake bought, a card practised or a way of an Unknown taken swallowed the next
 * press, so a second thing bought quickly was not.
 */
const OWN: ReadonlySet<Action["t"]> = new Set([
  "play", "scryPlace", "chooseCard", "doneChoosing", "takeCard", "skipCard", "buyCard", "setting",
  "buyRelic", "removeCard", "tradeCard", "leaveFence", "upgrade", "copyCard", "finishStudy", "offDuty", "takeThing", "takeRelic", "leaveRelic", "leavePiece", "letGo",
  "mech",
]);

/** What the page reads of each state. A state never changes, and one press asks for the same one several times over: the store, UNDO, the tests' played runs. */
const seen = new WeakMap<PgState, PgObs>();
function observed(s: PgState): PgObs {
  const was = seen.get(s);
  if (was !== undefined) return was;
  const o = lookAt(s);
  seen.set(s, o);
  return o;
}
function lookAt(s: PgState): PgObs {
  const o = observe(played(s.inner), s.inner);
  const turn = turnOf(s.inner, s);
  const { run } = s.inner;
  return sameStep(s, { ...o, turn, plan: planned(s.inner, s.draft, turn), gang: gangOf(o), deck: deckView(played(s.inner), run, fallRunOf(run)), ways: waysHere(played(s.inner), run, fallRunOf(run)), unknown: unknownAt(played(s.inner), run, fallRunOf(run))?.piece ?? null, unknownsMet: unknownsMet(played(s.inner), run, fallRunOf(run)), won: run.lastEncounter?.result === "victory" ? hunted(run.lastEncounter.case) : null, away: fallRunOf(run).away === true, foot: hunted(bossCase(game, run))!, beatBy: beater(s.inner), hunts: run.closed.length, undoable: s.undoable ?? [] });
}

export const engine: Engine<Shape> = {
  // Its own: the template's is the chassis's state (SCHEMA), the bench's SCHEMA * 100 + 1, Last Train's and delve's + 2.
  schema: SCHEMA * 100 + 3,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  /**
   * A run goes on in the next build where it stands, each follower where she put it if it may still act there (turn.tsx `redraft`).
   * Regression (harness's check of runs carried over, 2026-12-23): a turn half planned came back with every follower at home.
   */
  migrateSave: (state) => {
    const { inner: was, draft, undoable, spending } = state as PgState;
    const inner = continueRetired(game, was);
    const on = inner === null ? null : redraft(draft, inner);
    // UNDO's steps are carried over too (the shell's game.ts), so what they took can still be put back (loops/carried.ts, 2026-12-24).
    return inner === null ? null : { ...held(inner), draft: on, ...(spending && on !== null ? { spending, draft: { ...on, spend: draft!.spend } } : {}), ...(undoable === undefined ? {} : { undoable }) };
  },
  variants: VARIANTS,
  newRun: (setup, profile) => held(newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) })),
  variantOf: (s) => s.inner.run.tuning ?? null,
  observe: observed,
  legal: legalOf,
  step: stepOf,
  present: (s) => playerView(s.inner),
  // The game's own statuses: a fight's start and a foe coming in hold each of them at 0, as the engine gives them (X4c).
  fold: ({ told, turned, foundNone, ...view }, event) => ({ ...foldPlayerEvents(view, [{ block: "play", label: "", children: [event] }], STATUSES), told: (event.e === "mech" ? toldBy(event.about) : null) ?? told, turned: turnedBy(turned, event), ...(findsNone(event) ? { foundNone: (foundNone ?? 0) + 1 } : foundNone === undefined ? {} : { foundNone }) }),
  differ: (a, b) => {
    const keys = (Object.keys(b) as (keyof View)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => playerEvents(packBlocks(log), before, after) as unknown as Log<GameEvent>,
  name: nameOf,
  did: didOf,
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  narrate: (log, before, after) => [...narrate(packBlocks(log), before, after, { turns: "rule" }), ...draftLines(log, before)],
  own: (a) => clientOf(a) !== null || OWN.has(packOf(a)!.t),
  // A change of the draft shows nothing hidden: undo takes it back. The pack's steps keep the template's rule.
  undoable: (a, log) => keptBy(a, packBlocks(log)) === null,
  undoSpan,
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(packBlocks(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(packBlocks(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  marks: (log, before) => coreMarks(game, packBlocks(log), before),
  // A run that opens on a fight: no step opens it, so the first observation says it.
  opening: (first) => coreOpening(first),
  // A boss opened by the page's address (trying.ts): none till that part of the script is here.
  get starts() {
    return TRIAL.now().it?.BOSS_STARTS ?? {};
  },
  seedIfOver: (s) => (s.inner.screen.screen === "over" ? s.inner.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [] };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (p, s) => (p.coldOpensSeen.includes(s.inner.run.coldOpen) ? p : { ...p, coldOpensSeen: [...p.coldOpensSeen, s.inner.run.coldOpen] }),
    afterRun: (p, s) => profileAfterRun(p, s.inner),
  },
  // A player of the pack reads `inner`. A turn it plays in a fight ends on a payload: here, its plays as the pack's
  // keys, then each change of the draft, the spend step's cards, and END TURN. Every other key is the pack's own. `enter` holds a pack's state with every follower waiting (the generated sweep's start).
  pack: {
    state: (s) => s.inner,
    route,
    enter: (pack) => held(pack as GameState),
  },
};
