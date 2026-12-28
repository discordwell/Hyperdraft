// What stands under her health, what of hers is on a foe and what is on Moult, in words, read out of the view of the fight alone: the page has
// them where a sign is pointed at (client/stage/waits.ts, Moult.tsx), and whoever reads the fight as text gets the same ones, for text has nothing
// to point at (the owner, BRIEF 5.174, 2026-12-25: balance is judged by players who are told what the page tells).

import type { EncSim, EnemyUid, Json, Mechanic } from "../../../packages/core/src/index.ts";
import { andList } from "../../../packages/core/src/index.ts";
import type { BeastsView } from "./beasts.ts";
import { ANY, findsHer } from "./moult.ts";
import type { MoultView } from "./moult.ts";
import type { ThingView } from "./things.ts";

/** One sign: its picture's name, what it is called, its number and what it says. `bare`: the number tells nothing, and is not drawn. */
export type Waits = { readonly id: string; readonly title: string; readonly n: number; readonly says: string; readonly bare?: true };
/** `finds`: the hits of a turn that Loy lands on her whatever she has for them (`findsHer`). */
export type Seen = MoultView & Partial<ThingView> & { readonly beasts?: BeastsView; readonly finds?: number };

const sign = (id: string, n: number, title: string, says: string): Waits => ({ id, n, title, says });
const bare = (id: string, title: string, says: string): Waits => ({ id, n: 1, title, says, bare: true });
const more = (n: number, one: string, many: string): string => (n === 1 ? one : many.replace("%", String(n)));

/** Number Nine's Lid, from the start of a fight to its end: whether it will hold, and that it has. */
const LID: Readonly<Record<NonNullable<ThingView["door"]>, string>> = {
  shuts: "End your turn now, and nothing can hit you until your next turn.",
  ready: "Ready. End a turn with 2 energy left, and nothing can hit you until your next turn.",
  used: "It has held once. It will not hold again in this fight.",
};
export const FENCE = "Foes do half damage this turn, as long as you stay Soft.";

/** What this foe does goes to another than her, by a rule of hers or since the way is shut. */
export const elsewhere = (v: MoultView, foe: number): boolean => v.front !== null || [...v.turned, ...v.shut.map((x) => x.foe)].some((uid) => (uid as number) === foe);
/** How deep the Headsman's cut goes on her, if it is for her: the Bit of Fence halves it as it does his blow. */
export function cutOnHer(v: Seen): number | null {
  const cuts = v.beasts?.cuts ?? null;
  return cuts?.on !== "her" ? null : v.halved && !elsewhere(v, cuts.by) ? Math.floor(cuts.n / 2) : cuts.n;
}
/** Each blow of the turn may move the King's leg to somebody else, so its sign lies with whoever it is over. */
const underLeg = (on: string): Waits => bare("scratches", "Under the leg", `As it stands, the King's leg comes down on ${on}.`);

