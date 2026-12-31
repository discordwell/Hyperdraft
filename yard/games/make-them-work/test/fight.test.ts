// What the fight promises whoever plays it (docs/yard/TESTS.md), tried by chance with every card there is, plain and made better.

import { expect, test } from "vitest";
import { engine } from "../client/engine.ts";
import { faceOf } from "../client/parts.tsx";
import { game, withChairs } from "../content/index.ts";
import { words } from "../content/words.ts";
import { CARDS } from "../fight/cards.ts";
import { tipOf } from "../fight/board-says.ts";
import { door } from "../fight/door.ts";
import { comesTo } from "../fight/ends.ts";
import { highestSays, ruleNow, textNow } from "../fight/held.ts";
import { BUILDINGS, PEOPLE, canCome, isOwner } from "../fight/people.ts";
import { ahead, tomorrow, type Turn, withIt, withPerson } from "../fight/read.ts";
import { cardOfWho } from "../fight/joins.ts";
import { DESKS, type Fight, LETTER, type Man, PLACES, TOP, apply, clone, freeSeats, legal, offToday, start, step, weeksAfter } from "../fight/rules.ts";

const freeze = <T>(x: T): T => (typeof x === "object" && x !== null && !Object.isFrozen(x) && Object.values(Object.freeze(x)).forEach(freeze), x);
const dice = (seed: number) => (n: number): number => (seed = (seed * 16807) % 2147483647) % n;
const { rules } = game.content.numbers, RULES = { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, ...rules };
/** The owners who can be hired. */
const OWNERS = Object.keys(PEOPLE).filter((who) => isOwner(who) && canCome(who));
const CROWD = ["lawyer", "banker", "partner", "intern", "hustles", "consultant", "poster", "covers", "triathlon"];

/** 2026-12-27: a "Mine Too" made better threw in the hands of a test player, on an Intern whose first job made somebody sign who took his desk. */
test("somebody who makes room for the one he signed does not work a second time", () => {
  const f = start({ seed: 1, group: "study", deck: [{ uid: "c1", id: "you", level: 1 }], rules: RULES, patience: 45, most: 45, along: ["lawyer", "banker", "partner", "hustles", "consultant", "poster", "hand", "growth", "intern"] });
  while (f.crew.length < DESKS) f.crew.splice(1, 0, { ...f.crew[1]!, id: 90 + f.crew.length });
  f.room = f.room.map((m, i) => ({ ...m, who: "banker", free: i === 0 ? 1 : m.free }));
  const intern = f.crew.find((m) => m.who === "intern")!, signs = f.room[0]!.id;
  const { state } = step({ ...f, aim: f.room.map((m) => m.id) }, `play:c1:${intern.id}`);
  expect([state.crew.some((m) => m.id === signs), state.crew.some((m) => m.id === intern.id), state.over]).toEqual([true, false, null]);
});

/** 2026-12-30: an Intern went home for somebody who signed, a Dean had the Run Club Captain beside him work for it, who brought another Intern onto that seat, who went home in turn: 802 of them in one night. */
test("whoever signs has the seat before the Intern goes who makes room for them", () => {
  const f = start({ seed: 1, group: "gym", deck: [{ uid: "c1", id: "lawn", level: 0 }], rules: RULES, patience: 400, most: 400, people: true });
  f.crew = [f.crew[0]!, ...["dean", "vest", "poster", "runclub", "intern"].map((who, i) => ({ ...f.crew[0]!, id: 80 + i, who, step: 1, cans: 1, rivals: [] }))];
  f.room = f.room.slice(0, 2).map((m, i) => ({ ...m, id: 70 + i, who: "growth", free: i === 0 ? 1 : 900, week: 900 }));
  f.aim = [70, 71];
  const { state, events } = step(f, "play:c1:70");
  expect([freeSeats(f), events.filter((e) => e.t === "join").length, state.crew.map((m) => m.who)]).toEqual([0, 1, ["doug", "dean", "vest", "poster", "runclub", "growth"]]);
});

/** 2026-12-30: "Everybody up there forgets what they were about to do, and costs you nothing this turn", and a Dean had the two beside somebody who signed work for it: 16 patience. */
test("on a day of the horn nobody up there costs him anything, whoever signs", () => {
  const f = start({ seed: 1, group: "triplex", deck: [{ uid: "c1", id: "lawn", level: 0 }], rules: RULES, patience: 100, most: 100, people: true, horn: true });
  f.lift = [];
  f.room = ["poster", "morning", "dean"].map((who, i) => ({ ...f.room[0]!, id: 70 + i, who, step: 3, free: i === 1 ? 1 : 500, week: 500, rivals: [] }));
  f.aim = [71, 70, 72];
  expect(step(f, "play:c1:71").state.patience).toBeLessThan(100);
  expect(step(step(f, "horn").state, "play:c1:71").state.patience).toBe(100);
});
/** 2026-12-31, a player on Hard: the horn sounded, and the Rule Keeper took 25 for how often his Networker had worked. Nobody up there keeps one of his from working either. */
test("on a day of the horn nobody fines his row, and nobody keeps one of it from working", () => {
  const f = start({ seed: 1, group: "longlist", deck: [], rules: RULES, patience: 100, most: 100, people: true, horn: true }), busy = { ...f.crew[0]!, id: 90, who: "intern", step: 2 }, handed = (x: Fight): boolean => step(x, "end").events.some((e) => e.t === "strike" && e.by === busy.id);
  const up = (who: string, many = 1): Fight => ({ ...f, sits: true, crew: [...f.crew, busy], tally: { [busy.id]: [0, 50] }, lift: [], room: [{ ...f.room[0]!, id: 70, who, step: 1, free: 5000, week: 5000, rivals: [], ...(many > 1 ? { many } : {}) }], aim: [70] });
  for (const now of [up("rulekeeper"), up("bridge"), up("assistant", 50)]) {
    expect(step(now, "end").state.patience < 100 || !handed(now)).toBe(true);
    expect([step(step(now, "horn").state, "end").state.patience, handed(step(now, "horn").state)]).toEqual([100, true]);
  }
});

/** The page says so after every fight (30 December 2026), and the run has to remember it from one fight to the next. */
test("he chooses who starts for nothing, the others go back, and nobody starts two fights in a row", () => {
  const his = ["poster", "banker", "partner", "intern", "morning"].map((who, i) => ({ uid: `c${i}`, id: cardOfWho(who), level: 0 })), up = (f: Fight): readonly string[] => f.hand.filter((uid) => his.some((c) => c.uid === uid)).sort();
  const begin = (own: object): Fight => door.start({ seed: 3, group: "lawn", deck: his, health: 100, healthMax: 100, rules: RULES, own: { people: "cards", ...own } } as unknown as Parameters<typeof door.start>[0]);
  let f = begin({});
  expect([up(f).length, f.gratis]).toEqual([5, 2]);
  const energy = f.energy;
  for (const uid of ["c1", "c3"]) f = step(f, legal(f).find((a) => a.kind === "play" && a.uid === uid)!.key).state;
  expect([up(f), f.energy, f.crew.map((m) => m.who).sort()]).toEqual([[], energy, ["banker", "doug", "intern"]]);
  expect(up(begin(door.result(f).own as object))).toEqual(["c0", "c2", "c4"]);
});

