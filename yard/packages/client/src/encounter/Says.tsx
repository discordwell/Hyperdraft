// A fight's odd rule (fights.md section 2, rule 2): its line stands large and whole on a slip under the case's file as the
// fight begins, for as long as nobody has done anything. With the first press the slip goes back into the file and leaves a
// tab of itself out at the file's end, a small thing of the place with its number (RuleSign.tsx); that press does all it was
// meant for. All of it is the case's own data (mechanics case/rooms/rule.ts `Says`), so the numbers in it are the rule's.

import type { EndTurnPlan } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { EncounterModel } from "./model.ts";
import { Fact } from "../run/parts.tsx";
import { RELICS_LINE, STEP_LINE } from "../run/hub/notes.ts";
import { demoOwed, slipFirst } from "../run/hub/teaching.ts";
import { overThePage } from "../shared/ui/Beside.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { ofTheCorner } from "../shared/ui/Corner.tsx";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { pageOfCase } from "../shared/wiki/pages.ts";
import { paced } from "../shared/app/pace.ts";
import { behindPictures } from "../shared/app/store.ts";
import { PAYS, SLIP, lettersIn, slipTall } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { bottom, overlaps } from "../shared/layout/screens.ts";
import { nameSize, namesAt } from "./Standers.tsx";
import { sizesDown, useTextPx } from "../shared/theme/text.ts";
import { faceUpAt } from "./FaceUp.tsx";
import { NO_PRESS } from "./hook.ts";
import { drawnAt, faceBox, speakerHead } from "./LineBubble.tsx";
import { TUNE_TALL, tuneBox, tuneEnd } from "./Tune.tsx";
import { PaysList } from "./PaysList.tsx";
import { RuleSign, SignHead, moreWords, ruleWords, signWords } from "./RuleSign.tsx";
import { TellerHead, tellerWords } from "./telling.tsx";
import { habitsAt, payRect, rowsAt, waysAt } from "./ways.ts";
import { fileDrawn } from "./WayChips.tsx";
import { useLaid } from "./laid.ts";

const viewOf = (m: EncounterModel) => m.enc.mech?.["case"] as CaseView | undefined;
const saysOf = (m: EncounterModel) => viewOf(m)?.says ?? null;

/** Where the slip lies, once out: under the file or, where that is over somebody's face, beside it; in the page's pixels from the file's corner. */
type Lies = { readonly beside: boolean; readonly x: number; readonly y: number; readonly w: number; /** How much of it is blank over its words. */ readonly top: number };
/** The same with how large its words are. */
type Slip = Lies & { readonly size: number };

/** How much more a sign on the slip's words costs than a head under it, and how much less the calling card of one who owes him one: that lies under the slip whole (Favors.tsx), and is there again at the first press. */
const SIGNS_COST = 60, OWED_COST = 0.2;

/** What its words keep under a sign that stands on its blank head, in parts of its letters' size. */
const UNDER_SIGN = 0.3;

/** How much of a phone's slip hangs from the file at the least: the file may be short there, and it comes out right of his health. */
const PHONE_HANGS = 24;

/** The most rows a phone's slip has where it stands narrow between two heads, and how few letters a row holds there at the least. */
const NARROW = { rows: 8, letters: 13 } as const;

/** How wide the slip is with that many letters in a row, in parts of their size. */
const widthOf = (letters: number): number => (letters + SLIP.spare) * SLIP.wide + 2 * SLIP.side;

/** The least it is wide with its words in no more than so many rows, and none of them cut. */
const widthIn = (words: string, rows: number): number => widthOf(lettersIn(words, rows));

/**
 * The slip with its words at the first of `sizes`, the largest first, at which it lies on nobody's signs and none of `names`,
 * and ends over his health; at the last where there is none. On a phone where it would lie over a face even so, a step or two
 * smaller where that frees the face, or the signs.
 */
