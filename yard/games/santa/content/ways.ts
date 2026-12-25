// What a foe does beside the moves it shows: a tap that shuts, a head that draws back, an icicle that falls on somebody else. One entry
// for each, by its id in foes.ts, asked by the module (limit.ts). Whatever of it can be known stands on the foe as a trait.

import type { ActionId, CardUid, EffectSource, EncSim, EnemyState, EnemyUid, FoePut, FoeRules, FoeTrait, Mechanic } from "../../../packages/core/src/index.ts";
import { actionId, addEnemy, arrivalOrigin, changeEnergy, changeStacks, dealHit, defeatEnemies, defeatEnemy, enemyByUid, enemyDef, enemyId, faceOf, gainGold, healEnemy, heldBy, hesitate, lendToHand, resume, rollBelow, showMove, shuffled, takeCard, toDiscard, toExhausted, yourDoing } from "../../../packages/core/src/index.ts";
import { forGood, marks, sitsOut, sizeOf } from "./deeds.ts";
import { LETTER } from "./given.ts";
import { KRAMPUS, addLinks, adds } from "./krampus.ts";
import { now, set, turnNext, turnNow, TURNS, type Cord, type Door, type Fight, type Kept, type Turn } from "./night.ts";
import { sinceReset } from "./things.ts";

const BY: EffectSource = { src: "module", id: "limit" };
const YOU = { unit: "player" } as const;

type Click = { readonly menu: (es: EncSim) => readonly string[]; readonly problem: (es: EncSim, payload: string) => string | null; readonly name: (es: EncSim, payload: string) => string; readonly apply: (es: EncSim, payload: string) => void };
export type Way = {
  /** A turn of his begins; `fresh`: the clock has just reset his limit. */
  readonly turn?: (es: EncSim, fresh: boolean) => void;
  /** The turn's hand has been dealt; and the turn is over, with what is left of the hand still there. */
  readonly dealt?: (es: EncSim) => void;
  readonly ends?: (es: EncSim) => void;
  /** A blow of yours has landed on it, for so much of its health; what it keeps of this turn counts it already. */
  readonly hit?: (es: EncSim, foe: EnemyState, kept: Kept, lost: number) => void;
  readonly takes?: (es: EncSim, foe: EnemyState, amount: number, source: EffectSource | null) => number;
  /** Whether your hand gets at this one, whoever's rule it is. */
  readonly reach?: (es: EncSim, foe: EnemyState) => boolean;
  readonly move?: (es: EncSim, foe: EnemyState, its: string) => string;
  /** It has just been beaten, and is off the board: `at` is the place it stood. `fell`: and so is everybody who fell with it. */
  readonly beaten?: (es: EncSim, foe: EnemyState, at: number) => void;
  readonly fell?: (es: EncSim, foe: EnemyState) => void;
  /** Everybody has had their turn, and the reset comes with the next one. */
  readonly reset?: (es: EncSim) => void;
  readonly traits?: (es: EncSim, foe: EnemyState) => readonly FoeTrait[];
  /** It has no business here by itself: with none of the others left it goes. */
  readonly follows?: true;
  /** What a click on it does, by the word its payload starts with. */
  readonly click?: Readonly<Record<string, Click>>;
};

const here = (es: EncSim, id: string): readonly EnemyState[] => es.enc.enemies.filter((e) => e.enemy === id);
const keptOf = (es: EncSim, uid: EnemyUid): Kept => now(es).kept[uid] ?? {};
const keep = (es: EncSim, uid: EnemyUid, k: Partial<Kept>): void => set(es, { kept: { ...now(es).kept, [uid]: { ...keptOf(es, uid), ...k } } });
/** Its own rule holds its move back, or lets it go again. One that hesitates for another reason goes on doing so. */
function holdBack(es: EncSim, uid: EnemyUid, on: boolean): void {
  if (on && hesitate(es, uid)) keep(es, uid, { held: true });
  if (!on && keptOf(es, uid).held === true) { resume(es, uid); const { held: _, ...k } = keptOf(es, uid); set(es, { kept: { ...now(es).kept, [uid]: k } }); }
}
/** Its move for this of the three turns. */
const byClock = (es: EncSim, e: Pick<EnemyState, "enemy">, turn: Turn): ActionId => { const { order } = enemyDef(es.game.content, e.enemy).pattern.then as { readonly order: readonly ActionId[] }; return order[TURNS.indexOf(turn)]!; };
/** What it does first of all, given what its order says. */
export const firstMove = (es: EncSim, e: EnemyState, picked: string) => actionId(own(es, e).clock === true ? byClock(es, e, "full") : (WAYS[e.enemy]?.move?.(es, e, picked) ?? picked));
const letters = (es: EncSim): readonly CardUid[] => es.enc.piles.hand.filter((h) => es.run.deck[h.uid]?.card === LETTER).map((h) => h.uid);

