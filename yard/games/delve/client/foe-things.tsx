// What a foe has of its own on Wren's course, over the blocks and under the marks (2026-12-22, the foes' round): the
// Stone Hound's head over its block, the Crawler on one, a Miner's pick, a stone or a Great Digger's crack in one, the shield behind a run of them. Where each is comes from the course as the page sees it
// (`CourseView.foes`, `blocks[].stone`); while a turn is replayed, what the foe has done so far moves it (table.tsx `stillDone`).
// They take no press and say nothing: the signs do (signs.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import type { CourseView, WallsHit, WallHow } from "./shape.tsx";
import { HERO, ZONE, foeFigure } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { menOn } from "./foe-looks.ts";
import { isPhone } from "./phone/fight.tsx";
import { foeThing, shield, type FoeThing } from "./skin/foe-things.ts";
import { blockAt, cellAt, type CourseBox, type FightLayout } from "./table.tsx";

/** A cell of a thing's model, of a block's width: a thing is as coarse as the foe it came from. */
const CELL = .026;
/** A Crawler's, over a block. Under the chips of a wall in the narrowest cells (1024 by 768, thirteen blocks and more) it is as small as fits there. */
const CRAWLER = .0165;
/** How high a Hall Miner stands on what lies on a block, of its cell; on a bare one, with his foot so far down it; and in a phone's row of marks, of the block. */
const MAN = .5, MAN_BARE = { tall: .56, foot: .41 }, MAN_MARK = .5;
/** How strongly he is drawn where he will step: over a card that is dimmed for him. */
const MAN_COMES = .72;
/** A cell of the hole under a wall, so that the wall is in sight over it, and of what comes out of it: a Miner's pick, a Hound's head. */
const UNDER = { hole: .02, pick: .015, head: .0185 };
/** How strongly a thing is drawn where it will be. */
const FAINT = .42;

type Layer = "behind" | "front";
/** One thing: what it is, whose, the block it is over, and where its foot stands, in blocks from the cell's left and from `from` down (`hangs`: `hangsAt`). */
type Thing = { readonly key: string; readonly thing: FoeThing; readonly block: number; readonly layer: Layer; readonly x: number; readonly y: number; readonly from: "cell" | "face" | "hangs"; readonly over?: boolean; /** Where it will be after its foe's move. */ readonly faint?: boolean; readonly cell?: number; /** How high it stands, of its cell; and how far down it its foot is, where that is not as `from` has it. */ readonly tall?: number; readonly foot?: number | "floor"; /** It came down in the turn being replayed. */ readonly falls?: true; /** Its foe has fallen in the turn being replayed, and it goes. */ readonly goes?: true; /** It opens in the turn being replayed, as the one who makes it gets under it. */ readonly opens?: true };

/** A foe under a wall of hers this turn, and not over it: a Miner who digs there, and the Hound that goes in after him. */
const isUnder = (f: CourseView["foes"][number]): boolean => typeof f.mines === "number";
/** The Great Digger, in the meadow or at the Old Country's size. */
export const isDigger = (ask: string | undefined): boolean => ask === "delver" || ask === "delver2";
/** The blocks a Hound's head is over: the marks of each stand from its left. */
export const headsOver = (course: Pick<CourseView, "foes">): ReadonlySet<number> => new Set(course.foes.flatMap((f) => (f.ask === "hound" && f.at !== undefined && !isUnder(f) ? [f.at] : [])));
/** The blocks where a foe comes up from under the wall that stands there: the hole is at its foot, in front, and the marks are under it. */
export const holesIn = (course: Pick<CourseView, "foes">): ReadonlySet<number> => new Set(course.foes.flatMap((f) => (f.at !== undefined && isUnder(f) ? [f.at] : [])));
/** How far down its cell the floor of a hole is, on the desk and on a phone, whose chips need the room over it: the marks stand under it. */
const FLOOR = { desk: .8, phone: .93 };

/** The strip at a cell's top where the chips of what stands there are, in two rows where the block is narrow (course.tsx `Built`). */
export const CHIPS_H = 46;
/**
 * Where a Crawler's feet hang, down from the top of its cell, for one `h` high: over a card's picture, or over a wall's
 * stones under its chips (`stands`). So it is on no figure of the block's, nor on the marks above the cell. Regression (a
 * first player, 2026-12-22): it sat on the cell's top edge, over the tier each card fires at.
 */
export const hangsAt = (c: Pick<CourseBox, "cell">, h: number, stands: boolean): number => (stands ? CHIPS_H + h : .54 * c.cell);
/**
 * The blocks where something stands with a Crawler over it, or, faint (true), where one goes next. A phone's block is all
 * chips there, so it hangs in the row of marks over the block, beside them (course.tsx `RowMarks`).
 */