export function slipAt(m: EncounterModel, ways: readonly Rect[], words: string, sizes: readonly number[], file: { readonly w: number; readonly h: number }, top: number, names: readonly Rect[] = []): Slip {
  const set = (size: number) => {
    const { clear, free, ...lies } = liesAt(m, ways, words, size, file, top, names);
    const at: Slip = { ...lies, size };
    const off = clear && bottom(slipRect(m, at, words)) <= m.layout.playerPlate.y;
    return { at, clear: off, free: off && free };
  };
  const all = sizes.map(set);
  if (all.length === 0) throw new Error("a slip has no size to be set at");
  const best = all.find((s) => s.clear) ?? all.at(-1)!;
  if (best.free || m.layout.phone !== true) return best.at;
  const less = sizesDown(SLIP.least, sizes.at(-1)!).slice(1).map(set);
  return (less.find((s) => s.free) ?? (best.clear ? best : (less.find((s) => s.clear) ?? best))).at;
}

/** The whole of the slip on the page. */
export const slipRect = (m: EncounterModel, at: Slip, words: string): Rect => ({ x: m.layout.band.x + at.x, y: m.layout.band.y + at.y, w: at.w, h: slipTall(words, at.w, at.size, at.top) });

/**
 * Everything of ours that would lie on the slip, whatever the room and however many are in it: his health, what the band plays, every man's own row of chips and his bar, the Habits in play, what the case
 * pays and the buttons, and `names`, those told at somebody's feet; `file`: the case's file as it is drawn. Who comes in and what the room does (`ways`) are asked
 * apart: they may stand on the slip's blank head. One law for every room.
 */
export function oursAt(m: EncounterModel, names: readonly Rect[] = [], file?: Rect): Rect[] {
  const { layout: l } = m;
  const phone = l.phone === true, pay = payRect(m), tune = phone ? tuneEnd(m) : 0;
  return [
    ...rowsAt(m, file),
    ...(l.health === undefined ? [] : [l.health]),
    ...(tune === 0 ? [] : [{ x: l.backdrop.x, y: l.stage.y, w: tune, h: TUNE_TALL }]),
    ...(l.favorsHead === null ? [] : [l.favorsHead]),
    ...l.enemyPlates,
    l.playerPlate,
    // Of the Habits a phone tells the count there, or their names; and on a desk they hang right under the file: once it is
    // out again in mid case they lay on its first words (2026-12-24).
    ...(phone ? (m.pv.habits.length === 0 ? [] : [l.inPlay]) : habitsAt(m)),
    ...(pay === null ? [] : [pay]),
    ...(phone ? [l.runBar] : []),
    ...names,
  ];
}

/** What the reckoning itself may be out by, in square pixels. */
const HAIR = 0.01;

