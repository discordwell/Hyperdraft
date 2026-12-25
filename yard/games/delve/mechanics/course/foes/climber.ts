// The Ravine Climber (2026-12-22): it Grabs past her walls, and in a turn something of hers has hit it, it Scratches.

import type { Foe } from "./foe.ts";

/** The move it opens on where a fight says so (content/act2/fights.ts `turnOne` and `hardOpens`), by name. */
const CLIMBS = "Climb Out";

export const climber: Foe = {
  says: () => "Hit it every Work, or it grabs you past your walls.",
  more: [
    "When anything of yours has hit it this Work, its Guard included, it Scratches, and your walls meet that. When nothing has, it Grabs.",
    "Cracks are no hit.",
    `In some fights it makes ${CLIMBS} first, whether you hit it or not. Its arm reaches you from the next turn on.`,
    "In Shell and Climber it sits on the Shell-Beast's back. If you fell the Shell-Beast before anything of yours has hit the Climber in that Work, it jumps at you, past your walls. On Hard it Grabs from up there too, from turn one, but for less than on the ground.",
  ],
  puts: { move: "Scratch", says: "It Scratches in a turn when anything of yours has hit it, or when it has jumped at you off the Shell-Beast. On Regular it also does in each turn that starts with it up there." },
  turns: true,
  // One hit as it climbed in owes it nothing: each of her turns starts with its arm out.
  readies: (x) => {
    if (x.move !== CLIMBS) x.show("Grab");
  },
  landed: (x) => {
    // The turn it was hit in, which nothing else of the fight keeps: the wiki's check reads it (wiki/readings.ts).
    x.me.own = { hit: x.es.enc.turn };
    if (x.move !== CLIMBS) x.show("Scratch");
  },
};
