// The hunts: what holds for every one of them, and the hunters' own rules that did not do, or did not say, what they are.
// Each of these was met in play on the day written by it.

import { describe, expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { strikesOn } from "../mechanics/fall/block.ts";
import { foeMark } from "../mechanics/fall/floor.ts";
import { endAhead, fallView } from "../mechanics/fall/observe.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import type { Order } from "../mechanics/types.ts";
import type { StrikeRef } from "../mechanics/types.ts";
import { FALL_EV, parsePayload, payloadText } from "../mechanics/types.ts";
import type { Given } from "./helpers/water.ts";
import { flat } from "./helpers/fight.ts";
import { Water, saidAs } from "./helpers/water.ts";

const view = (w: Water) => fallView(w.es, w.s);
const own = (w: Water) => view(w).hunter!.own!;
const orders = (text: string): readonly Order[] => ((p) => ("refused" in p ? [] : p.orders))(parsePayload(text));
/** What the hunter's strikes come to. */
const comes = (w: Water, text = ""): readonly number[] => strikesOn(w.es, w.s, orders(text)).flatMap((x) => (typeof x.ref === "string" ? [x.amount] : []));
const sum = (xs: readonly number[]): number => xs.reduce((n, x) => n + x, 0);
const id = (w: Water, k: string): number => w.follower(k).id;
const going = (w: Water): boolean => w.state.screen.screen === "encounter";
/** Sends the kin away. */
function alone(w: Water): Water {
  const { enc } = w.es;
  (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
  return w;
}

describe("every hunt", () => {
  it("strikes nobody on her first turn (the owner, 2026-12-21), and is not outlasted by waiting", () => {
    for (const { key } of FIGHTS) {
      const w = new Water({ hunt: key, first: "dealt" });
      expect([key, w.end().hurt]).toEqual([key, 0]);
      for (let turn = 0; turn < 40 && going(w); turn++) w.end();
      expect([key, w.state.run.hp]).toEqual([key, 0]);
    }
  });
  it("gives the same numbers in its words as it strikes with where all of hers wait, Dazzled and Stung too (2026-12-22, 2026-12-26)", () => {
    for (const { key } of FIGHTS) {
      const w = new Water({ hunt: key, floor: ["grouper", "krill"], food: 4 });
      for (let turn = 2; turn <= 8 && going(w); turn++) {
        Object.assign(foeMark(w.s, w.foe("hunter")), { stung: 5, ...(turn % 2 === 0 ? { dazzled: 1 } : {}) });
        const { screen } = observe(w.game, w.state);
        const hunter = screen.view === "encounter" ? screen.enemies.find((e) => e.uid === w.foe("hunter"))! : null;
        const said = hunter?.intent == null || hunter.intentHidden === true ? null : [...hunter.intent.text.matchAll(/(\d+)(?: damage)? \((?:light|heavy)/g)].map((m) => Number(m[1]));
        if (said !== null) expect([key, turn, said]).toEqual([key, turn, comes(w)]);
        w.end();
      }
    }
  });
  // It named one that an earlier Beckon pulls away, one that Carmine eats first, and a poor one where the best only stood elsewhere by the orders offered.
  it("is told, of a strike that nothing guards, with who would let the least of it through and how much (2026-12-26)", () => {
    /** What of a strike reaches her with this one before it and the rest as the game offers it first; null where that one does not come to stand there. */
    const lets = (w: Water, ref: StrikeRef, follower: number): number | null => {
      const p = parsePayload(view(w).proposed!);
      if ("refused" in p) throw new Error(p.refused);
      const at = Object.assign(Object.create(Water.prototype) as Water, w, { heard: [] });
      at.take({ t: "endTurn", payload: payloadText({ ...p, orders: [...p.orders.filter((o) => o.follower !== follower), { follower, kind: "g", guards: ref }] }) });
      const its = flat(at.heard!).flatMap((e) => (e.e === "mech" && (e.about?.own as { strike?: { ref: StrikeRef } } | undefined)?.strike?.ref === ref ? [e] : []));
      return its.some((e) => e.ev === FALL_EV.guard && (e.about!.own as { who?: { f?: number } }).who?.f === follower) ? sum(its.map((e) => (e.ev === FALL_EV.reaches ? e.n! : 0))) : null;
    };
    const wrong: unknown[] = [];
    let named = 0;
    for (const { key } of FIGHTS) for (const floor of [["wreckfish"], ["krill", "grouper", "sperm-whale"]]) {
      const w = new Water({ hunt: key, floor });
      for (let turn = 2; turn <= 4 && going(w); turn++) {
        w.state.run.hp = w.state.run.maxHp = 9999;
        const { screen } = observe(w.game, w.state);
        for (const line of screen.view === "encounter" ? screen.mechLines ?? [] : []) {
          const m = /^(.*?): .*nothing guards it: with .*? (\d+)(?:, now before [^,]*)?, (\d+) reaches you/.exec(line);
          if (m === null) continue;
          named++;
          const { ref } = view(w).strikes.find((x) => x.says.toLowerCase() === m[1]!.toLowerCase())!;
          const least = Math.min(...w.s.followers.filter((f) => !f.tapped).map((f) => lets(w, ref, f.id) ?? Infinity));
          if (lets(w, ref, Number(m[2])) !== Number(m[3]) || least !== Number(m[3])) wrong.push([key, turn, line, least]);
        }
        w.end();
      }
    }
    expect([named > 0, wrong]).toEqual([true, []]);
  });
  it("is easier on Regular than on Hard", () => {
    const blows = (given: Given): number => {
      const w = new Water(given);
      let n = 0;
      for (let turn = 2; turn <= 7 && going(w); turn++) {
        n += sum(comes(w));
        w.state.run.hp = 9999;
        w.end();
      }
      return n;
    };
    expect(FIGHTS.filter(({ key }) => blows({ hunt: key }) >= blows({ hunt: key, hard: true })).map((f) => f.key)).toEqual([]);
  });
  it("hits nobody after the blow that ends it (Lizardfish, Gloves, 2026-12-23)", () => {
    for (const [hunt, order] of [["a3-lizardfish", "g>h"], ["boss-1b", "s"]] as const) {
      const w = new Water({ hunt, floor: ["sperm-whale"], health: 200 });
      w.es.enc.enemies[0]!.hp = hunt === "boss-1b" ? w.follower("sperm-whale").power + 1 : 3;
      const before = observe(w.game, w.state);
      w.heard = [];
      w.end([["sperm-whale", order]]);
      const lines = narrate(w.heard as never, before, observe(w.game, w.state));
      const dead = lines.findIndex((x) => x.includes("is defeated"));
      expect([hunt, dead >= 0, lines.slice(dead).filter((x) => x.includes("hits for"))]).toEqual([hunt, true, []]);
    }
  });
  it("says before the turn ends what its own rule comes to in the next (Gloves, Mother, 2026-12-23)", () => {
    for (const hunt of ["boss-1b", "boss-2b"]) {
      const w = new Water({ hunt, floor: ["sperm-whale"], health: 200 });
      let said: string | null = null;
      for (let turn = 0; turn < 12 && own(w).turned === null; turn++) {
        const mark = /^At (\d+) health/.exec(own(w).later ?? "");
        if (mark !== null) w.es.enc.enemies[0]!.hp = Number(mark[1]) + 1;
        w.state.run.hp = w.state.run.maxHp;
        const text = `${id(w, "sperm-whale")}:s`;
        said = endAhead(w.es, text)!.own!.now;
        w.take({ t: "endTurn", payload: text });
      }
      const numbers = [...said!.matchAll(/\d+/g)].map((m) => Number(m[0]));
      expect([hunt, own(w).turned !== null, numbers]).toEqual([hunt, true, comes(w)]);
    }
  });
});

describe("the orders the game offers first", () => {
  it("do not wake the Hooded Seal (2026-12-23)", () => {
    const w = alone(new Water({ hunt: "a2-seal", floor: ["grouper"] }));
    expect(fallEndTurn.menu(w.es)[0]).not.toContain(":s");
  });
  it("put nobody on guard whom Carmine eats before he strikes (2026-12-22)", () => {
    for (const floor of [["fry", "grouper"], ["krill", "rockfish", "squat-lobster^7"], ["fry", "fry", "fry"]]) {
      const w = alone(new Water({ hunt: "boss-3", floor }));
      for (const f of w.s.followers) f.isNew = true;
      for (const text of fallEndTurn.menu(w.es)) {
        const eaten = endAhead(w.es, text)!.meals.flatMap((m) => ("f" in m.who ? [m.who.f] : []));
        expect(orders(text).filter((o) => o.kind === "g" && eaten.includes(o.follower)), text).toEqual([]);
      }
    }
  });
});

describe("a hunter's own rule", () => {
  it("the Lancetfish lets nobody out on to a full floor, where one of hers would sink for it (2026-12-23)", () => {
    const w = new Water({ hunt: "a1-first-fangs", floor: ["grouper", "krill", "krill", "krill", "krill", "sperm-whale^12"], hand: ["krill"] }).end();
    w.end([["grouper", "g>h"]]).cast("krill").end([["sperm-whale", "s"]]);
    expect([w.floor.length, view(w).mouth.length]).toEqual([6, 1]);
  });
  it("the Lancetfish never holds all she has: what it sinks past its room sinks as ever (2026-12-22)", () => {
    const w = new Water({ hunt: "a1-first-fangs", floor: ["krill", "krill", "krill", "krill", "krill", "krill"] }).end();
    for (let i = 0; i < 6; i++) { w.state.run.hp = w.state.run.maxHp; w.end([["krill", "g>h"]]); }
    expect([w.floor, view(w).mouth.length < 6]).toEqual([[], true]);
  });
  it("the Hooded Seal sleeps through a scratch, and woken on turn 1 it says so (2026-12-22)", () => {
    const seal = (given: Given): Water => alone(new Water({ hunt: "a2-seal", first: "set", ...given }));
    const scratched = seal({ hand: ["source-heat"], keepsakes: ["cracked-stone"] });
    const asleep = own(scratched).now;
    const woken = seal({ hand: ["jet"] }).cast("jet", { at: "hunter" });
    expect([scratched.cast("source-heat").dealt > 0, own(scratched).now, own(woken).now]).toEqual([true, asleep, "It wakes on turn 2."]);
  });
  it("the Cold Squid eats its own dead, and strikes once more a turn for each (2026-12-23)", () => {
    const w = new Water({ hunt: "a2-first-cold", hand: ["jet"] });
    const [before, { food }] = [comes(w).length, w];
    w.cast("jet", { at: "kin-squid-2" });
    expect([w.food, comes(w).length]).toEqual([food, before + 1]);
  });
  it("the Loosejaw is found by no trick while its lights shine, and by its Sting all the same (2026-12-23)", () => {
    const w = new Water({ hunt: "a2-red", hand: ["jet"], stung: 3 }).cast("jet", { at: "hunter" });
    expect([w.dealt, w.end().dealt]).toEqual([0, 3]);
  });
  it("the Pram Bug takes the smallest that lives through its turn, however well she guards (2026-12-23)", () => {
    const w = alone(new Water({ hunt: "a2-phronima", floor: ["krill", "wreckfish^4", "wreckfish^4"] }));
    w.end([["wreckfish", "g>h"], ["wreckfish", "g>h2"]]);
    expect([w.kin.length, w.floor.some((f) => f.startsWith("krill"))]).toEqual([1, false]);
  });
  it("the Rattails strike harder for the food they smell, and have not Grown by it (2026-12-22)", () => {
    const [w, none] = [new Water({ hunt: "a3-rattails", food: 5 }), new Water({ hunt: "a3-rattails" })];
    expect(sum(comes(w))).toBeGreaterThan(sum(comes(none)));
    expect(saidAs(w, () => w.end()).filter((x) => x.includes("Grown"))).toEqual([]);
    expect(view(w).hunter!.growth).toBe(view(none.end()).hunter!.growth);
  });
  it("the Carrier Crab holds its Sponge before her biggest striker, one that sinks it too, and says when it has none (2026-12-22, 2026-12-23)", () => {
    const w = new Water({ hunt: "a3-carrier", floor: ["krill", "sperm-whale^2", "wreckfish"] });
    const { power } = w.follower("sperm-whale");
    w.end([["krill", "s"], ["sperm-whale", "s"], ["wreckfish", "s"]]);
    expect([w.kin, w.dealt < power, own(w).now]).toEqual([[], true, expect.stringContaining("It has none")]);
  });
  it("the Unfed is fed by what sank at full health too (2026-12-23)", () => {
    const w = new Water({ hunt: "a3-unfed", floor: ["goatfish"] }).end([["goatfish", "g>h"]]);
    expect(w.dealt).toBeLessThan(0);
  });
  it("the Hairy Crab's Wavers take a strike whole and it is told, and take nothing off its Sting (2026-12-23)", () => {
    const w = new Water({ hunt: "a3-wavers", floor: ["krill"], stung: 3 });
    for (const e of w.es.enc.enemies.slice(1)) foeMark(w.s, e.uid).dazzled = 2;
    const heard = saidAs(w, () => w.end([["krill", "s"]]));
    expect([w.dealt, heard.filter((x) => /^Krill .*strikes the hunter for 0/.test(x)).length]).toEqual([3, 1]);
  });
  it("the Lizardfish is found by whoever strikes it back in its own turn (2026-12-23)", () => {
    expect(new Water({ hunt: "a3-lizardfish", floor: ["alarm-jelly", "sperm-whale"] }).end([["alarm-jelly", "g>h"]]).dealt).toBeGreaterThan(0);
  });
  it("the Phantom Jelly says whom its Beckon pulls off a strike that was guarded (2026-12-23)", () => {
    const w = new Water({ hunt: "a3-phantom", floor: ["sperm-whale^30"] }).end([["sperm-whale", "g>h"]]);
    const { strikes } = view(w);
    const beckons = strikes.find((x) => x.flags.includes("beckon"))!;
    const last = strikes.at(-1)!;
    expect(endAhead(w.es, `${id(w, "sperm-whale")}:g>${last.ref}`)!.met.map((m) => m.ref)).toEqual([beckons.ref]);
  });
  it("Broadbill says from the first turn when his sword comes, and each time how hard the next is (2026-12-22)", () => {
    const w = new Water({ hunt: "boss-1", first: "dealt" });
    const sword = (): number | null | undefined => view(w).strikes.find((x) => x.flags.includes("sword"))?.n;
    const from = Number(/from turn (\d+)\.$/.exec(own(w).now!)![1]);
    while (sword() === undefined) w.end();
    const next = Number(/strikes for (\d+)\.$/.exec(own(w).now!)![1]);
    const turn = w.es.enc.turn;
    w.state.run.hp = w.state.run.maxHp;
    w.end();
    expect([turn, sword()]).toEqual([from, next]);
  });
  it("Gloves strikes once more than one ink makes ghosts (2026-12-24)", () => {
    for (const how of [{}, { hard: true }] as const) {
      const w = new Water({ hunt: "boss-1b", ...how });
      for (; w.es.enc.turn <= 5; w.end()) {
        expect(comes(w).length).toBeGreaterThan(2);
        w.state.run.hp = w.state.run.maxHp;
      }
    }
  });
  it("the Flasher takes the colour she said she would, with the Blot and an ink too (2026-12-24)", () => {
    const w = new Water({ hunt: "boss-2c", sources: ["source-glow", "source-glow", "source-drift"], hand: ["krill", "grouper"], keepsakes: ["blot"] }).cast("krill").ink("grouper");
    const said = view(w).blind!.next;
    w.end();
    expect([said.length, view(w).blind!.now]).toEqual([1, said]);
  });
  it("Mother's squeeze reaches Maren, so it takes hold too (2026-12-23)", () => {
    const w = new Water({ hunt: "boss-2b", floor: ["sperm-whale"] });
    while (own(w).turned === null) { w.state.run.hp = w.state.run.maxHp; w.end(); }
    w.s.followers = new Water({ floor: ["sperm-whale^30", "sperm-whale^30", "sperm-whale^30"] }).s.followers;
    const { n } = own(w).count!;
    const guarded = strikesOn(w.es, w.s, []).filter((x) => !x.flags.includes("squeeze")).map((x, i) => `${w.s.followers[i]!.id}:g>${String(x.ref)}`).join(",");
    expect(endAhead(w.es, guarded)!.own!.count!.n).toBeGreaterThan(n);
  });
});
