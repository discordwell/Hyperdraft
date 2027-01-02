// What each end of the turn will do, priced by the engine's own step, and the run's gods (T7 r1, unit engine,
// 2026-12-14; brought to the T4 r4 rules by unit client, 2026-12-20; the contract is shape.tsx `End`, `LineTurn`, `Gods`).
//
// Each end open now is stepped with its key (core `step` works on its own copy, so the state is never touched) and read
// off that step's own log: what each foe is down by the step's end and who falls, the Ultimates the landing lands, what
// their turn takes off her in health and coin, the Grip she spends, whether she wipes out, and what Dead Hang holds. Her
// wipe-out is paid as her next turn starts (line/ride.ts `lineTurnStart`), inside the same step, so the step is read to
// its end, or to the fight's. Beside those numbers each end carries the line's own words for it (`LineView.lands`,
// `LineView.ride`; promises 3 and 4), which say the same thing in a sentence. Where core's own plan of that end says part
// of their turn cannot be known (an intent hidden, a card she has not seen), `after` is null: the copy saw the real one,
// and the page shows none of it.

import type { CardFaceView, CardUid, EffectSource, Game, GameEvent, GameState, LegalAction, LogEntry, Observation } from "../../../packages/core/src/index.ts";
import { cardDef, cardLabel, cardTextAt, createLog, encSim, endTurnPlan, gameForRun, observe, payloadsOf, step, tierMark, topTier } from "../../../packages/core/src/index.ts";
import { spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, CardFace } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { part } from "../content/keys.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { debtRunOf, lineRunOf } from "../mechanics/state.ts";
import type { BlessingId, DebtRun, Kind, LandPrice, Landing, LineState, ThingPrice, Towed } from "../mechanics/types.ts";
import { emptyBar } from "../mechanics/types.ts";
import { nameOfCard } from "../mechanics/line/card-name.ts";
import { FOE_EV } from "../mechanics/line/foes.ts";
import { DEBT, DEBT_EV, KINDS, LINE, LINE_EV } from "../mechanics/types.ts";
import { foeLineOf } from "../mechanics/line/data.ts";
import { closes } from "../mechanics/line/in-place.ts";
import { lostBy } from "./lost.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { End, FightMech, Gods, GodsOf, LineTurn, Seized, TookBy, TurnOf, Took, UpgradesOf } from "./shape.tsx";
import { ART, MARK_NAME, mechOf, planHides, readEnd } from "./shape.tsx";
import { look } from "./art.tsx";
import { blowSays, carries, madeOf, reachesNext } from "./playback.ts";
import { Counted, blowsOf, withEnergy, withFall, withGrip } from "./bill.ts";
import type { Bill, BillPart, PartWhy } from "./bill.ts";
import { fixedFrom } from "./signs.tsx";
import { faceOf, viewOfFace } from "./table.tsx";

/** What one end's step did. */
type Read = {
  /** By foe, in the order the step first touched him: what he is down, whether he fell, whether something besides a blow took him out of the fight, before their turn or (`late`) as hers starts again, and the health he got back up with. */
  readonly foes: Map<number, { down: number; falls: boolean; goes: boolean; late: boolean; healed: number; up: number; twice: boolean; by?: TookBy }>;
  /** Her own blows on them, as they came. */
  readonly blows: Of<"hit">[];
  /** Whose rule has just said that it does something: whoever is hit then, and by no attack, or leaves, has it from there. A card or a part of hers that hits them says so in its turn. */
  says: "place" | "debt" | null;
  /** Her health and coin, as the step moved them (negative: taken). */
  hers: number;
  coin: number;
  /** What her Block took of their hits. */
  blocked: number;
  /** She was down, and Bail Money stood her up: the health she stood up at. */
  down: boolean;
  bail: number;
  /** What the end itself had taken off her before their turn, whatever they then do. */
  own: number;
  /** What of that was a price and no hit: the place's for the landing, a gift's. */
  price: number;
  /** Who had taken what by then, and the Ultimates landed. */
  before: Pick<Read, "foes" | "ultimates" | "coin"> | null;
  /** Their turn ran (not when the landing ended the fight). */
  theirs: boolean;
  /** The fight ended with nobody of theirs left. */
  won: boolean;
  /** The kinds the landing landed four or more of (the line's `ultimate` events). */
  readonly ultimates: Set<Kind>;
  grip: number;
  wipeOut: boolean;
  held: number;
  /** What the line has just said is coming for her: her next loss is it. */
  comes: "closes" | "falls" | "hangs" | "mark" | null;
  /** Who has just stepped in: a hit on her before anything else happens is his, as he comes (mechanics/line/spots.ts `spotCame`). */
  came: number | null;
  /** The cards the end itself puts on top of her draw pile. */
  readonly back: Set<number>;
  /** What the last hit on her was. */
  hit: PartWhy | "theirs";
  /** Who lost the turn he was about to have, before anyone moved. */
  readonly stops: Set<number>;
  /** The place's trick: done, or not to be done any more, and that before anyone moved. */
  trick: "done" | "lost" | "lostLater" | null;
  /** Every cause by itself, before her Block (bill.ts), and what of it came before their turn: that is known whatever they hide. */
  readonly bill: Counted;
  known: readonly BillPart[];
  /** One of them is acting, so a hit is a blow of his. */
  acts: boolean;
  /** A blow of theirs reached her or her Block: once Bail Money has paid, nothing else that turn does. */
  meets: boolean;
  /** Their turn is over: Block that comes after it stops nothing of this end. */
  over: boolean;
  /** Her line has just landed in the middle of their turn: the card that did it says so next. */
  answers: boolean;
  /** The card that did, by its name. */
  answered: string | null;
  /** Whoever one of them has called up in their turn. */
  readonly called: string[];
};