/** 2026-12-30, a player at a desk with the Red Beret, "Your cards hand over 3 more hours": All Hands had everybody hand over 9 as before. */
test("what makes his cards hand over more counts for every card that says how many hours it hands over, and stands on it", () => {
  const says = Object.keys(CARDS).filter((id) => /\b[Hh]ands? (?:somebody|over) \d+ hours/.test(words.card(id, 0).text));
  const most = (id: string, louder: number): number => {
    const f = start({ seed: 2, group: "triplex", deck: [{ uid: "c1", id, level: 0 }], rules: { ...RULES, louder }, patience: 400, most: 400, along: ["intern", "poster", "banker"] });
    f.hand = ["c1"];
    f.energy = 9;
    f.crew = f.crew.map((m) => ({ ...m, cans: 2, rivals: f.crew.filter((q) => q.id !== m.id).map((q) => q.id) }));
    return Math.max(...legal(f).filter((a) => a.kind === "play").map((a) => step(f, a.key).events.reduce((n, e) => n + (e.t === "strike" && e.side === 0 ? e.n : 0), 0)));
  };
  expect(says.length).toBeGreaterThan(8);
  for (const id of says) expect([id, most(id, 3) > most(id, 0), faceOf(id, 0, 0, { ...RULES, louder: 3 }).text !== faceOf(id, 0).text]).toEqual([id, true, true]);
});

/** 2026-12-30: a Chief of Staff, a Networker, a Team Lead and an Accountability Partner, as they come and without a card, set each other off 2,745 times in one evening. */
test("those who have others work add up, and do not set each other off", () => {
  const jobs = (...who: readonly string[]): number => {
    const f = start({ seed: 1, group: "gym", deck: [], rules: RULES, patience: 4000, most: 4000, people: true });
    f.crew = [f.crew[0]!, ...["banker", "intern", ...who].map((id, i) => ({ ...f.crew[0]!, id: 80 + i, who: id, step: 1, cans: 0, rivals: [] }))];
    f.lift = [];
    f.room = f.room.slice(0, 1).map((m) => ({ ...m, free: 9000, week: 9000 }));
    f.aim = f.room.map((m) => m.id);
    return step(f, "end").events.filter((e) => e.t === "work" && e.id === 81).length;
  };
  const [alone, partner, lead, chief, coach] = [jobs(), jobs("partner"), jobs("vest"), jobs("chief"), jobs("brand")];
  expect([alone, partner, lead, chief, coach]).toEqual([1, 2, 3, 2, 1]);
  expect(jobs("partner", "vest", "chief")).toBe(partner + lead + chief - 2 * alone);
  // Whoever goes up a step works too: a Chief of Staff had her do it five times more, and she lifted him for it.
  expect(jobs("brand", "chief")).toBe(coach + chief - alone);
});

/** 2026-12-30, a player on Hard: "rounds follow the most cans anybody has", so one with ten of them who has others work kept a whole row going, and the last boss of the run was full on the first day. */
test("whoever is out of cans in a night is asleep, whoever would have them work", () => {
  const jobs = (cans: number): number => {
    const f = start({ seed: 1, group: "gym", deck: [], rules: RULES, patience: 4000, most: 4000, people: true });
    f.crew = [f.crew[0]!, ...["intern", "vest"].map((who, i) => ({ ...f.crew[0]!, id: 80 + i, who, step: 1, cans: who === "vest" ? cans : 1, rivals: [] }))];
    f.lift = [];
    f.room = f.room.slice(0, 1).map((m) => ({ ...m, free: 9000, week: 9000 }));
    f.aim = f.room.map((m) => m.id);
    return step(f, "ot").events.filter((e) => e.t === "work" && e.id === 80).length;
  };
  expect([jobs(1), jobs(10)]).toEqual([6, 6]);
});

/** 2026-12-30: two players won a fight by setting somebody down, from two buttons that said YOU GIVE IN, and while she was held nothing on the page had said that it would. */
test("a card that wins the fight as it is let go is seen to win it while it is held", () => {
  const f = start({ seed: 1, group: "lawn", deck: [{ uid: "c1", id: cardOfWho("intern"), level: 0 }], rules: RULES, patience: 1, most: 100, people: true });
  f.lift = [];
  f.room = f.room.filter((m) => m.top === true).map((m) => ({ ...m, free: 2 }));
  f.aim = f.room.map((m) => m.id);
  f.crew = f.crew.map((m) => ({ ...m, step: 0 }));
  const held = withIt(f, "play:c1:1")!;
  expect([ahead(f)!.end.end.over, held.end.end.over, held.night.end.over, held.end.hours]).toEqual(["lost", "won", "won", 2]);
});

/** 2026-12-27, two players by hand: with ten in the row END TURN counted 3 h less for every Intern who went home, for whoever came after somebody who signed was passed over. */
test("whoever makes room for somebody who signs takes nobody's turn away", () => {
  const f = start({ seed: 1, group: "study", deck: [], rules: RULES, patience: 45, most: 45, along: ["intern", "hustles", "intern", "intern", "intern", "intern", "intern", "intern", "intern"] });
  f.room = f.room.map((m, i) => ({ ...m, free: i === 0 ? 6 : 500 }));
  const { events } = step({ ...f, aim: f.room.map((m) => m.id) }, "end"), worked = new Set(events.flatMap((e) => (e.t === "work" && e.side === 0 ? [e.id] : []))), home = events.flatMap((e) => (e.t === "home" ? [e.id] : []));
  expect([home.length, f.crew.filter((m) => !worked.has(m.id) && !home.includes(m.id)).map((m) => m.who)]).toEqual([1, []]);
});

/** 2026-12-28, a player by hand, twice: with Open Plan out the second of two Lawyers who signed in one night outdid nobody, for two with the same job do not. */
test("with Open Plan out whoever signs outdoes somebody, also right after somebody with the same job", () => {
  const f = start({ seed: 1, group: "study", deck: [], rules: RULES, patience: 45, most: 45, along: ["hustles", "banker"] });
  f.stands.openplan = 1;
  f.room = ["lawyer", "lawyer", "morning"].map((who, i) => ({ ...f.room[0]!, id: 50 + i, who, week: 4, free: 1, rivals: [] }));
  const { state } = step({ ...f, aim: [50, 51, 52] }, "end"), banker = state.crew.find((m) => m.who === "banker")!;
  expect(state.crew.filter((m) => m.id >= 50).map((m) => state.crew.find((q) => q.rivals.includes(m.id))?.id)).toEqual([banker.id, banker.id, 51]);
});

/** 2026-12-28, two players by hand, six times: whom one had pressed in between stood second, which nothing showed, and the same picture gave two very different nights. */
test("who goes first is all there is to press: whom he pressed before makes no difference", () => {
  const f = start({ seed: 1, group: "study", deck: [], rules: RULES, patience: 45, most: 45, along: [] });
  f.room = ["lawyer", "banker", "morning"].map((who, i) => ({ ...f.room[0]!, id: 50 + i, who }));
  f.aim = [50, 51, 52];
  expect(["aim:52", "aim:51"].reduce((g, key) => step(g, key).state, f).aim).toEqual(step(f, "aim:51").state.aim);
});

