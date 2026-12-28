// Beast's one skin, the gloss (the T7 unit "look", 2026-12-11; round 10 on the cage, 2026-12-15;
// docs/yard/beast/style/packet-gloss.md): flat gloss
// colour under tube light, one even ink line of deep bottle green, and no black (the darkest tone is a deep green). The
// Site is bright, cold and washable: pool-tile cyan, institutional green, cream, slate blue, night blue; hazard yellow
// kept small. His hot magenta pink is his alone: his chalk, his tallies, his route, the marks on both discs, the tag on a cage.
//
// Every colour of the client lives here (the colour lint, packages/shell/test/theme.test.ts): the shell's tokens, the
// game's own as `--game-<name>`, the inks the drawings made in code take theirs from (art.tsx, glyphs.tsx: `PALETTE`),
// and the card's two marks (the Loud number and the punched tag), which draw in them.

import type { CSSProperties, HTMLAttributes, Ref } from "react";
import type { CardFace, CardSlots, FaceReads, Skin, SkinSet, SlotAt } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { titleOf } from "../../../packages/shell/src/ui/card/name.ts";
import { RARITY_WORDS } from "../../../packages/shell/src/ui/card/rarity.tsx";
import { FACES, STAND_INS, loadType } from "./faces.ts";
import { LOUD_FS, TRACK } from "./letters.ts";
import type { Said } from "./reads.ts";
import { LOUD_ROOM, NAME, SAYS_LOUD, nameSize, readTogether } from "./reads.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PALETTE } from "./skin/palette.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { useCardPart } from "../../../packages/shell/src/ui/Words.tsx";
import { ENAMEL_CSS } from "./enamel.tsx";
import { DrawnFirst, FIRST_DRAWN_CSS } from "./first-drawn.tsx";
import { DRAWER_CSS, GLASS, KEY_CSS, WAY_BACK_CSS } from "./keys.ts";
import { LINE_CSS } from "./title-line-css.ts";
import { WAYS_CSS } from "./title-ways-css.ts";
import { NamedUnder } from "./named.tsx";
import type { InDeck } from "./in-deck.ts";
import type { BeastFace } from "./table.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";

export { PALETTE, type Ink } from "./skin/palette.ts";

/**
 * His chalk (packet section 1): the pink he marks his things with. The cage's nerve bar runs past its end in it for panic,
 * and he uses it for his tallies and for the joke and arrow pointing at New Run on the cover.
 */
export const CHALK = PALETTE.chalk;

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * What one has to read, in design px: 16 on the screen in a window 1728 wide, whose page is drawn 1.0378 times its size
 * (asked for, 2026-12-23: "nothing one has to read stands under 16 px at 1728 wide, in the hand too").
 */
export const READ = 15.5;

/**
 * What a part one reads is drawn at in the form the page is drawn in: READ or more on a desk, and as large as the player
 * has the words where the part has the room (`grows`); a phone keeps its own size.
 */
export function useRead(grows = false): (px: number) => number {
  const desk = useForm() === "desk", textPx = useTextPx();
  return (px) => (!desk ? px : grows ? textPx(Math.max(px, READ)) : Math.max(px, READ));
}

/** Whether the player has the words larger than normal (the settings' TEXT): what is laid out for the normal size may then stand another way. */
export const useLarger = (): boolean => useTextPx()(1) > 1;

/**
 * How far over a card's top edge the number of his cards it works with begins, px: a long name goes under it. Regression (2026-12-28): at the shell's 9
 * it lay on the last letters of SEEING DOUBLE.
 */
const WORKS_UP = -17;