type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;
const foeAt = (r: Read, uid: number) => {
  const at = r.foes.get(uid) ?? { down: 0, falls: false, goes: false, late: false, healed: 0, up: 0, twice: false };
  r.foes.set(uid, at);
  return at;
};

type Asker = Pick<BillPart, "name" | "art" | "god" | "fixed" | "foe">;

function readEvent(r: Read, e: GameEvent, askerOf: (by: EffectSource) => Asker): void {
  switch (e.e) {
    case "hp":
      if (e.unit.unit === "player") {
        r.hers += e.delta;
        if (e.delta > 0) r.bill.add({ why: "mends", n: e.delta });
        else if (e.delta < 0) {
          // What a hit takes is counted as it lands (`hit`).
          if (e.cause !== "damage") r.bill.add(r.comes === "falls" || r.comes === "closes" || r.comes === "mark" ? { why: r.comes, n: -e.delta, through: true } : { why: e.by?.src === "module" && e.by.id === LINE ? "place" : "asks", n: -e.delta, through: true, ...(e.by === undefined ? {} : askerOf(e.by)) });
          r.comes = null;
        }
        if (!r.theirs && e.delta < 0 && e.by !== undefined && e.by.src !== "enemy") r.price -= e.delta;
        if (e.after <= 0) r.down = true;
        else if (r.down) {
          r.down = false;
          r.bail = e.after;
        }
      } else {
        const f = foeAt(r, e.unit.uid);
        f.down -= e.delta;
        // A mend on their turn (the Wrights' Bless the Wheels), said apart from the hit (T7 r6, looker-rules 3: a landing
        // the mend undid whole said "You take nothing" and no word of the foe's health coming back).
        if (e.delta > 0) f.healed += e.delta;
        // Up again, and hit by what the landing sets off after it: he is left with that.
        if (f.up > 0 && e.after > 0) f.up = e.after;
      }
      return;
    case "cardMoved":
      if (!r.theirs && e.to === "window") r.back.add(e.card as number);
      return;
    case "gold":
      r.coin += e.delta;
      return;
    case "defeated":
      if (e.how !== "fled") {
        const f = foeAt(r, e.enemy);
        // One that got back up and is down again.
        f.twice = f.up > 0;
        f.falls = true;
      } else if (!r.theirs || r.over || r.says === "debt") {
        // One of them who goes on his own move is no work of this end's; one whose debt a landing in the middle of their hits pays is.
        // Up again from the landing by then (Encore), he is gone all the same.
        const f = foeAt(r, e.enemy);
        Object.assign(f, r.theirs ? { late: true } : { goes: true }, { by: r.says ?? "place" }, f.up > 0 ? { falls: false, up: 0 } : {});
        if (r.says === "debt") r.says = null;
      }
      return;
    case "hit":
      if (e.target.unit !== "player") {
        if (e.attack && !r.theirs) r.blows.push(e);
        else if (!e.attack && e.amount > e.absorbed && r.says === "place") foeAt(r, e.target.uid).by = "place";
        return;
      }
      r.blocked += e.absorbed;
      r.meets ||= r.acts && (e.taken ?? 0) < e.amount;
      // What Kick Out lets down on her in the middle of his blow is counted in that blow (core's plan has all of his act in one).
      r.hit = r.acts ? "theirs" : r.comes === "closes" || r.comes === "hangs" ? r.comes : r.came !== null ? "enters" : "strikes";
      r.bill.hit(r.hit, e.amount - (e.taken ?? 0), e.absorbed);
      if (e.absorbed >= e.amount) r.comes = null;
      r.came = null;
      return;
    case "block":
      if (e.unit.unit === "player" && !r.over) r.bill.block(e.delta);
      return;
    case "intent":
      if (e.hesitate && !r.theirs && e.actor !== null) r.stops.add(e.actor);
      return;
    case "arrived":
      // Up once more, however often he fell before (the Collector under Encore).
      if (r.foes.get(e.enemy)?.falls === true) Object.assign(foeAt(r, e.enemy), { up: e.hp, twice: false });
      else r.came = e.enemy;
      if (r.theirs && r.acts && e.name !== undefined) r.called.push(e.name);
      return;
    case "mech":
      if (!(e.ev === LINE_EV.spotMoved && e.about?.foe === r.came)) r.came = null;
      if (e.by === DEBT && e.ev === DEBT_EV.letGo) r.says = "debt";
      else if (e.by === LINE && (e.ev === LINE_EV.spotMoved || e.ev === LINE_EV.spotDone)) r.says = "place";
      else if (e.by === LINE && (e.ev === LINE_EV.fired || e.ev === LINE_EV.landed)) r.says = null;
      if (e.by !== LINE) return;
      if (e.ev === LINE_EV.landed) r.answers = r.theirs;
      else if (e.ev === LINE_EV.fired && r.answers && typeof e.about?.card === "number") {
        r.answers = false;
        r.answered ??= askerOf({ src: "card", card: e.about.card as CardUid, attack: false }).name ?? null;
      }
      if (e.ev === LINE_EV.spotDone) r.trick = "done";
      else if (e.ev === LINE_EV.spotLost) r.trick ??= r.theirs ? "lostLater" : "lost";
      if (e.ev === LINE_EV.ultimate && KINDS[e.n] !== undefined) r.ultimates.add(KINDS[e.n]!);
      else if (e.ev === LINE_EV.grip) r.grip += 1;
      else if (e.ev === FOE_EV.torn) r.grip += e.n;
      else if (e.ev === LINE_EV.crumpled) {
        // A blow her line takes is one that meets her, and stands over him though none of it is left for her.
        r.meets ||= r.acts;
        r.bill.line(r.hit, (e.about?.own as { readonly spared: number }).spared, e.n);
      }
      else if (e.ev === LINE_EV.fired && e.about?.relic === part("tow_rope")) {
        // It stands over whoever struck it, though none of it is hers.
        r.meets ||= r.acts;
        r.bill.tows(r.hit, e.n, e.about.own as unknown as Towed);
        r.comes = null;
      }
      else if (e.ev === LINE_EV.wipedOut) {
        r.wipeOut = true;
        r.comes = e.n > 0 ? "falls" : null;
      }
      else if (e.ev === LINE_EV.rode || e.ev === LINE_EV.closedIn) r.comes = e.n > 0 ? "closes" : null;
      else if (e.ev === LINE_EV.mark) r.comes = "mark";
      else if (e.ev === LINE_EV.held) r.held = e.n;
      else if (e.ev === LINE_EV.heldLanded) {
        r.held = 0;
        r.comes = "hangs";
      }
      return;
    default:
      return;
  }
}

