// Who may come aboard, by the story's ids (story/people.ts). A person is a rule in two halves: `text` and `on` are what they
// give, `asks` is what they want for it, in a sentence that can be read without the other: the page where they ask to come
// aboard sets the two apart. The words and the exact rules: D of the pool.

import { rule } from "../fight/types.ts";
import type { C, Hand, SeenFoe, SeenThing } from "../fight/types.ts";
import type { Person } from "../rules/types.ts";
import { NUMBERS } from "./numbers.ts";
import { MORE_PEOPLE } from "./people-2.ts";
import type { RunUse } from "./verbs.ts";

/** Who has had a person's "first" (the first foe, the first hand, ...) since `when`: a turn, or 0 for the whole fight. */
const served = (c: C, who: string, when: number): readonly string[] => {
  const had = String(c.noted(who, "first") ?? "");
  return had.startsWith(`${when}:`) ? had.slice(had.indexOf(":") + 1).split(",") : [];
};
/** Whether this is the first, and from now on it is. While a Lap holds the person the second one is, too. */
const isFirst = (c: C, who: string, when: number, id: string): boolean => {
  const had = served(c, who, when);
  if (had.includes(id) || had.length > c.holders(`q${who}`).length) return false;
  c.note(who, "first", `${when}:${[...had, id].join(",")}`);
  return true;
};
/** Everything in her hands, each once. */
const inHands = (c: C): readonly SeenThing[] => c.s.things.filter((x) => c.holders(x.id).length > 0);
/** A hand with nothing in it, that nothing keeps from holding. */
const isEmpty = (a: Hand): boolean => a.on === null && a.stuck === null && a.out <= 0 && a.waits === null;
/** One that has not let go this turn, either. */
const isFree = (a: Hand): boolean => isEmpty(a) && !a.limp;
/** Whether Luis has seen this hand slip this turn. */
const slipped = (c: C, a: Hand): boolean => String(a.memo["luis"] ?? "").startsWith(`${c.s.turn}:`);

/** The grip of Ulla's lines on a ship. */
const lines = (f: SeenFoe): number => Number(f.memo["lines"] ?? 0);
/**
 * A hand that somebody gives back at once. A Ship Hook slips by its own words: given back the next turn, it had one ship
 * caught for a whole fight. It comes a turn later (asked for so, 2026-12-23).
 */
const back = (c: C, a: Hand): void => {
  c.refresh(a);
  if (a.card === "coatHooks") c.out(a, 2);
};

/** Whether this hand, and no other, holds the ship that Bernadette has lifted into it. */
const lifts = (c: C, a: Hand, id: string): boolean => c.foe(id)?.memo["lifted"] === a.id && c.holders(id).length === 1;