/** The narrowest slip under the file that comes over nobody's face, nobody's signs (`ways`: those of who is not here yet) and no card on the table; else one beside it, as tall as the file, else one further along its foot; where none is clear, the one that covers least of them. */
function liesAt(m: EncounterModel, ways: readonly Rect[], words: string, size: number, file: { readonly w: number; readonly h: number }, top: number, names: readonly Rect[]): Lies & { /** Off all signs. */ readonly clear: boolean; /** And off everybody's face. */ readonly free: boolean } {
  const { u, band, backdrop, augie, runBar } = m.layout;
  const phone = m.layout.phone === true;
  const stands = (feet: { readonly x: number }, up: number, h: number): Rect => faceBox(feet.x, up, h);
  const him = speakerHead(m, { who: { by: "augie" } });
  const faces = [
    // Standing, whatever he does this moment: the slip stays where it came out.
    stands(augie.feet, augie.feet.y - augie.height, augie.height),
    ...(him === null ? [] : [faceBox(him.x, him.top, him.h)]),
    ...m.extras.map((e) => stands(e.feet, e.box.y, e.box.h)),
    ...m.layout.enemyFeet.map((f, i) => stands(f, m.layout.floor - m.layout.enemyDrawn[i]!, m.layout.enemyDrawn[i]!)),
    ...[tuneBox(m)].filter((r) => r !== null),
    ...faceUpAt(m).map((c) => c.rect),
  ];
  // The signs are drawn over the slip, on its words, so they cost it more than a head, over which it stays whole.
  const own = oursAt(m, names, { x: band.x, y: band.y, ...file });
  const signs = [...own, ...ways];
  const covers = (l: Lies): { readonly all: number; readonly signs: number; readonly faces: number } => {
    const [x, y] = [band.x + l.x, band.y + l.y];
    const foot = y + slipTall(words, l.w, size, l.top);
    const on = (of: readonly Rect[], from: number) => of.reduce((n, f) => n + Math.max(0, Math.min(x + l.w, f.x + f.w) - Math.max(x, f.x)) * Math.max(0, Math.min(foot, f.y + f.h) - Math.max(from, f.y)), 0);
    // One whose words stand lower has the signs in `ways` on its blank head, off its words.
    const marks = on(own, y) + on(ways, l.beside || l.top <= top ? y : y + l.top);
    const hidden = on(faces, y);
    return { all: hidden + OWED_COST * on(m.layout.favors, y) + SIGNS_COST * marks, signs: marks, faces: hidden };
  };
  const x = SLIP.in * u;
  const least = Math.min(SLIP.widths[0] * u, backdrop.w - 2 * (band.x + x));
  const from = Math.max(least, Math.min(file.w - 2 * x, SLIP.widths[2] * u));
  // As wide as one of its widths, or up to the next head or row of chips, where that leaves it room.
  const upTo = (at: number, atLeast: number): number[] => [...faces, ...signs].map((f) => f.x - band.x - at - SLIP.in * u).filter((w) => w >= atLeast && w <= SLIP.widths.at(-1)! * u);
  const under = [from, least, ...[...SLIP.widths.map((w) => w * u), ...upTo(x, least)].sort((a, b) => a - b).filter((w) => w > least && band.x + x + w < backdrop.w - band.x - x)].map((w): Lies => ({ beside: false, x, y: file.h, w, top }));
  // Or from further along the file's foot, right of a head that stands under it: tall men at a table (2026-12-23: over both Sloanes).
  const past = [...faces, ...signs].map((f) => f.x + f.w + SLIP.in * u - band.x).filter((at) => at > x && at < file.w - (phone ? PHONE_HANGS : SLIP.widths[0] * u * 0.5));
  const along = past.flatMap((at) => [...SLIP.widths.map((w) => w * u), ...upTo(at, least * (phone ? 0.6 : 0.75))].filter((w) => band.x + at + w < backdrop.w - band.x - x).map((w): Lies => ({ beside: false, x: at, y: file.h, w, top })));
  // As many rows as the file is tall.
  const rows = Math.max(1, Math.floor((file.h - 2 * SLIP.foot * size) / (SLIP.row * size)));
  const wide = widthIn(words, rows) * size;
  const beside: Lies[] = phone || band.x + file.w + wide > runBar.x ? [] : [{ beside: true, x: file.w, y: 0, w: wide, top: SLIP.foot * size }];
  // On a phone, where the detective's head stands right under a short file: beside the file, over the bare top of the picture,
  // or under it in as few rows as leave the head free. Regression (a first player's very first turn, 2026-12-24): in three rows
  // it lay over his head.
  const thin = widthOf(NARROW.letters) * size;
  const narrow = Array.from({ length: NARROW.rows }, (_, i) => widthIn(words, i + 1) * size).filter((w) => w >= thin);
  const more: Lies[] = [
    ...narrow.filter((w) => band.x + file.w + w <= runBar.x).map((w): Lies => ({ beside: true, x: file.w, y: 0, w, top: SLIP.foot * size })),
    ...[x, ...past].flatMap((at) => [...narrow, ...upTo(at, thin)].filter((w) => band.x + at + w < backdrop.w - band.x - x).map((w): Lies => ({ beside: false, x: at, y: file.h, w, top }))),
  ];
  const best = [...under, ...beside, ...along, ...more].reduce((a, l) => (covers(l).all < covers(a).all - 1 ? l : a));
  if (covers(best).signs < HAIR) return { ...best, clear: true, free: covers(best).faces <= 1 };
  // No place is clear of them all: then the sign of the room, or of who comes in, stands on the slip's blank head, and its words
  // begin under it. Regression (a phone, 2026-12-24): the clock at the Mayor's Special lay on the rule's "Everyone" and its 8.
  const lower = [...under, ...along, ...more.filter((l) => !l.beside)].flatMap((l): Lies[] => {
    const over = ways.filter((r) => r.x < band.x + l.x + l.w && r.x + r.w > band.x + l.x);
    const from = Math.max(...over.map((r) => r.y + r.h), 0) - band.y - l.y + UNDER_SIGN * size;
    return from > l.top ? [{ ...l, top: from }] : [];
  });
  const last = lower.reduce((a, l) => (covers(l).all < covers(a).all - 1 ? l : a), best);
  const clear = covers(last).signs < HAIR;
  return { ...last, clear, free: clear && covers(last).faces <= 1 };
}