/** Reads a step's log in order, to its end or the fight's. */
function readStep(log: readonly LogEntry[], askerOf: (by: EffectSource) => Asker): Read {
  const r: Read = { foes: new Map(), hers: 0, coin: 0, blocked: 0, down: false, bail: 0, own: 0, price: 0, before: null, theirs: false, won: false, ultimates: new Set(), grip: 0, wipeOut: false, held: 0, comes: null, came: null, hit: "theirs", back: new Set(), stops: new Set(), trick: null, bill: new Counted(), known: [], acts: false, meets: false, over: false, answers: false, answered: null, called: [], blows: [], says: null };
  let done = false;
  const visit = (x: LogEntry): void => {
    if (done) return;
    if ("block" in x) {
      if (x.block === "enemyTurn" && !r.theirs) {
        r.theirs = true;
        r.own = Math.max(0, -r.hers);
        r.known = [...r.bill.parts];
        r.before = { foes: new Map([...r.foes].map(([uid, f]) => [uid, { ...f }])), ultimates: new Set(r.ultimates), coin: r.coin };
      }
      const acts = x.block === "enemyAct" || x.block === "sceneAct";
      if (acts) r.acts = true;
      r.says = null;
      for (const c of x.children) visit(c);
      if (acts) r.acts = false;
      if (x.block === "enemyTurn") r.over = true;
      return;
    }
    if (x.e === "encounterEnded") {
      r.won = !r.down;
      done = true;
      return;
    }
    readEvent(r, x, askerOf);
  };
  for (const x of log) visit(x);
  return r;
}

/** The line's state in the state's fight, or null off a fight. */
function lineInFight(state: GameState): LineState | null {
  if (state.screen.screen !== "encounter") return null;
  return (state.screen.enc.mech?.[LINE] as unknown as LineState | undefined) ?? null;
}