export const gloss: Skin = {
  id: "gloss",
  title: "Gloss",
  tokens: {
    ink: PALETTE.ink,
    paper: PALETTE.paper,
    onPaper: PALETTE.ink,
    // What lies round his pictures and under his lists is his camera's dark too.
    ground: PALETTE.glass,
    line: PALETTE.steel,
    shadow: PALETTE.glass,
    // His chalk is where he is and what he has picked (the here ring, a lifted card, a hovered control).
    focus: PALETTE.chalkBright,
    // The Site's highlighter: the rooms he can enter next on the plan ("Open now").
    hot: { fill: PALETTE.lemon, text: PALETTE.ink },
    // A button is a key of his camera: white on its dark glass, in a white frame (keys.ts).
    button: { fill: PALETTE.glass, text: PALETTE.paper, frame: PALETTE.paper },
    tip: { fill: PALETTE.paper, text: PALETTE.ink },
    chip: { fill: PALETTE.paper, text: PALETTE.ink, frame: PALETTE.ink },
    // A plate is flat paper with the ink line (packet section 8); his health green, a thing's slate blue, a boss's
    // night blue, and Fright in his chalk where a bar shows it.
    plate: { fill: PALETTE.paper, text: PALETTE.ink, frame: PALETTE.ink, trough: PALETTE.creamLight, back: PALETTE.paper, health: { hero: PALETTE.green, enemy: PALETTE.door, boss: PALETTE.nightLight, villain: PALETTE.dusk, fright: PALETTE.pink }, least: READ },
    // A card is paper with the ink line; its back the Site's steel. A rare card's frame and tag are his pink.
    card: { fill: PALETTE.paper, text: PALETTE.ink, frame: PALETTE.ink, back: { fill: PALETTE.doorDark, text: PALETTE.paper }, rarity: { starter: PALETTE.ink, common: PALETTE.steelDark, uncommon: PALETTE.door, rare: PALETTE.pink, special: PALETTE.ink } },
    // A struck figure flashes toward paper, never red; the light under whoever acts is the floodlight's pale cyan. The
    // pictures carry the packet's one ink line, so the stage draws no keyline of its own round them, and a figure's
    // shadow is the steel's dark grey, not the ink (G1 r2, 2026-12-17): the stage's 1.6 px ink keyline doubled the line
    // and darkened the ground round every figure, and with an ink shadow under the feet the ink met ink, so a figure's
    // edge was lost on its ground (art.outline: 79 of 114 figures; the kept style's own screens draw neither). The grey
    // holds no hue, so it takes none of the screen's hues (art.screens); a blue shadow did.
    stage: { keyline: null, flash: PALETTE.paper, pool: PALETTE.pool, dark: PALETTE.deep, rim: PALETTE.tileLight, shade: PALETTE.steelDark },
    // His video (packet section 2): the site's paper page round the window, the window's thin line in the ink, his
    // pink for the face's ring and the Route bar's fill, plain steel for its trough, captions white on his camera's glass.
    frame: { page: PALETTE.paper, line: PALETTE.ink, mark: PALETTE.pink, trough: PALETTE.steel, caption: { fill: PALETTE.glass, text: PALETTE.paper } },
  },
  fonts: {
    faces: FACES,
    load: loadType,
  },
  game: {
    // The template's grid (grid.tsx), while a page still draws it.
    wall: PALETTE.wall,
    floor: PALETTE.floor,
    sky: PALETTE.night,
    block: PALETTE.wallDark,
    deep: PALETTE.deep,
    hollow: PALETTE.caption,
    lit: PALETTE.tileLight,
    // Under the hand: the room's own floor, no dark panel (packet section 8).
    band: PALETTE.floor,
    // Every ink by name: `--game-ink-pink`, `--game-ink-chalk-light`...
    ...Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [`ink-${kebab(k)}`, v])),
  },
  card: { over: overPicture, reads: readsAt, term: termMark, rarity: onTheEdge, rarityRoom: () => 0, kind: "none", works: { top: WORKS_UP } },
  // `geometricPrecision`: a browser that sets each letter on a whole px ate the room between two words (2026-12-24). Said of
  // a button by its own name, since the browser's own sheet takes it back there: a hand's cards and a phone's tabs are buttons.
  // A loud line, and a button, take the loud face's own steps.
  // The + behind a better card's name (plus.tsx) is pink, so that it is a sign and no letter of the name.
  // A mouse's tip is read across a desk: 16.6 px at 1728 wide, its name in proportion (as asked, 2026-12-23). The box and
  // its small lines go with it (the shell's theme/css.ts `.tip`); a finger's stays at the shell's 14, close to the eye.
  // On a phone the line over a held card's upgrades is as large as its words: the shell sets it at 11.
  // A card's last line is no single number ("Frighten it / 2.").
  // A rule's word on a card is bold by its outline and as wide as any other word: in the bold face, which is wider, four
  // faces of a hand of eight took a line more of words and had no picture (as asked, 2026-12-23).
  // Bold alone marks it there; the dotted line under it is for running text (as asked, 2026-12-23). So it does on a card in a phone's list, where a
  // tap opens the card. Regression (a player, 2026-12-28): a line under "bars" asked for a tap that said what bars are, and the card came up.
  // What his last fight came to stands in what is free under his rail, and not across it (a letter of the maintainer's, 2026-12-27).
  sheet: `${STAND_INS} :root { --track-display: ${TRACK}em; } :root, button, input, select, textarea { text-rendering: geometricPrecision; } button { font-size: ${asText(LOUD_FS.lg)}; } h1, h2, h3, .display { ${Object.entries(LOUD_FS).map(([k, px]) => `--fs-${k}: ${k === "title" ? `${px}px` : asText(px)}`).join("; ")}; } @media (hover: hover) { .tip { --fs-sm: ${asText(16)}; --fs-lg: ${asText(23)}; } } [data-form="phone"] .tip [data-upgrades] > .small { font-size: var(--fs-sm) !important; } ${KEY_CSS}${FIRST_DRAWN_CSS}${DRAWER_CSS}${WAY_BACK_CSS}${ENAMEL_CSS}${WAYS_CSS}${LINE_CSS}p[data-caption] { background: ${GLASS} !important; border-radius: 0 !important; } [data-plus] { color: var(--plus, ${PALETTE.pink}); } .card-text { text-wrap: pretty; } .card-text .kw { font-weight: inherit; -webkit-text-stroke: 0.045em currentColor; } .card-text .kw:not(.kw-in), [data-said-words] .kw:not(.kw-in) { border-bottom: none; } .card-now { --now-more: ${PALETTE.pink}; -webkit-text-stroke: 0.045em currentColor; } [data-region="decided"] { bottom: 0; height: 23%; } [data-region="decided"][data-form="phone"] { height: 17%; }`,
};