export function overStanding(course: Pick<CourseView, "foes" | "blocks">, covered: ReadonlySet<number>, will: readonly Told[] = []): ReadonlyMap<number, OverIt> {
  const over = thingsOn(course, covered, [], will).filter((t) => t.from === "hangs" && !covered.has(t.block) && course.blocks[t.block]!.stands !== null);
  return new Map([...over.filter((t) => t.faint === true), ...over.filter((t) => t.faint !== true)].map((t) => [t.block, { thing: t.thing, faint: t.faint === true }]));
}
/** What is over a standing thing, and whether it only comes there. */
export type OverIt = { readonly thing: FoeThing; readonly faint: boolean };
/** A cell of one's model in a row of marks. */
const markCell = (thing: FoeThing, c: Pick<CourseBox, "block">): number => (thing === "man" ? (MAN_MARK * c.block) / foeThing(thing).h : CRAWLER * c.block);
/** How wide one stands in a row of marks. */
export const overWidth = (over: OverIt, c: Pick<CourseBox, "block">): number => foeThing(over.thing).w * markCell(over.thing, c);
/** A Crawler or a Hall Miner in a row of marks. */
export function OverMark(props: OverIt & { readonly at: number; readonly c: Pick<CourseBox, "block"> }) {
  const d = foeThing(props.thing), cell = markCell(props.thing, props.c);
  return <span data-foe-thing={props.thing} data-over={props.at} aria-hidden="true" style={{ display: "block", flex: "none", lineHeight: 0, width: d.w * cell, height: d.h * cell, ...(props.faint ? { opacity: FAINT } : {}) }} dangerouslySetInnerHTML={{ __html: d.svg }} />;
}

/**
 * Every thing of the foes' on the course now. `covered`: the blocks a laid card lies over. `signs`: what the foes have
 * done so far in the turn being replayed. `will`: what they will do.
 */
export function thingsOn(course: Pick<CourseView, "foes" | "blocks">, covered: ReadonlySet<number>, signs: readonly FoeSign[], will: readonly Told[] = []): readonly Thing[] {
  const has = (at: number | undefined): at is number => at !== undefined && at < course.blocks.length;
  // What lies or stands on a block fills its cell: a thing over it stands on the cell's top, and on the block's own where nothing does.
  const high = (at: number): boolean => covered.has(at) || course.blocks[at]!.stands !== null;
  const done = (uid: number, kind: FoeSign["kind"]): boolean => signs.some((s) => s.foe === uid && s.kind === kind);
  const own = course.foes.flatMap((f): Thing[] => {
    // A Great Digger that goes under as the turn is replayed cracks its block then.
    const cracks = signs.findLast((s) => s.foe === f.uid && s.kind === "cracks")?.on;
    const at = isDigger(f.ask) && cracks !== undefined && "block" in cracks ? cracks.block : f.at;
    if (!has(at)) return [];
    const key = `${f.ask}-${f.uid}`;
    switch (f.ask) {
      case "hound": {
        // It looks over what is there from behind it, and comes down over it with its teeth.
        const bites = done(f.uid, "bite");
        // 2026-12-23, as asked: "the player must see BEFORE the blow that the Hound goes in after the Miner". Its head comes out of his hole.
        if (isUnder(f)) return [{ key, thing: bites ? "hound-bites" : "hound", block: at, layer: "front", x: bites ? .5 : .66, y: 0, from: "cell", foot: "floor", cell: bites ? CELL : UNDER.head, over: true }];
        const where = high(at) ? ({ from: "cell", y: bites ? .43 : .27 } as const) : ({ from: "face", y: bites ? .3 : .15 } as const);
        return [{ key, thing: bites ? "hound-bites" : "hound", block: at, layer: bites ? "front" : "behind", x: bites ? .66 : .74, ...where, ...(bites ? { over: true } : {}) }];
      }
      case "crawler": {
        const on = (block: number) => ({ thing: "crawler", layer: "front", block, from: "hangs", x: .66, y: 0, cell: CRAWLER, over: true }) as const;
        return [{ key, ...on(at) }, ...(has(f.next) && f.next !== at ? [{ key: `${key}-next`, ...on(f.next), faint: true } as const] : [])];
      }
      // The crack it comes up through, gone once it is up: the stone it leaves lies there. It is at the foot of the block, clear of the numbers of
      // what stands there. Regression (a stranger's round, 2026-12-23): it lay over the wall's health.
      case "delver": case "delver2":
        return done(f.uid, "bursts") || done(f.uid, "erupts") ? [] : [{ key, thing: "crack", block: at, layer: "front", from: "face", x: .5, y: .98, ...(cracks === undefined ? {} : { opens: true }) }];
      // It is out of the block once it has struck. Under a wall it comes out of the hole at the wall's foot, on her side of it.
      case "household": {
        const out = done(f.uid, "pick");
        if (!isUnder(f)) return out ? [] : [{ key, thing: "pick", block: at, layer: "front", from: "face", x: .4, y: .2 }];
        const hole = { block: at, layer: "front", from: "cell", y: 0, foot: "floor", over: true } as const;
        return [{ ...hole, key: `${key}-hole`, thing: "hole", x: .5, cell: UNDER.hole }, ...(out ? [] : [{ ...hole, key, thing: "pick-under", x: .22, cell: UNDER.pick } as const])];
      }
      // The slab his staff has cracked, until his blow is up through it; then the one he cracks for the next, as his staff comes down.
      case "stowe": {
        const sets = signs.findLast((s) => s.foe === f.uid && s.kind === "sets")?.on, block = sets !== undefined && "block" in sets ? sets.block : done(f.uid, "heaves") || done(f.uid, "holds") ? undefined : at;
        return has(block) ? [{ key: `${key}-${block}`, thing: "slab", block, layer: "front", from: "face", x: .5, y: .66, opens: true }] : [];
      }
      default:
        return [];
    }
  });
  const cut = cutStones(course);
  // 2026-12-23, as asked: "It must be SEEN on turn three that a card on a step breaks it". The halves lie there from the moment a card is held over it.
  const broken = (block: number): boolean => will.some((s) => s.kind === "breaks" && "block" in s.on && s.on.block === block);
  const stones = stonesNow(course, signs).map(({ from, at: block, falls }): Thing => ({ key: `stone-${from}`, thing: !cut ? "stone" : broken(block) ? "step-broken" : "step", block, layer: "front", x: .46, y: .27, from: "face", ...(falls === undefined ? {} : { falls }) }));
  // 2026-12-23, as asked: "his mark stands on the block he will take" before Work, faint; then he climbs down onto it, stands there with his pick, and goes when he is felled.
  const man = (uid: number, block: number) => ({ key: `man-${uid}`, thing: "man", block, layer: "front", from: "hangs", y: 0, over: true, ...(high(block) ? { x: .74, tall: MAN } : { x: .55, ...MAN_BARE }) }) as const;
  const men = [...menOn(course, signs)].filter(([, m]) => has(m.block)).map(([uid, m]): Thing => ({ ...man(uid, m.block), ...(m.came ? { falls: true } : {}), ...(m.gone ? { goes: true } : {}) }));
  const next = will.flatMap((s): Thing[] => (s.kind === "steps" && "block" in s.on && has(s.on.block) ? [{ ...man(s.foe, s.on.block), key: `man-${s.foe}-next`, faint: true }] : []));
  return [...own, ...stones, ...men, ...next];
}