/** How long the slip takes to go back under the file, as styles.ts .enc-says has it. */
const BACK = 107;

/** How long the photograph at the top right swells as what is different in this run goes back. */
const TELLER_SWELLS = 420;

/** Said once more as the last other step fills: from here on the step that asks to beat somebody takes any symbol (laid.ts), his or hers. A card let go on them is played on them. One row on a phone, or it lies on the detective's hat. */
const onHimNow = (worth: number): string => `Any symbol goes here now: ${worth} health each.`;

/** That line from the moment his step opens before the player's eyes, until `fold`. */
function useOpens(m: EncounterModel): { readonly line: string | null; readonly fold: () => void } {
  const laid = useLaid(m, null);
  const open = laid?.open === true;
  const id = m.enc.case.id;
  const [seen, setSeen] = useState({ id, open, line: null as string | null });
  if (seen.id !== id || seen.open !== open) setSeen({ id, open, line: seen.id === id && open ? onHimNow(laid!.worth) : null });
  return { line: seen.line, fold: () => setSeen((x) => ({ ...x, line: null })) };
}

/** Whose words lie on the slip: the case's odd rule, what is different in a run somebody else tells, or that any symbol now goes on the man himself. */
type Words = "rule" | "telling" | "opens";

/**
 * Whether the slip lies out from under the file: from the first card he is dealt until his first press of anything once the
 * fight waits for him, or for one who comes back to a turn already begun, not at all. No clock takes it away. It comes out
 * once more with a line of its own as any symbol begins to go on the man himself (`useOpens`).
 *
 * In the first fight of a run somebody else tells, what is different their way lies on it first (telling.tsx); that press
 * sends it back, and the case's own rule, if it has one, comes out in its place until the next.
 */