/** All that waits on her: what a card, a jar, a relic or a foe has set that has yet to happen, so that nothing she is owed or owes is known only to whoever remembers playing it. */
export function onHer(v: Seen): readonly Waits[] {
  const out: Waits[] = [], { finds = 0, beasts } = v, cut = cutOnHer(v);
  // Loy's first hits come to her whatever she has for them (beasts/loy.ts `knows`): the note under her said that they miss (a player, 2026-12-25).
  const butLoys = finds === 0 ? "" : ` Not Loy's first ${finds === 1 ? "hit" : `${finds} hits`} each turn.`;
  if (cut !== null) out.push(sign("worst", cut, "Hurt the worst", `As it stands, the Headsman cuts you for ${cut}, past Shell: no other foe has lost more health.`));
  if (beasts?.sewn === true) out.push(sign("sewn", v.moult.torn ?? 0, "Sewn shut", `A moult now costs you ${v.moult.torn ?? 0} health${v.part === undefined ? ": 1 for each Might your Shell gives" : ""}.`));
  if (v.due > 0) out.push(sign("wDue", v.due, "Waited long enough", `${v.due} damage lands as this turn ends, unless you moult.`));
  if (v.owed > 0) out.push(sign("wOwed", v.owed, "It can wait", `${v.owed} damage waits till the end of your next turn. A moult gets you out of it.`));
  if (v.chin) out.push(bare("wChin", "Chin out", "This turn your Shell stops nothing."));
  if (v.tight > 0) out.push(sign("wTight", v.tight, "Too tight", `Each attack costs you ${v.tight} health until you moult.`));
  if (v.eyes > 0) out.push(sign("wEyes", v.eyes, "Put by for the next moult", `Straight after your next moult you gain ${v.eyes} Shell.`));
  if (v.moult.gets !== undefined) out.push(bare("wWind", "Get My Wind Back", `Your next moult gives 1 energy and a card for every ${v.moult.per} Shell${v.moult.hurls === undefined ? " instead of Might" : ""}.`));
  for (const per of v.bets ?? []) out.push(bare("wMissed", "Missed Me", `End this turn Soft, and next turn you gain 1 Might for every ${per} damage thrown at you that did not hurt.`));
  if (v.next.happens > 1) out.push(sign("wAgain", v.next.happens, "And again", `Your next attack this turn happens ${v.next.happens} times.`));
  if (v.next.hits > 1) out.push(sign("wTwice", v.next.hits, "More hits", `Each hit of your next attack lands ${v.next.hits === 2 ? "twice" : `${v.next.hits} times`}.`));
  if (v.slip > 0) out.push(sign("slip", v.slip, "Misses", more(v.slip, "The next hit on you misses.", "The next % hits on you miss.") + butLoys));
  if (v.decoys > 0) out.push(sign("decoy", v.decoys, "An empty shell", more(v.decoys, "The next hit that would reach you finds an empty shell.", "The next % hits that would reach you find an empty shell.") + butLoys));
  if (v.better >= ANY) out.push(bare("wBetter", "A limb instead", `Every hit that would get past your Shell this turn takes a limb and no health, while you have one to spare.${butLoys}`));
  else if (v.better > 0) out.push(sign("wBetter", v.better, "A limb instead", more(v.better, "The next hit that would get past your Shell takes a limb and no health.", "The next % hits that would get past your Shell take a limb each and no health.") + butLoys));
  if (v.roped) out.push(bare("wRope", "Tied to the old shell", "Your attacks hit twice while the old shell stands."));
  if (v.boundless) out.push(bare("wBoundless", "No end to it", "Your shell holds any amount."));
  if (v.bed) out.push(bare("wBed", "Camp Bed", "You have moulted, and gain no more Shell this turn."));
  if (v.door) out.push(bare(v.door === "used" ? "openDoor" : "door", "Number Nine's Lid", LID[v.door]));
  if (beasts?.under === "her" || beasts?.under === "cast") out.push(underLeg(beasts.under === "her" ? "you" : "your old shell"));
  return out;
}

/** What she has hold of on a foe or waits for from it, and what another foe is about to do to it. */
export function onFoe(v: Seen, foe: number): readonly Waits[] {
  const has = (all: readonly { readonly foe: EnemyUid; readonly n: number }[]): number => all.filter((x) => (x.foe as number) === foe).reduce((n, x) => n + x.n, 0);
  const grip = has(v.grips), held = has(v.held), cuts = v.beasts?.cuts ?? null;
  return [
    ...(grip > 0 ? [sign("grip", grip, "Your limb is on it", `As each of your turns ends it takes ${grip}: a limb you lost is shut on it.`)] : []),
    ...(held > 0 ? [sign("wHeld", held, "Held on to", `As each of your turns ends it takes ${held}, until you play another attack.`)] : []),
    ...((v.beasts?.under as number | string | null | undefined) === foe ? [underLeg("it")] : []),
    ...((cuts?.on as number | string | undefined) === foe ? [sign("worst", cuts!.n, "Hurt the worst", `As it stands, the Headsman cuts this one for ${cuts!.n}: it has lost more health than you.`)] : []),
  ];
}