/** Whether the stones on the course are the Mason's, cut for his stair: nobody else leaves any in his room. */
export const cutStones = (course: Pick<CourseView, "foes">): boolean => course.foes.some((f) => f.ask === "maren");

/** One mark of the turn to come (signs.tsx `Sign`). */
type Told = { readonly foe: number; readonly kind: string; readonly on: FoeSign["on"] };

/** The stones on the course now: each by the block it lay on first (a second one there apart), where it is, and whether it came down in the turn being replayed. */
function stonesNow(course: Pick<CourseView, "blocks">, signs: readonly FoeSign[]): readonly { readonly from: string; at: number; readonly falls?: true }[] {
  const stones: { readonly from: string; at: number; readonly falls?: true }[] = course.blocks.flatMap((b) => (b.stone === true ? [{ from: String(b.at), at: b.at }] : []));
  signs.forEach(({ kind, on }, k) => {
    if (!("block" in on)) return;
    const i = stones.findIndex((s) => s.at === on.block);
    if (kind === "stone") stones.push({ from: `${on.block}-${k}`, at: on.block, falls: true });
    else if (i < 0) return;
    else if (kind === "pushes") stones[i]!.at++;
    else if (kind === "breaks" || kind === "throws" || kind === "treads") stones.splice(i, 1);
  });
  return stones;
}

/** What the foes have done so far to her things and her blocks: how far the Mason has pushed each thing, what is taken or eaten or stuck in one of them, what is thrown down, and the blocks carried off. */
export type DoneTo = { readonly pushed: ReadonlyMap<number, number>; readonly gone: ReadonlySet<number>; readonly thrown: ReadonlySet<number>; readonly blocks: ReadonlySet<number>; /** What a rock rolls into: it jolts as the rock gets there. */ readonly rolledAt: ReadonlySet<number>; /** What a Root Gnawer has brought down. */ readonly gnawn: ReadonlySet<number>; /** The blocks frozen for her next turn. */ readonly frozen: ReadonlySet<number>; /** Her walls a blow has landed on, each cracked or down. */ readonly walls: WallsHit; /** How often each of her walls has hit a foe. */ readonly threw: Readonly<Record<number, number>>; /** How many blocks each thing that rolls has gone, and whether it is off the end (Runaway Cart). */ readonly rolls: ReadonlyMap<number, { readonly by: number; readonly off: boolean }>; /** Her lights in a foe's hands, by uid, and whose. */ readonly lights: ReadonlyMap<number, number> };

