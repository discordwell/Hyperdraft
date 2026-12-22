// The proofs of the wiki's answers (wiki/questions.ts), written in the words of the pack's examples (examples/train.ts):
// a fight of the pack on Regular through the real `step`, the deck dealt in its listed order unless the proof states its
// shuffles, every number read from the pack. test/questions/*.ts hold the proofs by a question's id, and
// test/wiki-questions.test.ts plays them all and fails for a question with none.
//
// A proof shows what makes its answer true, the contrast included: that Drag doesn't stop a highball is a carriage that
// sits out the pass and then activates in the highball, never the highball alone. One that would pass were the answer
// wrong proves nothing.

import type { CaseId, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck, ModuleExample } from "../../../../packages/core/src/index.ts";
import { FOES } from "../../content/foes.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { card, fight } from "../../content/keys.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import type { Act, TrainRun } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";

/**
 * One answer's proof. `says` is the way the answer goes ("Yes." and "No." open it, or it is a fact), held against the
 * answer's own first word, so an answer turned round fails until its proof is looked at again. `shows` says in a line
 * what is played. `plays` go through core's `runExample`; `run` is for what no example can show (a stop, the shop, the
 * run, every card in turn, a sign on screen: helpers/signs.ts).
 */
export type Proof = {
  readonly says: "yes" | "no" | "fact";
  readonly shows: string;
  readonly plays?: readonly Play[];
  readonly run?: () => void | Promise<void>;
};
export type Proofs = Readonly<Record<string, Proof>>;
/** An example without the title and the rule numbers a bible's example holds: a proof has the question for its title. */
export type Play = { readonly setup: ExampleSetup; readonly script: readonly Step[] };
export type Step = ExampleStep<MechCheck, MechAction>;

/** A play as `runExample` takes it. */
export const exampleOf = (id: string, title: string, p: Play): ModuleExample => ({ id, title, teaches: [], ...p });

// ---- the pack's numbers ------------------------------------------------------------------------------------------------

/** The first act `d` of a kind's face at a tier (0, or 1 once it is made better), looked for inside what a spend, a burn, a listen or an uncouple then does. */
export function actOf<D extends Act["do"]>(key: CardKey, face: "played" | "coupled", d: D, tier: 0 | 1 = 0): Extract<Act, { readonly do: D }> {
  const find = (acts: readonly Act[]): Act | undefined => {
    for (const a of acts) {
      if (a.do === d) return a;
      const then = a.do === "spend" || a.do === "uncouple" || a.do === "on" ? (a.then ?? []) : a.do === "burn" ? a.each : [];
      const inner = find(then);
      if (inner !== undefined) return inner;
    }
    return undefined;
  };
  const found = find(KINDS[key][face][tier]);
  if (found === undefined) throw new Error(`test/helpers/proof.ts: ${key}'s ${face} face has no ${d}`);
  return found as Extract<Act, { readonly do: D }>;
}

/** A foe's health on Regular. */
export const healthOf = (k: keyof typeof FOES): number => FOES[k].hp;

/** The Company Town's health on Regular once it has paid for its first `built` models, with nothing else taken from it. */
export function townAfter(built: number): number {
  const { hp, step } = FOES.company_town.data.town!;
  return healthOf("company_town") - Array.from({ length: built }, (_, i) => hp + step * i).reduce((n, x) => n + x, 0);
}

// ---- the setups --------------------------------------------------------------------------------------------------------

/** A deck card: its label, its kind, and whether it is made better. */
export const c = (label: string, key: CardKey, better = false): DeckEntry => ({ label, card: card(key), upgraded: better });
/** Cards of one kind, labelled `<prefix>1` to `<prefix>n`. */
export const many = (prefix: string, key: CardKey, n: number): DeckEntry[] => Array.from({ length: n }, (_, i) => c(`${prefix}${i + 1}`, key));