/** The one blessing that takes health of her, each time she lands (mechanics/debt/blessings.ts). */
const BLEEDS = "bloodIn" satisfies BlessingId;
/** The one of them, the part, the card or the blessing of hers a loss comes of, by its name and its picture, a blessing by its god; what the line takes without a word of falling off is the place's price (spot-verbs.ts `placeCostsHer`). */
function asker(g: Game, state: GameState, by: EffectSource): Asker {
  if (by.src === "module") return by.id === LINE ? { name: "This place" } : { name: blessingDef(BLEEDS).name, god: blessingDef(BLEEDS).god };
  // His price, where she couldn't pay it in coin (mechanics/line/foes.ts `charges`).
  if (by.src === "enemy") {
    const him = state.screen.screen === "encounter" ? state.screen.enc.enemies.find((e) => e.uid === by.enemy) : undefined;
    return him === undefined ? { foe: true } : { name: g.content.enemies[him.enemy]?.name ?? "He", foe: true };
  }
  if (by.src === "relic") {
    const name = g.content.relics[by.relic]?.name;
    return name === undefined ? {} : { name, art: ART.part(by.relic) };
  }
  const card = by.src === "card" || by.src === "habit" ? state.run.deck[by.card] : undefined;
  if (card === undefined) return {};
  const name = nameOfCard(g, card.card, card.tier), art = look.cardArt(card.card);
  return { name, ...(art === null ? {} : { art }), ...(tierMark(g, cardDef(g.content, card.card), card.tier).plus > 0 ? { fixed: true as const } : {}) };
}

/** The energy the turn after an end begins with, as its step went; while a move of theirs is hidden, only what is owed of it by now; null where no turn comes after it. */
function beginsWith(before: GameState, after: GameState, usual: number, hidden: boolean): number | null {
  if (after.screen.screen !== "encounter" || before.screen.screen !== "encounter" || after.screen.enc.outcome !== null || after.screen.enc.turn === before.screen.enc.turn) return null;
  return hidden ? Math.max(0, usual + Math.min(0, lineInFight(before)?.next.energy ?? 0)) : after.screen.enc.player.energy;
}

/** Each of them a landing goes over, in that order, and what its blow says on him (beats.tsx says the same as it falls); of one on the place's thing, all that comes down on him. */
function goesOver(g: Game, state: GameState, blows: readonly Of<"hit">[], landing: Landing, thing: boolean): NonNullable<End["over"]> {
  const on = (e: Of<"hit">): number => (e.target.unit === "enemy" ? (e.target.uid as number) : -1), reached = new Set<number>([...landing.fells, ...Object.keys(landing.hurts).map(Number)]);
  const his = blows.filter((e) => reached.has(on(e))), first = his.filter((e, i) => his.findIndex((x) => on(x) === on(e)) === i), times = carries(g, state.run.relics);
  const allOf = (uid: number): Pick<Of<"hit">, "amount" | "absorbed" | "taken"> => his.filter((x) => on(x) === uid).reduce((n, x) => ({ amount: n.amount + x.amount, absorbed: n.absorbed + x.absorbed, taken: n.taken + (x.taken ?? 0) }), { amount: 0, absorbed: 0, taken: 0 });
  return first.map((e, i) => ({ uid: on(e), n: thing ? blowSays(allOf(on(e)), landing.deals + (landing.rest?.foe === on(e) ? landing.rest.n : 0)) : blowSays(e, reachesNext(landing.deals, first.slice(0, i), times)) }));
}

/** The tricks a landing makes better for good, and what it says of them: by a card of the line (High Five), and by what she skates on (the Notched Deck). */
function betterBy(price: LandPrice | ThingPrice | null): Pick<End, "fixes"> {
  const notches = price !== null && "notches" in price ? price.notches : undefined, by = [...(price?.fixes === undefined ? [] : [price.fixes]), ...(notches === undefined ? [] : [{ of: [notches.of], says: notches.says }])];
  return by.length === 0 ? {} : { fixes: { of: [...new Set(by.flatMap((b) => b.of))], says: by.map((b) => b.says).join(" ") } };
}