export function doneTo(signs: readonly FoeSign[], walls: WallsHit = {}, threw: DoneTo["threw"] = {}, rolls: DoneTo["rolls"] = new Map()): DoneTo {
  const pushed = new Map<number, number>([...rolls].map(([uid, r]) => [uid, r.by])), gone = new Set<number>(), thrown = new Set<number>(), blocks = new Set<number>(), rolledAt = new Set<number>(), gnawn = new Set<number>(), frozen = new Set<number>(), lights = new Map<number, number>();
  for (const { foe, kind, on } of signs) {
    if (kind === "pushes" && "card" in on) pushed.set(on.card, (pushed.get(on.card) ?? 0) + 1);
    if (kind === "throws" && "card" in on) thrown.add(on.card);
    if (kind === "gnaws" && "card" in on) gnawn.add(on.card);
    if (kind === "frost" && "block" in on) frozen.add(on.block);
    if (kind === "rolls" && "card" in on) rolledAt.add(on.card);
    if (kind !== "takes" && kind !== "eats" && kind !== "sticks") continue;
    if ("card" in on) gone.add(on.card);
    if ("light" in on) lights.set(on.light, foe);
    if ("block" in on) blocks.add(on.block);
  }
  return { pushed, gone, thrown, blocks, rolledAt, gnawn, frozen, walls, threw, rolls, lights };
}

/** Two names for one motion, so that a wall that hits again heaves again. */
const HEAVES_CSS = [0, 1].map((k) => `@keyframes delve-heaves-${k}{30%{transform:translate(7%,-9%) rotate(4deg);filter:brightness(1.5)}}`).join("");
/** A wall as the `n`th stone of the turn leaves it for a foe, toward the foes and back. */
const heaves = (n: number): CSSProperties => ({ animation: `delve-heaves-${n % 2} calc(var(--t-fast) * 2) ease-out` });

/** How a crack opens. The King's opens as her turn starts, when nothing else on the course moves. */
const OPENS_CSS = "@keyframes delve-opens{0%{opacity:0;transform:scaleX(.1)}30%{opacity:1}}";

/** A light on its way to who takes it: up off its place, over in a bow, and down into what he keeps it in. */
const CARRIED_CSS = "@keyframes delve-carried{0%{transform:none;opacity:1;animation-timing-function:ease-out}22%{transform:translate(0,-20%) scale(1.08);animation-timing-function:ease-in}62%{transform:translate(calc(var(--to-x)*.55),calc(var(--to-y)*.8 - 46px)) scale(.75);animation-timing-function:linear}99%{transform:translate(var(--to-x),var(--to-y)) scale(.34);opacity:1}}";
/** A Shield-bearer's shield from his arm to the blocks, down behind them with a knock (blow-sounds.ts), and back on it, where it stays until his arm has it (foe-looks.ts). */
const SET_CSS = "@keyframes delve-set{0%{transform:var(--arm);animation-timing-function:ease-out}62%{transform:translate(0,-22%)}78%{transform:translate(0,-22%);animation-timing-function:ease-in}}@keyframes delve-unset{0%{transform:none}100%{transform:var(--arm)}}";

