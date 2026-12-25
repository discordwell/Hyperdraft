// The good developers, asleep at their desks. `did`: the one line of what they did this year. `gets`: what a present left there brings, in
// a sentence, shown before one decides. `gives`: the same as the engine's gifts, done at once; an artifact is one relic of the same id
// (relics.ts), and works from then on. `also`: what no gift of the engine's does (desk.ts).

import type { CallerGift } from "../../../packages/core/src/index.ts";
import { cardId, relicId } from "../../../packages/core/src/index.ts";
import { WORTH, saysOf } from "./relics.ts";

export type Developer = {
  readonly id: string; readonly name: string; readonly did: string; readonly gets: string;
  readonly gives: readonly CallerGift[];
  readonly also?: "cookies" | "first" | "forNow";
};

/** What a gift is worth is counted in cookies: about six to the health a fight. */
const relic = (id: string): CallerGift => ({ relic: relicId(id), worth: WORTH[id]! * 6 });
const now = (id: string, name: string, did: string, gets: string, gives: readonly CallerGift[], also?: Developer["also"]): Developer => ({ id, name, did, gets, gives, ...(also === undefined ? {} : { also }) });
const fromNowOn = (id: string, name: string, did: string): Developer => ({ id, name, did, gets: saysOf(id), gives: [relic(id)] });

export const DEVELOPERS: readonly Developer[] = [
  now("wanjiru", "Wanjiru", "Deleted nine thousand lines. Nothing happened. It was her best day this year.", "Take 2 cards out of your deck.", [{ work: "remove", n: 2 }]),
  fromNowOn("tomasz", "Tomasz", "Wrote the test before the code. Nobody was watching."),
  fromNowOn("haruka", "Haruka", "Has had forty tabs open since March. She needs all of them."),
  fromNowOn("davit", "Davit", "Read the whole error message. The answer was in it."),
  now("meera", "Meera", "Thought about a name for two days. It is a good name.", "Improve 2 cards.", [{ work: "upgrade", n: 2 }]),
  now("kwame", "Kwame", "Looked up an error and found the perfect answer. He had written it himself, in 2017.", "You get a second copy of 1 of your cards.", [{ work: "copy" }]),
  now("ingrid", "Ingrid", "Said it would take until Thursday. It took until Thursday.", "You get 30 health back.", [{ heal: 30 }]),
  fromNowOn("bao", "B\u1ea3o", "Turned it off and on again. That was it."),
  now("siobhan", "Siobh\u00e1n", "Wrote a comment that says why. It is the only one in the file.", "Choose 1 of 3 rare cards.", [{ cards: "rare" }]),
  fromNowOn("yusuf", "Yusuf", "Put the backup back. It worked. He had not expected that either."),
  fromNowOn("oksana", "Oksana", "Corrected a spelling mistake in the manual of a thing she doesn't use."),
  fromNowOn("rafael", "Rafael", "Said in the meeting that he didn't know. It was over four minutes later."),
  fromNowOn("nomvula", "Nomvula", "Answered the pager at four in the morning. It wasn't hers."),
  { ...fromNowOn("minjun", "Min-jun", "Changed one line. It took him three weeks to find out which."), gets: "Choose 1 card in your deck. It is in your first hand in each fight.", also: "first" },
  fromNowOn("sione", "Sione", "Keeps a machine running that nobody else knows about."),
  fromNowOn("leila", "Leila", "Found the mistake in somebody else's code. Put it as a question."),
  now("paulina", "Paulina", "Took out a button that three people used. Wrote to all three.", "Take 1 card out of your deck, and choose 1 of 3 improved ones instead.", [{ work: "remove" }, { cards: "any", better: true }]),
  fromNowOn("emeka", "Emeka", "Works with people in nine time zones. Has found the one hour that suits nobody."),
  // The six of the other list are among the rest, and the game never says which they are.
  fromNowOn("jorge", "Jorge", "Put it live on Friday at ten to five and switched off his phone."),
  now("freya", "Freya", "Put the password in the code. Then made a second change, called \"removed the password\".", "You get 2 artifacts. You lose all your cookies and get none from your next 2 fights.", [{ relics: 1 }, { relics: 1 }, relic("freya")], "cookies"),
  now("chidi", "Chidi", "The test failed. He took out the test.", "You get Take Out the Test. It costs 0: a foe does nothing this turn, and two moves next turn.", [{ card: cardId("notest") }]),
  now("putri", "Putri", "Repaired the temporary solution from 2016. Temporarily.", "Choose 2 rare cards. They can never be improved, and never be taken out of your deck.", [], "forNow"),
  fromNowOn("mateo", "Mateo", "Four hundred files. \"Looks good to me.\" Eleven seconds."),
  fromNowOn("zeynep", "Zeynep", "Asked everybody for help. Then wrote: \"Never mind, fixed it.\""),
];
