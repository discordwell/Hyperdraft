// What the map says of a stop: what stands there, what it pays, who sleeps there and what they give. The page only draws it.

import type { Developer } from "./developers.ts";

/** What stands at a stop, by what the chassis does there. */
export type Place = "house" | "hard" | "boss" | "rest" | "shop" | "event" | "study";
export const HOMES: readonly Place[] = ["house", "hard", "boss"];

export type StopFacts = {
  readonly place: Place;
  /** The kind's word, the stop's own name where it has one, and what the chassis says it pays and does. */
  readonly word: string; readonly name: string | undefined; readonly pays: string; readonly line: string;
  readonly been: "taken" | "passed" | undefined;
  /** Who sleeps there, whether they got a present (null while he stands at the desk and is asked), and whether Krampus was in there after him. */
  readonly who: Developer | null; readonly lit: boolean | null; readonly krampus: boolean;
  /** Where the one way on from it leads, if there is only one. */
  readonly only: string | null;
};

// (the owner, 2026-12-25: "the elite ones can be 2-story 'hacker houses' and the normal fights one story houses") How high a house is says how hard its fight is.
export const FIGHT: Readonly<Partial<Record<Place, string>>> = { house: "One floor: a fight", hard: "Two floors: a hard fight", boss: "The act's last fight" };

/** What one is told of a stop: what it is and what it pays; of a house also who sleeps there, what they did, what they give for a reset. */
export function stopTold(s: StopFacts): { readonly title: string; readonly line: string } {
  const { who, place } = s, home = HOMES.includes(place), nobody = home && place !== "boss" && who === null ? "Nobody is here tonight." : "";
  if (s.been === "passed") return { title: who?.name ?? s.name ?? s.word, line: who === null ? nobody || "You went another way." : "You went another way. Nobody came by here." };
  // Regression (a reader of the text, 2026-12-25): "You left nothing here." stood there while he was asked for a present.
  if (s.been === "taken" && who !== null && s.lit !== null) return { title: who.name, line: `${who.did} ${s.lit ? "Got a reset." : !s.krampus ? "You left nothing here." : "You left nothing here, and then Krampus came."}` };
  // What an act's last house has in its drawer is one more that pulls.
  const pays = (place === "boss" ? s.pays.replace("an artifact", "a reindeer") : s.pays).replace(/^heal (\d+) at most/, "$1 minutes back at most").replace(/make (\d+ cards?) better/, "improve $1");
  const what = pays === "" ? "" : home ? `${FIGHT[place]} for ${pays}.` : `${pays[0]!.toUpperCase()}${pays.slice(1).replace(/\.$/, "")}.`;
  // Whose house it is stands first, and what is won there before what a present brings.
  const lines = [s.name !== undefined && who !== null ? `${who.name}.` : "", who === null ? nobody : who.did, s.been === undefined ? what : "", who === null ? s.line : `For a present you get this: ${who.gets}`, s.been !== undefined || s.only === null ? "" : `Only one way leads on from here, to ${s.only}.`];
  return { title: s.name ?? who?.name ?? s.word, line: lines.filter((x) => x !== "").join(" ") };
}

/** What Krampus brings to the last fight, as things stand now (krampus.ts `brings`, foes.ts): `left` desks without a present, `gave` with one. */
export function krampusTold({ brings, left, gave }: { readonly brings: "list" | "basket" | "chain" | null; readonly left: number; readonly gave: number }): string {
  const his = brings === "basket" ? (left === 0 ? "To the last fight he brings his basket. It is empty so far: you left everybody a present." : `To the last fight he brings his basket. In it ${left === 1 ? "is the light of the one" : `are the lights of the ${left}`} you left nothing. He hits 2 harder for each, until you knock it out.`)
    : brings === "list" ? "To the last fight he brings his list. Each turn he reads two cards out of your hand, and those use twice as much of your limit."
    : brings === "chain" ? "To the last fight he brings his chain. Each link takes 1 off your next reset. It has 1 as he comes, and he adds more every turn." : "";
  return ["He goes into every house you have been in.", his, gave === 0 ? "" : gave === 1 ? "The window you lit gives you a reset there." : `The ${gave} windows you lit give you a reset each there.`].filter((x) => x !== "").join(" ");
}

/** The sack as it is on the map. */
export const sackTold = (n: number): { readonly title: string; readonly line: string } => ({ title: n === 0 ? "The sack is empty" : n === 1 ? "1 present left" : `${n} presents left`, line: n === 0 ? "The next act begins with a full one." : "A reset each. Open one yourself in a fight, or leave it where somebody sleeps." });

/** The sack at the desk of an act's last house, where the next act's map lies open already: what is in it is still the last act's, and the next one's `full` comes as he goes on. */
export const sackBetween = (n: number, full: number): { readonly title: string; readonly line: string } => ({ title: sackTold(n).title, line: `${n === 0 ? "" : "You can leave one here. "}As you go on it is a full one, ${full} presents for this act${n === 0 ? "" : ", whatever is left in it now"}.` });

/** The two doors of an office: some of the night's minutes back, or a card made better. (the owner, 2026-12-25: "you can take some time back (heal) or catch up on your backlog (upgrade)") */
export const OFFICE = { rest: "Take some time back", study: "Catch up on your backlog" } as const;
/** What is behind each: `heals` minutes, `all` that are gone, and how many cards he makes better. */
export const officeSays = ({ heals, all, improves }: { readonly heals: number; readonly all: boolean; readonly improves: number }): Readonly<Record<keyof typeof OFFICE, string>> => ({
  rest: heals > 0 ? `You get ${heals} minutes back.${all ? " That is all you have lost." : ""}` : "You have lost none of the night.",
  study: improves === 1 ? "Improve a card." : `Improve ${improves} cards.`,
});