/** One end of the turn, priced by its own step, with the line's words for it. `usual`: the energy a turn of hers begins with. */
function priced(g: Game, state: GameState, l: LegalAction, name: string, mech: FightMech | null, usual: number): End | null {
  const end = readEnd(l.key);
  if (end === null || l.action.t !== "endTurn") return null;
  const done = step(g, state, l.action);
  if (!done.ok) throw new Error(`turn.tsx: the engine refused ${l.key}, which it lists as legal`);
  const read = readStep(done.events, (by) => asker(g, state, by));
  // Their turn as core's own plan of this end has it: who strikes, for how much, and whose move is hidden.
  const plan = read.theirs ? endTurnPlan(g, state, l.action.payload) : null, hidden = planHides(plan);
  // Regression (2026-12-24): Kick Out lands the line on whoever hits her, and RIDE ON said "Long Mask takes 80" of one whose move was hidden then, so
  // she knew that he would. With a move hidden an end does to them what it had done before they moved.
  const r = hidden && read.before !== null ? { ...read, ...read.before, won: false } : read;
  // Whoever the place takes away is out of it with a health nothing touched, and so is one who goes by what their turn did to her.
  const goes = (f: { readonly goes: boolean; readonly late: boolean; readonly falls: boolean }): boolean => !f.falls && (f.goes || f.late);
  const took: Took[] = [...r.foes].flatMap(([uid, f]) => (f.down > 0 || f.healed > 0 || goes(f) ? [{ uid, hp: Math.max(0, f.down), falls: f.falls, ...(goes(f) ? { goes: true as const } : {}), ...(f.healed > 0 ? { healed: f.healed } : {}), ...(f.down < 0 ? { hit: f.down + f.healed } : {}), ...(f.up > 0 ? { up: f.up } : {}), ...(f.twice ? { twice: true as const } : {}), ...(f.by === undefined ? {} : { by: f.by }) }] : []));
  const known = { takes: Math.max(0, -r.hers), blocked: r.blocked, coin: Math.max(0, -r.coin), grip: r.grip, wipeOut: r.wipeOut, held: r.held, ...(r.price > 0 && r.price < -r.hers ? { price: r.price } : {}), ...(r.bail > 0 ? { bail: r.bail } : {}) };
  const brought = (read.before ?? read).coin;
  const line = mech?.line ?? null;
  const land = end.t === "land" ? (line?.lands.find((x) => x.foe === end.foe) ?? null) : null;
  const thing = end.t === "thing" ? (line?.thing ?? null) : null;
  const by = land ?? thing ?? (end.t === "ride" ? line?.ride : undefined), debts = { letsGo: by?.letsGo ?? 0, ...(by?.gone === undefined ? {} : { gone: by.gone }) };
  // The spot's trick, where this end does it, by the name its button wears.
  const did = end.t === "ride" ? line?.ride.trick : (land ?? thing)?.landing.trick;
  const row = did === undefined ? null : rowOf(line?.spot.trick?.key ?? "");
  // Where the place has no trick of its own at this end, what whoever it lets in does stands there with its picture.
  const lets = did === undefined && !r.won ? land?.lets : undefined, own = lets === undefined ? null : rowOf(line?.spot.trick?.key ?? "");
  // What it does to a trick still open: lost with this end, or left undone in a fight it wins.
  const open = line?.spot.trick?.state === "open" ? line.spot.trick : null;
  const loses = open !== null && r.trick !== "done" && (r.trick === "lost" || (r.trick === "lostLater" && !hidden) || (r.won && open.pays.length > 0));
  const lost = land === null ? null : lostBy(land.foe, land.landing, loses ? open : null, rowOf(open?.key ?? "")?.either === true, state.screen.screen === "encounter" ? state.screen.enc.enemies.filter((e) => e.hp > 0 && !land.landing.fells.includes(e.uid)).map((e) => e.uid) : []);
  // A fight that something the landing set off has won asks nothing at the place (line/payload.ts `landOn`).
  const costs = r.won ? ((land ?? thing)?.costs ?? null) : null;
  const block = state.screen.screen === "encounter" ? state.screen.enc.player.block : 0;
  // The skate's words are the pack's own name for it (the bible's `fight/redeem`): the line's view holds its payload alone.
  const words = end.t === "ride" ? (line?.ride.words ?? name) : end.t === "skate" ? name : ((land ?? thing)?.words.replace(costs === null ? "" : ` ${costs}`, "") ?? name);
  // Whoever stands as they close in: one alone does it by his name.
  const up = state.screen.screen === "encounter" ? state.screen.enc.enemies.filter((e) => e.hp > 0 && ((f) => f === undefined || !(f.falls || f.goes) || f.up > 0)((read.before ?? read).foes.get(e.uid))) : [], one = up.length === 1 ? up[0]! : undefined;
  const closer = one === undefined ? undefined : closes({ name: one.cast ?? g.content.enemies[one.enemy]?.name ?? "", enemy: one.enemy, held: foeLineOf(g, one.enemy)?.role === "velvet" && one.hp <= lineTuning(g).velvetFloor });
  const bill: Bill = hidden ? { blows: blowsOf(plan!.actors), parts: r.known } : r.bill.bill(plan === null || !r.meets ? [] : blowsOf(plan.actors), block);
  // What a hidden move would do to her Grip is no more told than its blow: the line's own price leaves it out.
  const spends = end.t !== "ride" ? 0 : !hidden ? (r.wipeOut ? 0 : r.grip) : line === null || line.ride.wipeOut ? 0 : line.ride.grip;
  const fell = withFall(withGrip(bill, spends), end.t === "ride" && r.wipeOut && !hidden && !r.won && (line?.ride.less ?? 0) > 0);
  const learns = end.t !== "ride" || hidden ? [] : (line?.ride.better ?? []).map(({ uid, n }): BillPart => ({ why: "learns", n, ...asker(g, state, { src: "card", card: uid as CardUid, attack: false }) }));
  const beside = (end.t === "ride" ? line?.ride : (land ?? thing))?.beside;
  // What the mark over this fight makes of it: its blow is in the step, and the rest of what it does takes no health.
  const hung = r.won ? undefined : by?.mark, god = line?.mark?.god, marked = hung === undefined || god === undefined ? {} : { mark: god, name: MARK_NAME[god], says: hung.says };
  const marks = hung === undefined || god === undefined || hung.n > 0 ? [] : [{ why: "mark", n: 0, through: true, ...marked, ...(god === "hands" ? { gives: end.t === "ride" ? "twice" as const : "kept" as const } : {}) } satisfies BillPart];
  const hook = land?.hook === true ? land.costs : undefined, parts = [...fell.parts, ...learns, ...marks].map((p): BillPart => p.why === "mark" ? { ...p, ...marked } :  (p.why === "closes" && closer !== undefined ? { ...p, by: closer } : hook === undefined || p.why !== "strikes" ? p : { ...p, says: hook }));
  return {
    key: l.key as string as ActionKey,
    kind: end.t,
    foe: end.t === "land" || end.t === "skate" ? end.foe : null,
    name,
    words,
    ...(did === undefined || row === null ? {} : { trick: { name: did.name ?? row.name, says: did.says, thing: row.thing, n: did.n, ...(did.then === undefined ? {} : { then: did.then }), ...(did.where === undefined ? {} : { where: did.where }), ...(did.mark === undefined ? {} : { mark: did.mark }), ...(did.pays === undefined ? {} : { pays: did.pays }) } }),
    ...(r.won || beside === undefined ? {} : { beside }),
    ...(land?.arrives === undefined || r.won || (land.landing.door?.shuts ?? 0) > 0 ? {} : { arrives: land.arrives }),
    ...(lets === undefined || own === null ? {} : { trick: { name: own.name, says: lets.says, thing: own.thing, mark: lets.mark } }),
    deals: thing?.each ?? land?.landing.deals ?? null,
    ultimates: KINDS.filter((k) => r.ultimates.has(k)),
    ...(thing === null ? {} : { gives: { n: thing.each, of: madeOf(thing.landing), ...(thing.landing.pours === undefined ? {} : { pours: thing.landing.pours.length }), ...(thing.landing.rest === undefined ? {} : { rest: thing.landing.rest.n }) } }),
    ...debts,
    ...((land ?? thing)?.goesOn === true ? { goesOn: true } : {}),
    ...((land ?? thing)?.longest === undefined ? {} : { longest: (land ?? thing)!.longest! }),
    ...(land?.collected === undefined || land.wears === undefined || r.won ? {} : { collects: { by: land.wears.by, n: land.collected, wears: land.wears.n } }),
    brings: land?.brings ?? false,
    ...(land?.comesOut === undefined ? {} : { comesOut: land.comesOut }),
    wins: r.won,
    ...(loses ? { loses } : {}),
    ...(lost === null ? {} : { lost }),
    took,
    ...(end.t === "ride" || (land ?? thing) === null ? {} : { over: goesOver(g, state, r.blows, (land ?? thing)!.landing, thing !== null) }),
    ...(r.stops.size === 0 || r.won ? {} : { stops: [...r.stops] }),
    ...(r.back.size === 0 || r.won ? {} : { back: [...r.back] }),
    ...(read.answered === null || hidden ? {} : { answered: read.answered }),
    ...(read.called.length === 0 || r.won || hidden ? {} : { called: read.called }),
    ...betterBy(land ?? thing),
    ...(r.won || (land ?? thing)?.pile === undefined ? {} : { pile: (land ?? thing)!.pile! }),
    ...(r.won || land?.besides === undefined ? {} : { besides: land.besides }),
    ...(r.won || land?.own === undefined ? {} : { his: land.own }),
    ...(did !== undefined && did.later === undefined && row?.alone === true ? { alone: true as const } : {}),
    ...((land ?? thing)?.landing.door === undefined ? {} : { door: (land ?? thing)!.landing.door! }),
    ...(by?.signs === undefined || hidden ? {} : { signs: by.signs }),
    // Their turn did not come (the landing won the fight): nothing in it is hidden.
    after: hidden ? null : known,
    ...(end.t !== "ride" || line === null ? {} : { rides: { more: line.ride.more ?? [], ...(line.ride.onLine === undefined ? {} : { onLine: line.ride.onLine }), ...(line.ride.decays === undefined ? {} : { decays: line.ride.decays }) } }),
    ...(hidden && r.own > 0 ? { own: r.own } : {}),
    bill: withEnergy({ ...fell, parts }, beginsWith(state, done.state, usual, hidden) ?? usual, usual),
    ...(r.hers > 0 && !hidden ? { gains: r.hers } : {}),
    ...(brought > 0 ? { coin: brought } : {}),
  };
}

