// SCP-2317 on its seven chains (2026-12-24, asked for so): what the Doorman opens his door to where he comes with the
// chains (content/act3/ways.ts). It sits in the cage from the moment he is back until he is shut in, and one number says
// all of it: the push. The bars have to hold it at every turn's end, whoever else is in there.
//
// The push goes up by the same number with every chain, so one look says what the next turn asks for as well.

import type { CageState, FoeState } from "../../types.ts";
import type { PointCtx } from "../ops/family.ts";
import type { Foe, FoeCtx } from "./foe.ts";

export const CHAINS = { of: 7, each: 3 } as const;
/** 2026-12-24, as asked: on the turns the Doorman winds up he throws the lock that has just sprung open. What it hits for, always. Why 13: content/hard.ts `RISEN_BLOW`. */
export const LOCK = { regular: 9, hard: 13 } as const;

type Chains = NonNullable<FoeState["chains"]>;
/** The lock that sprang open as this turn started, by its place among the seven, while he has not thrown it; null for none. */
export function looseLock({ off, sprung = off - 1, thrown = [] }: Chains): number | null {
  return sprung === null || sprung < 0 || thrown.includes(sprung) ? null : sprung;
}

/** The lock the Doorman can throw this turn, and whose chain it held. */
export function lockToThrow(s: CageState): { readonly uid: number; readonly lock: number } | null {
  for (const [uid, { chains }] of Object.entries(s.foes ?? {})) {
    const lock = chains === undefined ? null : looseLock(chains);
    if (lock !== null) return { uid: Number(uid), lock };
  }
  return null;
}

/** He throws it, for `n`: a hit of its own number, as the Third Chair's ram is, which Block stops. It is gone from the rail. */
export function throwLock({ s, port }: PointCtx, by: number, n: number): void {
  const at = lockToThrow(s);
  if (at === null) return;
  const me = s.foes![at.uid]!, { chains } = me;
  me.chains = { ...chains!, thrown: [...(chains!.thrown ?? []), at.lock] };
  port.sign({ foe: by, kind: "throws", on: { thing: by }, n });
  port.strikeFlat(by, n);
}

/** One chain comes off, while one is on. */
function loosen(x: FoeCtx): void {
  const { off, of, each } = x.me.chains!;
  if (off >= of) return;
  x.me.chains = { ...x.me.chains!, off: off + 1 };
  x.sign("chainOff", { thing: x.uid }, each);
}

export const scp2317: Foe = {
  says: () => `It sits in your cage on seven chains: each turn one comes off, and it pushes ${CHAINS.each} harder.`,
  more: [
    "When your turn ends with enough bars up, it breaks as many of them as it pushes. The rest stay up.",
    "With too few up you can hold the door for the usual price. If you don't, it breaks the bars, hits you for what is left of its push, and tears off one more chain.",
    "No door shuts it in, your cards can't frighten or calm it, and your noise adds nothing to its push. A card that counts what is in the cage counts it.",
    "Break the Doorman, and the door has to hold them both once. Then it is over.",
  ],
  stays: true,
  enters: (x) => {
    x.me.chains = { off: 0, ...CHAINS, sprung: null };
    x.s.inCage.push(x.uid);
  },
  pushes: (x) => (x.me.chains === undefined ? 0 : x.me.chains.off * x.me.chains.each),
  starts: (x) => {
    const { off, of } = x.me.chains!;
    x.me.chains = { ...x.me.chains!, sprung: off < of ? off : null };
    loosen(x);
  },
  breaksIn: (x, push) => {
    x.sign("breaksIn", { thing: x.uid }, push);
    x.strikeFlat(push);
    loosen(x);
  },
};
