// The good developers, asleep at their desks. `did`: the one line of what they did this year. `gets`: what a present left there brings, in
// a sentence, shown before one decides. `gives`: the same as the engine's gifts, done at once; an artifact is one relic of the same id
// (relics.ts), and works from then on. `also`: what no gift of the engine's does (desk.ts).

import type { CallerGift } from "../../../packages/core/src/index.ts";
import { cardId, relicId } from "../../../packages/core/src/index.ts";
import { WORTH, saysOf } from "./relics.ts";

export type Developer = {
  readonly id: string; readonly name: string; readonly did: string; readonly gets: string;
  readonly gives: readonly CallerGift[];
  readonly also?: "cookies" | "first" | "forNow" | "double" | "lower";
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
  // Ten more (the owner, 2026-12-25: "can we have a few more american and european names in addition to the world ones! Some asian ones as well!").
  now("darnell", "Darnell", "Got the build down from forty minutes to four. His team misses the coffee breaks.", "Every Quick Fix in your deck is improved.", [{ betters: [cardId("fix")] }]),
  now("dolores", "Dolores", "Retired in June. Still picks up when payroll stops.", "You get as many cookies as you have, up to 120.", [], "double"),
  now("camille", "Camille", "Was allowed to write it all again. Repaired the old one instead.", "Take 1 card out of your deck, and improve 1 card.", [{ work: "remove" }, { work: "upgrade" }]),
  fromNowOn("madison", "Madison", "Broke the site in her second week. Said so before anybody noticed."),
  fromNowOn("klaus", "Klaus", "Planned the move for a year. It took nine minutes, and nobody noticed."),
  fromNowOn("priya", "Priya", "Spent six weeks teaching the new ones. Her own work was late. Theirs wasn't."),
  fromNowOn("wei", "Wei", "Kept the old version running beside the new one. It was needed on the second day."),
  fromNowOn("yuki", "Yuki", "Made the login page work on her grandmother's old tablet. Complaints fell by half."),
  // Two of the other list.
  now("hank", "Hank", "Switched off the alarm that rang every night. It had been right.", "You get all your health back. Your maximum health goes down by 8.", [{ heal: "all" }], "lower"),
  fromNowOn("luca", "Luca", "Said it was nearly done. That was in February."),
  now("putri", "Putri", "Repaired the temporary solution from 2016. Temporarily.", "Choose 2 rare cards. They can never be improved, and never be taken out of your deck.", [], "forNow"),
  fromNowOn("mateo", "Mateo", "Four hundred files. \"Looks good to me.\" Eleven seconds."),
  fromNowOn("zeynep", "Zeynep", "Asked everybody for help. Then wrote: \"Never mind, fixed it.\""),
];

/**
 * What the one of each is called who sleeps in the suburbs, who sleeps in the city, and where two houses of one place have the same: with the name
 * above 136, for a night has more houses than there are of them, and nobody's name is on two (a reader, 2026-12-27: "a Madison lives in the village and another in the suburbs").
 */
const OTHERS: Readonly<Record<string, readonly [suburb: string, city: string, second: string]>> = {
  wanjiru: ["Akinyi", "Njeri", "Wambui"],
  tomasz: ["Marek", "Paweł", "Jakub"],
  haruka: ["Natsumi", "Misaki", "Kaori"],
  davit: ["Levan", "Giorgi", "Irakli"],
  meera: ["Anjali", "Kavya", "Nandini"],
  kwame: ["Kofi", "Yaw", "Kojo"],
  ingrid: ["Solveig", "Astrid", "Sigrid"],
  bao: ["Minh", "Tuấn", "Khoa"],
  siobhan: ["Aoife", "Niamh", "Gráinne"],
  yusuf: ["Emre", "Kerem", "Bilal"],
  oksana: ["Larysa", "Iryna", "Halyna"],
  rafael: ["Thiago", "Caio", "Otávio"],
  nomvula: ["Thandiwe", "Zanele", "Lindiwe"],
  minjun: ["Ji-ho", "Seo-jun", "Dong-hyun"],
  sione: ["Viliami", "Semisi", "Tevita"],
  leila: ["Yasmin", "Samira", "Nadia"],
  paulina: ["Valentina", "Renata", "Ximena"],
  emeka: ["Obinna", "Chukwudi", "Uche"],
  jorge: ["Andrés", "Ramiro", "Ernesto"],
  freya: ["Imogen", "Tabitha", "Harriet"],
  chidi: ["Ikenna", "Kelechi", "Nnamdi"],
  darnell: ["Marcus", "Terrence", "Reggie"],
  dolores: ["Rosalind", "Mercedes", "Constance"],
  camille: ["Margaux", "Élodie", "Sylvie"],
  madison: ["Ashley", "Lauren", "Brooke"],
  klaus: ["Jürgen", "Dieter", "Volker"],
  priya: ["Divya", "Lakshmi", "Shreya"],
  wei: ["Hao", "Jun", "Zhiqiang"],
  yuki: ["Aoi", "Emi", "Rin"],
  hank: ["Walt", "Earl", "Dale"],
  luca: ["Enzo", "Dario", "Sandro"],
  putri: ["Dewi", "Sari", "Wulan"],
  mateo: ["Nicolás", "Joaquín", "Tobías"],
  zeynep: ["Elif", "Defne", "Aslı"],
};
/** Everybody it can be. */
export const namesOf = (d: Developer): readonly string[] => [DEVELOPERS.find((x) => x.id === d.id)!.name, ...OTHERS[d.id]!];
/** This one as he is called in the house of an act where he is the `nth` of his kind, from 0. */
export const calledIn = (d: Developer, act: number, nth: number): Developer => { const [village, suburb, city, second] = namesOf(d) as readonly [string, string, string, string]; return { ...d, name: nth > 0 ? second : act === 2 ? suburb : act === 3 ? city : village }; };
/** Whoever has this id, by the name he had where he was met. */
export const devOf = (id: string | null | undefined, names: Readonly<Record<string, string>> | undefined): Developer | null => { const d = DEVELOPERS.find((x) => x.id === id); return d === undefined ? null : names?.[d.id] === undefined ? d : { ...d, name: names[d.id]! }; };