/** A button that holds more than its own words: the loud face writes capitals alone, so what else stands in it is in the plain one. */
export const HOLDS: CSSProperties = { textTransform: "none", fontFamily: "var(--font-body)", fontSize: "var(--fs-lg)", letterSpacing: "normal" };

/** The template's drawing inks, by its names, in the gloss's: what a file of the client that draws in code may read. */
export const DRAW = { ground: PALETTE.floor, wall: PALETTE.wall, line: PALETTE.ink, paper: PALETTE.paper, ink: PALETTE.ink, hero: PALETTE.fur, enemy: PALETTE.door, boss: PALETTE.nightLight, light: PALETTE.lemon } as const;

export const skins: SkinSet = { skins: [gloss], pick: () => gloss };

// ---- the card's slots -------------------------------------------------------------------------------------------------

/**
 * A speaker with as many sound waves as the card is loud (none for a quiet card): 0, 1 for 1 or 2, 2 for 3 or 4, 3 for
 * more. In a 24-unit box, its cone in the current colour.
 */
export function speakerSvg(loud: number): string {
  const waves = loud <= 0 ? 0 : loud <= 2 ? 1 : loud <= 4 ? 2 : 3;
  const cone = `<path d="M3 9.2h3.6L12 4.6v14.8L6.6 14.8H3Z" fill="currentColor"/>`;
  const arcs = [
    "M15.2 9.4a3.6 3.6 0 0 1 0 5.2",
    "M17.6 7a7 7 0 0 1 0 10",
    "M20 4.6a10.4 10.4 0 0 1 0 14.8",
  ]
    .slice(0, waves)
    .map((d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`)
    .join("");
  return cone + arcs;
}

/** The speaker crossed out: the sign for "quiet" where the game draws a sign for a word (glyphs.tsx). No card wears it. */
export const QUIET_SVG = `${speakerSvg(0)}<path d="M15.4 9.2l5.4 5.6M20.8 9.2l-5.4 5.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;

/** A face's Loud number, or null for a card with none (Hard's junk) and a face the shell or a test makes. */
export const loudOf = (f: CardFace): number | null => (f as Partial<BeastFace>).loud ?? null;

/** Whose number on a face has its noise in it (mechanics/cage/words.ts `holdsNoise`). */
export const noiseInOf = (f: CardFace): NoiseIn => (f as Partial<BeastFace>).noiseIn ?? null;
type NoiseIn = NonNullable<BeastFace["noiseIn"]> | null;

/** Whether a face's own words say it is quiet. */
export const quietOf = (f: CardFace): boolean => (f as Partial<BeastFace>).quiet === true;

/**
 * The horn a face wears: its number, and `hush` where something keeps the card quiet now, the number it would have and whether a
 * Hold It In saves it up; `soFar`, it is what a Hold It In has saved. Null for a card with none.
 */
export type Horn = { readonly n: number; readonly hush?: "saved" | "quiet"; readonly soFar?: true };
export function hornOf(f: CardFace): Horn | null {
  const { hushed, saves } = f as Partial<BeastFace>, loud = loudOf(f), soFar = saves === true ? { soFar: true as const } : {};
  return hushed !== undefined ? { n: hushed.n, hush: hushed.saved ? "saved" : "quiet", ...soFar } : loud === null ? null : { n: loud, ...soFar };
}

/** The same face without either, for a page that draws its Loud among marks of its own (fight.tsx `NarrowCard`). */
export const withoutLoud = (f: CardFace): CardFace & Pick<BeastFace, "loud" | "quiet" | "hushed"> => ({ ...f, loud: null, quiet: false, hushed: undefined });

/** The line through the horn of a card that makes no noise now: over the horn alone, so the number beside it is read. */
export const Struck = () => <span aria-hidden="true" data-struck="" style={{ position: "absolute", left: -3, right: -3, top: "50%", height: 0, borderTop: `3px solid ${PALETTE.pink}`, transform: "translateY(-50%) rotate(-38deg)", pointerEvents: "none" }} />;

/**
 * The Loud mark: a speaker and the number in the ink, on paper. It is what a card in the hand says of its noise, and the
 * tip of the word "Loud" shows it (`termMark`). A quiet card wears none: a card without a mark is quiet (as asked, 2026-12-23).
 * `edged`: over a picture, an edge of paper round it. `fresh`: new on a card made better, ringed as the shell rings a new
 * cost. `by`: more or less now than the card prints, its number in that colour. `struck`: the card makes no noise now, so the
 * horn is struck through and says what it would be (as asked, 2026-12-24).
 */
function LoudMark(props: { readonly n: number; readonly by?: "more" | "less" | undefined; readonly small?: boolean | undefined; readonly edged?: boolean | undefined; readonly fresh?: boolean | undefined; readonly struck?: boolean | undefined; readonly ref?: Ref<HTMLSpanElement> } & HTMLAttributes<HTMLSpanElement>) {
  const { n, by, small = false, edged = false, fresh = false, struck = false, ...rest } = props;
  const px = small ? 14 : 18, edge = edged ? 1.5 : 0;
  const rings = [...(edged ? [`0 0 0 ${edge}px ${PALETTE.paper}`] : []), ...(fresh ? [`0 0 0 ${edge + 3}px var(--focus)`] : [])];
  return (
    <span {...rest} className="display" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 1, flex: "none", height: small ? 20 : 24, padding: small ? "0 4px 0 2px" : "0 6px 0 3px", borderRadius: 12, ...(rings.length === 0 ? {} : { boxShadow: rings.join(", ") }), background: PALETTE.ink, color: PALETTE.paper, fontSize: small ? READ : 18, lineHeight: 1 }}>
      <span style={{ position: "relative", display: "inline-flex" }}>
        <svg width={px} height={px} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: speakerSvg(n) }} />
        {struck && <Struck />}
      </span>
      {by === undefined ? <span>{n}</span> : <span className="card-now" data-by={by} style={{ "--now-more": PALETTE.chalkLight } as CSSProperties}>{n}</span>}
    </span>
  );
}