/** A foe's name as the fight shows it, or "one of them". */
function foeName(obs: Observation, uid: number): string {
  return (obs.screen.view === "encounter" ? obs.screen.enemies.find((e) => (e.uid as number) === uid)?.name : undefined) ?? "one of them";
}

/** Why she cannot ride, in a person's words, from the line's own marks; else the pack's own refusal. */
function noRideOf(g: Game, state: GameState, obs: Observation): string | null {
  const line = mechOf(obs)?.line;
  if (line === undefined) return null;
  if (line.marks.whistled) return "You are Whistled: you can't ride on this turn.";
  return payloadsOf(g).problem(encSim({ game: g, state, log: createLog(false) }), "ride");
}

/** The fight's turn of a state and its observation (engine.tsx's `observe` has the observation already). */
export function turnIn(g: Game, state: GameState, obs: Observation): LineTurn | null {
  if (state.screen.screen !== "encounter") return null;
  const enc = state.screen.enc;
  if (enc.phase !== "player" || enc.outcome !== null || enc.pending !== null) return null;
  const legal = obs.legal.filter((l) => l.action.t === "endTurn");
  if (legal.length === 0) return null;
  const mech = mechOf(obs);
  const usual = (obs.screen.view === "encounter" ? obs.screen.energyPerTurn : 0) + (mech?.line.energyOver ?? 0);
  const ends = legal.flatMap((l) => priced(g, state, l, obs.endTurnNames?.[l.key] ?? spokenName(obs, l.key), mech, usual) ?? []);
  const ride = ends.find((e) => e.kind === "ride")?.key ?? null;
  const place = rowOf(mech?.line.spot.trick?.key ?? ""), his = enc.enemies.filter((e) => e.enemy === place?.boss).map((e) => ({ uid: e.uid as number, name: foeName(obs, e.uid) }));
  const rides = ends.find((e) => e.kind === "ride"), levied = obs.screen.view !== "encounter" || rides === undefined ? [] : obs.screen.enemies.filter((e) => e.traits?.some((t) => t.id === "levy") === true && rides.bill.blows.find((b) => b.uid === (e.uid as number))?.n === (e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0)).map((e) => e.uid as number);
  return {
    ends,
    sticker: ride,
    noRide: ride === null ? noRideOf(g, state, obs) : null,
    ...(place?.wholeOnLand === true ? { wholeOnLand: his } : {}),
    ...(place?.asksAfter === true ? { hitsBack: his } : {}),
    ...(place?.oneBlow === true ? { oneBlow: his.map((e) => e.uid) } : {}),
    ...(levied.length === 0 ? {} : { levied }),
  };
}