/** As much health in one turn shuts the leak's tap. */
const TAP = 14;
/** To have the cookie banner gone at once, in cookies; and how much smaller it is each time it is back. */
const CONSENT = 12, SMALLER = 8;
const COLD = 3;

const DOORS: readonly Door[] = ["small", "middling", "large"];
const DOOR_SAYS: Readonly<Record<Door, string>> = { small: "cards that use 1 or nothing", middling: "cards that use 2", large: "cards that use 3 or more" };
const doorFor = (cost: number): Door => (cost <= 1 ? "small" : cost === 2 ? "middling" : "large");
/** The door of each turn, this one's first and three more: each kind opens once between two resets. */
function doors(es: EncSim): void {
  const list = [...(now(es).doors ?? [])].slice(1);
  while (list.length < 4) {
    const turn = es.enc.turn + list.length, left = DOORS.filter((d) => !list.slice(list.length - sinceReset(es, turn)).includes(d));
    list.push(left[rollBelow(es.run.seed, `santa/door/${es.enc.key}/${turn}` as never, 0, left.length)]!);
  }
  set(es, { doors: list });
}

const squares = (es: EncSim) => now(es).squares ?? { of: 0, marked: 0, open: 0 };
const isOpen = (es: EncSim): boolean => squares(es).open === es.enc.turn;

const CORDS: Readonly<Record<Cord, { readonly says: string; readonly pull: (es: EncSim, foe: EnemyState) => void }>> = {
  nothing: { says: "Nothing hangs on it.", pull: () => undefined },
  next: {
    says: "What hangs on it falls on another drawer for 10.",
    pull: (es, foe) => { const other = here(es, "legacy").find((e) => e.uid !== foe.uid); if (other !== undefined) dealHit(es, BY, null, { unit: "enemy", uid: other.uid }, 10, false); },
  },
  you: { says: "What hangs on it falls on you for 7.", pull: (es) => void dealHit(es, BY, null, YOU, 7, false) },
  limit: { says: "It hangs on your limit: 2 of it are gone.", pull: (es) => changeEnergy(es, -Math.min(2, es.enc.player.energy)) },
};
/** Never without one that does him no harm. */
const strung = (n: number): readonly Cord[] => (n > 3 ? ["nothing", "next", "you", "limit"] : ["nothing", "you", "limit"].slice(0, n) as Cord[]);

const wants = (es: EncSim, dog: EnemyState): number => Math.max(0, Math.min(3, now(es).resets) - (keptOf(es, dog.uid).fed ?? 0));

/** The head of the goose that lost more this turn draws back; both alike, or neither, and both do what they show. */
function headHit(es: EncSim): void {
  const [a, b] = heads(es);
  if (a === undefined || b === undefined) return;
  const more = (keptOf(es, a.uid).lost ?? 0) - (keptOf(es, b.uid).lost ?? 0);
  holdBack(es, a.uid, more > 0);
  holdBack(es, b.uid, more < 0);
}
const heads = (es: EncSim): readonly EnemyState[] => [...here(es, "merge"), ...here(es, "merge2")];
/** One head by itself has nobody to argue with: it does what it shows. */
const headsAgree = (es: EncSim): void => { for (const e of heads(es)) holdBack(es, e.uid, false); };