/**
 * What a card's horn says, pointed at. Regression (a reader, 2026-12-25): with Jump Scare he added its Loud to the number
 * for the others, which has it in, and lost 12 health.
 */
export function hornTip({ n, hush, soFar }: Horn, noiseIn: NoiseIn): { readonly title: string; readonly line: string } {
  if (hush === "saved") return { title: "Quiet now", line: `You hold Hold It In: this card makes no noise, and Hold It In saves up its Loud ${n}.` };
  if (hush === "quiet") return { title: "Quiet now", line: `This card makes no noise now. It would be Loud ${n}.` };
  if (soFar === true) return { title: `Loud ${n} so far`, line: `The Loud your other cards kept in since you got this one. ${n > 0 ? `Play it, and everything not shut in takes ${n} Fright, in the cage or out. ` : ""}Each time it leaves your hand it starts again from 0.` };
  return { title: `Loud ${n}`, line: `Once it has done its job, everything ${noiseIn === null ? "" : "else "}not shut in takes ${n} Fright, in the cage or out.${noiseIn === "others" ? " The card's own numbers have it in already." : ""}` };
}

/**
 * A card's Loud mark with its tip, which says what the number does, as the cage's rule says it (mechanics/cage/words.ts
 * `cage.loud`): everything else takes it where the card's own number has it in it (`noiseIn`). A part of the card
 * (`useCardPart`): the pointer resting on it opens its tip, and a finger's press is the card's.
 */