/** 2026-12-30, a run on the page: a Team Lead was held over the row, the Lawyer worked at once because of him and a Banker signed, and as long as he was held the Banker stood in both rows. */
test("while somebody is held over his row nobody stands in both rows", () => {
  const f = start({ seed: 1, group: "study", deck: [{ uid: "c1", id: "who:vest", level: 0 }, { uid: "c2", id: "who:lawyer", level: 0 }], rules: RULES, patience: 45, most: 45, people: true });
  f.free = [];
  f.crew.push({ ...f.room[0]!, id: 90, who: "lawyer", card: "c2" });
  f.hand = ["c1"];
  f.room = f.room.map((m, i) => ({ ...m, free: i === 0 ? 1 : 500 }));
  f.aim = f.room.map((m) => m.id);
  const signs = f.room[0]!.id, after = step({ ...f, energy: 9 }, `play:c1:${f.crew.length}`).state, shown = withPerson(f, after), ids = [...shown.crew, ...shown.room].map((m) => m.id);
  expect([after.crew.some((m) => m.id === signs), shown.crew.some((m) => m.who === "vest"), shown.room.some((m) => m.id === signs), new Set(ids).size]).toEqual([true, true, true, ids.length]);
});

/** 2026-12-30, a player by hand: the harmless Banker signed last, so that the boss would have his job, and he handed over 9 hours besides, which nothing had said: "cheated of a good idea". */
test("Retired at Forty costs nothing on an evening on which he does the job of somebody who hands over nothing", () => {
  const f = start({ seed: 1, group: "cartbarn", deck: [], rules: RULES, patience: 150, most: 150 });
  f.left = [null, "banker"];
  f.room = [];
  f.aim = [];
  const { events } = step(f, "end"), theirs = events.slice(events.findIndex((e) => e.t === "theirs"), events.findIndex((e) => e.t === "morning"));
  expect([theirs.some((e) => e.t === "work"), theirs.some((e) => e.t === "strike")]).toEqual([true, false]);
});

/** 2026-12-30, a player on Hard: TOMORROW fell from 34 to 18 on the day before the end, for it was added up only as far as whoever finished him. "I took it for good news." */
test("what tomorrow costs, and a turn he gives in on, is told to the end, however little patience is left", () => {
  const f = start({ seed: 1, group: "lobby", deck: [], rules: RULES, patience: 500, most: 500 }), sum = (t: Turn): number => [...t.costs.values()].reduce((a, b) => a + b, 0) - t.held + t.tired;
  const today = ahead(f)!.end, then = tomorrow(today);
  expect([sum(today) > 1, then > sum(today)]).toEqual([true, true]);
  expect(tomorrow(ahead({ ...f, patience: sum(today) + 1 })!.end)).toBe(then);
  const last = ahead({ ...f, patience: 1 })!.end;
  expect([last.end.over, sum(last)]).toEqual(["lost", sum(today)]);
});

/** 2026-12-30, a player on Hard at Grand Total: "adds no hours today" stood on the two best people of the act, a Networker and a Newsletter Editor beside a Senior Partner of hers. And with a Thought Leader in the row
 *  everybody comes to an hour or two, which was then all that was said of whoever writes, calls or says no. */
test("whoever hands over no hours themselves is told of by what they would do in his row, and for whom", () => {
  const f = start({ seed: 1, group: "cartbarn", deck: [], rules: RULES, patience: 150, most: 150, along: ["night", "poster"] }), one = f.room[0]!;
  const note = (who: string, crew = f.crew): string => ((g) => tipOf({ f: g, turn: ahead(g)!.end, late: false }, g.room[0]!, 1).line.split("\n").find((x) => x.startsWith("In your row"))!)({ ...f, crew, room: [{ ...one, who }, ...f.room.slice(1)] });
  expect([note("consultant"), note("newsletter")].map((x) => [/\d+ (calls|emails), for the Senior Partner/.test(x)])).toEqual([[true], [true]]);
  expect(note("consultant", f.crew.filter((m) => m.who !== "night"))).toContain("for whoever picks up");
  for (const who of ["headofno", "efficiency", "growth", "partner", "brand"]) expect(note(who)).not.toMatch(/^In your row: \d+ hours? more today\.$/);
});

/**
 * 2026-12-30: the day after the great turn was played for nothing in 11 of 13 fights, "The button already said 'wins', and half my hand did not matter" (three players on Hard). So a boss whom END TURN alone would fill tomorrow
 * signs tonight, once his room has had its evening; and not while he has a week after this one. Before that END TURN said "−5" of such an evening and nothing more.
 */
test("an evening after which END TURN alone would win tomorrow ends the fight, at the price it said, and no other one does", () => {
  const f = start({ seed: 1, group: "cartbarn", deck: [], rules: RULES, patience: 150, most: 150, along: ["lawyer", "banker"] }), boss = [...f.room, ...f.lift].find((m) => m.top === true)!;
  const left = (free: number, more = 0): Fight => ({ ...f, lift: [], room: [{ ...boss, more, week: 1, free }], aim: [boss.id] });
  const says = (g: Fight) => ((t) => ((c) => [c.won, t.early, c.soon])(comesTo(t, g, { phone: false, bossFirst: false, late: false })))(ahead(g)!.end), evening = ahead(left(100_000))!.end.hours;
  expect([says(left(evening)), says(left(evening + 1)), says(left(evening + 1, 1)), says(left(100_000))]).toEqual([[true, false, false], [true, true, false], [false, false, true], [false, false, false]]);
  const said = ahead(left(evening + 1))!.end, then = step(left(evening + 1), "end").state;
  expect([then.over, then.day, then.patience]).toEqual(["won", f.day, said.end.patience]);
  // He pays for that evening, as for any that does not win by itself.
  expect(then.patience).toBeLessThan(150);
});

/** 2026-12-30, a player on Hard in Careful: a Brand Coach raised Doug, who sat, and passed over the King of the Car Washes on step 1, and neither was said. */
test("a Brand Coach raises whoever is lowest, an owner too, and nobody who sits", () => {
  const f = start({ seed: 1, group: "openhouse", deck: [], rules: RULES, patience: 150, most: 150, people: true }), [doug] = f.crew, who = (id: number, name: string, step_: number): Man => ({ ...doug!, id, who: name, step: step_ });
  const up = (sits: boolean, crew: readonly Man[]): readonly number[] => step({ ...f, sits, crew: [doug!, ...crew] }, "end").events.flatMap((e) => (e.t === "step" ? [e.id] : []));
  expect(up(true, [who(80, "carwash", 1), who(81, "brand", 1), who(82, "intern", 3)])[0]).toBe(80);
  expect(up(true, [who(80, "intern", 3), who(81, "brand", 1)])).not.toContain(doug!.id);
});

