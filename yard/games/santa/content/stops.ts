// What the map says of a stop: what stands there, what it pays, who sleeps there and what they give. The page only draws it.

import type { Developer } from "./developers.ts";
import { HAND, LIMIT } from "./night.ts";

/** What stands at a stop, by what the chassis does there. */
export type Place = "house" | "hard" | "boss" | "rest" | "shop" | "event" | "study";
export const HOMES: readonly Place[] = ["house", "hard", "boss"];

export type StopFacts = {
  readonly place: Place;
  /** The kind's word, the stop's own name where it has one, and what the chassis says it pays and does. */
  readonly word: string; readonly name: string | undefined; readonly pays: string; readonly line: string;
  readonly been: "taken" | "passed" | undefined;
  /** Who sleeps there, whether they got a present (null while you stand at the desk and are asked), and whether Krampus was in there after you. */
  readonly who: Developer | null; readonly lit: boolean | null; readonly krampus: boolean;
  /** Where the one way on from it leads, if there is only one. */
  readonly only: string | null;
};

// (the owner, 2026-12-25: "the elite ones can be 2-story 'hacker houses' and the normal fights one story houses") How high a house is says how hard its fight is.
export const FIGHT: Readonly<Partial<Record<Place, string>>> = { house: "One floor: a fight", hard: "Two floors: a hard fight", boss: "The act's last fight" };

/** What one is told of a stop: what it is and what it pays; of a house also who sleeps there, what they did, what they give for a present. */
export function stopTold(s: StopFacts): { readonly title: string; readonly line: string } {
  const { who, place } = s, home = HOMES.includes(place), nobody = home && place !== "boss" && who === null ? "Nobody is here." : "";
  if (s.been === "passed") return { title: who?.name ?? s.name ?? s.word, line: who === null ? nobody || "You went another way." : "You went another way. Nobody came by here." };
  // Regression (a reader of the text, 2026-12-25): "You left nothing here." stood there while he was asked for a present.
  if (s.been === "taken" && who !== null && s.lit !== null) return { title: who.name, line: `${who.did} ${s.lit ? "Got a present." : !s.krampus ? "You left nothing here." : "You left nothing here, and then Krampus came."}` };
  // What an act's last house has in its drawer is one more reindeer.
  const pays = (place === "boss" ? s.pays.replace("an artifact", "a reindeer") : s.pays).replace(/^heal (\d+) at most/, "$1 health back at most").replace(/make (\d+ cards?) better/, "improve $1");
  const what = pays === "" ? "" : home ? `${FIGHT[place]} for ${pays}.` : `${pays[0]!.toUpperCase()}${pays.slice(1).replace(/\.$/, "")}.`;
  // Whose house it is stands first, and what is won there before what a present brings.
  const lines = [s.name !== undefined && who !== null ? `${who.name}.` : "", who === null ? nobody : who.did, s.been === undefined ? what : "", who === null ? s.line : `For a present you get this: ${who.gets}`, s.been !== undefined || s.only === null ? "" : `Only one way leads on from here, to ${s.only}.`];
  return { title: s.name ?? who?.name ?? s.word, line: lines.filter((x) => x !== "").join(" ") };
}

type Brings = readonly ("list" | "basket" | "chain")[];
const HIS: Readonly<Record<Brings[number], string>> = { basket: "his basket", list: "his list", chain: "his chain" };
const basketHolds = (left: number): string => (left === 0 ? "It is empty so far: you gave everybody a present." : `It holds 1 token for ${left === 1 ? "the one" : `each of the ${left}`} you gave no present.`);
const theySend = (gave: number): string => (gave === 0 ? "" : gave === 1 ? "The one you gave a present sends you 1 token there." : `The ${gave} you gave a present send you 1 token each there.`);
/** What Krampus brings to the last fight, as things stand now (krampus.ts `brought`, foes.ts): `left` desks without a present, `gave` with one. */
export const krampusTold = (of: Parameters<typeof krampusHas>[0]): string => `He goes into every house you have been in. ${krampusHas(of)}`.trim();
/** The same without his way through the houses: for the house where he waits. */
export function krampusHas({ brings, left, gave }: { readonly brings: Brings; readonly left: number; readonly gave: number }): string {
  const does: Readonly<Record<Brings[number], string>> = {
    basket: `${HIS.basket}. ${basketHolds(left)}${left === 0 ? "" : ` He hits for 2 more${left === 1 ? "" : " for each"}, until you knock it out.`}`,
    list: `${HIS.list}. He puts cards from your hand on it, and those cost double.`,
    chain: `${HIS.chain}. Each link takes 1 token from the next clock reset. It has 1 at the start, and he adds more every turn.`,
  };
  const his = brings.map((b) => `To the last fight he brings ${does[b]}`);
  return [...his, theySend(gave)].filter((x) => x !== "").join(" ");
}
/** The counts of it alone, for a fight on the way there: the page has the map a press away (2026-12-26). Null before anybody was asked, and where nothing hangs on them. */
export function krampusSoFar({ brings, left, gave }: { readonly brings: Brings; readonly left: number; readonly gave: number }): string | null {
  const counts = [brings.includes("basket") && left + gave > 0 ? basketHolds(left) : "", theySend(gave)].filter((x) => x !== "");
  return counts.length === 0 ? null : [`To the last fight he brings ${brings.map((b) => HIS[b]).join(" and ")}.`, ...counts].join(" ");
}

/** The sack as it is on the map. */
/** `more`: the next act has presents of its own; none come for the road to the last house (limit.ts `close`). A player, 2026-12-27, gave his last one away on the strength of a full sack that did not come. */
export const sackTold = (n: number, more: boolean): { readonly title: string; readonly line: string } => ({ title: n === 0 ? "None left to give" : n === 1 ? "1 present left" : `${n} presents left`, line: n === 0 ? `The one you still see is for another house, and it has a name on it. ${more ? "The next act begins with a full sack." : "No more come tonight."}` : `Open one in a fight, and you have ${LIMIT} tokens and ${HAND} new cards. Or give it away after a fight.` });

/** The two doors of an office: some health back, or a card made better. (the owner, 2026-12-25: "you can take some time back (heal) or catch up on your backlog (upgrade)") */
export const OFFICE = { rest: "Take some time back", study: "Catch up on your backlog" } as const;
/** What is behind each: `heals` health, `all` that is gone, and how many cards you make better. */
export const officeSays = ({ heals, all, improves }: { readonly heals: number; readonly all: boolean; readonly improves: number }): Readonly<Record<keyof typeof OFFICE, string>> => ({
  rest: heals > 0 ? `You get ${heals} health back.${all ? " That is all you have lost." : ""}` : "You have lost no health.",
  study: improves === 1 ? "Improve a card." : `Improve ${improves} cards.`,
});