const own = (es: EncSim, foe: EnemyState): { readonly clock?: boolean; readonly hits?: number; readonly hangs?: number } => (enemyDef(es.game.content, foe.enemy).mech?.["limit"] ?? {}) as never;
const ICICLE: Way = {
  follows: true,
  fell: (es, foe) => { const under = es.enc.enemies.find((e) => own(es, e).hangs === undefined); if (under !== undefined) dealHit(es, BY, null, { unit: "enemy", uid: under.uid }, own(es, foe).hits!, false); },
  traits: (es, foe) => { const n = Math.max(1, own(es, foe).hangs! - foe.cursor.taken + 2); return [{ id: "time", name: "Its time", says: n === 1 ? "It falls as this turn ends." : `It falls in ${n} turns, this one counted.`, n }]; },
};

const WAYS: Readonly<Record<string, Way>> = {
  ...KRAMPUS,
  leak: {
    hit: (es, foe, { lost = 0 }) => { const grit = (foe.statuses as Record<string, number>)["grit"] ?? 0; if (lost >= TAP && grit > 0) changeStacks(es, { unit: "enemy", uid: foe.uid }, "grit", -grit); },
    traits: (es, foe) => { const more = TAP - (keptOf(es, foe.uid).lost ?? 0); return [more > 0 ? { id: "tap", name: "The tap", says: `Take ${more} more health off it this turn and the tap is shut: it starts again from the first drop.`, n: more } : { id: "tap", name: "The tap is shut", says: "It starts again from the first drop." }]; },
  },
  zombie: {
    beaten: (es, _, at) => {
      // Its order begins where the clock stands: on the dry turn it gets up at once.
      const enemy = enemyId("body"), his = es.enc.phase === "player", opensOn = byClock(es, { enemy }, his ? turnNow(now(es)) : turnNext(now(es)));
      const uid = addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), cast: null, ownStep: null, from: null, at, acts: true, opensOn });
      if (his) showMove(es, uid, opensOn);
    },
  },
  body: { traits: (es) => [{ id: "up", name: "Gets up at the reset", says: "End it while it lies there, or it gets up again.", n: now(es).left }] },
  cookie: {
    follows: true,
    beaten: (es, foe) => leaves(es, foe),
    reset: (es) => {
      const hp = now(es).banner ?? 0;
      if (hp <= 0 || es.enc.enemies.length === 0) return;
      set(es, { banner: 0 });
      addEnemy(es, enemyId("cookie"), { origin: arrivalOrigin(es, enemyId("cookie")), cast: null, ownStep: null, from: null, at: 0, hp });
    },
    click: {
      accept: {
        menu: (es) => (es.run.gold >= CONSENT ? here(es, "cookie").map((e) => `accept:${e.uid}`) : []),
        problem: (es) => (here(es, "cookie").length === 0 ? "There is nothing to accept." : es.run.gold < CONSENT ? `That costs ${CONSENT} cookies.` : null),
        name: () => `Accept: ${CONSENT} cookies and the banner is gone until the reset`,
        apply: (es) => { const [foe] = here(es, "cookie"); gainGold(es, -CONSENT); leaves(es, foe!); defeatEnemies(es, [foe!.uid], "fled"); },
      },
    },
  },
  merge: { hit: headHit, beaten: headsAgree }, merge2: { hit: headHit, beaten: headsAgree },
  timeout_small: ICICLE, timeout: ICICLE, timeout_big: ICICLE,
  spam: { traits: (es) => [{ id: "post", name: "Post", says: "A letter stays in your hand, takes the place of a card you would draw, and uses 1 of your limit to throw away. At a reset they go by themselves.", n: letters(es).length }] },
  heisenbug: { takes: (es, foe, amount) => ((keptOf(es, foe.uid).blows ?? 0) > 0 ? 0 : amount), reach: (es, foe) => (keptOf(es, foe.uid).blows ?? 0) === 0 },
  watchdog: {
    // What it was fed is his again at the reset, but not in his hand: it has been in a dog's mouth.
    reset: (es) => { for (const dog of here(es, "watchdog")) for (const card of heldBy(es, dog.uid)) toDiscard(es, card); },
    traits: (es, foe) => { const n = wants(es, foe); return [n > 0 ? { id: "wants", name: "Wants", says: `Give it ${n === 1 ? "a card" : `${n} cards`} out of your hand and it lies down for this turn.`, n } : { id: "wants", name: "Fed", says: "It lies down for this turn." }]; },
    click: {
      feed: {
        menu: (es) => (here(es, "watchdog").some((d) => wants(es, d) > 0 && d.intent?.hesitate === false) ? es.enc.piles.hand.map((h) => `feed:${h.uid}`) : []),
        problem: (es, payload) => { const dog = here(es, "watchdog")[0]; return dog === undefined ? "There is no dog here." : wants(es, dog) === 0 ? "It has had enough for this turn." : es.enc.piles.hand.some((h) => `feed:${h.uid}` === payload) ? null : "That card is not in your hand."; },
        name: (es, payload) => `Feed it ${es.game.content.cards[es.run.deck[Number(payload.slice(5)) as CardUid]!.card]!.name}`,
        apply: (es, payload) => {
          const dog = here(es, "watchdog").find((d) => wants(es, d) > 0)!;
          takeCard(es, Number(payload.slice(5)) as CardUid, dog.uid);
          keep(es, dog.uid, { fed: (keptOf(es, dog.uid).fed ?? 0) + 1 });
          if (wants(es, dog) === 0) holdBack(es, dog.uid, true);
        },
      },
    },
  },
  daemon: { follows: true, beaten: (es) => set(es, { owed: now(es).owed + COLD }) },
  firewall: {
    turn: doors,
    takes: (es, _, amount, source) => (source?.src !== "card" || doorFor(sizeOf(es, source.card)) === now(es).doors?.[0] ? amount : 0),
    traits: (es) => (now(es).doors ?? []).map((d, i) => ({ id: `door${i}`, name: `${d[0]!.toUpperCase()}${d.slice(1)} door`, says: i === 0 ? `Open this turn: only ${DOOR_SAYS[d]} do it damage. Everything else you play works as always.` : `Open ${i === 1 ? "next turn" : `in ${i} turns`}: ${DOOR_SAYS[d]}.` })),
  },
  captcha: {
    turn: (es, fresh) => { const s = squares(es); if (fresh) set(es, { squares: { of: Math.min(7, 3 + now(es).resets), marked: 0, open: s.open } }); },
    hit: (es) => { const s = squares(es); if (s.marked < s.of) set(es, { squares: { ...s, marked: s.marked + 1, open: s.marked + 1 === s.of ? es.enc.turn + now(es).left : s.open } }); },
    takes: (es, _, amount) => (isOpen(es) ? amount * 2 : amount),
    traits: (es) => { const { of, marked } = squares(es), open: FoeTrait = { id: "open", name: "The window is open", says: "Hits on it do double, for this turn." }; return [...(isOpen(es) ? [open] : []), ...(marked === of && !isOpen(es) ? [{ id: "marked", name: "All marked", says: "The window opens with the reset." }] : []), ...(marked < of ? [{ id: "squares", name: "Mark all squares with chimneys", says: `Each hit on it marks one, however small. ${of - marked} of ${of} are left. Mark them all before the reset and the window stands open for your whole next full turn: hits on it do double. It hits once for each one you miss.`, n: of - marked }] : [])]; },
  },
  legacy: {
    turn: (es, fresh) => {
      const drawers = here(es, "legacy");
      set(es, { front: drawers[0]?.uid ?? null });
      if (!fresh) return;
      const cords = shuffled(es.run.seed, `santa/cords/${es.enc.key}/${now(es).resets}` as never, strung(drawers.length));
      set(es, { cords: Object.fromEntries(drawers.map((d, i) => [d.uid, cords[i]!])) });
    },
    hit: (es, foe, { blows }) => { if (blows === 1) CORDS[now(es).cords?.[foe.uid] ?? "nothing"].pull(es, foe); },
    // It is one thing with many drawers: the first does what it does, and takes that with it for the turn in which it falls.
    move: (es, foe, its) => (here(es, "legacy")[0]?.uid === foe.uid ? its : "shut"),
    traits: (es, foe) => { const cord = now(es).cords?.[foe.uid]; return cord === undefined ? [] : [{ id: `cord_${cord}`, name: "Its cord", says: (keptOf(es, foe.uid).blows ?? 0) > 0 ? "Pulled for this turn." : CORDS[cord].says }]; },
  },
};