/** 2026-12-30, a player on Hard: "The highest is Bryce now" stood on one card and "The highest is the Peer Reviewer now" on the one beside it. */
test("the highest is one person for every card, and where somebody else goes up it is said", () => {
  const f = start({ seed: 1, group: "openhouse", deck: [], rules: RULES, patience: 150, most: 150, people: true }), [doug] = f.crew, crew = [doug!, { ...doug!, id: 80, who: "intern", step: TOP }, { ...doug!, id: 81, who: "lawyer", step: 2 }];
  expect(["party", "fasttrack", "month"].map((id) => highestSays({ ...f, crew }, id)).map((x) => [x!.includes("The highest is the Intern"), x!.includes("Lawyer")])).toEqual([[true, false], [true, true], [true, true]]);
});

/** The coordinator, 2026-12-30: "if nobody is left to sign, you have won is a fight one understands at once". As long as somebody is, he is back the same evening with so many hours for each of them. */
test("The Man Who Came Back is back the same evening as long as somebody is there to sign for him, and else he is beaten", () => {
  const f = start({ seed: 1, group: "lobby", deck: [], rules: RULES, patience: 150, most: 150 }), boss = f.lift.find((m) => m.top === true)!, [group] = f.room;
  const alone = (left: typeof f.room): Fight => ({ ...f, lift: [], room: [{ ...boss, free: 1 }, ...left], aim: [boss.id, ...left.map((m) => m.id)] });
  const back = step(alone([{ ...group!, who: "assistant", many: 4, week: 900, free: 900 }]), "end").state, he = back.room.find((m) => m.top === true)!;
  expect([back.over, he.full, he.free, he.returned]).toEqual([null, false, 4 * LETTER, 1]);
  expect(step(alone([]), "end").state.over).toBe("won");
  // The first time his own people sign too, and never again.
  const yours = { ...group!, id: 95, who: "lawyer", many: 1 }, fired = (returned?: number): Fight => ({ ...alone([]), crew: [...f.crew, yours], room: [{ ...boss, free: 1, ...(returned === undefined ? {} : { returned }) }], aim: [boss.id] });
  expect([step(fired(), "end").state.room[0]!.free, step(fired(1), "end").state.over]).toEqual([LETTER, "won"]);
  // Played by hand, 2026-12-30: a great night goes to everybody else first, wherever he stands, or nobody could clear the names.
  const two = alone([{ ...group!, id: 91 }, { ...group!, id: 92 }]);
  expect(step(two, "aim:92").state.aim).toEqual([92, 91, boss.id]);
});

/** 2026-12-30, found while counting: they double every morning, and each who signs works at once and fills the week of the next. On the seventh day of a last fight there was no stack left. */
test("the evening on which a whole crowd signs can be played however long it has grown", () => {
  const f = start({ seed: 1, group: "lobby", deck: [], rules: RULES, patience: 1e6, most: 1e6, people: true }), crowd = f.room.find((m) => m.who === "assistant")!;
  const grown = Array.from({ length: 9 }).reduce<Fight>((x) => step(x, "end").state, { ...f, crew: [{ ...f.crew[0]!, asleep: true }], room: [crowd], lift: f.lift.filter((m) => m.top === true), aim: [crowd.id] });
  const all: Fight = { ...grown, crew: [{ ...f.crew[0]!, asleep: false }], desk: [{ ...grown.desk[0], push: 1e6 }, grown.desk[1]] };
  expect(() => step(all, "end")).not.toThrow();
});

/** 2026-12-30, a player on Hard: the two Departments stood side by side and had said their lines, and END TURN still showed 17 for one of them; and in his own row they had been put side by side, where nobody had chosen it. */
test("the two Departments stop as soon as they stand side by side, and are not put there by themselves", () => {
  const f = start({ seed: 1, group: "twodoors", deck: [], rules: RULES, patience: 500, most: 500 }), [one, , two] = f.room, costs = (x: Fight): readonly (number | undefined)[] => [one!, two!].map((m) => ahead(x)!.end.costs.get(m.id));
  expect(costs(f).every((n) => (n ?? 0) > 0)).toBe(true);
  expect(costs(step({ ...f, energy: 3 }, `seat:${one!.id}:1`).state)).toEqual([undefined, undefined]);
  const sits = step({ ...f, room: [{ ...one!, free: 1 }, { ...two!, free: 1 }].map((m, i) => ({ ...m, id: 90 + i })), aim: [90, 91], crew: [{ ...f.crew[0]!, step: 5 }] }, "ot").state.crew.map((m) => m.who);
  expect(Math.abs(sits.indexOf("department") - sits.indexOf("otherdept"))).toBeGreaterThan(1);
});

/** 2026-12-30, a run on the page: Folding Chairs, let go while he chose who starts, drew two who had the day off, and each of them lay in the hand twice, grey and not. */
test("whoever has the day off lies among the others only as long as they are in the pile", () => {
  const people = ["night", "lawyer", "poster", "vest", "banker"].map((who, i) => ({ uid: `c${i + 1}`, id: `who:${who}`, level: 0 }));
  const f = start({ seed: 1, group: "openhouse", deck: [...people, { uid: "c9", id: "chairs", level: 0 }], rules: RULES, patience: 60, most: 60, people: true, started: ["c1", "c2"] });
  expect([...offToday(f)].sort()).toEqual(["c1", "c2"]);
  const drawn = { ...f, draw: f.draw.filter((uid) => uid !== "c1"), hand: [...f.hand, "c1"] };
  expect(offToday(drawn)).toEqual(["c2"]);
});