/** How a thing or a block goes as it is pushed along, thrown down or carried off, over the shell's own time for a small move; at once with motion off. */
export const MOVED_CSS = `@keyframes delve-moved{from{transform:none}}@keyframes delve-off{from{transform:none;opacity:1}75%{opacity:1}}@keyframes delve-gone{from{opacity:1}}@keyframes delve-thrown{from{transform:none;opacity:1}55%{opacity:1}}@keyframes delve-falls{from{transform:translateY(-130%)}}@keyframes delve-ore{from{transform:none;opacity:1}70%{opacity:1}}${HEAVES_CSS}@keyframes delve-jolts{0%{transform:translate(10px,-6px);filter:brightness(2.2)}45%{transform:translate(-5px,2px)}}${OPENS_CSS}@keyframes delve-gnawn{0%{transform:none;opacity:1}14%{transform:rotate(-7deg)}28%{transform:rotate(6deg)}42%{transform:rotate(-5deg)}85%{opacity:1}}@keyframes delve-creeps{from{clip-path:inset(-20% -20% -20% 100%)}}@keyframes delve-loose{from{transform:translate(0,-90%) scale(.6)}}${CARRIED_CSS}${SET_CSS}`;
// Over the blocks it goes onto: those come after its own on the page, and a wall the Mason pushed went behind the next stone (2026-12-22, seen on the page).
export const movedBy = (px: number): CSSProperties => (px === 0 ? {} : { transform: `translateX(${px}px)`, animation: "delve-moved var(--t-slow) ease-in-out", zIndex: 1 });
export const GONE: CSSProperties = { opacity: 0, animation: "delve-gone var(--t-slow) ease-in" };
/** Off its block to the right and down, the way the Mason's push and a thrown thing both go. */
const THROWN: CSSProperties = { opacity: 0, transform: "translate(72%, 120%) rotate(24deg)", animation: "delve-thrown var(--t-slow) ease-in" };
/** Frost as it creeps over a block from the foes' side, where the Thaw's breath comes from. It stays until her next turn has it for its own. */
export const CREEPS: CSSProperties = { clipPath: "inset(-20%)", animation: "delve-creeps var(--t-slow) ease-out" };
/** Over backwards and off the course toward the foes, as a Hall Miner goes who is felled on it. */
const OVER: CSSProperties = { opacity: 0, transformOrigin: "50% 100%", transform: "translate(45%, -120%) rotate(70deg)", animation: "delve-thrown var(--t-slow) ease-out" };
/** Shaken, and down in a heap where it stood. */
const GNAWN: CSSProperties = { opacity: 0, transformOrigin: "50% 100%", transform: "rotate(16deg) scaleY(.16)", animation: "delve-gnawn var(--t-slow) ease-in" };
/** A wall as a rock rolls into it. */
const JOLTED: CSSProperties = { animation: "delve-jolts var(--t-slow) ease-out" };
/**
 * The ground over a Great Digger, as a card is held over the block he comes up through (2026-12-23, as asked: "the ground
 * moving under what stands on it as a card is held over that block"): it shakes, with what lies there.
 */
export const STIRS: CSSProperties = { animation: "delve-stirs 260ms linear infinite" };
export const STIRS_CSS = "@keyframes delve-stirs{0%,100%{transform:none}22%{transform:translate(-2px,1px)}48%{transform:translate(2px,-2px)}74%{transform:translate(-1px,-2px)}}[data-cracked]:hover{animation:delve-stirs 260ms linear infinite}";
/** Ore a Digger has dug, on its way out of the seam to the foes' side (2026-12-22, the coordinator: "a thing the player sees leave"). */
export const LEAVES: CSSProperties = { opacity: 0, transform: "translate(180%, -260%) scale(.7)", animation: "delve-ore var(--t-slow) ease-out" };
/** What the foes have done so far to one thing of hers, `step` px from block to block; null while it stands as it was. */
export const goesBy = (done: DoneTo, uid: number, step: number): CSSProperties | null =>
  done.rolls.get(uid)?.off === true ? { ...movedBy(done.rolls.get(uid)!.by * step), opacity: 0, animation: "delve-off var(--t-slow) 160ms ease-in both" } : done.thrown.has(uid) ? THROWN : done.gnawn.has(uid) ? GNAWN : done.gone.has(uid) ? GONE : done.pushed.has(uid) ? movedBy(done.pushed.get(uid)! * step) : done.rolledAt.has(uid) ? JOLTED : null;

/** Where the stones a foe's blow leaves in a wall come from and where they sit, in hundredths of its block, and their size. */
const JAMS = [[96, 22, 60, 38, 13], [104, 50, 70, 58, 16], [92, 70, 50, 76, 12], [108, 36, 34, 24, 10]] as const;
const JAMS_CSS = [0, 1].map((k) => `@keyframes delve-jams-${k}{16%{transform:translateX(-7%) scale(.86,1.1);filter:brightness(1.7)}46%{transform:translateX(2%) scale(1.07,1.03)}}@keyframes delve-lodges-${k}{from{opacity:1;transform:translate(var(--fx),var(--fy)) rotate(80deg)}40%{opacity:1;transform:none}100%{opacity:0;transform:none}}`).join("");
/**
 * A wall that a blow makes no hole in (Is That All?, 2026-12-24; its picture: "the stones only jammed tighter by its
 * skull"): it is squeezed short and tall, what the blow brought is lodged in it, and it stands there as sound as it was.
 */
