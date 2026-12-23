// How one page becomes the next (2026-12-23): each turn is something that is done to a camera while a video is made. Which
// it is, and how long it lasts, for the picture (skin/turns.ts) and for its sound (audio/cues.ts `TURN_SOUND`).

/** What the camera does: swings round to a room or back, its shutter shuts and opens, the room's lights come on, its lens opens, it falls, its lens shuts. */
export type Move = "swing" | "back" | "shutter" | "lights" | "opens" | "falls" | "shuts";

/** How long each takes at Normal, in ms. */
const MOVE_MS: Readonly<Record<Move, number>> = { swing: 300, back: 300, shutter: 220, lights: 260, opens: 340, falls: 440, shuts: 360 };

/** What a turn goes from or to, a story's pictures over a page (the opening's, a scene's) as one. */
export type End = "title" | "newRun" | "run" | "fight" | "reward" | "rest" | "service" | "ending" | "story";
/** The ends by the names the shell gives them (docs/yard/shell/turns.md), as the root's own attributes match them. */
export const ENDS: Readonly<Record<End, readonly string[]>> = {
  title: ['="title"'], newRun: ['="newRun"'], run: ['="run"'], fight: ['="fight"'], reward: ['="reward"'], rest: ['="rest"'], ending: ['="ending"'], service: ['^="service:"'], story: ['="intro"', '^="over:scene"'],
};

/** The end a name of the shell's is: a page, or what lies over one; null for a drawer and the panel of a Rest, which only open and close. */
export function endOf(name: string): End | null {
  if (/^(intro|(over:)?scene)\b/.test(name)) return "story";
  if (name.startsWith("service")) return "service";
  return name in ENDS ? (name as End) : null;
}

/** The rooms a run goes to from its route, or from what a fight paid, and comes back from. */
const ROOMS: readonly End[] = ["fight", "service", "rest"];

/** The move between two ends; null for a turn that has none of its own. `lost`: the run has just ended badly. */
export function moveOf(from: End, to: End, lost = false): Move | null {
  if (to === "ending") return lost ? "falls" : "lights";
  if (to === "title" || to === "newRun") return from === "title" || from === "newRun" ? null : "shuts";
  if (from === "title" || from === "newRun" || from === "ending") return "opens";
  if (from === to) return from === "story" ? "shutter" : null;
  // The last picture of the opening, then the room and what is in it.
  if (to === "reward" || (from === "story" && to === "fight")) return from === "run" ? "shutter" : "lights";
  if (from === "story" || to === "story") return "shutter";
  if (ROOMS.includes(to)) return "swing";
  return ROOMS.includes(from) ? "back" : "shutter";
}

/** The time of a turn, for the shell (`GameClient.turn`): its own where it is none of these, and none between two pictures of a story, whose window lays the one over the other. */
export function turn(from: string, to: string): { readonly ms: number } | null | undefined {
  const [a, b] = [endOf(from), endOf(to)];
  if (a === null || b === null) return undefined;
  if (a === "story" && b === "story") return null;
  // How a run ended is read off its page (skin/turns.ts), so both ends of a run take as long as the longer.
  const move = moveOf(a, b, b === "ending");
  return move === null ? undefined : { ms: MOVE_MS[move] };
}