/** 2026-12-27: a Crate of Cans threw in the hands of a test player, for its verb had the name of a glove's. */
test("whatever is played: what the page says before a press is what happens, no step touches what it was given, and every fight ends", () => {
  const played = new Set<string>(), ids = Object.keys(CARDS), ends = new Set<string>();
  // Short weeks and a long row in most of them: people sign all the time, somebody has to make room, and whoever fails starts again.
  Object.keys(BUILDINGS).forEach((group, i) => {
    for (const [n, level] of [0, 1, 0, 1].entries()) {
      // His people are cards of the list in every second one, and share the seats with theirs.
      const people = (i + n) % 2 === 1, chance = dice(i * 4 + n + 5), deck = [...ids.filter((id, j) => (j + i) % 3 === 0 || j < 8 || (i > 20 && !played.has(`${id}+${level}`))), ...(people ? [...CROWD, ...OWNERS].map(cardOfWho) : [])].map((id, j) => ({ uid: `c${j + 1}`, id, level }));
      let f: Fight = start({ seed: i * 4 + n + 1, group, deck, rules: { ...RULES, size: i % 4 === 0 ? 1 : 0.2, ...(i % 2 === 0 ? {} : { "keeps-energy": 1, "keeps-cards": 1, "keeps-shrugs": 1, empty: 1, opens: 1, mail: 8, tees: 1, thread: 3 }) }, patience: i % 4 === 0 ? 90 : 400, most: 400, people, along: people ? [] : [...CROWD.slice(i % 5), ...CROWD].slice(0, i % 2 === 0 ? 3 : 9) });
      // Two of them outdo each other already, for some cards can't be played where nobody does.
      if (!people) f.crew[1]!.rivals = [f.crew[2]!.id];
      const first = structuredClone(f), keys: string[] = [];
      for (; f.over === null; ) {
        const now = legal(f), plays = now.filter((a) => a.kind === "play"), says = `${group}, ${level}, ${keys.length}`;
        expect(new Set(now.map((a) => a.key)).size, says).toBe(now.length);
        const cardOf = (uid: string): string => `${f.cards.find((c) => c.uid === uid)!.id}+${level}`;
        // A card nobody has played yet goes first: with so many of them chance alone misses one.
        const fresh = plays.filter((a) => a.kind === "play" && !played.has(cardOf(a.uid))), from = fresh.length > 0 ? fresh : plays;
        const act = from.length > 0 && chance(6) > 0 ? from[chance(from.length)]! : now[chance(now.length)]!;
        if (act.kind === "play") played.add(cardOf(act.uid));
        const seen = ahead(door.see(f) as Fight)!, { state } = step(freeze(clone(f)), act.key);
        if (act.kind === "end" || act.kind === "overtime") {
          const said = act.kind === "end" ? seen.end : seen.night;
          expect([said.end.patience, said.end.over, said.end.room.map((m) => [m.who, m.free])], says).toEqual([state.patience, state.over, state.room.map((m) => [m.who, m.free])]);
          // What the button leaves of the boss's week is what he says himself (a player at a desk, 2026-12-30).
          if (said.end.over === null && said.fails.size === 0) expect(said.top, says).toBe([...f.room, ...f.lift].reduce((k, m) => k + (m.top !== true ? 0 : (said.letter.get(m.id)?.free ?? (said.signs.has(m.id) ? 0 : (said.free.get(m.id) ?? m.free))) + weeksAfter(m)), 0));
        }
        expect(freeSeats(state) >= 0 && state.crew.filter((m) => PEOPLE[m.who]!.seats !== 0).length <= DESKS + (state.stands.chairs ?? 0) && state.room.length <= PLACES && state.energy >= 0, says).toBe(true);
        keys.push(act.key);
        f = JSON.parse(JSON.stringify(state)) as Fight;
        expect(keys.length, says).toBeLessThan(900);
      }
      expect(keys.reduce((at, key) => apply(at, key), first), group).toEqual(f);
      ends.add(f.over);
    }
  });
  expect([...ends].sort()).toEqual(["lost", "won"]);
  expect(ids.flatMap((id) => [`${id}+0`, `${id}+1`]).filter((x) => !played.has(x))).toEqual([]);
});

/** 2026-12-27: a test player and a room that could only shrug stood there on day 2,910. */
test("a fight in which nobody can do anything to anybody ends all the same", () => {
  let f = start({ seed: 1, group: "study", deck: [], rules: RULES, patience: 100, most: 100 });
  f = { ...f, sits: true, lift: [], room: f.room.slice(0, 1).map((m) => ({ ...m, who: "morning", top: true as const })), aim: [f.room[0]!.id] };
  // On step 0 a boss who is alone hands over nothing either.
  f.room[0]!.step = 0;
  while (f.over === null && f.day < 60) f = step(f, "end").state;
  expect(f.over).toBe("lost");
});

/** 2026-12-29: a new number in every fight, and each that was saved in the middle by the build before began again at its first day. What is added later is absent until it is used. */
test("a fight that the build of 28 December saved goes on where it was", () => {
  const FIELDS = "rng group rules cards day patience most energy over ids along works crew room lift aim desk hand draw used stays stands alarm fewer sits came today noDesk horn bore handed", STANDS = "firstday noclocks month openplan copier threes twos halves doubles party bar options trophy receipts referral";
  const only = (x: object, names: string): object => Object.fromEntries(Object.entries(x).filter(([k]) => names.split(" ").includes(k)));
  const run = game.rules;
  let s = withChairs(run.newRun({ seed: 3, difficulty: "regular" }));
  const go = (key: string): void => ((r) => { if (!r.ok) throw new Error(r.why); s = r.state; })(run.step(s, key));
  go("decline");
  go(run.legal(s).find((a) => a.do === "go")!.key);
  go("f:end");
  const was = (s.place as { fight: Fight }).fight, { people: _, harder: __, ...own } = s.own, saved = JSON.parse(JSON.stringify({ ...s, own, place: { ...s.place, fight: { ...only(was, FIELDS), stands: only(was.stands, STANDS) } } }));
  expect(was.day).toBe(2);
  expect(((engine.migrateSave!(saved, "", "") as typeof s).place as { fight: Fight }).fight).toEqual(saved.place.fight);
});

/**
 * 2026-12-30: two fights of the last act that the site had saved on Hard began again, day 7 as day 1. The One-Thing Man says no from the first day on, and the saved fight knew nothing of it; and with The Man Who Came Back
 * there is nobody upstairs at first but the boss and several on one place, so that whoever stood there alone was like none of them. A first day with the Worried Builder began again too, for he asks on that morning now.
 */
test("a fight of the last act that the site saved on Hard goes on where it was", () => {
  const run = game.rules;
  for (const [group, seed, evenings] of [["hundredzeros", 3, 2], ["theletter", 7, 2], ["bigtree", 3, 0]] as const) {
    const at = run.newRun({ seed, difficulty: "hard" }), f = Array.from({ length: evenings }).reduce<Fight>((x) => step(x, "end").state, start({ seed, group, deck: at.deck, rules: RULES, patience: 500, most: 500, people: true }));
    const { no: _, asks: _a, asked: _b, resting: _c, ...rest } = f, { top: __, many: ___, ...alone } = f.room[0]!, saved = { ...at, act: 4, asks: [], /* What they do had no number in a fight before that evening. */ artifacts: ["boat", "golf"].map((id) => ({ id, counts: {} })), place: { at: "fight", rank: "boss", group, then: [], fight: { ...rest, energy: 1, lift: [alone] } } };
    const on = (engine.migrateSave!(JSON.parse(JSON.stringify(saved)), "", "") as typeof at).place as { fight: Fight };
    expect([group, on.fight.day, on.fight.energy, on.fight.patience, on.fight.hand]).toEqual([group, evenings + 1, 1, f.patience, f.hand]);
  }
});

/** 2026-12-31: a run from before 30 December, with three chairs, that the site had saved in The Corridor began that fight again, day 2 as day 1: the Lobbyist asks one of his row to lunch on the first morning now, and the saved fight knew of no question. */
test("a fight with three chairs in The Corridor goes on where it was", () => {
  const run = game.rules, at = withChairs(run.newRun({ seed: 3, difficulty: "regular" })), { people: _, harder: __, ...own } = { ...at.own, along: ["poster", "lawyer", "night"] };
  const { asks: _a, asked: _b, ...f } = step(start({ seed: 3, group: "corridor", deck: at.deck, rules: RULES, patience: 500, most: 500, along: own.along, bears: true }), "end").state;
  const saved = JSON.parse(JSON.stringify({ ...at, own, act: 3, asks: [], place: { at: "fight", rank: "fight", group: "corridor", then: [], fight: f } }));
  const on = (engine.migrateSave!(saved, "", "") as typeof at).place as { fight: Fight };
  expect([on.fight.day, on.fight.patience, on.fight.hand]).toEqual([2, f.patience, f.hand]);
});