function Jammed(props: { readonly again: boolean; readonly children: ReactNode }) {
  const k = props.again ? 1 : 0;
  return (
    <div data-wall-struck="jams" style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", animation: `delve-jams-${k} var(--t-slow) ease-out` }}>
      {props.children}
      <style>{JAMS_CSS}</style>
      {JAMS.map(([fx, fy, x, y, size], i) => (
        <span key={`${k}:${i}`} aria-hidden="true" style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: `${size}%`, aspectRatio: "1", background: i % 2 === 0 ? INK.stone : INK.slateLight, boxShadow: `inset 0 0 0 2px ${INK.coal}`, opacity: 0, pointerEvents: "none", "--fx": `${((fx - x) * 100) / size}%`, "--fy": `${((fy - y) * 100) / size}%`, animation: `delve-lodges-${k} calc(var(--t-slow) * 1.8) ease-in` } as CSSProperties} />
      ))}
    </div>
  );
}

/** Where a foe who takes her lights has what he keeps them in as one comes, from whose feet, in his own heights: the Lamp-thief's open sack, for he goes home as he takes it; the Lamp-eater's mouth, which is at her by then, for it leaps as it eats. */
const KEEPS_LIGHTS: Readonly<Record<string, { readonly from: "him" | "her"; readonly x: number; readonly y: number }>> = { thief: { from: "him", x: .1, y: -.56 }, hungry: { from: "her", x: .75, y: -.36 } };
/**
 * A light of hers from `r` to the foe who takes it. Regression (the second half played through, 2026-12-24): it faded where
 * it stood, with the thief home again across the room, and nothing said that he had it.
 */
export function carriedTo(foe: number, r: Rect, course: Pick<CourseView, "foes">, l: FightLayout): CSSProperties {
  const figure = (id: string) => l.figures.find((f) => f.id === id);
  const { from, x, y } = KEEPS_LIGHTS[course.foes.find((f) => f.uid === foe)?.ask ?? ""] ?? { from: "him", x: 0, y: -.5 };
  const his = figure(foeFigure(foe)), feet = (from === "her" ? figure(HERO) : his)?.feet;
  if (his === undefined || feet === undefined) return GONE;
  const to = { "--to-x": `${Math.round(feet.x + x*his.height - r.x - r.w/2)}px`, "--to-y": `${Math.round(feet.y + y*his.height - r.y - r.h/2)}px` };
  return { ...to, opacity: 0, animation: "delve-carried var(--t-slow) linear", zIndex: 6 } as CSSProperties;
}

/** Where a blow has split a wall, over its three courses of stone. */
const SPLIT = "M52 6L43 24L55 36L38 55L50 68L41 92M55 36L70 45M38 55L22 62";
/**
 * A wall as the foes' blows leave it (2026-12-22, as asked: "What he does to a wall must be seen on the wall (it cracks or
 * falls there), not only read"): it jolts and splits as one lands, and goes down in a heap where it stood as one breaks
 * it. Inside what its block does (`goesBy`), so a wall the Mason has pushed is struck where it stands now. Before that, in
 * her own Work, it heaves for each foe it hits (`threw`: how often so far).
 */
export function WallStruck(props: { readonly how: WallHow | undefined; readonly threw?: number | undefined; readonly children: ReactNode }) {
  const { how, threw = 0, children } = props;
  if (how === "jams" || how === "jams again") return <Jammed again={how === "jams again"}>{children}</Jammed>;
  if (how === undefined) return threw === 0 ? children : <div data-wall-hits={threw} style={{ position: "absolute", inset: 0, ...heaves(threw) }}>{children}</div>;
  return (
    <div data-wall-struck={how} style={{ position: "absolute", inset: 0, ...(how === "falls" ? GNAWN : JOLTED) }}>
      {children}
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: "72%", pointerEvents: "none" }}>
        <path d={SPLIT} fill="none" stroke={INK.coal} strokeWidth={5} strokeLinejoin="bevel" />
        <path d={SPLIT} fill="none" stroke={INK.hit} strokeWidth={1.6} strokeLinejoin="bevel" />
      </svg>
    </div>
  );
}

/** The blocks a Shield-bearer's shield is over, from where the turn found it to where he has set it; null while he has it down, and for any other foe. */
export function shieldAt(f: CourseView["foes"][number], signs: readonly FoeSign[]): { readonly from: number; readonly to: number } | null {
  if (f.ask !== "bearer") return null;
  const did = signs.findLast((s) => s.foe === f.uid && (s.kind === "turns" || s.kind === "lowers")), on = did?.on;
  if (did?.kind === "lowers") return null;
  if (on !== undefined && "block" in on) return { from: on.block, to: on.to ?? on.block };
  return f.from === undefined || f.to === undefined ? null : { from: f.from, to: f.to };
}

/** How the shield goes to the half its bearer turns it to, and its shade (signs.tsx) with it. */
export const SLIDES = "left var(--t-slow) ease-in-out, width var(--t-slow) ease-in-out";