/** The fight's turn of a state: null off a fight's player turn and while a choice is pending. Reads the state; writes nothing. */
export const turnOf: TurnOf = (state) => {
  const g = gameForRun(game, state.run);
  return turnIn(g, state, observe(g, state));
};

/** The places the gods' screen has: two an act across four acts (LN612). */
const ACTS = [1, 2, 3, 4] as const;
const PER_ACT = 2;

/**
 * The run's gods between fights, in the shape a fight's `DebtView` has (synthesis 2.7): eight places, two an act, each
 * holding the blessing taken in that act in the order taken; a place left empty goes dark once its act is over. No
 * daemon stands between fights.
 */
export function godsOfRun(g: Game, act: number, r: DebtRun | null): Gods {
  const blessings = r?.blessings ?? [];
  const places = ACTS.flatMap((a) => {
    const taken = blessings.filter((b) => b.act === a);
    return Array.from({ length: PER_ACT }, (_, i) => {
      const b = taken[i];
      return { act: a, blessing: b === undefined ? null : { id: b.id, name: blessingDef(b.id).name, god: b.god }, dark: b === undefined && act > a };
    });
  });
  return { places, owed: (r?.owed ?? []).map((d) => ({ id: d.id, god: d.god, blessing: d.blessing, stands: null, waits: false, asks: "", ways: [], block: 0 })), letGo: r?.letGo.length ?? 0, here: null, daemons: [], line: null };
}

/** The run's gods of a state and its observation: the fight's own view while a fight stands (a card or a foe may change them), the run's otherwise. */
export function godsIn(g: Game, state: GameState, obs: Observation): Gods {
  const near = lineRunOf(state.run)?.record?.near;
  return mechOf(obs)?.debt ?? { ...godsOfRun(g, state.run.act, debtRunOf(state.run)), ...(near === undefined ? {} : { near }) };
}

