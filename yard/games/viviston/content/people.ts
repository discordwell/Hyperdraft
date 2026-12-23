// Who may come aboard, by the story's ids (story/people.ts). A person is a rule in two halves: `text` and `on` are what they
// give, `asks` is what they want for it, in a sentence that can be read without the other: the page where they ask to come
// aboard sets the two apart. The words and the exact rules: D of the pool.

import { rule } from "../fight/types.ts";
import type { C, Hand, SeenFoe, SeenThing } from "../fight/types.ts";
import type { Person } from "../rules/types.ts";
import { NUMBERS } from "./numbers.ts";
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
 * A hand that somebody gives back at once. A Hauling Hook slips by its own words: given back the next turn, it had one ship
 * caught for a whole fight. It comes a turn later (asked for so, 2026-12-23).
 */
const back = (c: C, a: Hand): void => {
  c.refresh(a);
  if (a.card === "coatHooks") c.out(a, 2);
};

/**
 * The rib Agnieszka's patient is at: the largest wound, if a hand is on it; of equals, one that is held. Asked as the turn
 * is ended and kept until it is over: a hand strong enough to shut the wound has been on it all the same (the lead, 2026-12-22).
 */
const nursed = (c: C): number | null => {
  const [turn, at] = String(c.noted("agnieszka", "at") ?? "").split(":");
  if (turn === String(c.s.turn)) return at === "" ? null : Number(at);
  const most = Math.max(...c.s.wounds.map((w) => w.n));
  const rib = c.s.wounds.findIndex((w, r) => w.n === most && c.holders(`w${r}`).length > 0);
  return most > 0 && rib >= 0 ? rib : null;
};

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
    fight: rule({
      n: { turns: 2 }, text: "Any hand can grab a container, wreck or missile and throw it in the same turn.",
      on: { again: (c, _a, _n, id) => c.thing(id) !== undefined },
      asks: {
        text: "A hand lets go of a container, wreck or missile after {turns:word} turns.",
        on: { foesDone: (c, _a, n) => { for (const x of inHands(c)) if (x.held + 1 >= n.turns) for (const a of c.holders(x.id)) c.letGo(a, "made", x.id); } },
      },
    }),
  },
  ulla: {
    tier: "ship", looks: "clamp",
    // Good in every deck: the fresh hand comes and the hold is not lost (asked for so, 2026-12-23).
    fight: rule({
      n: { x: 2 }, text: "Each turn, the first hand to slip off a ship leaves a line on it: {x} grip, until that ship is gone.",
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
    fight: rule({
      n: { x: 2, all: 14 }, text: "A hand that takes a container off your back takes {x:word}, as one container of {all}.",
      on: {
        grab: (c, a, _n, id, from) => {
          const x = c.thing(id);
          if (from === null || x?.kind !== "crate") return;
          // The next one down, or the top of the nearest stack.
          const [next] = c.back().map((y, i) => ({ y, i, far: Math.abs((y.home ?? from) - from) })).sort((p, q) => p.far - q.far || (p.y.home ?? 0) - (q.y.home ?? 0) || q.i - p.i);
          if (!next) return;
          const both = c.bundle([x, next.y]);
          if (both && !c.held(a).includes(both.id)) c.give(a, both.id);
        },
      },
      asks: { text: "If it breaks, both containers are lost.", on: {} },
    }),
  },
  sixtieth: {
    tier: "ship", looks: "tongue",
    fight: rule({
      n: { hands: 1 }, text: "On the first turn no ship acts.",
      on: { fightStart: (c) => { for (const f of c.s.foes) c.still(f, 1); } },
      asks: { text: "On that turn there is {hands:word} hand fewer.", on: { room: (c, _a, n, r) => (c.s.turn === 1 ? r - n.hands : r) } },
    }),
  },
  lunt: {
    tier: "plain", looks: "fan",
    fight: rule({
      n: { x: 1 }, text: "You see what the ships will do next turn, too.",
      // Who is the strongest is settled as a turn begins: a foe she has caught does not get away because another was hurt.
      on: { foresees: () => true, turn: (c) => c.note("lunt", "on", c.strongest()?.id ?? "") },
      asks: { text: "The ship with the most hull has {x} more pull.", on: { pull: (c, _a, n, p, f) => (f.id === (c.noted("lunt", "on") ?? c.strongest()?.id) ? p + n.x : p) } },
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
    run: { n: {}, text: "Each time a hand grows further, you get a second one, as it was before.", asks: { text: "The second one takes the room of a container." }, when: [{ on: "furthered", does: [{ v: "twin" }] }] },
  },

  // In lifeboats and ports.
  szabo: {
    tier: "plain", looks: "furnace",
    run: { n: {}, text: "Eating a wreck strips it as well: blood and containers from one wreck.", asks: { text: "It gives half the blood." }, always: [{ v: "feasts" }, { v: "eats", by: -0.5 }] },
  },
  petty: {
    tier: "plain", looks: "spine",
    fight: rule({
      n: { least: 8 }, text: "Each wound of {least} or more that is left when a fight ends gives a container.",
      on: {
        fightEnd: (c, _a, n) => {
          const pay = c.s.wounds.filter((w) => w.n >= n.least).length;
          if (pay > 0) c.earn({ v: "containers", n: pay });
        },
      },
    }),
  },
  luis: {
    // Not in the first act, where a Hauling Hook may come: two that go so well together are found further apart (asked for so, 2026-12-23).
    tier: "ship", looks: "plate",
    fight: rule({
      n: { x: 2 }, text: "A hand that slips is back next turn, a Hauling Hook a turn later. Each slip adds {x} to its full grip for this fight.",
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
    fight: rule({
      n: { x: 2 }, text: "While a hand is on the largest wound, no other wound bleeds.",
      on: {
        ends: (c) => c.note("agnieszka", "at", `${c.s.turn}:${nursed(c) ?? ""}`),
        bleeds: (c, _a, _n, b, rib) => { const at = nursed(c); return at === null || at === rib ? b : 0; },
      },
      asks: { text: "No hand on it: every wound bleeds {x} more.", on: { bleeds: (c, _a, n, b) => (b > 0 && nursed(c) === null ? b + n.x : b) } },
    }),
  },
  abernathys: {
    tier: "plain", looks: "sail",
    fight: rule({
      n: { x: 7 }, text: "Each turn, the smallest container or wreck that drifts is on your back again, with its full number.",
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
    fight: rule({
      n: {}, text: "A hand with a container, wreck or missile can grab another: they become one, numbers added.",
      on: {
        canAlso: (c, a, _n, id) => c.thing(a.on)?.card === null && c.thing(id)?.card === null,
        grab: (c, a) => {
          const xs = c.held(a).flatMap((id) => c.thing(id) ?? []);
          const one = xs.length > 1 ? c.bundle(xs) : undefined;
          if (!one) return;
          c.memo(one, "each", 1);
          c.memo(one, "ngaire", 1);
        },
      },
      asks: { text: "With a wreck among them, only the largest wreck pays.", on: { grab: (c, a) => { const x = c.thing(a.on); if (x?.memo["ngaire"] === 1) c.memo(x, "each", 0); } } },
    }),
  },
  lucian: {
    tier: "plain", looks: "tongue",
    fight: rule({
      n: {}, text: "Each missile or plate still in a hand when a fight ends gives a container.",
      on: {
        fightEnd: (c) => {
          // A Paperweight is a hand and no plate.
          const pay = inHands(c).filter((x) => (x.kind === "shell" || x.kind === "plate") && x.card === null).length;
          if (pay > 0) c.earn({ v: "containers", n: pay });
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
        text: "The smallest container or wreck in a hand when a fight ends does not pay.",
        on: {
          fightEnd: (c) => {
            const [x] = inHands(c).filter((y) => (y.kind === "crate" || y.kind === "wreck") && y.memo["pays"] !== 0).sort((p, q) => p.n - q.n || Number(q.kind === "wreck") - Number(p.kind === "wreck"));
            if (x) c.pays(x, 0);
          },
        },
      },
    }),
  },
  warden: {
    tier: "plain", looks: "plate",
    fight: rule({
      n: { rib: 2 }, text: "The first blow at the middle rib each turn does nothing.",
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
      asks: { text: "Nothing can be put in front of that rib.", on: { canStand: (_c, _a, n, _id, rib) => rib !== n.rib } },
    }),
  },
  sunny: {
    tier: "plain", looks: "lamp",
    fight: rule({
      n: { x: 20, pay: 2, take: 1 }, text: "A fight that costs {x} blood or more gives {pay:word} containers.",
      on: {
        fightStart: (c) => c.note("sunny", "blood", c.s.blood),
        fightEnd: (c, _a, n) => { if (Number(c.noted("sunny", "blood")) - c.s.blood >= n.x) c.earn({ v: "containers", n: n.pay }); },
      },
      asks: { text: "A fight that costs no blood takes {take:word} container away.", on: { fightEnd: (c, _a, n) => { if (Number(c.noted("sunny", "blood")) <= c.s.blood) c.earn({ v: "pay", n: n.take }); } } },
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
    // The second sentence asks for nothing, so it is no `asks`.
    fight: rule({
      n: { turns: 1 }, text: "A ship that another is thrown at does nothing this turn. Nor does the thrown one.",
      on: { threw: (c, _a, n, t) => { if (t.kind === "foe") for (const id of [...t.hit, t.id]) { const f = c.foe(id); if (f) c.still(f, n.turns); } } },
    }),
  },

  // The great ones: in the bosses, or by a signal.
  bernadette: {
    tier: "ship", looks: "mast", great: true,
    fight: rule({
      n: { less: 1 }, text: "The first ship grabbed in a fight is caught that turn, whatever its pull.",
      on: {
        // A foe that nothing can catch does not wake her, and one that her hands catch by themselves costs nothing.
        grab: (c, _a, _n, id) => {
          const f = c.foe(id);
          if (!f || f.memo["lifted"] === c.s.turn) return;
          const alone = c.caught(f);
          c.memo(f, "lifted", c.s.turn);
          if (!c.caught(f) || !isFirst(c, "bernadette", 0, id)) c.memo(f, "lifted", 0);
          else if (!alone) c.memo(f, "owed", 1);
        },
        catches: (c, _a, _n, f) => f.memo["lifted"] === c.s.turn,
      },
      asks: {
        text: "The turn after, there is {less:word} hand fewer.",
        on: {
          grab: (c, _a, n, id) => {
            const f = c.foe(id);
            if (f?.memo["owed"] !== 1) return;
            c.memo(f, "owed", 0);
            c.more(-n.less, "qbernadette");
          },
        },
      },
    }),
  },
  obuya: {
    tier: "ship", looks: "gland", great: true,
    run: { n: { days: 2 }, text: "A hand that has grown further can grow its other way, too. It then has both upgrades at once.", asks: { text: "The other way takes {days:word} days more." }, always: [{ v: "bothWays", n: 2 }] },
  },
  usher: {
    tier: "signal", looks: "bell", great: true,
    fight: rule({
      n: {}, text: "The first hand to let go, throw or slip each turn is back next turn, with its full grip, a Hauling Hook a turn later.",
      on: {
        letGo: (c, a) => void isFirst(c, "usher", c.s.turn, a.id),
        stays: (c, a) => served(c, "usher", c.s.turn).includes(a.id),
        night: (c) => { for (const id of served(c, "usher", c.s.turn)) { const a = c.hand(id); if (a?.on === null) back(c, a); } },
      },
      asks: { text: "One new hand fewer comes then.", on: {} },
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
    tier: "signal", looks: "mast", great: true,
    fight: rule({
      n: { x: 3 }, text: "As a turn ends, each empty hand that did nothing hits the ship with the least hull for {x}.",
      on: { empty: (c, a, n) => { const f = c.weakest(); if (f && !a.acted && !a.limp) c.hurt(f, n.x, a); } },
    }),
  },
  ifeoma: {
    tier: "plain", looks: "eye",
    fight: rule({
      n: { x: 20 }, text: "Once a fight, when your blood falls under {x}, no ship acts that turn, and every hand that holds has its full grip again.",
      on: {
        bled: (c, _a, n) => {
          if (c.s.blood >= n.x || c.noted("ifeoma", "up") === 1) return;
          c.note("ifeoma", "up", 1);
          for (const f of c.s.foes) c.still(f, 1);
          for (const a of c.s.arms) if (a.on !== null) c.refresh(a);
        },
      },
    }),
  },
} as const satisfies Record<string, Person<RunUse>>;