export const PEOPLE = {
  // Locked up in the hard ships.
  tam: {
    tier: "ship", looks: "horn",
    fight: rule({
      n: { turn: 3, x: 9 }, text: "Once a fight, as the {turn:nth} turn ends, every ship of theirs is hurt by {x}.",
      on: { after: (c, _a, n) => { if (c.s.turn === n.turn) for (const f of [...c.s.foes]) if (c.hurt(f, n.x, "qtam") > 0) c.memo(f, "tam", 1); } },
      asks: {
        text: "Then hands on ships let go.",
        on: { foesDone: (c, _a, n) => { if (c.s.turn === n.turn) for (const a of [...c.s.arms]) for (const id of c.held(a)) if (c.foe(id)?.memo["tam"] === 1) c.letGo(a, "made", id); } },
      },
    }),
  },
  pim: {
    tier: "ship", looks: "nerve",
    // Nothing is asked for it: a hand that opened after two turns was a line to read and no choice (asked for so, 2026-12-23).
    fight: rule({
      n: {}, text: "Any hand can throw a container, wreck or missile in the turn it grabs it.",
      on: { again: (c, _a, _n, id) => c.thing(id) !== undefined },
    }),
  },
  ulla: {
    tier: "ship", looks: "clamp",
    // Good in every deck: the fresh hand comes and the hold is not lost (asked for so, 2026-12-23).
    fight: rule({
      n: { x: 2 }, text: "Each turn, the first hand whose grip runs out on a ship leaves a line on it: {x} grip, until that ship is gone.",
      on: {
        letGo: (c, a, n, l) => {
          const f = c.foe(l.id);
          if (l.why === "slip" && f && isFirst(c, "ulla", c.s.turn, a.id)) c.memo(f, "lines", lines(f) + n.x);
        },
        moors: (_c, _a, _n, f) => lines(f),
      },
    }),
  },
  keepDry: {
    tier: "ship", looks: "container",
    // One of the two comes back: with both lost he helped nobody (asked for so, 2026-12-23).
    fight: rule({
      n: { x: 2, all: 14 }, text: "A hand that takes a container out of your bays takes {x:word}, as one container of {all}. If it breaks, one of them is in your bays again.",
      on: {
        grab: (c, a, _n, id, from) => {
          const x = c.thing(id);
          if (from === null || x?.kind !== "crate") return;
          // The last one of that bay, or of the nearest.
          const [next] = c.back().map((y, i) => ({ y, i, far: Math.abs((y.home ?? from) - from) })).sort((p, q) => p.far - q.far || (p.y.home ?? 0) - (q.y.home ?? 0) || q.i - p.i);
          if (!next) return;
          const both = c.bundle([x, next.y]);
          if (!both) return;
          if (!c.held(a).includes(both.id)) c.give(a, both.id);
          c.note("keepDry", "pairs", `${String(c.noted("keepDry", "pairs") ?? "")},${both.id},`);
        },
        anyBroke: (c, _a, _n, what) => {
          const pairs = String(c.noted("keepDry", "pairs") ?? "");
          if (!pairs.includes(`,${what.id},`)) return;
          c.note("keepDry", "pairs", pairs.replace(`,${what.id},`, ""));
          c.stow(c.crate({ for: what.id }));
        },
      },
    }),
  },
  sixtieth: {
    tier: "ship", looks: "tongue",
    // Each ship once, or one hand would keep a ship that is alone still for ever (the lead, 2026-12-23).
    fight: rule({
      n: { turns: 1, ships: 2 }, text: "The first {ships:word} ships you let go of in a fight do nothing that turn.",
      on: {
        letGo: (c, _a, n, l) => {
          const f = c.foe(l.id);
          if (!f || l.why !== "drop") return;
          const often = Number(f.memo["sixtieth"] ?? 0), ships = Number(c.noted("sixtieth", "ships") ?? 0);
          if (often > c.holders("qsixtieth").length || (often === 0 && ships >= n.ships) || f.still > 0) return;
          c.memo(f, "sixtieth", often + 1);
          if (often === 0) c.note("sixtieth", "ships", ships + 1);
          c.still(f, n.turns);
        },
      },
    }),
  },
  lunt: {
    tier: "plain", looks: "fan",
    fight: rule({
      n: { x: 2 }, text: "The first hand on each ship has {x} more grip there.",
      on: {
        grab: (c, a, _n, id) => { const f = c.foe(id); if (f && f.memo["heard"] === undefined) c.memo(f, "heard", a.id); },
        // Asked of a hand that is not there yet: as if it were the first.
        power: (c, a, n, g, on) => { const f = c.foe(on); return f && (f.memo["heard"] ?? c.holders(f.id)[0]?.id ?? a.id) === a.id ? g + n.x : g; },
      },
    }),
  },
  bashir: {
    tier: "ship", looks: "lamp",
    fight: rule({
      n: { out: 8, all: NUMBERS.start.lights }, text: "On the first turn, one new hand comes for every {out:word} of the city's lights that are dark.",
      on: {
        turn: (c, _a, n) => {
          const come = Math.floor((n.all - c.s.lights) / n.out);
          if (c.s.turn === 1 && come > 0) c.draw(come);
        },
      },
    }),
  },
  colin: {
    tier: "ship", looks: "lung",
    fight: rule({
      n: { one: 1, two: 2 }, text: "The largest wound closes by {one} as the first turn ends, by {two} as the second ends, and so on.",
      // Under a Cork it stays as it is, and he does nothing for the others.
      on: { after: (c) => { const most = Math.max(...c.s.wounds.map((w) => w.n)); if (most > 0) c.close(c.s.wounds.findIndex((w) => w.n === most), c.s.turn); } },
      asks: { text: "He does not choose. A hand may be on that wound already.", on: {} },
    }),
  },
  esperanza: {
    tier: "ship", looks: "gland",
    // The words, and that the first one comes as she does: asked for so by the lead, 2026-12-23. By name, since "she" is the ship.
    run: {
      n: {}, text: "When Esperanza comes aboard, a hand of yours gets better. Each time a hand gets better, you also keep the old one.", asks: { text: "The old one takes the room of a container." },
      when: [{ on: "gained", does: [{ v: "further" }] }, { on: "furthered", does: [{ v: "twin" }] }],
    },
  },

  // In lifeboats and ports.
  szabo: {
    tier: "plain", looks: "furnace",
    run: { n: {}, text: "Eating a wreck strips it as well: blood and containers from one wreck.", asks: { text: "It gives half the blood." }, always: [{ v: "feasts" }, { v: "eats", by: -0.5 }] },
  },
  petty: {
    tier: "plain", looks: "spine",
    // His words: asked for so by the lead, 2026-12-23.
    fight: rule({
      n: {}, text: "The first wound in each bay pays at once: a container as large as the wound, in front of that bay.",
      on: {
        wounded: (c, _a, _n, rib, x) => {
          const paid = Number(c.noted("petty", `rib${rib}`) ?? 0);
          if (paid > c.holders("qpetty").length) return;
          c.note("petty", `rib${rib}`, paid + 1);
          const box = c.crate({ rib, stands: true });
          c.grow(box, x - box.n);
          c.memo(box, "petty", 1);
        },
      },
      asks: { text: "What is left of these when the fight ends, he takes back.", on: { fightEnd: (c) => { for (const x of c.s.things) if (x.memo["petty"] === 1) c.pays(x, 0, "petty"); } } },
    }),
  },
  luis: {
    // Not in the first act, where a Ship Hook may come: two that go so well together are found further apart (asked for so, 2026-12-23).
    tier: "ship", looks: "plate",
    fight: rule({
      n: { x: 2 }, text: "A hand whose grip runs out is back next turn, a Ship Hook a turn later. Each time adds {x} to its full grip for this fight.",
      on: {
        // A hand that held several things slips once.
        letGo: (c, a, n, l) => {
          if (l.why !== "slip") return;
          const [turn, id] = String(a.memo["luis"] ?? "").split(":");
          if (turn === `${c.s.turn}` && id !== l.id) return;
          c.memo(a, "luis", `${c.s.turn}:${l.id}`);
          c.plus(a, n.x);
        },
        stays: (c, a) => slipped(c, a),
        night: (c) => { for (const a of c.s.arms) if (a.on === null && slipped(c, a)) back(c, a); },
      },
    }),
  },
  agnieszka: {
    tier: "plain", looks: "eye",
    fight: rule({ n: {}, text: "A wound with a hand on it does not bleed.", on: { bleeds: (c, _a, _n, b, rib) => (c.holders(`w${rib}`).length > 0 ? 0 : b) } }),
  },
  abernathys: {
    tier: "plain", looks: "sail",
    fight: rule({
      n: { x: 7 }, text: "Each turn, the smallest container or wreck that drifts is in your bays again, with its full number.",
      on: {
        foesDone: (c, _a, n) => {
          const [x] = c.adrift().filter((y) => y.kind === "crate" || y.kind === "wreck").sort((p, q) => p.n - q.n);
          if (!x) return;
          c.stow(x);
          if (x.kind === "wreck") c.memo(x, "fetched", 1);
          else if (x.n !== n.x) c.change(x, "crate", n.x);
        },
      },
      asks: {
        text: "A wreck comes back as a plain container.",
        on: { foesDone: (c, _a, n) => { for (const x of c.s.things) if (x.home !== null && x.kind === "wreck" && x.memo["fetched"] === 1) c.change(x, "crate", n.x); } },
      },
    }),
  },
  ngaire: {
    tier: "plain", looks: "net",
    // Loose wrecks are rare, and a rule about them saved nothing: this one is about what a hand holds in every fight
    // (asked for so, 2026-12-23, and the words).
    fight: rule({
      n: { x: 4 }, text: "A container, wreck or missile in a hand grows by {x} as each turn ends.",
      on: { after: (c, _a, n) => { for (const x of inHands(c)) c.grow(x, n.x); } },
    }),
  },
  lucian: {
    tier: "plain", looks: "tongue",
    fight: rule({
      n: {}, text: "The first ship you grab in a fight carries your name that turn: every ship, itself included, strikes it instead of you.",
      on: {
        grab: (c, _a, _n, id) => { if (c.foe(id) && c.noted("lucian", "named") === undefined) c.note("lucian", "named", `${c.s.turn}:${id}`); },
        blanks: (c, _a, _n, _rib, x, by) => {
          const [turn, id = ""] = String(c.noted("lucian", "named") ?? "").split(":"), f = c.foe(id);
          if (!f || turn !== `${c.s.turn}` || !c.foe(by)) return false;
          c.hurt(f, x, by);
          return true;
        },
      },
    }),
  },
  fatoumata: {
    tier: "plain", looks: "maw",
    fight: rule({
      n: { x: 1 }, text: "One more place: a hand more each turn.",
      on: { room: (_c, _a, n, r) => r + n.x },
      asks: {
        // Asked of hands alone, stowing was a way round it (asked for so, 2026-12-23).
        text: "The smallest wreck kept from a fight does not pay, held or stowed.",
        on: {
          fightEnd: (c) => {
            const [x] = c.s.things.filter((y) => y.kind === "wreck" && y.memo["pays"] !== 0 && (y.home !== null || c.holders(y.id).length > 0 || Number(y.memo["pays"] ?? 0) > 0)).sort((p, q) => p.n - q.n);
            if (x) c.pays(x, 0, "fatoumata");
          },
        },
      },
    }),
  },
  warden: {
    tier: "plain", looks: "plate",
    fight: rule({
      n: { rib: 2 }, text: "The first blow at the middle bay each turn does nothing.",
      on: {
        blanks: (c, _a, n, rib) => {
          if (rib !== n.rib) return false;
          // While a Lap has him he is asked about each shot as often as he acts: that many shots do nothing.
          const often = 1 + c.holders("qwarden").length;
          const asked = c.noted("warden", "turn") === c.s.turn ? Number(c.noted("warden", "asked")) : 0;
          c.note("warden", "turn", c.s.turn);
          c.note("warden", "asked", asked + 1);
          return asked < often * often;
        },
      },
      asks: { text: "Nothing can be put in front of that bay.", on: { canStand: (_c, _a, n, _id, rib) => rib !== n.rib } },
    }),
  },
  sunny: {
    tier: "plain", looks: "lamp",
    fight: rule({
      n: { by: 3, pay: 2, late: 6, take: 1 }, text: "A fight won by the end of the {by:nth} turn gives {pay:word} containers.",
      on: { fightEnd: (c, _a, n) => { if (c.s.turn <= n.by) c.earn({ v: "containers", n: n.pay }); } },
      asks: { text: "One that is not won by the end of the {late:nth} takes {take:word} away.", on: { fightEnd: (c, _a, n) => { if (c.s.turn > n.late) c.earn({ v: "pay", n: n.take }); } } },
    }),
  },
  junho: {
    tier: "plain", looks: "hook",
    fight: rule({
      n: { more: 5 }, text: "Every container, wreck or missile that would drift grows by {more} and lands in an empty hand, which can throw it at once.",
      on: {
        drifts: (c, _a, n, x, opened) => {
          if (x.card !== null || c.holders(x.id).length > 0) return;
          // Letting go costs nothing: he catches each of them once a turn (on a Lap twice), or one container would go round for ever.
          const [turn, times] = String(x.memo["junho"] ?? "").split(":"), had = turn === String(c.s.turn) ? Number(times) : 0;
          const empty = c.s.arms.filter((a) => a !== opened && a.grip > 0 && isEmpty(a)), hand = empty.find((a) => !a.limp && !a.acted) ?? empty[0];
          if (!hand || had > c.holders("qjunho").length) return;
          c.memo(x, "junho", `${c.s.turn}:${had + 1}`);
          c.give(hand, x.id);
          c.grow(x, n.more);
        },
      },
      asks: { text: "He does not ask first: that hand is full then, wanted or not.", on: {} },
    }),
  },
  wiebke: {
    tier: "plain", looks: "claw",
    fight: rule({
      n: { hands: 2, share: 2 }, text: "A ship that breaks while {hands:word} hands hold it leaves {hands:word} wrecks, each with full pay.",
      on: {
        // Told of each hand that was on it, the strongest first: that one has the wreck.
        broke: (c, a, _n, what) => {
          const w = what.kind === "foe" ? c.thing(what.wreck) : undefined;
          if (!w || w.of === null) return;
          const cuts = Number(w.memo["cuts"] ?? 0);
          if (c.held(a).includes(w.id)) return c.memo(w, "cuts", cuts + 1);
          if (cuts < 1 || a.on !== null) return;
          c.memo(w, "cuts", cuts - 1);
          c.memo(c.wreck(w.of, what.n, { in: a }), "cut", 1);
          c.memo(w, "cut", 1);
          if (!a.acted) c.again(a);
        },
      },
      asks: {
        text: "Each has half the number.",
        on: {
          broke: (c, _a, n, what) => {
            for (const x of c.s.things) {
              if (x.memo["cut"] !== 1 || x.of !== what.of) continue;
              c.memo(x, "cut", 0);
              c.grow(x, Math.ceil(x.n / n.share) - x.n);
            }
          },
        },
      },
    }),
  },
  norm: {
    tier: "plain", looks: "engine",
    // Whatever hurts it, and not only a throw: asked for so by the lead, 2026-12-23. For throws alone she threw her cargo away.
    fight: rule({
      n: {}, text: "A ship that is hurt, but not by a squeeze, is shoved into your hands: each hand that holds it squeezes at once.",
      on: {
        anyHurt: (c, _a, _n, f) => {
          if (f.hull <= 0 || f.kind === "everythingInItsPlace" || c.squeezing || c.noted("norm", "shoves") === 1) return;
          c.note("norm", "shoves", 1);
          for (const a of c.holders(f.id)) if (f.hull > 0) c.squeeze(a);
          c.note("norm", "shoves", 0);
        },
      },
    }),
  },

  // The great ones, in the bosses or by a signal, and Maud.
  bernadette: {
    tier: "ship", looks: "mast", great: true,
    fight: rule({
      n: {}, text: "The first ship you grab in a fight is caught while that hand alone holds it, with any grip, and can be thrown at once.",
      on: {
        grab: (c, a, _n, id) => {
          const f = c.foe(id);
          if (!f || f.memo["lifted"] !== undefined) return;
          c.memo(f, "lifted", a.id);
          // A ship that nothing can catch does not wake her.
          if (!c.caught(f) || !isFirst(c, "bernadette", 0, id)) c.memo(f, "lifted", "");
        },
        catches: (c, a, _n, f) => lifts(c, a, f.id),
        again: (c, a, _n, id) => lifts(c, a, id),
        flies: (c, a, _n, id) => lifts(c, a, id),
      },
    }),
  },
  obuya: {
    tier: "ship", looks: "gland", great: true,
    run: { n: { days: 2 }, text: "In the drift, a hand that was made better can be made better the other way, too. It then has both upgrades at once.", asks: { text: "The other way takes {days:word} more days." }, always: [{ v: "bothWays", n: 2 }] },
  },
  usher: {
    tier: "signal", looks: "bell", great: true,
    fight: rule({
      // Nothing is asked for it: a hand that comes back in the place of a new one is no gift, so it comes beside them (asked for so, 2026-12-23).
      // Only one that slips: for any that let go it saved 4.8 blood a fight (asked for so, 2026-12-24).
      n: {}, text: "The first hand each turn whose grip runs out is back next turn beside the new ones, with its full grip, a Ship Hook a turn later.",
      on: {
        letGo: (c, a, _n, l) => { if (l.why === "slip") isFirst(c, "usher", c.s.turn, a.id); },
        stays: (c, a) => served(c, "usher", c.s.turn).includes(a.id),
        night: (c) => {
          const mine = served(c, "usher", c.s.turn).flatMap((id) => { const a = c.hand(id); return a?.on === null ? [a] : []; });
          for (const a of mine) back(c, a);
          c.note("usher", "back", mine.length);
        },
        room: (c, _a, _n, r) => r + Number(c.noted("usher", "back") ?? 0),
      },
    }),
  },
  // A guest who came as cargo: they all want her back without a scratch, the Court for herself and the Melk for the reward (decided 2026-12-26).
  claire: {
    tier: "signal", looks: "spine",
    fight: rule({
      n: { rib: 1, turns: 3 }, text: "Claire stands in the second bay from your head. For {turns:word} turns no blow lands there.",
      on: { blanks: (c, _a, n, rib) => rib === n.rib && c.s.turn <= n.turns },
    }),
  },
  wilf: {
    tier: "signal", looks: "lamp", great: true,
    fight: rule({
      n: { share: 2 }, text: "The first container, wreck or missile thrown each turn comes back to its hand, half as large.",
      on: {
        threw: (c, a, n, t) => {
          if (!t.was || !isFirst(c, "wilf", c.s.turn, t.id)) return;
          const did = c.s.did.at(-1);
          const hand = (t.act && did?.verb === "throw" ? c.hand(did.hand) : undefined) ?? a;
          const left = Math.floor(t.was.n / n.share);
          if (left >= 1 && hand.on === null) c.like(t.was, left, { in: hand });
        },
      },
    }),
  },
  maud: {
    // By her signal, and from the second act on wherever somebody is met: asked for so by the lead, 2026-12-23. The signal alone brought her to hardly any run.
    tier: "plain", looks: "mast", acts: [2, 3],
    fight: rule({ n: { share: 2 }, text: "As a turn ends, each empty hand hits the ship with the least hull for half its grip.", on: { empty: (c, a, n) => { const f = c.weakest(), x = Math.ceil(c.power(a) / n.share); if (f && x > 0) c.hurt(f, x, a); } } }),
  },
  ifeoma: {
    // Not in the first act: asked for so by the lead, 2026-12-23. Ship Hook grown to Second Cast stands there too, and would rest every other turn.
    tier: "plain", looks: "eye", acts: [2, 3],
    // Her words: asked for so by the lead, 2026-12-23. As often as every other turn, every other turn was one.
    fight: rule({
      n: { quiet: 2 }, text: "The first {quiet:word} turns of a fight on which none of your hands acts, no ship acts and no wound bleeds.",
      on: {
        ends: (c, _a, n) => {
          const had = Number(c.noted("ifeoma", "had") ?? 0);
          if (c.noted("ifeoma", "quiet") === c.s.turn || c.s.did.some((d) => d.verb !== "drop") || had >= n.quiet + c.holders("qifeoma").length) return;
          c.note("ifeoma", "quiet", c.s.turn);
          c.note("ifeoma", "had", had + 1);
          for (const f of c.s.foes) c.still(f, 1);
        },
        bleeds: (c, _a, _n, b) => (c.noted("ifeoma", "quiet") === c.s.turn ? 0 : b),
      },
    }),
  },
  ...MORE_PEOPLE,
} as const satisfies Record<string, Person<RunUse>>;
