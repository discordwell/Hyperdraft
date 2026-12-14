// The run's introduction (packages/shell/src/game.ts `Intro`; B5.24-intro-pictured): two painted screens, each a picture
// and its lines, so a player knows who Daisy is and what she is doing before the first fight. The pictures are the art
// run's finals `panel.intro_road` (the herd on the road down into Cow Hell, Daisy with her ear tag) and
// `panel.devil_rides_up` (the Devil riding up beside the engine she has taken).

import type { Intro } from "../../../packages/shell/src/game.ts";

export const INTRO: Intro = {
  screens: [
    // 2026-12-14, LN210: the owner's own three captions, verbatim, split over the two screens ("You are a cow and you
    // died in a slaughterhouse and then, to add insult to injury, went to Cow Hell. And then you stole a train and now
    // you're escaping Cow Hell."). Keep them as he said them.
    { picture: "panel/intro_road", lines: ["You are a cow and you died in a slaughterhouse", "and then, to add insult to injury, went to Cow Hell."] },
    {
      picture: "panel/devil_rides_up",
      // The Devil's line is the story's first scene's, as he rides up (bible/story.ts, The Devil Rides Up).
      lines: ["And then you stole a train and now you're escaping Cow Hell.", { by: "The Devil", text: "That's my engine, ma'am. Step down, and we'll say no more about it." }],
    },
  ],
  who: "a cow called Daisy, dead and sent to Cow Hell",
  doing: "escaping Cow Hell on a train stolen from the Devil",
};