export function Loud(props: { readonly horn: Horn; readonly was?: CardFace["was"] | undefined; readonly noiseIn?: NoiseIn; readonly small?: boolean; readonly edged?: boolean }) {
  const { horn, was } = props, { n } = horn;
  const tip = useCardPart(hornTip(horn, props.noiseIn ?? null));
  if (horn.hush !== undefined) return <LoudMark {...tip} n={n} small={props.small} edged={props.edged} struck data-quiet-now={n} role="img" aria-label={`Loud ${n}, quiet now`} />;
  // On a card made better, a mark that is not what it was is marked as the shell marks a new word.
  // Regression (seen on Hype Man+ in the wiki, 2026-12-24): read by the shell, a card's `cost` is its price in energy and no
  // card of his has one, so every loud card made better wore the ring, a reward's too, "3" beside "3".
  const before = (was?.of === undefined ? was?.cost : loudOf(was.of)) ?? 0;
  const other = was !== undefined && before !== n, fresh = other && was.now !== true;
  return <LoudMark {...tip} n={n} small={props.small} edged={props.edged} fresh={fresh} by={!other || fresh ? undefined : n < before ? "less" : "more"} data-loud={n} data-new={fresh ? "" : undefined} role="img" aria-label={`Loud ${n}${horn.soFar === true ? " so far" : ""}`} />;
}

/** The mark a card wears for a word of the game's, in that word's own tip: who has only seen the mark knows it there. */
function termMark(id: string) {
  return id === "loud" ? <LoudMark n={3} aria-hidden="true" data-term-mark={id} /> : null;
}

/** The room the Loud chip has over a picture with its name under it, with NAMES on. */
const LOUD_NAMED_ROOM = 38;