/** The run's gods of a state. Reads the state; writes nothing. */
export const godsOf: GodsOf = (state) => {
  const g = gameForRun(game, state.run);
  return godsIn(g, state, observe(g, state));
};

/** The tricks the Wrights hold out of her discard pile, by the Wright's uid and the card's name as the deck shows it (the line's state). */
export function seizedOf(state: GameState, obs: Observation): readonly Seized[] {
  const line = lineInFight(state);
  if (line === null) return [];
  return line.seized.map((x) => {
    const c = obs.run.deck.find((d) => (d.uid as number) === x.uid);
    return { by: x.by, card: c === undefined ? "a trick" : cardLabel(c) };
  });
}

/**
 * Her deck as every page that shows it says it: a card the Limpet has turned into a free copy costs nothing and says
 * so, as its stamp does in her hand. Not on the page that doubles one, for the double costs what the card prints.
 */
export function freeInDeck(state: GameState, obs: Observation): Observation {
  const free = new Set(mechOf(obs)?.line.company.stamped ?? lineRunOf(state.run)?.company?.stamped ?? []);
  if (free.size === 0) return obs;
  const says = <P extends { readonly cost: number | null; readonly text: string }>(p: P): P => ({ ...p, cost: 0, text: `Free. ${p.text}` });
  const said = <C extends CardFaceView & { readonly uid: number }>(c: C): C => (free.has(c.uid) ? { ...says(c), upgrade: c.upgrade === null ? null : { ...c.upgrade, to: says(c.upgrade.to) } } : c);
  const { screen, run } = obs;
  return { ...obs, run: { ...run, deck: run.deck.map(said) }, screen: screen.view === "study" && screen.does !== "copy" ? { ...screen, upgrades: screen.upgrades.map(said) } : screen };
}

/**
 * What a card becomes at each upgrade a run can give it (shape.tsx `UpgradesOf`; LN528; T7 r5, the fight unit,
 * 2026-12-20), each tier above its own up to the game's top (core `topTier`) as the face it becomes: the next tier as
 * the card's own `upgrade` prints it (core's printed peek, the parts she holds counted), each further tier from the
 * pack's card definition (`cardTextAt`). Empty for Junk, a card the pack does not know, and a card at its top tier.
 */
export const upgradesOf: UpgradesOf = (card) => {
  if (card.type === "junk") return [];
  const def = game.content.cards[card.card as keyof typeof game.content.cards];
  if (def === undefined || def.type === "junk") return [];
  const out: CardFaceView[] = [];
  for (let tier = card.tier + 1; tier <= topTier(game); tier++) {
    const printed = tier === card.tier + 1 && card.upgrade !== null ? card.upgrade.to : { cost: def.upgraded.cost, text: cardTextAt({ game, combat: null }, def, tier) };
    out.push({ ...card, tier, upgraded: true, cost: card.cost === null ? null : printed.cost, text: printed.text, tierMark: tierMark(game, def, tier), upgrade: null });
  }
  return out;
};

/**
 * A card's upgrades as the shell's held explanation draws them (game.ts `GameClient.upgradesOf`; LN528, the owner for
 * every game: "right clicking on a card selection should show upgrades"): the faces `upgradesOf` gives, for the core
 * card the face was drawn from (table.tsx `viewOfFace`). Null for a face no core card drew, which the game cannot say.
 */
export function upgradeFaces(face: CardFace): readonly CardFace[] | null {
  const view = viewOfFace(face);
  if (view === undefined) return null;
  const ups = upgradesOf(view).map((f, i) => faceOf(f, -1 - i));
  return ups.map((f, i) => fixedFrom(ups[i - 1] ?? face, f));
}

/** A card by its id as no fight prints it, for the wiki's pages (game.ts `WikiParts.cardFace`). Null for an id the pack lacks. */
export function printedFace(id: string): CardFace | null {
  const def = game.content.cards[id as keyof typeof game.content.cards];
  if (def === undefined) return null;
  const costAt = (tier: number): number | null => {
    if (def.type === "junk") return null;
    const side = tier > 0 ? def.upgraded : def.base;
    return side.keywords.includes("unplayable") ? null : side.cost;
  };
  const at = (tier: number) => ({ cost: costAt(tier), text: cardTextAt({ game, combat: null }, def, tier) });
  const from = at(0);
  const upgrade = def.type === "junk" || topTier(game) === 0 ? null : { from, to: at(1) };
  return faceOf({ card: def.id, name: def.name, type: def.type, rarity: def.rarity, ...from, symbols: [], upgraded: false, tier: 0, tierMark: tierMark(game, def, 0), upgrade }, 0);
}