/** The blocks he takes his shield up from, while it is on its way back to him; null where it is not. */
function shieldOff(f: CourseView["foes"][number], signs: readonly FoeSign[], carries: number | undefined): { readonly from: number; readonly to: number } | null {
  return f.ask === "bearer" && f.uid === carries && f.from !== undefined && f.to !== undefined && shieldAt(f, signs) === null ? { from: f.from, to: f.to } : null;
}
/** The shield on his arm (skin/cast.ts), its middle from his feet and its size, in his own heights. */
const ARM = { x: -.32, y: -.37, w: .3, h: .45 } as const;

/** The shield behind the blocks it covers, its rim out past them on every side. */
function Shield(props: { /** He sets it down now, or takes it up again: from his arm, and back on it. */ readonly goes: { readonly how: "set" | "unset"; readonly who: number } | null; readonly from: number; readonly to: number; /** How many cards it has stopped in the Work being replayed: it jolts at each. */ readonly stopped: number; readonly l: FightLayout }) {
  const c = props.l.course, cell = c.block * CELL, out = Math.min(c.gap * 1.6, 5 * cell);
  const r = cellAt(c, props.from, props.to - props.from + 1);
  const box = { x: r.x - out, y: r.y - out * 1.2, w: r.w + 2 * out, h: r.h + 2.2 * out };
  // He sets it down on his way home from his blow, so from halfway between her and his place; he takes it up again as he comes back to his own.
  const his = props.goes === null ? undefined : props.l.figures.find((f) => f.id === foeFigure(props.goes!.who)), hers = props.l.figures.find((f) => f.id === HERO);
  const he = his === undefined || hers === undefined || props.goes!.how === "unset" ? his : { ...his, feet: { x: (his.feet.x + hers.feet.x) / 2, y: his.feet.y } };
  // Regression (the second half played through, 2026-12-24): it stood over three blocks from one picture to the next.
  const arm = props.goes === null || he === undefined ? null : `translate(${Math.round(he.feet.x + ARM.x*he.height - box.x - box.w/2)}px,${Math.round(he.feet.y + ARM.y*he.height - box.y - box.h/2)}px) scale(${(ARM.w*he.height/box.w).toFixed(3)},${(ARM.h*he.height/box.h).toFixed(3)})`;
  const moves = arm === null ? {} : { "--arm": arm, animation: `delve-${props.goes!.how} var(--t-slow) ease-in-out${props.goes!.how === "unset" ? " forwards" : ""}` };
  return <span aria-hidden="true" data-foe-thing="shield" data-over={`${props.from}-${props.to}`} style={{ ...place(box), display: "block", lineHeight: 0, pointerEvents: "none", transition: SLIDES, ...moves, ...(props.stopped > 0 && props.goes === null ? { animation: "delve-jolts var(--t-slow) ease-out" } : {}) }} dangerouslySetInnerHTML={{ __html: shield(`${Math.round(box.w / cell)}x${Math.round(box.h / cell)}`).svg }} />;
}

/** Where the box hangs on a Toll-taker (skin/cast.ts), in his figure's box. */
const boxOn = (r: Rect): Rect => ({ x: r.x+r.w*.4, y: r.y+r.h*.56, w: r.w*.4, h: r.h*.28 });
/** The tags of the cards in the box, as his figure has them. */
const TAGS = [INK.azure, INK.scarf, INK.crown, INK.moss];

/** The foes that hold her cards until they fall. */
export const HOLDS_CARDS: ReadonlySet<string> = new Set(["toll", "stone"]);
/**
 * The place of what a foe holds her cards in, a Toll-taker's box and a Risen Stone, which they fly into and out of
 * (beats.tsx). It stays where the foe fell: what was in it lies loose there, until each card is in her hand again.
 */
export function HeldCards(props: { readonly at: readonly { readonly uid: number; readonly r: Rect }[]; readonly done: readonly FoeSign[]; readonly hand: ReadonlySet<number> }) {
  const stood = useRef(new Map<number, Rect>());
  for (const { uid, r } of props.at) stood.current.set(uid, boxOn(r));
  return [...stood.current].map(([uid, r]) => {
    const loose = props.done.filter((s) => s.foe === uid && s.kind === "gives" && "card" in s.on && !props.hand.has(s.on.card)).length, w = r.w*.4;
    return (
      <span key={uid} data-zone={ZONE.box(uid)} aria-hidden="true" style={{ ...place(r), pointerEvents: "none" }}>
        {Array.from({ length: loose }, (_, i) => {
          const off = i-(loose-1)/2;
          return <span key={i} data-loose="" style={{ position: "absolute", left: (r.w-w)/2, top: r.h*.55, width: w, height: w*1.45, background: INK.paper, boxShadow: `inset 0 0 0 ${w*.08}px ${INK.slateLight}`, transform: `translate(${off*w*1.12}px, ${(i%2)*w*.3}px) rotate(${off*13}deg)`, animation: "delve-loose var(--t-slow) ease-out" }}><span style={{ position: "absolute", inset: "24% 22% 38%", background: TAGS[i%TAGS.length] }} /></span>;
        })}
      </span>
    );
  });
}