function useSlip(m: EncounterModel): { readonly line: string; readonly words: Words; /** What it tells him over the rule, the first time that counts: what the steps are for, or where his relics' symbols go. */ readonly tells: string | null; readonly out: boolean; readonly there: boolean; readonly waits: boolean; /** It goes back under the file to come out with the case's own rule. */ readonly turns: boolean; readonly fold: () => void } | null {
  const opens = useOpens(m);
  const store = useStore();
  const snap = useSnap();
  const first = m.enc.turn <= 1;
  // How far one's telling is, by whose it is: the screen stands on when another run takes this one's place.
  const teller = m.telling?.id ?? null;
  const [heard, setHeard] = useState<{ readonly of: string | null; readonly at: "owed" | "turns" | "told" }>({ of: teller, at: "owed" });
  const telling = heard.of === teller ? heard.at : "owed";
  const setTelling = (at: typeof telling) => setHeard({ of: teller, at });
  if (!first && telling !== "owed") setTelling("owed");
  const rule = saysOf(m)?.line ?? null;
  const his = first && telling !== "told" ? m.telling : null;
  const words: Words = opens.line !== null ? "opens" : his !== null ? "telling" : "rule";
  const said = { line: opens.line ?? his?.line ?? rule, words, tells: words === "rule" ? slipFirst(snap) : null };
  const [dealt, setDealt] = useState(() => m.hand.length > 0);
  if (first && !dealt && m.hand.length > 0) setDealt(true);
  // The case his press folded it in, until its first turn is over.
  const [folded, setFolded] = useState<string | null>(null);
  if (!first && folded !== null) setFolded(null);
  const untouched = !snap.turnBegun && snap.staging.spend.length === 0;
  const out = (words === "opens" && m.live && !snap.busy) || (first && dealt && said.line !== null && (words === "telling" ? telling === "owed" && untouched : folded !== m.enc.case.id && (telling === "told" || untouched)));
  // What it says as it goes back is what it said out there.
  const spoke = useRef(said);
  if (out) spoke.current = said;
  const lies = out ? said : spoke.current;
  // The press that ends the first fight's showing (Demo.tsx) folds nothing: what the slip says is read after it.
  const showing = useRef(false);
  showing.current = demoOwed(snap);
  // Black, a picture or an act's card before the fight waits for a press of its own, and he has not seen the slip yet.
  // Regression (2026-12-24, by finger from the title): the press that took the hook's black page away folded the rule under it.
  const seen = m.live && !behindPictures(snap);
  const fold = () => {
    if (said.tells !== null) store.markTaught(said.tells);
    opens.fold();
    if (words === "telling") setTelling("turns");
    else if (first) setFolded(m.enc.case.id);
  };
  useEffect(() => {
    if (!out || !seen) return;
    const press = (e: PointerEvent | KeyboardEvent) => {
      // A look at his deck or the map is no press on the fight: the slip lies as it lay when he comes back.
      if (ofTheCorner(e) || overThePage(e.target)) return;
      if (("key" in e ? e.repeat || NO_PRESS.has(e.key) : e.button !== 0) || showing.current) return;
      // A finger on the slip itself may be about to hold it for the rest of its words: it goes back as the finger lets go.
      if ("pointerType" in e && e.pointerType !== "mouse" && e.target instanceof Element && e.target.closest(MORE) !== null) return;
      fold();
    };
    window.addEventListener("pointerdown", press, { capture: true });
    window.addEventListener("keydown", press, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", press, { capture: true });
      window.removeEventListener("keydown", press, { capture: true });
    };
  }, [out, words, said.tells, seen, m.enc.case.id]);
  // Gone back, it is no longer there.
  const waits = first && !dealt;
  const [back, setBack] = useState(!out && !waits);
  useEffect(() => {
    if (out || waits) return setBack(false);
    const timer = setTimeout(() => setBack(true), paced(BACK));
    return () => clearTimeout(timer);
  }, [out, waits]);
  useEffect(() => {
    if (telling !== "turns") return;
    // Where it can be read again.
    if (paced(1) > 0) document.querySelector(".fight-kept .leaf-photo")?.animate([{ scale: "1" }, { scale: "1.4", offset: 0.4 }, { scale: "1" }], { duration: paced(TELLER_SWELLS), easing: "ease-in-out" });
    const timer = setTimeout(() => setTelling("told"), paced(BACK));
    return () => clearTimeout(timer);
  }, [telling]);
  return lies.line === null ? null : { ...lies, line: lies.line, out, there: !waits && (out || !back), waits, turns: telling === "turns" && rule !== null, fold };
}

/** The slip where there is more to know than it says. */
const MORE = ".enc-says[data-tip]";

/** The slip's paper with more to say than is on it: that comes under the pointer, or a finger that holds it, as at the sign it folds into. */
function Explained(props: { readonly words: TipWords; readonly fold: () => void; readonly style: CSSProperties | undefined; readonly reduced: boolean; readonly children: ReactNode }) {
  const tip = useTip(props.words, { reduced: props.reduced, acts: true, focusable: false });
  return (
    <span {...tip} role="note" className="enc-says" style={props.style} onClick={props.fold}>
      {props.children}
    </span>
  );
}

/** What is drawn of the file (WayChips.tsx `fileDrawn`), its corner at `at`, wherever it is on its way there. */
function atRest(file: readonly Rect[], at: { readonly x: number; readonly y: number }): readonly Rect[] {
  const [first] = file;
  return first === undefined ? [] : file.map((r) => ({ ...r, x: r.x - first.x + at.x, y: r.y - first.y + at.y }));
}

/** The sign's picture, and the paper round it, in parts of the screen's u; and the least its picture is drawn at, in pixels on the glass. */
const SIGN = { pic: 26, wide: 120, least: 20 } as const;

