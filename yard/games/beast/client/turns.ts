import type { BeastObs } from "./shape.tsx";

// How one page becomes the next (2026-12-23): each turn is something that is done to a camera while a video is made. Which
// it is, and how long it lasts, for the picture (skin/turns.ts) and for its sound (audio/cues.ts `TURN_SOUND`).

/** What the camera does: swings round to a room or back, its shutter shuts and opens, the lights go down on one room and come up in the next, its last picture stands still and what a video ends with comes up over it, its lens opens, it falls, its lens shuts. `leaf`: it stays, and the sheet on the title's hall is turned over. */
export type Move = "swing" | "back" | "shutter" | "lights" | "freezes" | "opens" | "falls" | "shuts" | "leaf";

/** How long each takes at Normal, in ms. */
const MOVE_MS: Readonly<Record<Move, number>> = { swing: 300, back: 300, shutter: 220, lights: 260, freezes: 240, opens: 340, falls: 440, shuts: 360, leaf: 220 };

/** The part of the ending's page (the shell's `Route.part`) a lost run whose tape runs back stands on. */
export const LOST_PART = "lost";

/** What a turn goes from or to: a page, the lockers a fight's trophy is taken from, a lost run's ending whose tape runs back (rewind.tsx), and a story's pictures over a page (the opening's, a scene's) as one. */
export type End = "title" | "newRun" | "run" | "fight" | "reward" | "lockers" | "rest" | "service" | "ending" | "lost" | "story";
/** The ends by the names the shell gives them (docs/yard/shell/turns.md), as the root's own attributes match them. */
export const ENDS: Readonly<Record<End, readonly string[]>> = {
  title: ['="title"'], newRun: ['="newRun"'], run: ['="run"'], fight: ['="fight"'], reward: ['="reward"', '="reward:card"'], lockers: ['="reward:trophy"'], rest: ['="rest"'], ending: ['="ending"'], lost: [`="ending:${LOST_PART}"`], service: ['^="service:"'], story: ['="intro"', '^="over:scene"'],
};

/** The end a name of the shell's is: a page, or what lies over one; null for a drawer and the panel of a Rest, which only open and close. */
export function endOf(name: string): End | null {
  if (/^(intro|(over:)?scene)\b/.test(name)) return "story";
  if (name.startsWith("service")) return "service";
  if (name === `ending:${LOST_PART}`) return "lost";
  if (name.startsWith("reward")) return name.endsWith(":trophy") ? "lockers" : "reward";
  return name in ENDS ? (name as End) : null;
}

/** Which part of a reward's page stands there (the shell's `Route.part`): the card, then the trophy in its lockers; null for neither. */
export function rewardPart(o: BeastObs | null | undefined): "card" | "trophy" | null {
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  return choice === null ? null : choice.choice === "card" ? "card" : "trophy";
}

/** The rooms a run goes to from its route, and what it comes back to the route from. */
const ROOMS: readonly End[] = ["fight", "service", "rest"];
const PAID: readonly End[] = ["reward", "lockers"];

/** The move between two ends; null for a turn that has none of its own. `lost`: the run has just ended badly. */
export function moveOf(from: End, to: End, lost = false): Move | null {
  if (to === "ending") return lost ? "falls" : "lights";
  if (to === "title" || to === "newRun") return from === to ? null : from === "title" || from === "newRun" ? "leaf" : "shuts";
  // The tape stops at the fight's own picture and goes on into the next run's first, so there is no turn at either end of it.
  if (from === "lost" ? to === "fight" : to === "lost") return null;
  if (from === "title" || from === "newRun" || from === "ending" || from === "lost") return "opens";
  // From one piece of work to the next at Ruth's table the camera stays where it is.
  if (from === to) return from === "story" || from === "service" ? "shutter" : null;
  // A fight won ends as a video does (2026-12-23, as asked): its picture is the page of what it pays, first the trophies and then the cards.
  if ((from === "fight" || PAID.includes(from)) && PAID.includes(to)) return "freezes";
  // The last picture of the opening goes dark, then the room and what is in it.
  if (to === "fight" && from === "story") return "lights";
  if (from === "story" || to === "story") return "shutter";
  if (ROOMS.includes(to) || PAID.includes(to)) return "swing";
  return "back";
}

/** The time of a turn, for the shell (`GameClient.turn`): its own where it is none of these, and none between two pictures of a story, whose window lays the one over the other. */
export function turn(from: string, to: string): { readonly ms: number } | null | undefined {
  const [a, b] = [endOf(from), endOf(to)];
  if (a === null || b === null) return undefined;
  if (a === "story" && b === "story") return null;
  // How a run ended is read off its page (skin/turns.ts), so both ends of a run take as long as the longer.
  const move = moveOf(a, b, b === "ending");
  if (move !== null) return { ms: MOVE_MS[move] };
  return a === "lost" || b === "lost" ? null : undefined;
}