/**
 * Where a card wears its Loud number: over its picture's lower right corner, on every whole face, in the hand and off it
 * (asked for, 2026-12-23: beside the title on one card and over the picture on the next, it had to be looked for). A
 * picture its words left too low for the mark wears none, and the words say it. On a spine it stands at the top. A quiet
 * card wears none, and the word does not come back in its place (as asked, 2026-12-23): its mark is there and empty, so
 * the shell does not write the sentence it cut from the words again.
 */
function loudOver(f: CardFace, room: number | null) {
  const horn = hornOf(f);
  if (horn === null) return quietOf(f) ? <></> : null;
  if (room !== null && room < LOUD_ROOM) return null;
  const chip = <Loud horn={horn} was={f.was} noiseIn={noiseInOf(f)} edged={room !== null} />;
  return room === null || room < LOUD_NAMED_ROOM ? chip : <NamedUnder glyph="loud">{chip}</NamedUnder>;
}

/** The card its number stands in: its height, its least width, and the edge of the one behind it. */
const COUNT_CARD = { h: 28, w: 21, behind: 3 } as const;

/**
 * What an offered card counts and how many cards of the deck give it (in-deck.ts): the number in a card before one more,
 * as the deck's own sign has them, and what it counts on paper behind it; a 0 in the colour of less (as asked, 2026-12-24).
 * Regression (2026-12-24): on one paper, the loudspeaker first, Stage Dive's nine loud cards read as its own Loud 9.
 */
