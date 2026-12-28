// One great moult a fight, or a small one every turn: Shell is what hits. The throw is mechanics/moult.ts `hurlsOf`.

import type { DealFile } from "../../../packages/core/src/index.ts";

export const STAG: DealFile = {
  name: "The Stag's Shell",
  face: "When you moult, the old shell hits the nearest foe for three times the Shell in it. You get no Might for it.",
  // What spoke of the Might in a moult: a tighter one, and twice the Might, make the throw that much harder.
  sets: {
    "cards.windback.mech.moult.says.0": "Your next moult gives 1 energy and a card for every #0 Shell as well.",
    "cards.windback.mech.moult.says.1": "Your next moult gives 1 energy and a card for every #0 Shell as well.",
    "cards.split.mech.moult.says.1": "Moult, at 15 damage for every #0 Shell%mightAtThree.",
    "cards.cant.mech.moult.says.1": "When a card you play gives Shell, you moult at once, for no energy, at 15 damage for every #t0.0 Shell.",
    "cards.tight.mech.moult.says.1": "Gain #0 Shell. Until you moult, each attack you play costs you #1 health. That moult deals 15 damage for every 4 Shell.",
    "cards.skin.mech.moult.says.0": "Moult and keep your Shell, which counts for nothing more this turn. Lose #0 health.",
    "cards.skin.mech.moult.says.1": "Moult and keep your Shell, which counts for nothing more this turn. Lose #0 health.",
    "cards.pay.mech.moult.says.1": "You can pay 4 Shell for each energy you lack. That Shell gives 1 Might for every 5.",
    "relics.bed.says": "The shell you throw hits for twice as much. You gain no Shell for the rest of that turn.",
    "relics.cuirass.says": "Walk into each fight with your shell full. The extra Shell counts for nothing in a moult on turn 1. When a foe breaks the last of your Shell, pay the owner 2 pearls.",
  },
  // She throws nothing in a shell she cannot get out of.
  leaves: ["rivet"],
};
