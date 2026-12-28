// Cards and keepsakes do what they say (KEPT.md, bugs 4 to 7, 11 to 14, 23, 31, 32, 41; rulings 7, 9, 14, 46): every card of the pack read
// and played by itself, and those whose words were once untrue.

import { describe, expect, it } from "vitest";
import { modulesOf, observe } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { KEEPSAKES } from "../content/keepsakes/index.ts";
import { POOL } from "../content/pool/skeleton.ts";
import { STATUS_ID } from "../content/statuses.ts";
import { cardData } from "../mechanics/course/data.ts";
import { KEEP } from "../mechanics/course/keepsakes.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { cardText, faceWords } from "../mechanics/course/words.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import type { CourseRun } from "../mechanics/types.ts";
import { COURSE, PLACES, STATUS_WORDS } from "../mechanics/types.ts";
import type { Card, Fight, Setup } from "./helpers/asked-fight.ts";
import { FRAIL, IDLE, fight, lost } from "./helpers/asked-fight.ts";
import { courseIn } from "./helpers/course-fixture.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const LEVELS = [0, 1, 2, 3, 4, 5];
const KEYS = (Object.keys(KINDS) as KindKey[]).filter((k) => !("unlaid" in KINDS[k].course));
const nameOf = (k: KindKey): string => game.content.cards[kindId(k)]!.name;
const CRACKS = STATUS_ID.cracks as string;
/** The Guard she gained in the last action. */
const guard = (f: Fight): number => f.told.reduce((n, e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
const RICH = { metal: 0, ore: 500 } as const;

describe("every card of the pack, by itself", () => {
  /** A card alone on block 1 before three foes who do nothing, with ore in the pack for one that asks some. */
  const alone = (k: KindKey, level: number) => fight([[k, level], "brace", "brace"], { foes: [IDLE, IDLE, IDLE], alone: true, run: { [COURSE]: { ore: { 1: 9 } } } });
  const HIT = /(?<=^|\. )Hit (?:(the last|every) foe for )?(\d+)(,? twice)?(?:\.| or dig \d+\.)/g;
  // One with a condition or a count ("for each light lit") is no plain sentence.
  const GIVE = /(?<=^|\. )Give (?:(the last|every) foe )?(\d+) ([A-Z][a-z]+)(?: each turn)?\.(?! Every other foe)/g;
  const whom = (said: string | undefined): readonly number[] => (said === "every" ? [0, 1, 2] : said === undefined ? [0] : [2]);

  // Regression (2026-12-22): a fight that showed a card with a number for each metal stopped with an error.
  it("is read in the hand of a fight at every level", () => {
    for (const level of LEVELS)
      for (let i = 0; i < KEYS.length; i += 5) {
        const five = KEYS.slice(i, i + 5), f = fight(five.map((k) => [k, level])), page = renderObservation(observe(f.game, f.s));
        for (const k of five) expect([k, level, f.screen.hand.find((c) => c.card === kindId(k))!.text, page.includes(nameOf(k))]).toEqual([k, level, cardText(game, game.content.cards[kindId(k)]!, level), true]);
      }
  });

  // Regression (2026-12-19, LN443, LN448, LN482): seven cards hit or gave another number than their words.
  it("hits whom its words say for what they say, and gives them what they say", () => {
    let plain = 0;
    for (const k of KEYS)
      for (const level of [1, 3]) {
        const text = cardText(game, game.content.cards[kindId(k)]!, level)!;
        const hits = [...text.matchAll(HIT)].flatMap(([, who, n, twice]) => whom(who).flatMap((foe) => Array.from({ length: twice === undefined ? 1 : 2 }, () => `${foe} ${n}`)));
        const gives = [...text.matchAll(GIVE)].flatMap(([, who, n, word]) => whom(who).map((foe) => ({ foe, n: Number(n), id: STATUS_ID[STATUS_WORDS.find((w) => w === word!.toLowerCase())!] as string })));
        if (hits.length + gives.length === 0) continue;
        plain++;
        const f = alone(k, level), line = f.foes.map((e) => e.uid as number);
        f.work(`${k}@1`);
        if (hits.length > 0) expect([k, level, f.hits.map(([foe, n]) => `${line.indexOf(foe)} ${n}`).sort()]).toEqual([k, level, hits.sort()]);
        for (const { foe, id, n } of gives) expect([k, level, id, foe, f.told.flatMap((e) => (e.e === "status" && e.unit.unit === "enemy" && e.unit.uid === line[foe] && e.status === id && e.delta > 0 ? [e.delta] : []))[0]]).toEqual([k, level, id, foe, n]);
      }
    expect(plain).toBeGreaterThan(40);
  });

  // Regression (2026-12-22, twice in one player's run): Lucky Find's ore never came for the last foe of a fight.
  it("pays the run for the last foe of a fight what it pays for one before", () => {
    const paid: KindKey[] = [];
    for (const k of KEYS.filter((x) => KINDS[x].course.kind === "move" && !("on" in KINDS[x].course))) {
      const got = (f: Fight) => {
        const run = f.s.run.mech![COURSE] as unknown as CourseRun & { readonly free?: number };
        return [f.won, f.oreAll, run.free ?? 0];
      };
      const deck: readonly Card[] = [[k, 4], ["pick", 5]], seam = { metal: 0, ore: 5000 }, last = fight(deck, { foes: [FRAIL], seam, alone: true }).work(`${k}@1`);
      if (!last.won) continue;
      const on = fight(deck, { foes: [FRAIL, IDLE], seam, alone: true }).work(`${k}@1`);
      for (const e of on.foes) e.hp = 1;
      expect([k, ...got(last)]).toEqual([k, ...got(on.work("pick@1"))]);
      if (last.oreAll > 0) paid.push(k);
    }
    expect(paid).toContain("luckyfind");
  });

  // Regression (2026-12-22, twice in one player's run): lifted, Ring Wall and Mother Lode said one number and gave another.
  it("goes on, where it stands, at the level it was lifted to", () => {
    // Step Up lifts by two, so a card forged two levels higher does as much.
    const works = (k: KindKey, lifted: boolean, ...rows: readonly string[]) => {
      const f = fight([lifted ? "shim" : "brace", [k, lifted ? 1 : 3], "wall", "pick"], { place: "hall", seam: RICH, alone: true });
      return rows.map((row) => f.work(row.replace("lift", lifted ? "shim" : "brace")) && [f.course.extra, f.course.beyond, f.on(1)?.health, f.hits.map(([, n]) => n)]);
    };
    for (const [k, ...rows] of [["motherlode", "lift@1 motherlode@2", "pick@6"], ["cart", "lift@1 cart@2", "pick@6"], ["fold", "wall@1 lift@2 fold@3"]] as const) expect([k, works(k, true, ...rows)]).toEqual([k, works(k, false, ...rows)]);
  });

  // Regression (2026-12-12): Deep Drill, which digs any metal, was never offered on a seam harder than its own level.
  it("is offered on the last block exactly where it would dig there", () => {
    const dug = new Set<boolean>();
    for (const k of KEYS.filter((x) => KINDS[x].width === 1 && KINDS[x].course.kind === "edge"))
      for (const metal of [0, 1, 2, 4]) {
        const f = fight([k], { seam: { metal, ore: 90 }, alone: true }), offered = f.course.reach.some((r) => r.name === nameOf(k)), digs = f.work(`${k}@4`).events("dug").length > 0;
        expect([k, metal, offered]).toEqual([k, metal, digs]);
        dug.add(digs);
      }
    expect(dug.size).toBe(2);
  });

  // 2026-12-24: with a Once More on each side of it, Both Hands had them go again for as long as anybody stood.
  it("ends, whatever has it activate again", () => {
    const ends = KEYS.filter((x) => x !== "bothhands" && KINDS[x].width === 1).flatMap((k) => {
      const f = fight([k, k, "bothhands"], { foes: [{ hp: 20_000 }], place: "hall", alone: true }), row = `${k}@1 bothhands@2 ${k}2@3`;
      return f.may(row) ? [[k, f.work(row).won]] : [];
    });
    expect([ends.length > 40, ends.filter(([, felled]) => felled)]).toEqual([true, []]);
  });

  // Regression (2026-12-23): a card and a foe were both called Standing Stone. And (2026-12-24) Cairn Wall read as the Drystone Wall does.
  it("shares its name with no keepsake and no foe, and its words with no other card, and its face says what it counts as", () => {
    const { cards, relics, enemies } = game.content;
    const names = [...Object.values(cards), ...Object.values(relics)].map((d) => d.name);
    expect([...names, ...new Set(Object.values(enemies).map((e) => e.name))].filter((n, i, all) => all.indexOf(n) !== i)).toEqual([]);
    for (const level of LEVELS) {
      const faces = Object.values(cards).flatMap((c) => {
        const data = cardData(game, c.id), counts = /(?:Also a|Counts as) [^.]+\./g;
        if (data === null) return [];
        const { first, rest } = faceWords(c.name, data, level, courseTuning(game)), said = [first, ...rest].join(" ");
        expect(said.match(counts), c.name).toEqual(cardText(game, c, level)!.match(counts));
        return [said];
      });
      expect(faces.filter((x, i) => faces.indexOf(x) !== i), `level ${level}`).toEqual([]);
    }
  });

  // BRIEF 5.50 (LN449, LN450, LN451): "Work" is the turn's act alone. Regression: a card was said to be worked.
  it("says 'Work' for the turn's act and for nothing else, and so do the rules and the keepsakes", () => {
    const said = [...Object.values(game.content.cards).flatMap((c) => [c.name, ...LEVELS.map((n) => cardText(game, c, n) ?? "")]), ...Object.values(game.content.relics).map((r) => `${r.name} ${r.says ?? ""}`), ...modulesOf(game).flatMap((m) => (m.rules ?? []).map((r) => r.text))];
    expect(said.filter((text) => /\bwork(ed|s|ing|er|ers)?\b/i.test(text.replace(/\bWorks?\b/g, "")))).toEqual([]);
  });

  // BRIEF 5.50, 5.51 (LN452, LN453, LN460, LN465).
  it("starts Cracks at every rarity, on more than the front foe, and a common one hits and cracks in one card", () => {
    const starts = KEYS.filter((k) => k in POOL && / Cracks/.test(cardText(game, game.content.cards[kindId(k)]!, 1)!) && alone(k, 1).may(`${k}@1`)).flatMap((k) => {
      const f = alone(k, 1).work(`${k}@1`), cracked = new Set(f.told.flatMap((e) => (e.e === "status" && e.unit.unit === "enemy" && e.status === CRACKS && e.delta > 0 ? [e.unit.uid] : [])));
      return cracked.size === 0 ? [] : [{ rarity: game.content.cards[kindId(k)]!.rarity, foes: cracked.size, hits: f.hits.length > 0 }];
    });
    expect(new Set(starts.map((x) => x.rarity))).toEqual(new Set(["common", "uncommon", "rare"]));
    expect(starts.some((x) => x.foes > 1)).toBe(true);
    expect(starts.filter((x) => x.rarity === "common" && x.hits).length).toBeGreaterThan(0);
    expect(starts.filter((x) => x.rarity === "common").length).toBeGreaterThan(2);
  });
});

describe("a card does what its words say", () => {
  // 2026-12-24: it hits or digs like any tool, and climbs for each.
  it("Heirloom climbs when it digs, and digs more for it", () => {
    const f = fight(["heirloom"], { seam: RICH, alone: true });
    const dug = [1, 2, 3].map(() => -f.course.dug + f.work("heirloom@4").course.dug);
    expect(dug[2]).toBeGreaterThan(dug[0]!);
    expect(f.hits).toEqual([]);
  });

  it("Rampart under a Ring Wall gives Guard for a card to its left, and hits for one to its right, which gives none", () => {
    // It gives Guard with a wall beside it.
    const beside = (stands: string, row: string) => {
      const f = fight(["fold", "wall", "rampart", "muffle"], { place: "hall", alone: true }).work(stands).work(row);
      return [guard(f), f.hits.length] as const;
    };
    const [left, right] = ["fold@1 rampart@4 wall@5", "fold@1 wall@3 rampart@4"] as const, none = beside(left, "")[0];
    expect(none).toBeGreaterThan(0);
    expect(beside(left, "muffle@3")[0]).toBeGreaterThan(none);
    expect(beside(left, "muffle@3")[1]).toBe(0);
    expect(beside(right, "muffle@5")).toEqual([beside(right, "")[0], 1]);
  });

  it("a card she honed climbs when it is thrown from the hand, as when it is laid", () => {
    const tiers = (honed: boolean): number[] => {
      const f = fight(["hone", "pick", "lamp", "noon", "swing"], { place: "hall", alone: true }).work("lamp@1");
      if (honed) f.state.honed = { [f.uid("pick")]: 1 };
      f.work("swing@1 noon@2");
      return f.told.flatMap((e) => (e.e === "mech" && e.ev === "fired" && e.about?.card === f.uid("pick") ? [e.n] : []));
    };
    expect([tiers(false), tiers(true)]).toEqual([[1, 1], [1, 2]]);
  });

  it("Brace gives its Guard twice before a card that digs, and once before a digger that digs nothing", () => {
    const of = (row: string, ore: number, relics: readonly string[] = []) => guard(fight(["brace", "pick"], { seam: { metal: 0, ore }, relics, alone: true }).work(row));
    const once = of("brace@1", 9);
    expect([of("brace@3 pick@4", 9), of("brace@3 pick@4", 0), of("brace@1 pick@2", 9), of("brace@3 pick@4", 9, ["stamp"])]).toEqual([2 * once, once, once, once]);
  });

  // BRIEF 5.51 (LN468).
  it("Lamp Niche between two walls lights both, for as long as each stands", () => {
    const f = fight(["wall", "niche", "wall"], { place: "hall", alone: true }).work("wall@1 niche@2 wall2@3");
    expect([f.course.lights, f.work().course.lights]).toEqual([2, 2]);
    f.state.built.splice(0, 1);
    expect(f.course.lights).toBe(1);
  });

  // Regression (2026-12-22): nobody stood in the line, so the Cracks lay there until the next wave.
  it("Fault Line leaves a fallen foe's Cracks to a Crawler, which stands in no line, whether they felled him or the Work did", () => {
    for (const laid of [[], [null, null, "pick" as const]]) {
      const f = foeFight([{ key: "crawler", hp: 5, full: 40 }, { key: "crawler", full: 40 }], [{ stands: "faultline" }, ...laid], { lit: true, before: (es, c) => {
        Object.assign(es.enc.enemies[0]!.statuses, { [CRACKS]: 6 });
        es.enc.enemies.forEach((e, i) => void (c.foes![e.uid]!.at = 3 + i));
      } });
      const { screen } = asShown(f).next;
      expect(screen.screen === "encounter" && screen.enc.enemies.map((e) => (e.statuses as Record<string, number>)[CRACKS])).toEqual([6]);
    }
  });

  // 2026-12-24: each was found to do less than its words when a player's questions were played, and now does what they say.
  it("a Dirt Heap has more health with a Mother Lode, a hit that a Bounce Back gives back adds Cracks right of a Brittle Ground, and a Cairn on the last block digs with a Mossy Cairn", () => {
    const heap = (row: string) => fight(["motherlode", "tailings", "pick"], { place: "hall", seam: RICH, alone: true }).work(row).on(2)!.health!;
    expect(heap("motherlode@1 tailings@2 pick@6")).toBeGreaterThan(heap("tailings@2 pick@6"));
    const cracks = (row: string) => {
      const f = fight(["brittle", "buttress", "wall"], { place: "hall", foes: [{ hit: 5 }], alone: true });
      Object.assign(f.foes[0]!.statuses, { [CRACKS]: 5 });
      return f.work(row).stacks(CRACKS);
    };
    expect(cracks("brittle@1 buttress@2 wall@3")).toBeGreaterThan(cracks("buttress@1 brittle@2 wall@3"));
    const moss = fight(["cairn"], { seam: RICH, relics: ["mossy"], alone: true }).work("cairn@4"), { dug } = moss.course;
    expect([dug > 0, moss.on(4)?.name, moss.work().course.dug > dug]).toEqual([true, "Cairn", true]);
  });

  // 2026-12-26, BRIEF 5.180. Regression: what one card said of a Cairn, a wall or a dig held for some of them only.
  describe("a Cairn, a wall and a dig are the same to every card and keepsake", () => {
    const HALL = { place: "hall", foes: [{ hit: 3 }], alone: true, hp: 900, seam: RICH } satisfies Setup;

    it.each([["throughstone", []], ["wall", ["dovetail"]], ["fold", ["dovetail"]]] as const)("%s, a wall that is a Cairn: a Capstone goes on it and it is a Cairn beside the blocks, and with a Mossy Cairn it digs and has its health", (wall, relics) => {
      const f = fight([wall, "capstone", "drive"], { ...HALL, relics }).work(`${wall}@2`), { health } = f.on(2)!, hits = (g: Fight) => g.work("drive@2").hits.length;
      expect(f.may("capstone@2")).toBe(true);
      // It is no wall there: his 3 come through.
      expect([f.costs("capstone@2"), f.on(2), f.course.beside.map((b) => b.cairns)]).toEqual([3, null, [1]]);
      expect(hits(f)).toBe(hits(fight(["cairn", "drive"], HALL).work("cairn@1")));
      const digs = fight([wall], { ...HALL, relics: [...relics, "mossy"] }).work(`${wall}@6`);
      expect([digs.course.dug > 0, digs.on(6)!.health]).toEqual([true, health]);
    });

    it("a Prospector's Lamp adds as much to every card that digs", () => {
      /** What a card digs from the last block; none for one that can't lie there or ends the fight. */
      const dug = (k: KindKey, lamp = ""): number => {
        const f = fight([k, "prospector"], HALL), row = `${lamp}${k}@${7 - KINDS[k].width}`;
        return f.may(row) && !f.work(row).won ? f.course.dug : 0;
      };
      // One that digs the whole seam has no more to dig.
      const more = KEYS.filter((k) => dug(k) > 0 && dug(k) < RICH.ore).map((k) => [k, dug(k, "prospector@1 ") - dug(k)] as const), adds = more[0]![1];
      expect([more.length > 5, adds > 0, more.filter(([, n]) => n !== adds)]).toEqual([true, true, []]);
    });

    it("Put It Back gives Guard for each ore as often as a Mother Lode has it count, and for none that it put back before", () => {
      const twice = (f: Fight): readonly number[] => ["putback@2", "putback2@2"].map((row) => guard(f.work("pick@6").work(row)));
      const [one, again] = twice(fight(["pick", "putback", "putback"], HALL)) as [number, number];
      expect([one > 0, again]).toEqual([true, one]);
      expect(twice(fight(["pick", "putback", "putback", "motherlode"], HALL).work("motherlode@1"))).toEqual([2 * one, 2 * one]);
    });
  });

  // Regression (2026-12-28): "What the next card does to one foe, it does to all", but a Crowbar passed over whoever stood in no line.
  it("a card after Cast the Light hits every foe, one who stands in no line too, a Crowbar as any other", () => {
    for (const k of ["mattock", "crowbar"] as const) {
      const f = fight(["cast", k], { place: "salt", foes: [IDLE, { is: "crawler", hp: 900 }], alone: true });
      f.state.foes![f.foe("crawler").uid]!.at = 4;
      const all = f.foes.map((e) => e.uid as number);
      expect([k, [...new Set(f.work(`cast@1 ${k}@2`).hits.map(([foe]) => foe))].sort()]).toEqual([k, all]);
    }
  });

  // Regression (2026-12-22): Ambush did nothing to a foe of the next wave.
  it("Ambush hits every foe that came in this fight, whichever way he came, and none that stood there from the start", () => {
    const wave = fight(["ambush", ["pick", 4]], { foes: [FRAIL], wave: { foes: [IDLE, IDLE] }, alone: true });
    expect(fight(["ambush"], { foes: [IDLE, IDLE], alone: true }).work("ambush@1").hits).toEqual([]);
    const came = wave.work("pick@1").foes.map((e) => e.uid as number);
    expect(wave.work("ambush@1").hits.map(([foe]) => foe)).toEqual(came);
    const woken = fight(["ambush", ["pick", 3]], { hp: 900 }).work("pick@4");
    expect(woken.line).toHaveLength(2);
    const wolf = woken.foe("wolf").uid;
    expect(woken.work("ambush@1").hits.map(([foe]) => foe)).toEqual([wolf]);
  });
});

describe("a foe before her cards", () => {
  // Regression (2026-12-10): the log said of every night thing the light reached that it was stopped, whether it lost its move or not.
  it("one a False Dawn stops makes no move, and the log says so once of each such foe and of no other", () => {
    const f = fight(["pail", "pail"], { place: "hall", foes: [{ night: true, hit: 5 }, { night: true, hit: 5 }, { hit: 5 }], alone: true });
    expect([f.costs("pail@1 pail2@4"), f.events("stoned")]).toEqual([5, [1, 1]]);
  });

  // Regression (2026-12-22): who sleeps by the seam stepped in front as the Work that woke him ended, so the foe whose blow she had read struck out of the dark.
  it("one that another steps in front of stays in the light of her lamp for that turn", () => {
    const takes = (relics: readonly string[]): number => {
      const f = fight([["mattock", 2]], { foes: [{ hit: 20 }], hp: 900, relics }).work("mattock@3");
      expect(f.line).toEqual(["wolf", "asked_0"]);
      return 900 - f.hp;
    };
    expect(takes([]) - takes(["hardhat"])).toBe(KEEP.hardhat.every);
  });

  // Regression (2026-12-09): a Struck Lode that stood drew a snap from every foe at every Work, whatever she laid.
  it("one that snaps does so for a card laid in this Work, and for nothing that stood there before it", () => {
    const f = fight(["lode", "pick"], { foes: [{ snaps: 7 }], alone: true }).work("lode@1"), hp = f.hp;
    expect([f.work().hits.length > 0, hp - f.hp]).toEqual([true, 0]);
    expect(f.costs("pick@2")).toBe(7);
  });
});

describe("a keepsake does what its words say", () => {
  // Regression (2026-12-19, LN466, LN476): what every foe gains as a fight opens never reached one who came in later.
  it("each that gives every foe something as a fight opens gives as much to one who comes in later", () => {
    const gives = KEEPSAKES.map((r) => r.id.replace("delve_", "")).filter((relic) => {
      const f = fight([["pick", 4]], { foes: [{ hp: 10 }], wave: { foes: [IDLE] }, relics: [relic], alone: true });
      const opens = { ...f.foes[0]!.statuses };
      f.foes[0]!.hp = 1;
      // Shiny Mallet stands a Cairn on block 1.
      expect([relic, f.work("pick@2").foes[0]!.statuses]).toEqual([relic, opens]);
      return Object.values(opens).some((n) => n! > 0);
    });
    expect(gives.length).toBeGreaterThan(1);
  });

  it("the Hard Hat takes more off a hit from the dark than off a lit foe's, in every act", () => {
    for (const place of PLACES) {
      const saves = (row: string): number => {
        const o: Setup = { place, foes: [{ hit: 10 }, { hit: 10 }] };
        return lost(row, ["lamp", "muffle"], o) - lost(row, ["lamp", "muffle"], { ...o, relics: ["hardhat"] });
      };
      // The meadow's front foe stands in the light of her lamp.
      const dark = place === "fell" ? 1 : 2;
      expect([place, saves("muffle@1"), saves("lamp@1")]).toEqual([place, dark * KEEP.hardhat.less + (2 - dark) * KEEP.hardhat.every, 2 * KEEP.hardhat.every]);
    }
  });

  it("Rope and Bell pays its ore for one the noise woke, once he is felled and the fight won", () => {
    const paid = (relics: readonly string[]): number => {
      const f = fight(["mattock", ["sledge", 4]], { seam: { metal: 2, ore: 90 }, relics }).work("mattock@3");
      expect(f.line).toHaveLength(2);
      for (const e of f.foes) e.hp = 1;
      expect(f.work("sledge@1").won).toBe(true);
      return f.oreAll;
    };
    expect(paid(["ropebell"]) - paid([])).toBe(NOISE_TUNING.ropeOre);
  });

  // Regression (2026-12-23): one the noise woke at the first size came as heavy as without it, so in Act 1 it did nothing.
  it("the Listening Stick has whoever the noise wakes come with less health, the first of Act 1 too", () => {
    const wakes = (relics: readonly string[]) => fight(["mattock"], { seam: { metal: 2, ore: 90 }, relics }).work("mattock@3").foe("wolf").maxHp;
    expect(wakes(["listening"])).toBeLessThan(wakes([]));
  });

  // BRIEF 5.58 (LN563): it paid for every dig, so a won fight was worth staying in.
  it("Pick Strap pays for a fight's first dig alone", () => {
    const f = fight(["pick"], { seam: RICH, relics: ["strap"], alone: true });
    expect(f.work("pick@4").events("loosed")).toHaveLength(1);
    expect(f.work("pick@4").events("loosed")).toEqual([]);
  });
});

describe("the biggest Work of a run", () => {
  // Regression (a player by hand, 2026-12-28): a Work that felled a Lamp-thief of 1347 by Cracks counted nothing, and the last page said 53.
  it("counts what a Work's hits take and what the foes' Cracks take before they move", () => {
    for (const row of [["sledge"], ["featherplug"], ["wedge", "pick"]] as const) {
      const f = fight(row.map((k) => [k, 3] as const), { alone: true }), was = f.foes.map((e) => e.hp);
      f.work(row.map((k, i) => `${k}@${1 + i}`).join(" "));
      expect([row, courseIn(f.s, f.game).best]).toEqual([row, was.reduce((n, hp, i) => n + hp - (f.foes[i]?.hp ?? 0), 0)]);
    }
  });
});