/**
 * What hangs from the case's file. The odd rule, in large letters on a yellow slip that slides out from under the file as he
 * is dealt his first hand (the owner's list from a player's film, 2026-12-23: across the picture's foot it lay on feet, rats
 * and numbers), and once it is back there, its sign, out at the file's end, or under it where its end is close to the
 * run's own bar; and under it what the case pays. The slip takes no press but a look at what it leaves out. Regression
 * (somebody who had won, 2026-12-25): "Every card you play puts 1 on Wake the ward" was said only once the slip had folded,
 * and he played his first turn without it.
 */
export function UnderFile(props: { readonly m: EncounterModel; /** Whether tabs hang from the steps. */ readonly tabs: boolean; /** How much smaller than the page the file is drawn. */ readonly fit: number; readonly reduced: boolean }) {
  const { m, tabs, fit } = props;
  const { u, phone, band, runBar } = m.layout;
  const slip = useSlip(m);
  const el = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<{ readonly w: number; readonly h: number; readonly slip: number; readonly sign: number; /** Whether a man's row of chips stands where the sign comes out at the file's end. */ readonly met: boolean; /** The file and the tabs that hang from it, where they stand once it is down. */ readonly file: readonly Rect[] } | null>(null);
  useLayoutEffect(() => {
    const file = (el.current ?? tab.current)?.offsetParent;
    if (!(file instanceof HTMLElement)) return;
    const w = file.offsetWidth * fit, sign = tab.current?.offsetWidth ?? 0;
    const end: Rect = { x: band.x + w, y: band.y + 8 * u, w: sign, h: tab.current?.offsetHeight ?? 0 };
    const met = phone === true && sign > 0 && drawnAt("[data-intent-of]:not([data-arrival-of])").some((r) => overlaps(r, end));
    const now = { w, h: file.offsetHeight * fit, slip: el.current?.offsetHeight ?? 0, sign, met, file: atRest(fileDrawn(), band) };
    if (JSON.stringify(now) !== JSON.stringify(drawn)) setDrawn(now);
  });
  const his = useTextPx();
  const sizes = phone === true ? sizesDown(SLIP.phone, his(SLIP.phone)) : sizesDown(SLIP.size, his(SLIP.size)).map((px) => px * u);
  const top = (tabs ? PAYS.tabs * fit : 1.6 * PAYS.bare) * u;
  // Once out it stays where it lies, whoever moves, and goes back from there.
  const kept = useRef<{ readonly key: string; readonly out: boolean; readonly at: Slip } | null>(null);
  const lines = slip === null ? "" : slip.words === "rule" ? ruleWords(viewOf(m), slip.line) : slip.words === "telling" ? tellerWords(slip.line) : slip.line;
  const head = slip === null || slip.tells === null ? null : slip.tells === "step" ? STEP_LINE : RELICS_LINE;
  const says = `${head === null ? "" : `${head}\n`}${lines}`;
  const key = [slip?.line, slip?.tells, JSON.stringify(drawn?.file), drawn?.w, drawn?.h, u, sizes[0], m.layout.backdrop.w].join();
  const was = kept.current?.out === true;
  const store = useStore();
  if (slip !== null && !(was && (!slip.out || kept.current?.key === key))) {
    const file = drawn ?? band;
    // Asked of the fight itself, which knows who comes in before the deal has been shown.
    const ends = slip.out ? (store.currentSession()?.plan([], false) ?? null) : null;
    const ways = waysAt(m, store.game.content, ends === null ? null : { plan: ends, staged: false }, drawn === null || drawn.file.length === 0 ? [{ x: band.x, y: band.y, w: file.w, h: file.h }] : drawn.file);
    kept.current = { key, out: slip.out, at: slipAt(m, ways, says, sizes, file, top, namesAt(m, his(nameSize(m)))) };
  }
  const at = slip?.there === true ? (kept.current?.at ?? null) : null;
  const down = slip?.out === true && drawn !== null && at?.beside === false ? drawn.slip / fit : 0;
  const words = slip === null || slip.out || slip.waits || slip.turns ? null : signWords(m);
  const pic = Math.max(SIGN.pic * u, SIGN.least);
  // At the file's end where the strip has the room for it, else under the end.
  const wide = drawn === null || drawn.sign === 0 ? SIGN.wide * u : drawn.sign;
  const under = band.x + (drawn?.w ?? band.w) + wide > runBar.x - 8 || drawn?.met === true;
  // On a phone the figures' signs stand close under the file's end (a crowd in a mine, 2026-12-23), or right at it, over a man
  // who holds his own sign up high (the Last Rally, 2026-12-25): there it is a tag of its own beside his health.
  const health = m.layout.health;
  const beside = health === undefined ? null : Math.max(health.x + health.w, tuneEnd(m)) + 8;
  // Under the tab of a step too, where one hangs over it.
  const hangs = beside === null ? [] : (drawn?.file ?? []).filter((r) => r.x < beside + wide && r.x + r.w > beside).map((r) => bottom(r) + 2);
  const apart = under && beside !== null ? { left: (beside - band.x) / fit, top: (Math.max(band.y + (drawn?.h ?? band.h) + 6, ...hangs) - band.y) / fit } : null;
  // Going back too, or the paper that slides would be another one.
  const more = slip?.words === "rule" ? moreWords(m) : null;
  const paper = at === null || at.beside ? undefined : { paddingTop: at.top };
  const said = slip === null || at === null ? null : (
    <>
      {head !== null && <span className="enc-says-first">{head}</span>}
      {slip.words === "rule" && <SignHead m={m} size={at.size} />}
      {slip.words === "telling" && m.telling !== null && <TellerHead telling={m.telling} act={m.act} size={at.size} />}
      {slip.line}
    </>
  );
  return (
    <>
      {slip !== null && at !== null && (
        <div ref={el} data-region="says" data-words={slip.words} data-thing={pageOfCase(m.enc.case.id)} className="enc-slip" data-beside={at.beside ? "true" : undefined} data-out={slip.out ? "true" : undefined} data-bare={at.top > top ? "true" : undefined} style={{ left: at.x / fit, top: at.beside ? 0 : "100%", width: at.w, fontSize: at.size, ...(fit < 1 ? { transform: `scale(${1 / fit})` } : {}) }}>
          {more === null ? <span role="note" className="enc-says" style={paper}>{said}</span> : <Explained words={more} fold={slip.fold} style={paper} reduced={props.reduced}>{said}</Explained>}
        </div>
      )}
      {words !== null && (
        <div ref={tab} data-region="rule-sign" className="enc-sign" data-under={under && apart === null ? "true" : undefined} data-apart={apart === null ? undefined : "true"} style={{ ...apart, ...(fit < 1 ? { transform: `scale(${1 / fit})` } : {}) }}>
          <RuleSign m={m} words={words} size={pic} reduced={props.reduced} />
        </div>
      )}
      <PaysList m={m} under={tabs} down={down} along={slip?.out === true && at?.beside === true ? at.w / fit : words !== null && !under ? wide / fit : 0} reduced={props.reduced} />
    </>
  );
}

/**
 * How many cards are out of the deck for good if the turn ends with this pitch (a deal's own rule): none where it closes
 * the case, for then no hand is thrown away. Regression (a player's log, 2026-12-23): "The hatchet takes 4" stood by
 * CLOSE THE CASE, and all four were still in the deck.
 */
export const goneNow = (m: EncounterModel, closes: boolean): number => (m.live && !closes ? (m.enc.goneAtEnd ?? []) : []).filter((uid) => m.hand.some((h) => h.uid === uid && !h.staged)).length;

/** That count over END TURN, where the pitch is made up; nothing when nothing would go. */
export function GoneNow(props: { readonly m: EncounterModel; readonly closes: boolean }) {
  const n = goneNow(props.m, props.closes);
  if (n === 0) return null;
  return <Fact sym="hatchet" n={n} tone="hot" size={countSize(props.m)} data={{ region: "gone-now", gone: n }} tip={{ page: "t:deals", title: `The hatchet takes ${n}`, line: "Every card you'd throw away as your turn ends is out of your deck for good. Play it, spend it or keep it in your pocket." }} />;
}

/** How large those counts are drawn. */
const countSize = (m: EncounterModel): number => Math.max(18, 24 * m.layout.u);