/** main, 2026-12-27: "whoever signs comes along"; and an owner beside Bryce has a building of his own. */
test("whoever signed in a won fight may take a chair, in the order he gives them, and sits in his row from the next first day", () => {
  const run = game.rules;
  let s = withChairs(run.newRun({ seed: 3, difficulty: "regular" }));
  const go = (key: string): void => ((r) => { if (!r.ok) throw new Error(r.why); s = r.state; })(run.step(s, key));
  go("decline");
  go(run.legal(s).find((a) => a.do === "go")!.key);
  // Everybody's week is as good as full: one night and it is over.
  const f = (s.place as { fight: Fight }).fight;
  for (const m of [...f.room, ...f.lift]) m.free = 1;
  f.crew.push({ ...f.room[0]!, id: 99, who: "intern", week: 8, free: 8, cans: 12 });
  while (s.place.at === "fight") go("f:ot");
  go("pass");
  const ask = s.asks[0]!;
  if (ask.ask !== "chairs") throw new Error("nobody is asked for");
  expect(ask.from.every((who) => PEOPLE[who]!.rung !== "owner" || who === "rival")).toBe(true);
  const [who] = ask.from;
  s.own.along = ["banker", "lawyer"];
  go(`come:${who}@0`);
  go("move:2@1");
  go("done");
  expect(s.own.along).toEqual([who, "lawyer", "banker"]);
  while (s.asks.length > 0) go("done");
  const stop = run.legal(s).find((a) => a.do === "go" && ["fight", "hard"].includes(s.chart.stops.find((x) => x.id === a.stop)!.kind));
  const next = start({ seed: 1, group: "slides", deck: s.deck, rules: RULES, patience: 45, most: 45, along: s.own.along });
  expect(next.crew.map((m) => m.who).slice(1)).toEqual(s.own.along);
  if (stop !== undefined) {
    go(stop.key);
    expect((s.place as unknown as { fight: Fight }).fight.crew.map((m) => m.who).slice(1, 4)).toEqual([who, "lawyer", "banker"]);
  }
});

/**
 * 2026-12-30, a player by hand, three times: the button said 376 hours and the night counted to 392, 3,788 and 3,798, 10.9K and 11,034. The one left out what his cards had handed over before the press, the
 * other did not.
 */
test("the hours on the button are those that are counted afterwards, whatever the cards have handed over before", () => {
  let won = 0;
  for (let seed = 1; seed <= 12; seed++) {
    let f = start({ seed, group: "study", deck: [], rules: { ...RULES, on: 2 }, patience: 900, most: 900, along: ["lawyer", "vest", "poster"] });
    for (let turn = 0; f.over === null && turn < 30; turn++) {
      // As if a card had handed somebody hours this morning.
      f = { ...clone(f), handed: 10 };
      for (const key of ["end", "ot"] as const) {
        const said = ahead(f)![key === "end" ? "end" : "night"], after = apply(clone(f), key);
        if (after.over !== "won") continue;
        won++;
        expect(said.hours).toBe(after.handed);
      }
      f = apply(clone(f), "end");
    }
  }
  expect(won).toBeGreaterThan(3);
});

/** 2026-12-30, a player on Hard with Block Party out: Bryce worked sixteen times, because others signed, and his note said "The first to work today, and so twice", with no Flat Cap anywhere. */
test("the note of one of his says how often they work and whose doing it is, and calls nobody the first today whom nothing makes work twice for it", () => {
  const note = (opens: number, party: number): string => {
    const f = start({ seed: 1, group: "study", deck: [], rules: { ...RULES, opens }, patience: 400, most: 400, along: ["partner", "intern"] });
    f.stands = { ...f.stands, party };
    f.room = f.room.slice(0, 2).map((m, i) => ({ ...m, id: 70 + i, who: "banker", free: i === 0 ? 1 : 900, week: 900 }));
    f.aim = [70, 71];
    // Doug sits, so that whoever sits after him begins; whoever is highest works for Block Party.
    f.sits = true;
    const his = f.crew.find((m) => m.who === "partner")!;
    his.step = 3;
    return tipOf({ f, turn: ahead(f)!.end, late: false }, his, 0).line;
  };
  expect(note(0, 0)).not.toMatch(/first|Works \d/);
  expect(note(1, 0)).toContain("The first to work today, and so twice.");
  expect(note(0, 3)).toContain("Works 4 times: once by themselves, 3 times because of what you have out.");
  expect(note(0, 3)).not.toContain("first");
  expect(note(1, 3)).toContain("Works 5 times: twice as the first today, 3 times because of what you have out.");
});

/** 2026-12-30, a player on Hard: a Recruiter found Assistants for a full room, they came down and signed in the same night, and the page and the interface could not say who that had been ("somebody ×14"). */
test("whoever comes and signs within one evening is told of by who they are", () => {
  const f = start({ seed: 1, group: "theletter", deck: [], rules: RULES, patience: 400, most: 400, along: Array(7).fill("partner") });
  // The room is full, so the Assistants wait upstairs until everybody in it has signed.
  f.room = ["banker", "lawyer", "banker", "lawyer", "banker", "recruiter"].map((who, i) => ({ ...f.crew[0]!, id: 70 + i, who, step: 1, free: 1, week: 900, rivals: [] }));
  f.lift = f.lift.filter((m) => m.top === true);
  f.aim = f.room.map((m) => m.id);
  const { events } = step(f, "end"), came = events.filter((e) => e.t === "arrive");
  expect(came.map((e) => [e.man.id === e.id, e.man.who])).toContainEqual([true, "assistant"]);
});