/** The banner goes, and will be back smaller if there is anything left of it. */
function leaves(es: EncSim, foe: EnemyState): void { set(es, { banner: foe.maxHp - SMALLER }); }

const wayOf = (es: EncSim, uid: EnemyUid): readonly [Way, EnemyState] | null => { const e = enemyByUid(es, uid), way = e === null ? undefined : WAYS[e.enemy]; return e === null || way === undefined ? null : [way, e]; };
/** The rules of whoever is in this fight, each once: some do something while their owner is away. */
const inPlay = (es: EncSim): readonly Way[] => { const ids = new Set(es.game.content.cases[es.enc.caseId]!.enemies.map((s) => s.enemy as string)); for (const e of es.enc.enemies) ids.add(e.enemy); return [...ids].flatMap((id) => WAYS[id] ?? []); };

export const foes: FoeRules<Fight> = {
  move: (es, _, uid, picked) => {
    const e = enemyByUid(es, uid);
    if (e === null) return picked;
    const owed = now(es).later?.[uid];
    if (owed?.turn === es.enc.turn && keptOf(es, uid).moved === 1) return owed.move as typeof picked;
    // Shown as a fight opens it is the first turn's; else it is always the next one's.
    const its = own(es, e).clock === true && !sitsOut(es) ? byClock(es, e, es.enc.turn === 0 ? "full" : turnNext(now(es))) : picked;
    return (WAYS[e.enemy]?.move?.(es, e, its) ?? its) as typeof picked;
  },
  acted: (es, _, uid) => keep(es, uid, { moved: (keptOf(es, uid).moved ?? 0) + 1 }),
  again: (es, s, uid) => s.later?.[uid]?.turn === es.enc.turn && keptOf(es, uid).moved === 1,
  takes: (es, _, uid, amount, source) => { const w = wayOf(es, uid); return w?.[0].takes?.(es, w[1], amount, source) ?? amount; },
  reach: (es, _, uid) => { const e = enemyByUid(es, uid); return e === null || e.enemy === "cookie" || (here(es, "cookie").length === 0 && WAYS[e.enemy]?.reach?.(es, e) !== false); },
  traits: (es, s, uid) => {
    const w = wayOf(es, uid), back = s.banner ?? 0;
    const owed = s.later?.[uid], late = owed === undefined || owed.turn < es.enc.turn ? [] : [{ id: "both", name: "Does both", says: `${owed.turn === es.enc.turn ? "This" : "Next"} turn it does what it did not do last turn as well.` }];
    return [...(w?.[0].traits?.(es, w[1]) ?? []), ...late, ...marks(es, uid), ...(back > 0 && enemyByUid(es, uid)?.enemy !== "cookie" ? [{ id: "banner_back", name: "The banner is coming back", says: `At the reset it hangs in front of this again, with ${back} health.`, n: s.left }] : [])];
  },
  gone: (es, _, __, { was, behind, left }) => {
    if (left || es.enc.outcome !== null) return;
    const place = es.enc.enemies.findIndex((e) => behind.includes(e.uid));
    if (!forGood(es)) WAYS[was.enemy]?.beaten?.(es, was, place === -1 ? es.enc.enemies.length : place);
    if (es.enc.enemies.every((e) => WAYS[e.enemy]?.follows === true)) for (const e of [...es.enc.enemies]) defeatEnemy(es, e.uid, "fled");
  },
};

