// Says a sound now. The shell plays the beds and follows the page for them; everything that happens inside a turn or a
// page has a moment only the page knows, so the page says it, through a second player of the shell's own kind: the same
// levels, the same settings, the same rules (nothing before the first press, nothing while the page is hidden).

import type { SignalId, SIGNALS } from "../../story/signals.ts";
import type { GameAudio, Settings, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { pageShown, windowPresses } from "../../../../packages/shell/src/audio/install.ts";
import { AudioPlayer } from "../../../../packages/shell/src/audio/player.ts";
import { readSettings } from "../../../../packages/shell/src/session/save.ts";
import type { Shape } from "../engine.ts";
import type { Its } from "./bosses.ts";
import { SOUND, hand, tell } from "./index.ts";
import { AT } from "./numbers.ts";
import type { Nears } from "./often.ts";
import type { Sound } from "./sounds.ts";
import { SAID, needs, world } from "./sounds.ts";
import { varied } from "./varied.ts";
import type { Bite, Make } from "./which.ts";
import { bayOf, blowOf } from "./which.ts";
import type { People } from "../peoples.ts";
import type { Takes, Weapon } from "../weapons.ts";
import { NEW_LOOK } from "../weapons.ts";
import { stored } from "../stored.ts";

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const settings = (): Settings => readSettings(stored(), namespaceOf("viviston"));
let mouth: AudioPlayer<Shape> | null = null;
/** The pages where the people aboard have a say in what is chosen. */
const CHOICES: ReadonlySet<string> = new Set(["signal", "aboard", "arm", "parts", "further", "home"]);

/** Made as the page loads, so that the first press makes every sound ready and the first blow is not late. */
if (typeof window !== "undefined") {
  // Its limiter stands lower than the shell's: what the two of them play is added up outside of both, and nothing limits that. At -3 five sessions went over -1 dB, each somewhere else; played over again with -5.5 none of the three tried did (2026-12-24).
  const audio: GameAudio<Shape> = { sounds: SAID, beds: {}, mix: { ...SOUND.mix, truePeak: -5.5 }, bed: () => null };
  const player = (mouth = new AudioPlayer<Shape>(audio, world(), settings()));
  pageShown((on) => player.shown(on));
  windowPresses(() => player.unlock());
  // A press on a button of the page: undo, or an act of the run. What comes of the act is heard after it (heard.ts).
  // Asked before the page answers it: the page it was pressed on may be gone afterwards.
  window.addEventListener("click", (e) => {
    const on = e.target instanceof Element ? e.target.closest('[data-control="undo"], [data-action-key]') : null;
    // An answer her hand has carried out is pressed by the page itself then: she has been heard to do it.
    if (on === null || (!e.isTrusted && document.documentElement.dataset["pulls"] !== undefined)) return;
    if (on.matches('[data-control="undo"]')) return say("undo");
    say(CHOICES.has(on.closest<HTMLElement>(".hf")?.dataset["page"] ?? "") ? "choice" : "lay", { gain: 3 });
  }, true);
}

/** When it starts, in ms from now, and how much louder or softer than drawn, in dB. `step`: it is one of several that climb, the first is 0: exactly so much higher than the one before. */
export type How = Pick<SoundAsk, "after" | "gain" | "dip" | "rate"> & { readonly step?: number; /** So many dB under what it would be otherwise. */ readonly less?: number };
/** What is seen touches in so many ms, however long its way there is, and the sound is laid so that its own touch is that moment (asked for so, 2026-12-24). Left out: it is on its way from now on, at the pace the sound has. */
export type Touch = { readonly in?: number };
/** And whose ship it is that she feels (client/peoples.ts); the Melk when it is not said. */
export type Whose = How & { readonly whose?: People };
/** With so many hauls the Capstan is where it stays (`tight`, client/fight/entry.ts). */
const HAULS = 5;
/** So long a stone of the Court stands in its place at the pace of a turn. ms */
const STOOD = 500;
/** How a stone of the Court is heard that is so heavy, 0 to 1: the lighter, the higher and the softer. */
const weighing = (heft: number): { readonly rate: number; readonly gain: number; readonly dip: number } => { const k = Math.max(0.2, heft); return { rate: k ** -0.5, gain: 14 * Math.log10(k) - 2, dip: 4 * k ** 2 }; };
/** How much higher each of several is that climb: most of a semitone. */
const STEP = 1.05;
/** The settings are others now, and what sounds already goes by them too: told only with the next sound, a turn rang on after the sound was off (found 2026-12-27). */
export const keeps = (set: Settings): void => mouth?.setSettings(set);
/** Says it, never twice alike in a row (varied.ts). The music, which the shell plays, gives way by `dip`. */
export function say(sound: Sound, { rate = 1, step, dip = 0, less = 0, ...how }: How = {}, meets?: { /** ms into the sound */ readonly at: number; /** ms from now */ readonly in: number }): void {
  if (mouth === null || document.hidden) return;
  const set = settings();
  mouth.setSettings(set);
  needs(sound);
  mouth.onCue({ cue: { t: "panel", panel: sound, edge: "start" }, beats: [], at: 0, dur: meets?.in ?? 0, seq: 0, snap: false, replay: 0 }, [{ sound, from: "event", ...how, ...(meets === undefined ? {} : { lands: meets.at }), gain: (how.gain ?? 0) - less, rate: step === undefined ? varied(sound, rate, how.after) : rate * STEP ** step }], 0);
  if (dip > 0 && set.effects > 0) hand?.sink(dip, how.after ?? meets?.in);
}

// ---------------------------------------------------------------------------
// Her heart, which goes on for as long as somebody says how much blood she has.

let share: number | null = null;
/** Nothing goes on by itself: a boss is about to come. */
let held = false;
/** What her open wounds take each turn, those with a hand on them not counted. */
let leaks = 0;
let beating: ReturnType<typeof setTimeout> | undefined;
/** What goes on by itself while she thinks is let go of, as an ear does it: so many times as it has come with nothing new in it, so much further away it is. It is near again with the next thing that happens. */
const away = (times: number): number => -Math.min(9, times * 0.45);
let beats = 0;
function beat(): void {
  if (share === null || held) return;
  // Full, it is every four seconds and hardly there. Nearly empty, it is all there is.
  const low = (1 - share) ** 1.6, far = away(beats++);
  say("heart", { gain: mix(-11, 1, low) + far, rate: mix(0.94, 1.1, low) });
  // An open wound is a rush under every beat, until a hand is on it.
  if (leaks > 0) say("rush", { after: 40, gain: mix(-9, 0, Math.min(1, leaks / 14)) + far });
  // It goes by her breath, and never like a clock.
  beating = setTimeout(beat, mix(4100, 860, low) * (leaks > 0 ? 0.72 : 1) * (1 + 0.09 * Math.sin(performance.now() / 2100)) * between(0.95, 1.05));
}
const between = (a: number, b: number): number => mix(a, b, Math.random());

// ---------------------------------------------------------------------------
// What creeps through the dark toward her, for as long as somebody says how near it is.

let near: number | null = null;
let creeping: ReturnType<typeof setTimeout> | undefined;
let pulses = 0;
function creep(): void {
  if (near === null || held) return;
  say("creeps", { gain: mix(-10, 0, near) + away(pulses++), rate: mix(0.9, 1.12, near) });
  creeping = setTimeout(creep, mix(4600, 1500, near) * (0.96 + Math.random() * 0.08));
}

// ---------------------------------------------------------------------------
// What makes no sound, as it comes or as it stands there and waits: the music draws back before it.

/** How far, in dB: before what comes, and for as long as something waits; and how often a step of that is taken, in ms: more often than a dip of the music holds. */
const DRAWS = 9, WAITS = 6, EACH = 90;
let drawing: ReturnType<typeof setInterval> | undefined, coming: { readonly from: number; readonly ms: number } | null = null, waiting = false;
/** A light of the city goes out, and that is the quietest sound there is: all music draws back so far for as long as somebody still hums, over so many ms at first (asked for so, 2026-12-24). */
const DARK = { dB: 20, ms: 900, in: 150 } as const;
let darkens = { from: 0, until: 0 };
const dimmed = (now: number): number => (now < darkens.until ? DARK.dB * Math.min(1, (now - darkens.from) / DARK.in) : 0);
/** One goes out, or some of them, so many ms from now. */
export function dims(after = 0): void { setTimeout(() => { const now = performance.now(); darkens = { from: now < darkens.until ? darkens.from : now, until: now + DARK.ms }; drawsOn(); }, after); }
function draws(): void {
  const now = performance.now(), t = coming === null ? 1 : (now - coming.from) / coming.ms;
  if (t >= 1) coming = null;
  if (coming === null && !waiting && now >= darkens.until) { clearInterval(drawing); drawing = undefined; return; }
  if (!document.hidden && settings().effects > 0) hand?.sink(Math.max(waiting ? WAITS : 0, coming === null ? 0 : DRAWS * t * (2 - t), dimmed(now)));
}
const drawsOn = (): void => { drawing ??= setInterval(draws, EACH); };
/** The music grows thin for so many ms, a little at first; left alone it comes back by itself. 0: it is over. */
function thins(ms: number): void { coming = ms <= 0 ? null : { from: performance.now(), ms }; if (coming !== null) drawsOn(); }
/** And it stays thin until it is told false. */
function waits(on: boolean): void { waiting = on; if (on) drawsOn(); }

// ---------------------------------------------------------------------------
// What her hand pulls, for as long as somebody says how far it is.

/** On its whole way it gives so many times, and never two of them nearer than that, ms. */
const GIVES = 9, NEARER = 55;
type Pull = { readonly id: Sound; readonly from: number; readonly to: number; readonly free?: Sound; readonly only?: readonly number[] };
/** What is heard at each of them; how high it is as she begins, and at the end; and what has come free then. A line is heard only as it goes tight, and once more half way. */
const PULLED = {
  skin: { id: "pull.skin", from: 0.9, to: 1.5 }, iron: { id: "pull.iron", from: 1.15, to: 0.85, free: "free.iron" },
  flesh: { id: "pull.flesh", from: 0.88, to: 1.2 }, line: { id: "taut", from: 0.92, to: 1.06, only: [1, 5] },
} as const satisfies Record<string, Pull>;
let pulled: { readonly what: keyof typeof PULLED; readonly step: number; readonly at: number } | null = null;
function pulls(what: keyof typeof PULLED, far: number | null): void {
  if (far === null) { pulled = null; return; }
  const of: Pull = PULLED[what];
  const now = performance.now(), step = Math.round(Math.max(0, Math.min(1, far)) * GIVES), was = pulled?.what === what ? pulled : { what, step: 0, at: -NEARER }, free = step === GIVES ? of.free : undefined;
  pulled = was;
  if (step === was.step || (now - was.at < NEARER && free === undefined)) return;
  pulled = { what, step, at: now };
  // A quick hand goes past a step: what is heard at that one alone is heard then.
  if (of.only === undefined || of.only.some((q) => was.step < q && q <= step)) say(of.id, { rate: mix(of.from, of.to, step / GIVES), gain: step < was.step ? -5 : 0 });
  if (free !== undefined) say(free, { after: 90 });
}

/** An answer there is at a signal: `ticking.pull`. */
type Answer = { [K in SignalId]: `${K}.${(typeof SIGNALS)[K]["choices"][number]["id"]}` }[SignalId];
/** What is heard as a deed of hers at a signal is done, by the signal and the answer; one that is not here has nothing to say. */
const THERE: { readonly [K in Answer]?: readonly (How & { readonly id: Sound })[] } = {
  "ticking.pull": [{ id: "free.flesh" }, { id: "fuse", gain: -7, after: 160 }], "ticking.move": [{ id: "sits.flesh" }], "ticking.round": [{ id: "palm" }],
  "vote.talk": [{ id: "palm" }], "vote.leave": [{ id: "letGo.look", gain: -5, rate: 1.12 }],
  "knocking.open": [{ id: "door", dip: 3 }], "knocking.supper": [{ id: "shares", dip: 3 }],
  "rentedArm.hire": [{ id: "clasp" }],
  "usher.gun": [{ id: "falls.iron", dip: 5 }], "usher.tea": [{ id: "clasp", gain: -3, rate: 0.93 }],
  // Her fingers shut on the hull of the one that is to be held still.
  "bet.hold": [{ id: "clasp", rate: 0.95 }], "bet.lose": [{ id: "box.stands", gain: -5 }], "gangs.slick": [{ id: "clasp", rate: 1.06 }], "gangs.boarder": [{ id: "clasp", rate: 0.9 }],
  "sprout.grow": [{ id: "clasp", rate: 1.12, gain: -3 }], "sprout.eat": [{ id: "clasp", rate: 0.95 }], "hisPiece.sell": [{ id: "free.flesh" }], "hisPiece.swap": [{ id: "free.flesh" }], "hisPiece.learn": [{ id: "palm" }],
  "stuck.pull": [{ id: "clasp", rate: 0.95 }], "stuck.push": [{ id: "palm" }], "before.drink": [{ id: "palm" }], "before.open": [{ id: "palm", rate: 0.9 }], "before.arm": [{ id: "free.flesh" }],
  // A container is set down on the ship that sleeps, and nobody is to wake of it.
  "asleep.blanket": [{ id: "box.stands", gain: -7, rate: 0.85 }],
  "sister.own": [{ id: "cases" }], "sister.wilf": [{ id: "hollow" }], "sister.look": [{ id: "palm" }],
};
function there(deed: string): void { for (const { id, ...how } of THERE[deed as Answer] ?? []) say(id, how); }

function theirs(what: "comes" | "dent" | "caught", { whose = "melk", ...how }: Whose): void {
  say(`${what}.${whose}`, how);
}
/** One of the four that are heard most (often.ts), with its own touch laid on the moment that is seen. */
const laid = (at: number, when: number | undefined): { readonly at: number; readonly in: number } | undefined => (when === undefined ? undefined : { at: 1000 * at, in: when });
/** From this size on a ship is a great one to a hand, as large as it is drawn; and the smallest and the largest there are. */
const GREAT = 100, SIZES = { small: 40, large: 190 } as const;
/** So far, in dB, the music draws back for a ship that breaks. */
const HUSHED = 15;
/** A blow in one of her ribs: the heavier, the lower and the slower. */
function lands(id: Sound, harm: number, { rate = 1, ...how }: How): void {
  const k = size(harm, 7, 15) - 1;
  say(id, { gain: [-5, -2.5, 0][k]!, dip: harm >= 7 ? 4 : 0, ...how, rate: rate * [1.1, 1, 0.92][k]! });
}
/** Notes of fruits that come at once are so far apart. ms */
const RIPENS = 210;
/** What is in a fruit of the Orchard, by its `of`. */
export type Fruit = "box" | "fist" | "drop";
/** A ship that is heard again: with what it strikes, and whose it is. */
export type Case = { readonly by: Bite | Weapon | null; readonly whose: People };
/** Whoever comes back is heard so much lower; the Court never is (them.ts). */
const shade = (whose: People): number => (whose === "court" ? 1 : 0.84);
/** With what it struck her, as she remembers it. */
function recalls(by: Bite | Weapon | null, whose: People, { gain = 0, ...how }: How): void {
  if (by === null) return theirs("comes", { whose, gain: gain - 3, rate: shade(whose), ...how });
  say(by.endsWith(".look") ? (by as Bite) : blowOf(by as Weapon, whose), { gain, rate: shade(whose), ...how });
}
/** Things that grow one after the other climb, for as long as the next comes within this; and those that grow at once are heard so far apart. ms */
const CLIMBS = 1500, AFTER = 80;
let grew = { at: -CLIMBS, step: 0 };
const size = (n: number, some: number, much: number): 1 | 2 | 3 => (n >= much ? 3 : n >= some ? 2 : 1);

/** One name for each thing that can be heard. Each takes `How` last: `sound.day({ after: 400 })`. */
export const sound = {
  // How she is.
  /** 0 as she set out, 1 a horror: her voices in the beds thicken and darken. Left unsaid, or null: read from her racks and arms. */
  grown: (share_: number | null): void => tell(share_),
  /** The share of her blood she has: her heart beats by it until it is told null. */
  blood(now: number | null): void {
    const was = share;
    share = now === null ? null : Math.max(0, Math.min(1, now));
    if (share !== was) beats = 0;
    if (share === null) return clearTimeout(beating);
    if (was !== null && share >= was - 0.02) return;
    // A new wound is felt at once; the first time she is asked, she waits a moment.
    clearTimeout(beating);
    beating = setTimeout(beat, was === null ? 900 : 350);
  },
  /** What her open wounds take each turn, without those a hand is on: a rush in her ears with each beat, until it is told 0. */
  open(now: number): void {
    if (now !== leaks) beats = 0;
    leaks = now;
  },
  /** One beat of her heart, and none after it but those that are asked for. */
  beat: (how?: How): void => { sound.blood(null); sound.open(0); say("heart", how); },
  /** One beat, whatever goes on by itself. */
  once: (how?: How): void => say("heart", how),
  /** She holds her breath: until it is told false, neither her heart nor what creeps is heard by itself. Then they take a moment (asked for so, 2026-12-23). */
  hold(on: boolean): void {
    if (held === on) return;
    held = on; clearTimeout(beating); clearTimeout(creeping);
    if (!on) { beating = setTimeout(beat, 900); creeping = setTimeout(creep, 900); }
  },
  breath: (how?: How): void => say("breath", how),
  groan: (how?: How): void => say("groan", how),
  /** She is dead, and goes farther and farther away. */
  drifts: (how?: How): void => say("drifts", how),
  // Her hands.
  arm: (how?: How): void => say("arm", how),
  /** One finger of hers, or the pointer, lies on something: hardly there. `hand`: it is a hand of hers that it lies on. */
  feels: (hand = false): void => say("take", hand ? { gain: -10, rate: 0.84 } : { gain: -11 }),
  /** One that was let go over nothing is back at her. */
  skin: (how?: How): void => say("skin", how),
  /** A new hand comes out of her, the `i`th of those that come now: its joint goes home a little higher than the one before. */
  out: (i: number, how?: How): void => say("out", { step: i, ...how }),
  /** It closes on a ship, or on what is left of one, `large` as it is drawn: a small one is had at once, on a great one each finger has a way to go, and it weighs (asked for so, 2026-12-24). The music gives way a little as it touches: with a crest of a boss's it went over -1 dB (measured 2026-12-24). */
  grip({ whose = "melk", large = SIZES.small, in: when, rate = 1, ...how }: Whose & Touch & { readonly large?: number } = {}): void {
    const great = large >= GREAT, k = Math.max(0, Math.min(1, great ? (large - GREAT) / (SIZES.large - GREAT) : (large - SIZES.small) / (GREAT - SIZES.small)));
    say(`${great ? "grasp" : "grip"}.${whose}`, { dip: 3, ...how, rate: rate * mix(1.08, 0.94, k) }, laid(AT.meets.hand, when));
  },
  /** One hand presses, and the hull gives. `harm`: what it took off it. `nears`: how near to breaking it is after that; 0: it breaks, and that is heard by itself. */
  squeeze: (harm = 6, { whose = "melk", nears = 1, in: when, ...how }: Whose & Touch & { readonly nears?: 0 | Nears } = {}): void => say(`bends${nears}.${whose}`, { gain: [-3, -1, 0][size(harm, 5, 12) - 1]!, ...how }, laid(AT.meets.hull, when)),
  /** It closes on nothing. */
  closes: (how?: How): void => say("closes", how),
  letGo: (how?: How): void => say(NEW_LOOK ? "letGo.look" : "letGo", how),
  /** Her wrist is struck aside with something flat and heavy: whoever does it means her to wait. */
  knocks: (how?: How): void => say("knocks", how),
  // Her wounds. `harm`: the blood it cost.
  wound: (harm = 8, how: How = {}): void => say("wound", { gain: [-6, -2.5, 0][size(harm, 6, 14) - 1]!, dip: harm >= 6 ? 4 : 0, ...how }),
  /** A blow has driven all of her down: she rings with it for two seconds. */
  deep: (harm = 17, how: How = {}): void => say("deep", { gain: harm >= 24 ? 2 : 0, dip: 5, ...how }),
  /** A blunt blow has got through, and cost her so much at once: louder and lower the more it is, from 3 to 30, and nothing of it goes on. One that comes right after another (`less`) finds her breath gone already (asked for so, 2026-12-23). */
  batter(harm = 8, { rate = 1, ...how }: How = {}): void { const k = Math.max(0, Math.min(1, (harm - 3) / 27)) ** 0.7; say(how.less === undefined ? "batter" : "pelts", { gain: mix(-7, 1.5, k), dip: mix(2, 8, k), ...how, rate: rate * mix(1.09, 0.9, k) }); },
  shut: (how?: How): void => say("shut", how),
  seal: (how?: How): void => say("seal", how),
  /** She holds her breath: somebody is about to strike. */
  brace: (how?: How): void => say("brace", how),
  // Her containers.
  leaves: (how?: How): void => say(NEW_LOOK ? "box.leaves" : "leaves", how),
  /** One is put on its rack. */
  rack: (how?: How): void => say(NEW_LOOK ? "box.stands" : "rack", how),
  /** One that stands before her is struck, and holds: a blow into hollow steel, and nothing is set down (asked for so, 2026-12-24). */
  blocks: (how?: How): void => say(NEW_LOOK ? "box.holds" : "rack", how),
  /** A hand of hers puts a container or a wreck away in one of her cubicles, in the middle of a fight or after it (asked for so, 2026-12-23). */
  stows: (what: "box" | "wreck", { in: when, ...how }: How & Touch = {}): void => (NEW_LOOK ? say(`stows.${what}`, how, laid(AT.meets[what], when)) : say(what === "box" ? "rack" : "lay", how)),
  /** The blast doors along her back fall shut as a fight begins, or open when it is won: said as the first of their ten leaves moves; when each comes to rest is in look/doors.ts. `all`: nothing on the page moves, they are shut at once, and only the lock is heard (asked for so, 2026-12-23). */
  doors: (shut: boolean, { all = false, ...how }: How & { readonly all?: boolean } = {}): void => { if (shut || !all) say(!shut ? "doors.open" : all ? "doors.lock" : "doors.shut", { ...how, after: AT.ahead + (how.after ?? 0) }); },
  /** A piece of what has joined her is set into her strip: said as its foot touches her; it is in 0.4 s later, and her hide has closed round it at 1. */
  sits: (how?: How): void => say("piece.sits", how),
  /** The third piece is in: a machine comes into the bay beside it and begins to run. Said as it begins to come; it has its place at 0.42 s, and runs at 1.4 (asked for so, 2026-12-23). */
  /* the music stays down until it has set itself down, 1.4 s in: it had come back by then, and the two together went over full scale (measured 2026-12-24) */
  bay: (whose: Make, how: How = {}): void => { say(bayOf(whose), how); if (settings().effects > 0) hand?.sink(9, how.after, 1500); },
  /** A craft pushes off from the station, so many ms from now. */
  undocks: (after: number): void => say("undocks", { after: Math.max(0, after - AT.push * 1000) }),
  /** She throws. */
  tumble: (how?: How): void => say("tumble", how),
  burst: (harm = 12, how: How = {}): void => say("burst", { gain: [-5, -2, 0][size(harm, 8, 18) - 1]!, dip: 5, ...how }),
  /** What is in a hand of hers is more than it was; several that grow one after the other climb. Or it is less. */
  more(n: number, how?: How): void {
    if (n <= 0) return say("more", { rate: 0.8, gain: -3, ...how });
    const now = performance.now(), at = Math.max(now, grew.at + AFTER);
    grew = { at, step: at - grew.at < CLIMBS ? Math.min(12, grew.step + 2) : 0 };
    say("more", { step: grew.step, after: at - now, ...how });
  },
  // What she becomes.
  eat: (how: How = {}): void => say("eat", { dip: 4, ...how }),
  grow: (how: How = {}): void => say("grow", { dip: 3, ...how }),
  aboard: (how: How = {}): void => say("aboard", { dip: 5, ...how }),
  home: (how: How = {}): void => say("home", { dip: 6, ...how }),
  /** Her voices close on one chord. */
  chord: (how: How = {}): void => say("chord", how),
  // Shields.
  /** Something fast stops dead at one. */
  stops: (how?: How): void => say("stops", how),
  /** Hers and theirs rub, being so near, and burn. */
  burn: (how?: How): void => say("burn", how),
  // Them. `harm`: what it does. `whose`: by ear one knows who it is.
  /** One of them comes alongside. */
  comes: (how: Whose = {}): void => theirs("comes", how),
  /** One more comes in the middle of a fight: it has its place 0.5 s later (asked for so, 2026-12-23). */
  arrives: (how: Whose = {}): void => { say("arrives", { dip: 6 }); theirs("comes", { gain: 1, after: 200, ...how }); },
  /** A weapon of theirs in one of her ribs. */
  blow: (weapon: Weapon, harm = 8, { whose = "melk", ...how }: Whose = {}): void => lands(blowOf(weapon, whose), harm, how),
  /** And in the new look what each of them has there: it strikes her with it, or takes something. */
  bite: (id: Bite, harm = 8, how: How = {}): void => lands(id, harm, how),
  /** Something comes that makes no sound, and touches her in so many ms: the music grows thin until then (asked for so, 2026-12-23). 0: it is there, or comes no more. */
  thins,
  /** Something stands over her and waits: the music stands back until it is told false (asked for so, 2026-12-23). */
  waits,
  // The last ship of the first act in the new look (harrow.ts).
  /** It shuts its jaw over her, and touches nothing. */
  snaps: (how: How = {}): void => say("snaps.look", { dip: 9, ...how }),
  /** It hauls at the hands that hold it, for the `n`th time with nothing else in between: each time further away, and then no more. */
  strains: (n: number): void => { if (n < 5) say("strains.look", { gain: -3 * n }); },
  /** It tears itself open under her hands; and throws off one of them, the `i`th: each a step lower and louder than the one before. */
  tears: (how: How = {}): void => say("tears.look", { dip: 7, ...how }),
  thrown: (i: number): void => say("thrown.look", { gain: Math.min(1, 1.6 * i - 5), rate: Math.max(0.8, 1.12 - 0.06 * i), dip: 7 }),
  /** Its ram, and there is nothing heavier in the act, whatever it costs. */
  rams: (harm: number, how: How = {}): void => lands("rams.look", harm, { gain: 0, dip: 12, ...how }),
  /** It is broken, comes down on her hands, and is heaved off. */
  sinks: (how: How = {}): void => say("sinks.look", { dip: 9, ...how }),
  // The last ships that have sounds of their own (bosses.ts; asked for so, 2026-12-23).
  /** One of them is there, or is broken: `momentsOf(kind)` says with which. */
  great: (id: Its, how: How = {}): void => say(id, { dip: 9, ...how }),
  /** The hook of the Capstan goes into her, before anybody has seen whose it is. */
  hooked: (how: How = {}): void => say("capstan.hooked", { dip: 6, ...how }),
  /** Stone is down in its place, 0 to 1 heavy. In `up` ms it is drawn up again, and as fast as it stands short; if not said, it stays (asked for so, 2026-12-24). */
  stone: (heft: number, up?: number): void => {
    const how = weighing(heft);
    say("stone.lies", how);
    if (up !== undefined) say("stone.rises", { after: up, rate: Math.max(1, STOOD / up), gain: how.gain });
  },
  /** Or it goes level to its place, stone along stone, and shuts something there. */
  slab: (heft: number, { in: when }: Touch = {}): void => say("stone.slides", weighing(heft), laid(AT.meets.slab, when)),
  /** A ship is dragged past one more bay of hers, the `nth` on its way: deeper and heavier each time. */
  drags: (nth: number, { in: when }: Touch = {}): void => say("drags", { rate: 1.09 * 0.955 ** (nth - 1), gain: 0.5 * (nth - 1) - 1.5, dip: 3 }, laid(AT.meets.drag, when)),
  /** As it comes it winds itself in: the `i`th of its five hauls, each lower and heavier; with the last it stands. */
  tugs: (i: number): void => (i < HAULS ? say("capstan.tugs", { rate: 1.26 * 0.86 ** (i - 1), gain: 1.4 * (i - 1) - 2.5, dip: 3 }) : say("capstan.drawn", { dip: 8 })),
  /** And shuts its press once, on nothing. */
  clacks: (how: How = {}): void => say("capstan.clacks", { dip: 6, ...how }),
  /** The Capstan winds one length in, and so many are left then, of five: each lower and louder. */
  hauls: (left: number): void => say("capstan.hauls", { rate: mix(0.86, 1.06, left / 5), gain: mix(1.5, -2, left / 5), dip: 5 }),
  /** Her hands hold the chain: nothing moves. */
  stands: (how: How = {}): void => say("capstan.stands", { dip: 3, ...how }),
  /** Its press shuts on her, and nothing it does is heavier, whatever it costs; then the chain runs out again. */
  presses: (harm: number, how: How = {}): void => lands("capstan.press", harm, { gain: 0, dip: 12, ...how }),
  /** One more of the Muster comes loose, the `i`th of those that come now. */
  loose: (i: number, how: How = {}): void => say("muster.loose", { gain: -1.5 * i, dip: 3, ...how }),
  /** One of them breaks, and so many are left out there: the fewer, the higher and the thinner. */
  one: (left: number, how: How = {}): void => { const k = Math.min(1, left / 8); say("muster.one", { rate: mix(1.12, 0.92, k), gain: mix(-3, 0, k), dip: 4, ...how }); },
  /** A fruit of the Orchard is ripe, with this in it: its bough bends, and its note comes as it hangs still. The `i`th of those that ripen at once: one after the other, and from the second on the note alone. */
  ripens(of: Fruit, i = 0): void { if (i === 0) say("bough.bends"); say(`fruit.${of}`, { after: 1000 * AT.hangs + i * RIPENS }); },
  /** All that hangs on it ripens at once. */
  bears: (how: How = {}): void => say("orchard.bears", { dip: 6, ...how }),
  /** A hand of hers picks one: a stem snaps, and she has its note. */
  picks(of: Fruit): void { say("fruit.picks"); say(`fruit.${of}`, { after: 1000 * AT.picked, gain: 2 }); },
  /** The ship has it for itself: the same note, a fourth lower. The `i`th of those it takes at once. */
  eaten(of: Fruit, i = 0): void { const after = i * RIPENS * 1.6; say("fruit.eaten", { after, gain: -2 * i, dip: 3 }); say(`fruit.${of}`, { after: after + 1000 * AT.eaten, rate: 0.75, gain: -1 - 2 * i }); },
  /** And one that still hung there as it was broken falls to her, the `i`th of them. */
  falls: (of: Fruit, i: number, how: How = {}): void => say(`fruit.${of}`, { gain: 1, ...how, after: (how.after ?? 0) + i * RIPENS * 1.4 }),
  /** A pane of the Glasshouse has a crack and holds. */
  creaks: (how: How = {}): void => say("pane.creaks", { dip: 3, ...how }),
  /** One goes, and so many of the nine are left: the fewer, the lower. The `i`th of those that go at once. */
  goes: (left: number, i = 0, how: How = {}): void => say("pane.goes", { rate: mix(0.84, 1.08, left / 8), gain: -1.5 * i, dip: 4, ...how, after: (how.after ?? 0) + 90 * i }),
  /** The cracked one is whole again. */
  heals: (how: How = {}): void => say("pane.heals", { dip: 3, ...how }),
  /** It lets go a planter, the `i`th of those that hang over her with this turn: each a little lower and further off. */
  plants: (i = 0): void => say("planter.goes", { rate: 1.1 * 0.94 ** i, gain: -1.2 * i }),
  /** And one breaks, on her or on somebody it was thrown at, the `i`th of those that do at once. */
  potted: (i = 0, how: How = {}): void => say("planter.breaks", { gain: -1.5 * i, dip: 3, ...how }),
  /** One of the three that Appeal has in its wall is seen in its niche: with what it struck her, as she remembers it, far off and a shade lower; and the niche shuts on it. */
  tried({ by, whose }: Case): void { recalls(by, whose, { gain: -9 }); say("appeal.shuts", { after: 260 }); },
  /** One of them is let out: its niche opens, and it is there with what it struck her with before (`OPENED` s later). */
  retried({ by, whose }: Case): void { say("appeal.opens", { dip: 6 }); const after = 1000 * AT.opened; theirs("comes", { whose, after, gain: 1, rate: shade(whose) }); recalls(by, whose, { after: after + 380, gain: -5 }); },
  /** Appeal mends whoever is out: near, if a hand of hers lies on that ship, and else far off. */
  mends: (near: boolean, how: How = {}): void => say("appeal.mends", { gain: near ? 0 : -7, ...how }),
  /** With each of the three that is broken a third of its wall goes. */
  third: (how: How = {}): void => say("appeal.third", { dip: 5, ...how }),
  /** Sentence comes a step nearer, and so many turns are left before it is down: each is nearer than the one before. */
  nears: (left: number): void => say("sentence.tolls", { gain: -2.5 * Math.min(3, left), dip: 4 }),
  /** A block of it comes loose, the `i`th of those that do at once. */
  sheds: (i = 0): void => say("sentence.sheds", { after: 120 * i, gain: -1.5 * Math.min(4, i), dip: 3 }),
  /** It is down on her, everywhere at once, with so much of it; nothing in the game is heavier. */
  downs: (harm: number): void => say("sentence.falls", { gain: mix(-6, 0, Math.min(1, harm / 100)), dip: 14 }),
  /** The first time it lies there, lifts off her again and draws itself up. */
  lifts: (how: How = {}): void => say("sentence.lifts", { dip: 6, ...how }),
  /** They take something of ours, or keep it off, each with a tool of their own. */
  taking: (tool: Takes, how?: How): void => say(tool, how),
  /** How near something is that creeps toward her, 0 to 1: a low pulse, until it is told null. */
  creeps(now: number | null): void {
    const was = near;
    near = now;
    if (near !== was) pulses = 0;
    if (near === null) clearTimeout(creeping);
    else if (was === null) creeping = setTimeout(creep, 1200);
  },
  /** Something lands on one of them, and it holds: what it took off the hull. */
  dent: (harm = 8, how: Whose = {}): void => theirs("dent", { gain: [-6, -2.5, 0][size(harm, 6, 14) - 1]!, dip: harm >= 6 ? 3 : 0, ...how, rate: (how.rate ?? 1) * [1.14, 1, 0.9][size(harm, 6, 14) - 1]! }),
  /** A ship is held fast, and does nothing now. */
  caught: (how: Whose = {}): void => theirs("caught", { dip: 4, ...how }),
  /** A ship breaks, and is in two in `in` ms. The music goes far down for as long as it tears and for the silence after that, and is back under the small pieces (asked for so, 2026-12-24). */
  hull({ whose = "melk", in: when, ...how }: Whose & Touch = {}): void { say(`hull.${whose}`, how, laid(AT.tears, when)); if (settings().effects > 0) hand?.sink(HUSHED, how.after, 1000 * AT.pieces); },
  /** The last ship. */
  absolute: (how: How = {}): void => say("absolute", { dip: 5, ...how }),
  // What her hands do where nobody fights, in the new look (asked for so, 2026-12-23).
  /** How far something is that her hand pulls, 0 to 1, each time that changes: skin that becomes more, iron out of its bed, what sits in her flesh, or a line with something on it. null: it is let go of. */
  pulls,
  /** A deed of hers at a signal is done: `there("ticking.pull")`. */
  there,
  /** Her own hand comes to lie on her flank. */
  palm: (how?: How): void => say("palm", how),
  /** Her jaws part for what is held before them. */
  gapes: (how?: How): void => say("gapes", how),
  /** Her hand lies on a hull, and somebody sleeps in there. */
  sleeper: (how?: How): void => say("sleeper", how),
  // What happens at a signal (client/signals/heard.ts).
  jolt: (how?: How): void => say("jolt", how),
  knock: (how?: How): void => say("knock", how),
  ajar: (how?: How): void => say("ajar", how),
  fuse: (how?: How): void => say("fuse", how),
  tick: (how?: How): void => say("tick", how),
  trinket: (how?: How): void => say("trinket", how),
  halves: (how: How = {}): void => say("halves", { dip: 3, ...how }),
  taut: (how?: How): void => say("taut", how),
  winds: (how?: How): void => say("winds", how),
  bump: (how: How = {}): void => say("bump", { dip: 3, ...how }),
  // The radio.
  radio: (how?: How): void => say("radio", how),
  /** One word: a quarter of the city is about to burn a ship. */
  word: (how?: How): void => say("word", how),
  // The page.
  take: (how?: How): void => say("take", how),
  lay: (how?: How): void => say("lay", how),
  undo: (how?: How): void => say("undo", how),
  /** A light of the city comes on. */
  lamp: (how: How = {}): void => say("lights.on", how),
  /** A light of the city goes out: the music draws back for it. */
  day: (how: How = {}): void => { dims(how.after); say("day", how); },
  choice: (how?: How): void => say("choice", how),
  no: (how?: How): void => say("no", how),
  /** A container of the price that she has not got. */
  empty: (how?: How): void => say("empty", how),
  // The music.
  /** It is over, gone within so many ms, and does not begin again while the page is the same. The next page's begins as ever. */
  still: (over = 500): void => hand?.end(over),
  /** What ended it was taken back. */
  again: (): void => hand?.again(),
  /** The act was skipped: what sounds stops (the heart goes on). */
  hush: (): void => mouth?.skip(),
} as const;