export function InDeckSign(props: { readonly on: InDeck; readonly ref?: Ref<HTMLSpanElement> } & HTMLAttributes<HTMLSpanElement>) {
  const { on, style, ...rest } = props;
  const edge = `1.5px solid ${PALETTE.ink}`;
  return (
    <span {...rest} className="display" data-in-deck={on.glyph} data-n={on.n} role="img" aria-label={`In your deck: ${on.n}`} style={{ display: "inline-flex", alignItems: "center", flex: "none", boxSizing: "content-box", height: COUNT_CARD.h, paddingTop: COUNT_CARD.behind, color: PALETTE.ink, fontSize: 18, lineHeight: 1, ...style }}>
      <span data-count-card="" style={{ position: "relative", zIndex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", minWidth: COUNT_CARD.w, height: COUNT_CARD.h, padding: "0 3px", borderRadius: 3, border: edge, background: PALETTE.paper, boxShadow: `${COUNT_CARD.behind}px -${COUNT_CARD.behind}px 0 -1.5px ${PALETTE.paper}, ${COUNT_CARD.behind}px -${COUNT_CARD.behind}px 0 0 ${PALETTE.ink}` }}>
        <span {...(on.n === 0 ? { className: "card-now", "data-by": "less" } : {})}>{on.n}</span>
      </span>
      <span style={{ display: "inline-flex", alignItems: "center", boxSizing: "border-box", height: 23, padding: `0 5px 0 ${COUNT_CARD.behind + 3}px`, borderRadius: "0 11px 11px 0", border: edge, borderLeft: "none", background: PALETTE.paper }}>
        <Glyph name={on.glyph} size={17} />
      </span>
    </span>
  );
}

function InDeckMark(props: { readonly on: InDeck }) {
  const tip = useCardPart({ title: "In your deck", line: props.on.line });
  return <InDeckSign {...tip} on={props.on} />;
}

/** What a card's top edge has: the word for its rarity, and in a look at the draw pile the sign of the one drawn first. */
function onTheEdge(f: CardFace, at?: SlotAt) {
  return (
    <>
      <RarityEdge face={f} phone={at?.form === "phone"} />
      {(f as Partial<BeastFace>).looked === true && <DrawnFirst />}
    </>
  );
}

/** The marks over a card's picture: at the lower right its Loud, at the lower left, on a card offered, what of the deck gives what it counts. */
function overPicture(f: CardFace, room: number | null) {
  const loud = loudOver(f, room), on = (f as Partial<BeastFace>).inDeck;
  if (on === undefined || room === null || room < LOUD_ROOM) return loud;
  const sign = <InDeckMark on={on} />;
  return (
    <>
      <span data-corner="left">{room < LOUD_NAMED_ROOM ? sign : <NamedUnder glyph={on.glyph}>{sign}</NamedUnder>}</span>
      {loud}
    </>
  );
}

/** The least face its words are read on; a smaller one is known by its picture and its signs, and is held to be read. */
const READ_FACE = { w: 112, h: 157 } as const;
/** The least face without its words whose name is read on it: a hand of ten or more, and the deck's drawer. */
const READ_NAMED = 96;
/**
 * What a card is read at (reads.ts): one size for all names of a row and one for all words, on one line and as large as the
 * game's cards let them be, and the words without the sentence its mark says, or no mark (asked for, 2026-12-23: a line of
 * words less is a picture more in a hand of eight; and the noise is told once on a large card too). A card with no other
 * words keeps it. What a wordier card needs its picture gives (as asked, 2026-12-24). `larger`: how many times the normal
 * size the player has the text: this card's words by themselves, and those that stand together at one size (pictured.tsx `Together`).
 */
function readsAt(f: CardFace, w: number, h: number, larger = 1): FaceReads | null {
  if (f.text === "") return w < READ_NAMED ? null : { name: nameSize(w - NAME.sides, NAME.most), words: READ, text: "", one: true };
  if (w < READ_FACE.w || h < READ_FACE.h) return null;
  return { ...readTogether([saidBy(f)], w, h, larger), text: saidOn(f), one: true };
}
/** A card's words as its face says them: without what the mark over its picture says, where they say anything else. */
function saidOn(f: CardFace): string {
  const rest = loudOf(f) === null && !quietOf(f) ? "" : f.text.replace(SAYS_LOUD, "");
  return rest === "" ? f.text : rest;
}
/** A card by what it is fitted by (reads.ts). */
export const saidBy = (f: CardFace): Said => ({ name: titleOf(f), text: saidOn(f), better: f.upgraded, whole: hornOf(f) === null || saidOn(f) === f.text ? undefined : f.text });

const RARITY_SAID: Readonly<Record<CardFace["rarity"], { readonly title: string; readonly line: string }>> = {
  starter: { title: "Starter", line: "Every run starts with it. It is never offered." },
  special: { title: "Never offered", line: "The run puts it in your deck." },
  common: { title: "Common", line: "Offered most often of all cards." },
  uncommon: RARITY_WORDS.uncommon,
  rare: RARITY_WORDS.rare,
};

/** How far a sign hung on a card's top edge stands above it (a dare that can't be won): whatever lies above a card keeps this much clear. */
export const TAG_ABOVE = 14;

/**
 * How far it reaches down over the card: its border and no further. Regression (the fresh player, 2026-12-22): one reached
 * 12 px in, over the last letters of the names (THUMBNAIL, OVER YOUR) of a card made better or taken out.
 */
export const TAG_OVER = 4;

/** How far the edge that says its rarity reaches above the card and over it: the line a mouse points at, and what a finger needs. */
const EDGE = { desk: { above: 4, over: TAG_OVER }, phone: { above: TAG_ABOVE, over: 6 } } as const;

/**
 * The word for a card's rarity, under the pointer of its top edge, whose colour shows it. A starter and a card given have
 * one as well. Regression (G2 r2 p0, 2026-12-17): Put Up Bars, Duck, Surprise! and Hello, Everybody! said none.
 */
function RarityEdge(props: { readonly face: CardFace; readonly phone: boolean }) {
  const r = props.face.rarity;
  const words = RARITY_SAID[r];
  const tip = useTip(words, { focusable: false });
  const { above, over } = props.phone ? EDGE.phone : EDGE.desk;
  return <span {...tip} data-rarity-mark={r} role="img" aria-label={words.title} style={{ position: "absolute", left: 0, right: 0, top: -above, height: above + over, zIndex: 1 }} />;
}