/** What a rule of its own puts in the place of a move, in words, for the wiki. */
export const PUTS: Readonly<Record<string, FoePut>> = {
  legacy: { move: actionId("shut"), says: "Every drawer stays shut but the first that stood as the turn began." },
};

/** A blow of his has landed: counted for this turn, and then whatever its rule makes of it. */
export const blow: NonNullable<Mechanic<Fight>["afterFoeHit"]> = (es, _, { foe, lost, source }) => {
  const e = enemyByUid(es, foe);
  if (e === null || !yourDoing(source)) return;
  const was = keptOf(es, foe);
  keep(es, foe, { lost: (was.lost ?? 0) + lost, blows: (was.blows ?? 0) + 1 });
  WAYS[e.enemy]?.hit?.(es, e, keptOf(es, foe), lost);
};
export const fell = (es: EncSim, foe: EnemyState): void => { if (!forGood(es)) WAYS[foe.enemy]?.fell?.(es, foe); };
export const turnStarts = (es: EncSim, fresh: boolean): void => {
  // Letters go by themselves with the reset, whoever's they were.
  if (fresh) dropLetters(es);
  for (const w of inPlay(es)) w.turn?.(es, fresh);
};
export const dealt = (es: EncSim): void => { for (const w of inPlay(es)) w.dealt?.(es); };
export const turnEnds = (es: EncSim): void => { for (const w of inPlay(es)) w.ends?.(es); };
export const beforeReset = (es: EncSim): void => { if (now(es).left === 1) for (const w of inPlay(es)) w.reset?.(es); };
export const dropLetters = (es: EncSim): void => { for (const uid of letters(es)) toExhausted(es, uid); };
export { letters };