type OnBlocks = { readonly course: Pick<CourseView, "foes" | "blocks">; readonly covered: ReadonlySet<number>; readonly l: FightLayout };
function boxOf(t: Thing, { course, covered, l }: OnBlocks): Rect {
  const c = l.course, d = foeThing(t.thing), chips = t.from === "hangs" && !covered.has(t.block) && course.blocks[t.block]!.stands !== null;
  const cell = Math.min(t.tall === undefined ? c.block * (t.cell ?? CELL) : (t.tall * c.cell) / d.h, chips ? (c.cell - CHIPS_H) / d.h : Infinity);
  const r = t.from === "face" ? blockAt(c, t.block) : cellAt(c, t.block);
  const down = t.foot === "floor" ? FLOOR[isPhone(l) ? "phone" : "desk"] : t.foot, foot = down !== undefined ? down * c.cell - d.y * cell : t.from === "hangs" ? hangsAt(c, d.h * cell, chips) - d.y * cell : t.y * c.block;
  return { x: r.x + t.x * c.block - d.x * cell, y: r.y + foot - (d.h - d.y) * cell, w: d.w * cell, h: d.h * cell };
}
/**
 * How far what stands in a block rises over its cell: the block answers for all of it. Regression (every sign held by a finger,
 * 2026-12-23): the head of a Miner's pick stands over its block, and answered a finger near it and no mouse.
 */
export const riseOver = (at: number, signs: readonly FoeSign[], on: OnBlocks): number => Math.max(0, ...thingsOn(on.course, on.covered, signs).flatMap((t) => (t.block === at && t.from === "face" && t.layer === "front" ? [cellAt(on.l.course, at).y - boxOf(t, on).y] : [])));

/** The things of one layer: behind the blocks and what lies on them, or in front of the blocks and under the cards. */
export function FoeThings(props: { readonly layer: Layer; readonly course: CourseView; readonly covered: ReadonlySet<number>; readonly signs: readonly FoeSign[]; readonly will?: readonly Told[]; /** The foe something is on its way to (shape.tsx `carries`). */ readonly carries?: number | undefined; /** The blocks whose ground shakes (`STIRS`). */ readonly stirs?: ReadonlySet<number>; readonly l: FightLayout; /** The blocks whose Crawler or Hall Miner is in their row of marks (`overStanding`). */ readonly inRow?: ReadonlyMap<number, OverIt> }) {
  return (
    <>
      {props.layer === "front" && props.course.foes.some((f) => f.ask === "stowe") && <style>{OPENS_CSS}</style>}
      {props.layer === "behind" && props.course.foes.map((f) => {
          const at = shieldAt(f, props.signs), stopped = props.signs.filter((s) => s.foe === f.uid && s.kind === "stops").length;
          const sets = at !== null && f.from === undefined, off = shieldOff(f, props.signs, props.carries), on = at ?? off;
          return on === null ? null : <Shield key={`shield-${f.uid}-${stopped}`} {...on} goes={sets ? { how: "set", who: f.uid } : off !== null ? { how: "unset", who: f.uid } : null} stopped={stopped} l={props.l} />;
        })}
      {thingsOn(props.course, props.covered, props.signs, props.will)
        .filter((t) => t.layer === props.layer && !(t.from === "hangs" && props.inRow?.has(t.block) === true))
        .map((t) => {
          const d = foeThing(t.thing), box = boxOf(t, props);
          return <span key={t.key} aria-hidden="true" data-foe-thing={t.thing} data-over={t.block} style={{ ...place(box), display: "block", lineHeight: 0, pointerEvents: "none", ...(t.over === true ? { zIndex: t.thing === "man" ? 4 : 3 } : {}), ...(t.faint === true ? { opacity: t.thing === "man" ? MAN_COMES : FAINT } : {}), ...(t.goes === true ? OVER : {}), ...(t.falls === true ? { animation: "delve-falls var(--t-base) ease-in" } : {}), ...(t.opens === true ? { transformOrigin: "50% 70%", animation: "delve-opens var(--t-slow) ease-out backwards", animationDelay: `calc(var(--t-slow) * ${t.thing === "slab" ? 1.4 : 2})` } : {}), ...(t.thing === "stone" ? { transition: "left var(--t-slow) ease-in-out" } : {}), ...(t.thing === "crack" && props.stirs?.has(t.block) === true ? STIRS : {}) }} dangerouslySetInnerHTML={{ __html: d.svg }} />;
        })}
    </>
  );
}