/** Why she cannot moult now, or how what she would get comes about and what it costs beside the energy: all of it that her own shell says, and not the foes. */
export function moultSays(v: MoultView): readonly string[] {
  const { why, once, health, lent = 0, hurt = 0, gets, hurls, might, each, per, cord = 0, back = 0, taken = 0 } = v.moult;
  if (why !== null) return [why];
  const wind = gets === undefined ? null : `${gets} energy and ${gets} ${gets === 1 ? "card" : "cards"}, one of each for every ${per}`;
  const comes = hurls !== undefined ? `${hurls.n} damage to the nearest foe${wind === null ? "" : `, and ${wind}`}` : wind ?? `${might} Might, ${each} for every ${per}`;
  return [
    // The grey button was the first to say so (player 10, 2026-12-24).
    once === true && "Once a turn.",
    health > 0 && `Costs ${health} health.`,
    `${v.shell + lent} Shell off${hurt > 0 ? `, ${hurt} more for lost health` : ""}${v.old > 0 ? `, last turn's ${v.old} doubled` : ""}: ${comes}.`,
    v.idle > 0 && `${v.idle} of it ${hurls === undefined ? "gives none" : "counts for nothing"} this turn.`,
    cord > 0 && (hurls === undefined ? `${cord} of it is the Trophy Cord's.` : `The Trophy Cord gives ${cord} Might.`),
    back > 0 && `${back} ${gets === undefined && hurls === undefined ? "of it" : "Might"} as your limbs grow back.`,
    taken > 0 && `The other ${taken} Might goes to them.`,
  ].filter((x) => x !== false);
}
/** Which attacks lie in the shell in front of her. */
export const inItSays = (v: MoultView): string | null => (v.inIt === undefined ? null : `The foe that breaks it takes ${andList(v.inIt)}.`);
/** What the limbs she lacks do to the cards she draws. */
export const drawsSay = ({ fewer }: MoultView): string | null => (fewer === 0 ? null : `You draw ${Math.abs(fewer)} ${fewer > 0 ? "fewer" : "more"} now.`);

/** Whether she has the Shell on that a foe has named for the end of this turn, and what it costs her as things stand (`off`). */
export const namedSays = (n: number, off: number): string => `Have ${n} on as this turn ends: ${off === 0 ? "you do, and it costs you nothing" : `the difference costs you ${off} health now`}.`;
/** What a foe of two blows does if she ends the turn the other way is told under this. */
export const otherwiseTitle = (soft: boolean): string => (soft ? "If you end the turn Soft" : "If you end the turn in Shell");

/** The fight in lines, for whoever reads it as text. */
function lines(v: Seen): string[] {
  const { moult: { why, cost, after, smells }, lost, cast, stand, hung } = v, { ball = null, measure = null } = v.beasts ?? {};
  const worn = [`Shell ${v.shell}${v.boundless ? "" : ` of ${v.holds}`}`, hung > 0 && `${hung} more off until your turn ends`, lost > 0 && `${lost} ${lost === 1 ? "limb" : "limbs"} lost`, cast > 0 && `an old shell of ${cast} lies there`, stand !== null && `an old shell stands in front with ${stand.hp} of ${stand.of}`].filter((x) => x !== false).join(", ");
  const moult = why !== null ? [] : [after > 0 && `You have ${after} Shell on after it.`, smells.length > 0 && `${smells.length} of them ${smells.length === 1 ? "smells" : "smell"} it.`];
  return [
    [`${worn}.`, drawsSay(v), inItSays(v)].filter((x) => x !== null).join(" "),
    `Moult${why === null ? `, ${cost} energy` : ""}: ${[...moultSays(v), ...moult].filter((x) => x !== false).join(" ")}`,
    ...(measure === null ? [] : [namedSays(measure.n, Math.ceil(Math.abs(v.shell - measure.n) / (v.part ?? 1)))]),
    // Where it lies between the two is only drawn on the page.
    ...(ball === null ? [] : [`The ball lies ${ball.far - ball.n} damage away from you.`]),
    ...(v.halved && v.soft ? [`Bit of Fence: ${FENCE}`] : []),
    ...onHer(v).map(({ title, says }) => `${title}: ${says}`),
  ];
}

/** The rule with its view told in words. What lies on a foe goes where the text has the foe's own signs: by its uid, under `foes` (packages/protocol/src/views.ts). */
export function withWaits(inner: Mechanic): Mechanic {
  return {
    ...inner,
    observe: (es: EncSim, s: Json): Json => {
      const v: Seen = { ...(inner.observe!(es, s) as unknown as Seen), finds: Math.max(0, ...es.enc.enemies.map((e) => findsHer(es, e.uid))) };
      const either = v.beasts?.otherwise ?? null;
      const foes = es.enc.enemies.flatMap(({ uid }) => { const on = [...onFoe(v, uid as number), ...(either?.foe === uid ? [{ id: "otherwise", title: otherwiseTitle(either.soft), says: either.says }] : [])]; return on.length === 0 ? [] : [[uid, on.map(({ id, title, says }) => ({ id: `hers:${id}`, title, n: null, says }))] as const]; });
      return { ...v, ...(foes.length === 0 ? {} : { foes: Object.fromEntries(foes) }) } as unknown as Json;
    },
    narrate: (view) => lines(view as unknown as Seen),
  };
}
