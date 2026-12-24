// SCP-2317 on its seven chains (2026-12-24, asked for so): what the Doorman opens his door to where he comes with the
// chains (content/act3/ways.ts). It sits in the cage from the moment he is back until he is shut in, and one number says
// all of it: the push. The bars have to hold it at every turn's end, whoever else is in there.
//
// The push goes up by the same number with every chain, so one look says what the next turn asks for as well.

import type { Foe, FoeCtx } from "./foe.ts";

export const CHAINS = { of: 7, each: 3 } as const;

/** One chain comes off, while one is on. */
function loosen(x: FoeCtx): void {
  const { off, of, each } = x.me.chains!;
  if (off >= of) return;
  x.me.chains = { off: off + 1, of, each };
  x.sign("chainOff", { thing: x.uid }, each);
}

export const scp2317: Foe = {
  says: () => `It sits in your cage on seven chains. Each turn one comes off, and it pushes ${CHAINS.each} harder. No door shuts it in.`,
  more: [
    "When your turn ends with enough bars up, it breaks as many of them as it pushes. The rest stay up.",
    "With too few up you can hold the door for the usual price. If you don't, it breaks the bars, hits you for what is left of its push, and tears off one more chain.",
    "Your cards can't frighten it or calm it, and your noise adds nothing to its push. A card that counts what is in the cage counts it.",
    "Break the Doorman, and the door has to hold them both once. Then it is over.",
  ],
  stays: true,
  enters: (x) => {
    x.me.chains = { off: 0, ...CHAINS };
    x.s.inCage.push(x.uid);
  },
  pushes: (x) => (x.me.chains === undefined ? 0 : x.me.chains.off * x.me.chains.each),
  starts: loosen,
  breaksIn: (x, push) => {
    x.sign("breaksIn", { thing: x.uid }, push);
    x.strikeFlat(push);
    loosen(x);
  },
};
