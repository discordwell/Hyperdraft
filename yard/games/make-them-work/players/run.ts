// The two players of a whole run. In a fight one looks a day ahead with one plan in mind, and the other three days with five (think.ts). Between
// fights they choose as the kit's two do (packages/run/src/players.ts); what the kit knows nothing of is here: they put on
// whatever they find, and seat whoever does most for the row.

import type { Act, Pilots, Player, RunState } from "../../../packages/run/src/index.ts";
import { pilotsOf } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import { book, game } from "../content/index.ts";
import { CHAIRS, type ChairsAct } from "../fight/along.ts";
import type { Does } from "../fight/people.ts";
import { PEOPLE } from "../fight/people.ts";
import type { Fight } from "../fight/rules.ts";
import { EXPERT, NEWCOMER, type Sight, think } from "./think.ts";

type S = RunState<Mine>;
const { places: _, ...plain } = book as typeof book & { readonly places?: unknown };
const kit = pilotsOf<Mine>(plain as typeof book, { legal: (s) => game.rules.legal(s).filter((a) => a.do !== "dress" && a.do !== "chairs") });

/** What somebody is worth on a chair: whoever hands over most by what lies on the table, then whoever makes others work, then whoever fills it. */
const LIKES: Readonly<Partial<Record<Does, number>>> = { perEmail: 6, emailsPerCall: 6, perHead: 5, perCall: 4, again2: 3.5, again: 3, lift: 3, emails: 2.5, push: 2, callsToWork: 2, cans: 2.5, callsToEmails: 2, calls: 1.5 };
const like = (who: string, along: readonly string[]): number => (LIKES[PEOPLE[who]!.does] ?? 1) - (along.includes(who) ? 2.6 : 0);
/** Whoever fills the table sits first, and whoever sets others off last. */
const ORDER: Readonly<Partial<Record<Does, number>>> = { emails: 0, calls: 0, push: 0, lift: 0, cans: 0, callsToEmails: 1, interns: 1, strike: 2, perHead: 2, perEmail: 3, perCall: 3, emailsPerCall: 3, again: 4, again2: 4, callsToWork: 4 };
const place = (who: string): number => ORDER[PEOPLE[who]!.does] ?? 2;

function seats(s: S): string {
  const [ask] = s.asks, { along } = s.own, acts = game.rules.legal(s);
  if (ask?.ask !== "chairs") return "done";
  const best = [...ask.from].sort((a, b) => like(b, along) - like(a, along))[0];
  if (best !== undefined) {
    const at = along.length < CHAIRS ? along.filter((x) => place(x) <= place(best)).length : along.map((x, i) => [like(x, along.toSpliced(i, 1)), i] as const).sort((a, b) => a[0] - b[0])[0]![1];
    if (along.length < CHAIRS || like(best, along) > like(along[at]!, along.toSpliced(at, 1))) return `come:${best}@${at}`;
  }
  const wrong = along.findIndex((x, i) => i > 0 && place(x) < place(along[i - 1]!));
  const key = wrong > 0 ? `move:${wrong}@${wrong - 1}` : "done";
  return acts.some((a) => a.key === key) ? key : "done";
}

const whole = (player: Player<Mine>, sight: Sight): Player<Mine> => {
  // The plan of the turn, and the state it goes on from: a card that draws makes it look anew.
  let plan: readonly string[] = [], hand = "";
  return (s: S) => {
    const [ask] = s.asks;
    if (ask?.ask === "gear") return (game.rules.legal(s).find((a: Act<Mine>) => a.do === "wear" && a.id === ask.found) ?? { key: "done" }).key;
    if (ask?.ask === "chairs") return seats(s);
    if (s.place.at !== "fight" || ask !== undefined) return player(s);
    const f = s.place.fight as Fight, now = `${s.path.at(-1)}:${f.day}:${f.hand.join(" ")}`;
    if (plan.length === 0 || now !== hand) plan = think(f, sight);
    const [key, ...rest] = plan;
    plan = rest;
    hand = key!.startsWith("play:") ? now.split(" ").length === 0 ? "" : `${s.path.at(-1)}:${f.day}:${f.hand.filter((uid) => uid !== key!.split(":")[1]).join(" ")}` : now;
    return `f:${key}`;
  };
};

export const pilots: Pilots<Mine> = { looks: (seed) => whole(kit.looks(seed), NEWCOMER), knows: (seed) => whole(kit.knows(seed), EXPERT) };
export type { ChairsAct };