/** The run's train with this many flatcars, the back car home and no Berth (types.ts `TrainRun`): for a setup's `mech`. */
export const flatcars = (n: number): Readonly<Record<string, Json>> => ({ [TRAIN]: { flatcars: n, backCar: "home", berths: {} } satisfies TrainRun as unknown as Json });

/** A fight of the pack on Regular, Daisy at 80 with no scrip, the deck drawn in its listed order; `rest` states anything else. */
export function fightOf(room: FightKey, enemies: Readonly<Record<string, number>>, deck: readonly DeckEntry[], rest: Partial<ExampleSetup> = {}): ExampleSetup {
  const id: CaseId = fight(room);
  return { case: id, difficulty: "regular", hp: 80, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies, ...rest };
}

/** The Drovers: one foe in the smoke whose first move hits Daisy and nothing of the train. */
export const DROVE = { Drovers: 1 };
/** The Company Town: no carriage is touched before its third move. */
export const TOWN = { Town: 1 };

// ---- the steps ---------------------------------------------------------------------------------------------------------

export const play = (label: string, target: string | null = null): Step => ({ act: { do: "play", card: label, target } });
/** The end of the turn on a payload: each `{Label}@n` a lay on flatcar n, `:hb` last for a highball, "" the plain end. */
export const end = (payload = ""): Step => ({ act: { do: "endTurn", payload } });
const overKey = (label: string, flatcar: number) => ({ do: "hub", id: TRAIN, payload: `swing:{${label}}@${flatcar}` }) as const;
/** A card laid over the carriage on a flatcar with Swing Coupling, inside the turn: it couples then, and the old card is back in the hand. */
export const layOver = (label: string, flatcar: number): Step => ({ act: overKey(label, flatcar) });
/** Whether the train takes that now. */
export const canLayOver = (label: string, flatcar: number, is: boolean): MechCheck => ({ check: "can", do: overKey(label, flatcar), is });
/** The checks after the last action, in one step. */
export const now = (...checks: Extract<Step, { readonly expect: unknown }>["expect"]): Step => ({ expect: checks });
/** What the train shows at a dotted path of its view (words.ts `TrainView`). */
export const seen = (at: string, is: Json): MechCheck => ({ check: "observed", id: TRAIN, at, is });
/** The train's events of the last action, in order (an end of the turn's run on through the foes' turn to the next pass). */
export const events = (...are: string[]): MechCheck => ({ check: "events", id: TRAIN, are });
/** Whether the train takes this end of the turn now. */
export const can = (payload: string, is: boolean): MechCheck => ({ check: "can", do: { do: "endTurn", payload }, is });
/** What ending the turn on this payload would activate, in order: `Label@place:tier`, `x2` on a card's second. */
export const forecast = (payload: string, ...fires: string[]): MechCheck => ({ check: "forecast", payload, fires });
/** The kind coupled on a flatcar (from 1), or null for a free one. */
export const car = (flatcar: number, key: CardKey | null): MechCheck => seen(`flatcars.${flatcar - 1}.card${key === null ? "" : ".key"}`, key);

// ---- the train's events, as `events` reads them (`ev:n@place/Label`, the place counted from 0) ---------------------------

/** A carriage activating: it starts, then what it did, then it ends with the health it took, on the flatcar it stands on then. */
export const fires = (label: string, flatcar: number, did: readonly string[] = [], took = 0, endsOn = flatcar): string[] => [`firing:0@${flatcar - 1}/${label}`, ...did, `fire:${took}@${endsOn - 1}/${label}`];
/** Heat a carriage made. */
export const heat = (label: string, flatcar: number, n: number): string => `heat:${n}@${flatcar - 1}/${label}`;
/** A card coupling on a flatcar. */
export const couples = (label: string, flatcar: number): string => `couple:0@${flatcar - 1}/${label}`;
/** A Coupling Rod's swap of the carriages on flatcars a and b, a the nearer the locomotive. */
export const swaps = (a: number, b: number): string => `swap:${b}@${a - 1}`;
