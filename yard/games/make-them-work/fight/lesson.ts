// The Tutorial (packages/shell/src/game.ts `Coached`): one thing to do and one sentence each, on the fight's own page. A wrong move
// is played out and goes back. main, 27 Dec 2026: Overtime is the third thing one does, within the first minute; and whatever Doug
// does himself costs him, so that handing it on is nearly always better.

import type { RunState } from "../../../packages/run/src/index.ts";
import type { Coached, TutorialSeen } from "../../../packages/shell/src/game.ts";
import type { Mine } from "../content/index.ts";
import type { Shape } from "../client/engine.ts";
import { PLAIN_RULES, standing } from "./great.ts";
import { ME, PEOPLE } from "./people.ts";
import { type Fight, type Man, start } from "./rules.ts";

type Seen = TutorialSeen<Shape>;
type Who = { readonly who: string; readonly free?: number; readonly week?: number; readonly cans?: number };

/** A room with these people in it, and these cards in his hand; no others are dealt. `boss`: the first of them is the boss. */
function room(theirs: readonly Who[], his: readonly Who[], hand: readonly string[], boss = false): RunState<Mine> {
  const deck = [...hand, "duck", "duck", "duck", "lawn", "gutters", "garage", "duck"].map((id, i) => ({ uid: `c${i + 1}`, id, level: 0 }));
  const f = start({ seed: 1, group: "lawn", deck, rules: { ...PLAIN_RULES, cards: 0 }, patience: 70, most: 70 });
  const man = ({ who, free, week = PEOPLE[who]!.week, cans = 0 }: Who, i: number, from: number): Man => ({ id: from + i, who, step: 1, free: free ?? week, week, cans, asleep: false, rivals: [], more: 0, full: false });
  const uids = deck.map((c) => c.uid), crew = [f.crew[0]!, ...his.map((x, i) => man(x, i, 100))], here = theirs.map((x, i): Man => ({ ...man(x, i, 200), ...(boss && i === 0 ? { top: true as const } : {}) }));
  // Whoever sits at the top stays upstairs, and so do two more, so that nobody new comes between two steps of the lesson.
  const lift = boss ? [] : [man({ who: "consultant" }, 0, 300), man({ who: "morning" }, 1, 300), [...f.lift, ...f.room].find((m) => m.top === true)!];
  return standing({ ...f, ids: 400, crew, room: here, lift, aim: here.map((m) => m.id), hand: uids.slice(0, hand.length), draw: uids.slice(hand.length), used: [], came: 0 });
}

const fight = (o: Seen["obs"]): Fight | null => ((page) => (page !== undefined && "at" in page && page.at === "fight" ? (page.fight as Fight) : null))(o?.page);
const has = (s: Seen, who: string): boolean => fight(s.obs)?.crew.some((m) => m.who === who) === true;
const man = (who: string, side: 0 | 1): string => `[data-who="${who}"][data-side="${side}"]`, card = (n: number): string => `[data-card-uid="${n}"]`;
/** A day has gone by, or the card is played, and it was not what was asked for. */
const elsewhere = (s: Seen, from: Seen["obs"]): boolean => ((now, was) => now === null || was === null || now.day > was.day || now.hand.length < was.hand.length)(fight(s.obs), fight(from));

export const coached: Coached<Shape> = {
  steps: [
    {
      id: "hand",
      begins: () => room([{ who: "intern", free: 6 }, { who: "banker" }], [], ["lawn"]),
      says: () => "Drag The Lawn onto the Intern.",
      at: man("intern", 1),
      done: (s) => has(s, "intern"),
      missed: elsewhere,
    },
    {
      id: "signs",
      begins: () => room([{ who: "banker", free: 6 }, { who: "lawyer" }], [{ who: "intern" }], ["gutters"]),
      serves: () => false,
      says: () => "His week was full: he's yours. Now the Banker.",
      at: man("banker", 1),
      done: (s) => has(s, "banker"),
      missed: elsewhere,
    },
    {
      id: "night",
      begins: () => room([{ who: "morning", week: 60 }, { who: "vest", week: 90 }], [{ who: "intern", cans: 2 }, { who: "banker", cans: 4 }, { who: "lawyer", cans: 4 }], []),
      serves: () => false,
      says: () => "Days later, with three of yours. Press OVERTIME: a can is a round.",
      at: '[data-control="overtime"]',
      done: (s) => fight(s.obs)?.crew.some((m) => m.asleep) === true,
      missed: (s, from) => (fight(s.obs)?.day ?? 0) > (fight(from)?.day ?? 0),
    },
    {
      id: "sleep",
      says: () => "They sleep for a day now. End your turn.",
      at: '[data-control="end-turn"]',
      done: (s, from) => (fight(s.obs)?.day ?? 0) > (fight(from)?.day ?? 0),
      missed: () => false,
    },
    {
      id: "doug",
      begins: () => room([{ who: "banker" }, { who: "partner", free: 60, week: 80 }], [{ who: "intern", cans: 1 }, { who: "banker", cans: 1 }, { who: "lawyer", cans: 1 }], ["promotion"]),
      serves: () => false,
      says: () => "Another day. Doug's own work costs patience. Press him.",
      at: man(ME, 0),
      done: (s) => fight(s.obs)?.sits === true,
      missed: elsewhere,
    },
    {
      id: "first",
      says: () => "Press the Accountability Partner, so that he goes first.",
      at: man("partner", 1),
      done: (s) => ((f) => f !== null && f.room.find((m) => m.id === f.aim[0])?.who === "partner")(fight(s.obs)),
      missed: elsewhere,
    },
    {
      id: "step",
      says: () => "Promote the Lawyer. Step 2 does twice as much.",
      at: card(1),
      done: (s) => fight(s.obs)?.crew.some((m) => m.who === "lawyer" && m.step === 2) === true,
      missed: elsewhere,
    },
    {
      // She is seen to do it before the room is another one (a player by hand, 2026-12-28).
      id: "works",
      says: () => "Now the Lawyer does 8 hours a day. End your turn.",
      at: '[data-control="end-turn"]',
      done: (s, from) => (fight(s.obs)?.day ?? 0) > (fight(from)?.day ?? 0),
      missed: () => false,
    },
    {
      id: "win",
      begins: () => room([{ who: "partner", week: 70, free: 30 }], [{ who: "intern", cans: 3 }, { who: "banker", cans: 3 }, { who: "lawyer", cans: 3 }], [], true),
      serves: () => false,
      says: () => "Days later, the boss! Fill that week and you have won.",
      at: '[data-control="overtime"]',
      done: (s) => fight(s.obs) === null || fight(s.obs)?.over === "won",
      missed: (s, from) => (fight(s.obs)?.day ?? 0) > (fight(from)?.day ?? 0),
    },
  ],
};