/** 30 December 2026: phones and paper lie beside whoever uses them, with what each is worth, and beside a number stands what it is made of. All of it is read off the turn as it is played ahead. */
test("the phones on the floor are the calls there are, whoever is said to pick them up does, and what a number is made of comes to that number", () => {
  const who = ["consultant", "hustles", "hand", "chief", "night", "lawyer", "partner", "banker", "growth", "recovery", "morning", "intern"];
  let picked = 0, left = 0, split = 0;
  for (let k = 1; k <= 60; k++) {
    const roll = dice(k), f = start({ seed: k, group: ["phones", "penthouse", "helpline"][k % 3]!, deck: [], rules: RULES, patience: 900, most: 900, people: true });
    const man = (i: number): Fight["crew"][number] => ({ ...f.crew[0]!, id: 80 + i, who: who[roll(who.length)]!, step: 1 + roll(3), cans: 1, rivals: [] });
    f.crew = [f.crew[0]!, ...Array.from({ length: 2 + roll(6) }, (_, i) => man(i))];
    f.desk[0].calls = roll(9);
    f.desk[0].emails = roll(14);
    if (k % 4 === 0) f.stands.hold = 1;
    const { state, events } = step(f, "end"), day = events.slice(0, events.findIndex((e) => e.t === "theirs"));
    // Won in the middle of a call, the rest of them are not picked up any more.
    if (state.over !== null) continue;
    const { by, lies } = ahead(f)!.end, sum = (all: readonly { readonly n: number }[]): number => all.reduce((n, x) => n + x.n, 0);
    const made = f.desk[0].calls + sum(day.flatMap((e) => (e.t === "make" && e.what === "calls" ? [e] : [])));
    for (const id of new Set(day.flatMap((e) => (e.t === "picks" ? [e.by] : [])))) if (k % 4 !== 0) expect([k, id, sum(lies.rings[0].filter((x) => x.to === id))]).toEqual([k, id, sum(day.flatMap((e) => (e.t === "picks" && e.by === id ? [e] : [])))]);
    if (k % 4 !== 0) expect([k, sum(lies.rings[0])]).toEqual([k, made]);
    picked += sum(lies.rings[0].filter((x) => x.to !== null));
    left += sum(lies.rings[0].filter((x) => x.to === null));
    // One number for each call, also where the hours of one went on to the next of theirs.
    for (const [id, all] of lies.jobs) expect([k, id, all.filter((x) => x.on === "call").length]).toEqual([k, id, day.filter((e) => e.t === "picks" && e.by === id).length]);
    for (const [id, all] of lies.jobs) if (f.crew.some((m) => m.id === id)) ((hours) => (split++, hours > 0 && expect([k, id, hours]).toEqual([k, id, by.get(id) ?? 0])))(sum(all.filter((x) => x.sign === "hours")));
  }
  expect([picked > 50, left > 10, split > 30]).toEqual([true, true, true]);
});

/** 2026-12-30, a player on Hard: he had filled him by a card and sent his whole row home, so that nobody could sign, and "0 sign for him: back with 0 h and 23 who went home". */
test("The Man Who Came Back is beaten as soon as nobody is left to sign, also when the last of them is sent home", () => {
  const f = start({ seed: 1, group: "lobby", deck: [], rules: RULES, patience: 150, most: 150, people: true }), [doug] = f.crew, boss = f.lift.find((m) => m.top === true)!;
  const at: Fight = { ...f, crew: [doug!, { ...doug!, id: 80, who: "intern" }], lift: [], room: [{ ...boss, free: 0, full: true }], aim: [], gone: [{ who: "lawyer", step: 1, week: 9, many: 1 }] };
  expect(step(at, legal(at).find((a) => a.kind === "seat" && a.at === 80 && a.to === "home")!.key).state.over).toBe("won");
});

/** 30 December 2026: with one point of patience left a Chief of Staff was set down beside him, had him work, and the run was over in the moment the card was dropped. */
test("nothing one does oneself ends the run: with the last of his patience he does nothing", () => {
  const ends: string[] = [];
  for (const id of [...Object.keys(CARDS), ...Object.keys(PEOPLE).map(cardOfWho).filter((x) => x in game.content.cards)]) for (const level of [0, 1]) {
    const f = start({ seed: 3, group: "farewell", deck: [{ uid: "c1", id, level }], rules: RULES, patience: 1, most: 60, people: true }), [doug] = f.crew;
    const at: Fight = { ...f, energy: 9, crew: [doug!, { ...doug!, id: 80, who: "partner" }, { ...doug!, id: 81, who: "intern" }], hand: ["c1"], draw: [] };
    for (const a of legal(at)) if (a.kind !== "end" && a.kind !== "overtime" && step(at, a.key).state.over === "lost") ends.push(`${id} ${a.key}`);
  }
  expect(ends).toEqual([]);
});

/** The only card whose number lasts from one fight to the next (30 December 2026): it has to come out of a fight and go into the next one, stand on the card, and be missing in no run that was saved without it. */
test("The Long Thread gets longer with each time it is played, for the rest of the run, and says how long it is", () => {
  const begin = (own: object, deck = [{ uid: "c1", id: "thread", level: 0 }]): Fight => door.start({ seed: 3, group: "lawn", deck, health: 100, healthMax: 100, rules: RULES, own: { people: "cards", ...own } } as unknown as Parameters<typeof door.start>[0]);
  const wrote = (f: Fight): readonly [says: number, wrote: number, after: Fight] => {
    const { state } = step({ ...f, hand: ["c1"], draw: [], energy: 3 }, "play:c1");
    return [Number(/\d+/.exec(textNow(f, "c1", faceOf("thread", 0, 0, f.rules).text, false))![0]), state.desk[0].emails - f.desk[0].emails, state];
  };
  const [says, first, once] = wrote(begin({})), [saysMore, second, twice] = wrote(once), { thread } = door.result(twice).own as { thread: number }, [saysNext, next] = wrote(begin({ thread }));
  expect([says, saysMore, saysNext]).toEqual([first, second, next]);
  const { more } = CARDS["thread"]!.does[0] as unknown as { readonly more: number };
  expect([second - first, next - second]).toEqual([more, more]);
  expect(begin({}).rules["thread"]).toBeUndefined();
});

/** 30 December 2026: a Networker and a Chief of Staff, both on step 2, had made 462 jobs of his in one night, for each of his calls sent him to work and he made three more. */
test("calls send nobody to work who makes them, so a night is so many days and does not feed itself", () => {
  const jobs = (key: string): number => {
    const f = start({ seed: 1, group: "study", deck: [], rules: RULES, patience: 900, most: 900, people: true }), [doug] = f.crew, up = (id: number, who: string, at: number): Man => ({ ...doug!, id, who, step: at, cans: 2, rivals: [] });
    const at: Fight = { ...f, sits: true, lift: [], room: f.room.slice(0, 1).map((m) => ({ ...m, free: 1e9, week: 1e9 })), crew: [doug!, up(80, "consultant", 2), up(81, "chief", 2), up(82, "hustles", 1)] };
    return step(at, key).events.filter((e) => e.t === "work" && e.id === 80).length;
  };
  expect(jobs("ot")).toBe(3 * jobs("end"));
  // 31 December 2026, a player on Hard: nor does a Quick Call, which had one Networker ring 102 phones.
  const f = start({ seed: 1, group: "study", deck: [{ uid: "c1", id: "conference", level: 0 }], rules: RULES, patience: 900, most: 900, people: true }), at: Fight = { ...f, energy: 3, hand: ["c1"], crew: [f.crew[0]!, { ...f.crew[0]!, id: 80, who: "consultant" }, { ...f.crew[0]!, id: 81, who: "hustles" }] };
  at.desk[0].calls = 9;
  const often = (id: number): number => step(at, `play:c1:${id}`).events.filter((e) => e.t === "work" && e.id === id).length;
  expect([often(80), often(81) > 9]).toEqual([1, true]);
  // Nor by a longer way: with somebody whom the Networker outdoes one card had made 174 calls of 28, and with a Team Lead behind him as many again. So it makes as many whether nine phones ring or none.
  const rings = (row: Fight["crew"], calls: number): number => step({ ...at, crew: row, desk: [{ ...at.desk[0], calls }, at.desk[1]] }, "play:c1:81").events.reduce((n, e) => n + (e.t === "make" && e.what === "calls" ? e.n : 0), 0), [doug, caller, other] = at.crew as [Man, Man, Man];
  for (const row of [[doug, { ...caller }, { ...other, rivals: [80] }], [doug, caller, { ...other, who: "vest" }]]) expect(rings(row, 9)).toBe(rings(row, 0));
});

