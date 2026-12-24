// The run's introduction (packages/shell/src/game.ts `Intro`; B5.24-intro-pictured): four screens, each a picture and
// its lines, so a player knows who Daisy is and what she is doing before the first fight, as the bible's opening scene
// (a1-intro) tells it in three pictures. The pictures are the art run's `panel.intro_road` (the herd on the road down
// into Cow Hell, Daisy with her ear tag), `panel.devil_desk` (the Devil at his desk at the road's foot) and
// `panel.devil_rides_up` (the Devil riding up beside the engine she has taken); the fourth is the act's call, `panel.a1_call`.

import type { Intro } from "../../../packages/shell/src/game.ts";
import { story } from "../bible/story.ts";
import { BAR_H } from "./layout.tsx";

/**
 * The talk aboard as Act 1 begins (bible a1-call): Clinker climbs over the coal and tells a new driver how. It is read
 * from the bible, never copied, for the owner's own line is its last (2026-12-13, LN213, kept exactly as given: "Keep the
 * boiler hot, pick up damned souls, and don't stop for anything."). Regression (2026-12-22): the bible held it and no
 * page of the game said it.
 */
const CALL = story.scenes.find((s) => s.act === 1 && s.slot === "call")!.lines!.map((l) => ({ by: story.cast.find((c) => c.id === l.by)!.name, text: l.text }));

export const INTRO: Intro = {
  screens: [
    // 2026-12-14, LN210: the owner's own three captions, verbatim, one a screen ("You are a cow and you died in a
    // slaughterhouse and then, to add insult to injury, went to Cow Hell. And then you stole a train and now you're
    // escaping Cow Hell."). Keep them as he said them. 2026-12-15 (T7 r1 p1, looker-rules 2): three screens, as the
    // bible's opening scene (a1-intro) is written, where two cut its middle: the Devil's desk, where he takes her name
    // and makes her lot nine hundred and four (the fact `villain.bought`, and the one line that names her).
    { picture: "panel/intro_road", lines: ["You are a cow and you died in a slaughterhouse"] },
    {
      picture: "panel/devil_desk",
      lines: ["and then, to add insult to injury, went to Cow Hell.", { by: "The Devil", text: "Name?" }, { by: "Daisy", text: "Daisy." }, { by: "The Devil", text: "Not down here. Down here you're lot nine hundred and four." }],
    },
    {
      picture: "panel/devil_rides_up",
      // The Devil's line is the story's first scene's, as the engine pulls out (bible/story.ts, a1-intro).
      lines: ["And then you stole a train and now you're escaping Cow Hell.", { by: "The Devil", text: "That's my engine, ma'am. Step down, and we'll say no more about it." }],
    },
    { picture: "panel/a1_call", lines: CALL },
  ],
  bar: BAR_H,
  who: "a cow called Daisy, dead and sent to Cow Hell",
  doing: "escaping Cow Hell on a train stolen from the Devil",
};