const click = (payload: string): Click | undefined => { const verb = payload.split(":")[0]!; return Object.values(WAYS).find((w) => w.click?.[verb] !== undefined)?.click![verb]; };
/** What a click on a foe does. */
export const clicks = { of: click, menu: (es: EncSim): readonly string[] => inPlay(es).flatMap((w) => Object.values(w.click ?? {}).flatMap((c) => c.menu(es))) };

/** The words of a foe's move that only this game has. */
export const words: NonNullable<Mechanic<Fight>["enemyOp"]> = {
  apply: (es, s, ev, n, by) => {
    const others = es.enc.enemies.filter((e) => e.uid !== by);
    switch (ev) {
      case "eats": return changeEnergy(es, -Math.min(n, es.enc.player.energy));
      case "owes": return set(es, { owed: s.owed + n });
      case "letters": for (let i = 0; i < n; i++) lendToHand(es, LETTER); return;
      case "around": for (const e of others) dealHit(es, BY, null, { unit: "enemy", uid: e.uid }, n, false); return;
      case "warmsFirst": case "warmsLast": case "warms":
        for (const e of ev === "warms" ? others : ev === "warmsFirst" ? others.slice(0, 1) : others.slice(-1)) { healEnemy(es, e.uid, n); changeStacks(es, { unit: "enemy", uid: e.uid }, "grit", 2); }
        return;
      case "links": return addLinks(es, adds(es));
      case "gone": return void defeatEnemies(es, [by!], "fled");
      case "rises": {
        const at = es.enc.enemies.findIndex((e) => e.uid === by);
        addEnemy(es, enemyId("zombie"), { origin: arrivalOrigin(es, enemyId("zombie")), cast: null, ownStep: null, from: null, at, left: n });
        return void defeatEnemies(es, [by!], "fled");
      }
    }
  },
  // How many links it is this time the round says, not the move.
  now: (es, _, ev, n) => (ev === "links" ? adds(es) : n),
  text: (ev, n) => {
    switch (ev) {
      case "eats": return `uses up ${n} of your limit`;
      case "owes": return `your next reset gives ${n} less`;
      case "letters": return n === 1 ? "pushes a letter into your hand" : `pushes ${n} letters into your hand`;
      case "around": return `everybody beside it takes ${n} too`;
      case "warmsFirst": return `the first of the others gets ${n} health and 2 Grit`;
      case "warmsLast": return `the last of the others gets ${n} health and 2 Grit`;
      case "warms": return `everybody else gets ${n} health and 2 Grit`;
      case "reads": return `reads out ${n} cards of your next hand`;
      case "takes": return "takes the dearest card left in your hand";
      case "links": return n === 1 ? "adds a link" : `adds ${n} links`;
      case "gone": return "is gone";
      case "rises": return `gets up with ${n} health`;
      default: return "";
    }
  },
};