/** 31 December 2026: three of six players sent their whole row home by day, before anybody up there had done anything. Whoever goes has had to stay for it since, and a fight that was saved with the card out goes on as it was. */
test("with Exit Interview out somebody works before they go as often as their note says: not on the day they came, more with each evening, and in a fight saved before as it was", () => {
  const begun = start({ seed: 3, group: "gym", deck: [], rules: RULES, patience: 900, most: 900, people: true }), one: Fight["crew"][number] = { ...begun.crew[0]!, id: 80, who: "intern", since: 1 };
  const often = (f: Fight): number => {
    const { events } = step(f, legal(f).find((a) => a.kind === "seat" && a.at === 80 && a.to === "home")!.key), n = events.filter((e) => e.t === "work" && e.id === 80 && e.why === 0).length;
    const says = tipOf({ f, turn: null, late: false }, f.crew.find((m) => m.id === 80)!, 0).line;
    expect([n, says.includes(n === 0 ? "nothing first" : `work ${n} times and go home`)]).toEqual([n, true]);
    return n;
  };
  const at = (day: number, stands: Partial<Fight["stands"]>, since = 1): Fight => ({ ...begun, day, stands: { ...begun.stands, ...stands }, crew: [begun.crew[0]!, { ...one, since }] });
  const [came, second, third] = [1, 2, 3].map((day) => often(at(day, { farewell: 3 })));
  expect([came, second! > 0, third! > second!, often(at(3, { farewell: 3 }, 3))]).toEqual([0, true, true, 0]);
  expect(often(at(1, { exit: 5 }))).toBe(5);
});

/** 31 December 2026: what one person does past half of the boss's week comes a day later, and nothing of it is lost, also where whoever did it has gone home by then. */
test("what a Press Secretary puts off is there tomorrow evening, all of it", () => {
  const f = start({ seed: 5, group: "corridor", deck: [], rules: { ...RULES, foeHits: 2 }, patience: 9000, most: 9000, people: true }), doug = f.crew[0]!, half = f.lift.find((m) => m.top === true)!.week / 2;
  // Nobody signs in it, so that the fight goes on.
  for (const m of [...f.room, ...f.lift]) m.free = m.week = 99_999;
  f.crew = [doug, { ...doug, id: 80, who: "night", step: 5, since: 1 }];
  f.sits = true;
  f.desk[0].calls = 400;
  const came = (x: Fight): number => [...x.room, ...x.lift].reduce((n, m) => n + m.week - m.free, 0), first = step(f, "end").state, due = (first.later ?? []).reduce((n, d) => n + d.n, 0);
  expect([came(first) <= half, due > half]).toEqual([true, true]);
  expect(came(step(apply(clone(first), "seat:80:home"), "end").state)).toBe(came(first) + due);
});

/** 31 December 2026, five players on Hard: with three people "Has the day off in the next fight" stood on every one of them all run long, and nobody ever had it. */
test("whoever is said to have the day off in the next fight has it, and nobody else", () => {
  for (const n of [3, 5]) {
    const deck = Array.from({ length: n }, (_, i) => ({ uid: `p${i}`, id: cardOfWho("intern"), level: 0 })), at = { seed: 4, group: "corridor", deck, rules: { ...RULES, foeHits: 2 }, patience: 900, most: 900, people: true };
    let f = start(at);
    const said = new Set<string>();
    while ((f.gratis ?? 0) > 0) {
      const a = legal(f).find((x) => x.kind === "play")! as { readonly key: string; readonly uid: string };
      if (ruleNow(f, a.uid, "", a.key)!.includes("day off in the next fight")) said.add(a.uid);
      f = apply(clone(f), a.key);
    }
    // Of three only whoever will have done the most rests, and nobody knows yet who that is.
    expect([...said].sort()).toEqual(n === 3 ? [] : [...(start({ ...at, started: f.started ?? [] }).resting ?? [])].sort());
    expect(said.size > 0).toBe(n > 3);
  }
});

/** 31 December 2026, five players: with the Dish Gloves "everybody has one more can" on the first day, and Doug alone had one, for everybody else sits down after the morning in which it is given out. */
test("with the Dish Gloves on whoever sits down on the first day has a can more, and nobody later", () => {
  const deck = ["lawyer", "poster", "night"].map((who, i) => ({ uid: `c${i + 1}`, id: cardOfWho(who), level: 0 }));
  const cans = (gloves: number, evenings: number): number => {
    const first = start({ seed: 4, group: "corridor", deck, rules: { ...RULES, cans: gloves }, patience: 900, most: 900, people: true }), f = Array.from({ length: evenings }).reduce<Fight>((x) => step(x, "end").state, first);
    const a = legal(f).find((x) => x.kind === "play") as { readonly key: string; readonly uid: string };
    return step(f, a.key).state.crew.find((m) => m.card === a.uid)!.cans;
  };
  expect([cans(1, 0) - cans(0, 0), cans(1, 1) - cans(0, 1)]).toEqual([1, 0]);
});

/** 31 December 2026: six of twelve players on Hard turned down everybody they were offered, for with exactly three people nobody ever had the day off, and the same one did 80 to 99 of 100 hours in every fight. */
test("of three people whoever did the most hours in the last fight can't start the next one, and the other two do; and the one after that they can", () => {
  for (const group of ["corridor", "openhouse"]) {
    const deck = ["lawyer", "poster", "night"].map((who, i) => ({ uid: `c${i + 1}`, id: cardOfWho(who), level: 0 })), at = { seed: 4, group, deck, rules: { ...RULES, foeHits: 2 }, patience: 900, most: 900, people: true };
    const starts = (f: Fight): readonly string[] => [...new Set(legal(f).flatMap((a) => (a.kind === "play" ? [a.uid] : [])))].sort();
    /** A fight in which everybody sits down who can: who did the most hours in it, and what goes on into the next one. */
    const fought = (started: readonly string[]): { readonly best: string; readonly started: readonly string[] } => {
      const did = new Map<string, number>();
      let f = start({ ...at, started });
      while (f.over === null) {
        const { state, events } = step(f, (legal(f).find((a) => a.kind === "play") ?? { key: "end" }).key), whose = new Map([...f.crew, ...state.crew].flatMap((m) => (m.card === undefined ? [] : [[m.id, m.card]])));
        for (const e of events) if (e.t === "strike" && e.side === 0 && whose.has(e.by)) did.set(whose.get(e.by)!, (did.get(whose.get(e.by)!) ?? 0) + e.n);
        f = state;
      }
      return { best: [...did].reduce((a, b) => (b[1] > a[1] ? b : a))[0], started: (door.result(f).own as { readonly started: readonly string[] }).started };
    };
    const one = fought([]), second = start({ ...at, started: one.started }), third = start({ ...at, started: fought(one.started).started });
    expect([starts(second), second.gratis], group).toEqual([deck.map((c) => c.uid).filter((uid) => uid !== one.best), 2]);
    expect(starts(third), group).toContain(one.best);
  }
});
