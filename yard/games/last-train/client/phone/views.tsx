// The pages between fights, the title and the new-run page on a phone held sideways (the YARD kit, last-train-phone,
// 2026-12-19), drawn in the rects phone/pages.tsx computes: the run bar 48 tall at the top, what the page is about at
// the left in a column that scrolls down by finger, rows of cards that scroll sideways, and a column at the right whose
// foot holds the page's way on where the right thumb rests. Every control a tap's size; every tooltip opens by a tap (a
// thing that only explains) or a hold (a thing that acts), the shell's rule. views.tsx sends a phone's box here.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey, Difficulty, ViewProps, Rect } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { goingOn } from "../../../../packages/shell/src/app/going-on.ts";
import { HARD_LINE } from "../../../../packages/shell/src/app/NewRun.tsx";
import { SETTINGS_DRAWER } from "../../../../packages/shell/src/app/store.ts";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { AgainButton, ChooseButton, QUIET } from "../../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { CREDITS_DRAWER, CREDITS_TIP } from "../../../../packages/shell/src/ui/Credits.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { ThingOffer } from "../../../../packages/shell/src/ui/Offer.tsx";
import { SaveRefused } from "../../../../packages/shell/src/ui/SaveRefused.tsx";
import { BeatBy, EndLine, GivesUp, LastRuns, StreakLine } from "../../../../packages/shell/src/ui/Past.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { DIFFICULTIES, givesUpLine, streakLine } from "../../../../packages/shell/src/session/past.ts";
import { SETTINGS_TIP } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { wordsOf } from "../../../../packages/core/src/index.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { LOGO } from "../art.tsx";
import type { BerthItem } from "../chart.tsx";
import { BerthCard, BerthHead, TrainBar, bible, fittingOf } from "../chart.tsx";
import { backdropOf } from "../scene.tsx";
import { FIND_SAID, Lines, OPEN_REMOVAL, OfferedCard, Paid, Plain, Price, RelicDim, RemovalDim, RemoveCard, ShedPair, SoldSlot, TraderPicture, berthOf, berthOfCard, breaths, copyOf, panelKey, TrainAtRest, fittingsOf, trainBuilt, trainNow, pilesOf, removalOf, shedOut, WithRemoval } from "../pages.tsx";
import { AGAIN } from "../ran.ts";
import { castName, closingOf, metBefore } from "../said.ts";
import type { Shape } from "../shape.tsx";
import { START_LINK, StartLink } from "../start.tsx";
import { CONTROL, ZONE, faceOf, pageObs } from "../shape.tsx";
import { MARK_TIPS, TITLE_LINE, TITLE_ENGINE, TITLE_PLACE, DifficultyButton, difficulties, useStaged } from "../title.tsx";
import { KINDS } from "../words.tsx";
import { BAR_H, GAP, SIDE, TAP } from "./rect.tsx";
import { PhoneRunBody } from "./chart.tsx";
import { BUTTON_PAD, ENDING_LINE_PX, ENDING_NAME_PX, PAST_LINE_PX, PHONE_FACE, REWARD_HEAD_PX, TITLE_LINE_PX, WAY_PX, phoneEndingLayout, phoneFrame, phoneRewardLayout, phoneShedLayout, phoneShopLayout, phoneTitleLayout, phoneWays } from "./pages.tsx";
import { FindPlace, findLayout } from "../find.tsx";

type Props = ViewProps<Shape>;

const W = wordsOf(game);
const RELIC = W.relic ?? "relic";

/** A part of the page in its rect. */
const Abs = (props: { readonly r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly children?: ReactNode; readonly style?: CSSProperties; readonly region?: string }) => (
  <div data-region={props.region} style={{ ...at(props.r), ...props.style }}>
    {props.children}
  </div>
);

/** A column that scrolls up and down by finger, inside its rect. */
const SCROLLS_DOWN: CSSProperties = { overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain", touchAction: "pan-x pan-y" };
/** A row that scrolls sideways by finger. */
const SCROLLS_ALONG: CSSProperties = { overflowX: "auto", overflowY: "hidden", overscrollBehavior: "contain", touchAction: "pan-x pan-y", flexWrap: "nowrap" };

/**
 * A row that scrolls sideways by finger. While things stand past its right edge, or are cut by it, a mark there says how many, and a press
 * of it goes on to them; `past`: how many at first. Regression (a player's look,
 * 2026-12-22): the shop's two fittings stood off the edge at 844 by 390 with nothing to say so.
 */
function Along(props: { readonly past: number; readonly zone?: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const row = useRef<HTMLDivElement | null>(null);
  const [past, setPast] = useState(props.past);
  const tip = useTip({ title: `${past} more`, line: "Swipe the row, or press here." });
  const count = () => {
    const el = row.current;
    if (el === null) return;
    const edge = el.getBoundingClientRect().right;
    setPast([...el.children].map((c) => c.getBoundingClientRect()).filter((r) => r.right > edge + 8).length);
  };
  useEffect(count);
  return (
    <div style={{ position: "relative", alignSelf: "stretch" }}>
      <div ref={row} data-zone={props.zone} onScroll={count} style={{ display: "flex", gap: GAP, ...props.style, ...SCROLLS_ALONG }}>
        {props.children}
      </div>
      {past > 0 && (
        <button type="button" {...tip} tabIndex={-1} aria-label={`${past} more to the right`} data-control="scroll-more" data-scroll-more="along" className="display" onClick={() => row.current?.scrollBy({ left: row.current.clientWidth * 0.8, behavior: "smooth" })} style={{ position: "absolute", right: 0, bottom: 0, width: ALONG_W, height: TAP, minWidth: 0, minHeight: 0, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, fontSize: 15, borderRadius: TAP / 2 }}>
          +{past}
          <svg width={14} height={14} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" style={{ fill: "none", stroke: "currentColor", strokeWidth: 3.5, strokeLinecap: "round", strokeLinejoin: "round" }} />
          </svg>
        </button>
      )}
    </div>
  );
}
/** The mark's width: "+3" and its chevron. */
const ALONG_W = 58;

/** A way on at the column's foot: the page's action, a tap tall and the column wide. */
function Way(props: { readonly r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly actionKey: ActionKey; readonly tip: { readonly title: string; readonly line: string }; readonly moveOn: string; readonly children: ReactNode }) {
  return (
    <Plain actionKey={props.actionKey} tip={props.tip} moveOn={props.moveOn} style={{ ...at(props.r), minWidth: 0, minHeight: 0, padding: 0, fontSize: WAY_PX }}>
      {props.children}
    </Plain>
  );
}

// ---- the title and the new-run page --------------------------------------------------------------------------------

/** A mark in a top corner, a tap tall: a tap says whose it is. */
function Mark(props: { readonly artKey: string; readonly alt: string; readonly tip: { readonly title: string; readonly line: string }; readonly r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly name: string }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} data-logo={props.name} role="img" aria-label={props.alt} style={{ ...at(props.r), display: "block" }}>
      <Art artKey={props.artKey} w={props.r.w} h={props.r.h} alt={props.alt} fit="contain" />
    </span>
  );
}

/** The poster on a phone: the place, the engine on the rail, the logo at the top left, the two marks along the foot. */
function PhonePoster(props: { readonly L: ReturnType<typeof phoneTitleLayout>; readonly alt: string }) {
  const { L } = props;
  const { w, h } = L.size;
  const part = (name: string) => L.parts.find((p) => p.name === name)!.r;
  const engine = part("engine");
  const staged = useStaged();
  return (
    <>
      {!staged && (
        <>
          <Abs r={{ x: 0, y: 0, w, h }}>
            <Art artKey={TITLE_PLACE} w={w} h={h} fit="cover" style={{ objectPosition: "50% 0%" }} />
          </Abs>
          <Abs r={engine}>
            <Art artKey={TITLE_ENGINE} w={engine.w} h={engine.h} fit="contain" />
          </Abs>
        </>
      )}
      <h1 data-logo="title" style={{ ...at(L.logo), margin: 0 }}>
        <Art artKey={LOGO.title} w={L.logo.w} h={L.logo.h} alt={props.alt} fit="contain" />
      </h1>
      <Mark artKey={LOGO.railway} alt="CowTrain" tip={MARK_TIPS.railway} r={part("cowtrain")} name="cowtrain" />
      <Mark artKey={LOGO.authority} alt="CowTrans" tip={MARK_TIPS.authority} r={part("cowtrans")} name="cowtrans" />
    </>
  );
}

/** The board's look under the rail. */
const BOARD: CSSProperties = { borderRadius: "var(--radius)", textAlign: "center", padding: 8, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: GAP };
const BUTTONS: CSSProperties = { display: "flex", gap: 8, justifyContent: "center", flexWrap: "nowrap" };
const BUTTON: CSSProperties = { fontSize: WAY_PX, minHeight: TAP, padding: `0 ${BUTTON_PAD}px` };
/** A tooltip sized by its words alone (a price, the pay, a heading): a finger's size at least. */
const FINGER: CSSProperties = { minWidth: TAP, minHeight: TAP, justifyContent: "center" };
/**
 * An offered card's kind and what it means, said in the card's own tooltip on a phone, where the card draws no kind tag:
 * the tag stood at the card's middle, and a tap there opened the kind's tooltip in place of taking the card.
 */
const kindSays = (kind: string): string => (KINDS[kind] === undefined ? "" : `${kind[0]!.toUpperCase()}${kind.slice(1)}: ${KINDS[kind]} `);

/** A pile's copies under its top a finger's width apart, each pressed by its own strip (pages.tsx `Pile`). */
const PILE_STEP_PHONE = TAP;

/** The most of his last runs the title's board marks on a phone, a finger wide each. */
const MARKS = 5;

/** The title on a phone: the poster, and on the board its line, its buttons in one row, and what he did before under them. */
export function PhoneTitle(props: Props) {
  const store = useStore();
  const words = store.game.words;
  const save = props.model.shell.save;
  const credits = (words.credits ?? []).length > 0;
  const going = goingOn(save);
  const row = [...(going === null ? ["NEW RUN"] : going.first ? [going.label, "NEW RUN"] : ["NEW RUN", going.label]), "SETTINGS", ...(credits ? ["CREDITS"] : [])];
  const L = phoneTitleLayout(props.box.size, { line: TITLE_LINE, rows: [row], notes: save.kind === "stale" ? [save.said] : [], marks: Math.min(MARKS, store.past.last.length), link: START_LINK });
  const button: CSSProperties = { ...BUTTON, padding: `0 ${L.pad}px` };
  const onward = going !== null && (
    <TipButton words={going.words} data-control="continue" data-move-on="continue" onClick={() => props.send({ kind: "continue" })} style={button}>
      {going.label}
    </TipButton>
  );
  return (
    <div data-region="title" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <PhonePoster L={L} alt={words.title} />
      <div data-region="title-board" className="plate" style={{ ...at(L.board), ...BOARD }}>
        {TITLE_LINE !== "" && (
          <p data-words="story" style={{ margin: 0, fontSize: 14, lineHeight: 1.32 }}>
            {TITLE_LINE}
          </p>
        )}
        {save.kind === "stale" && <SaveRefused save={save} />}
        <div style={BUTTONS}>
          {going?.first === true && onward}
          <TipButton words={{ title: "New run", line: "Choose how hard, then start a run from the beginning." }} data-control="new-run" data-move-on="new-run" onClick={() => props.send({ kind: "newRunPage" })} style={button}>
            NEW RUN
          </TipButton>
          {going?.first === false && onward}
          <TipButton words={SETTINGS_TIP} data-control="settings" onClick={() => props.send({ kind: "drawer", open: SETTINGS_DRAWER })} style={button}>
            SETTINGS
          </TipButton>
          {credits && (
            <TipButton words={CREDITS_TIP} data-control="credits" onClick={() => props.send({ kind: "drawer", open: CREDITS_DRAWER })} style={button}>
              CREDITS
            </TipButton>
          )}
        </div>
        {L.past !== null && (
          <div data-region="past" style={{ ...BUTTONS, alignItems: "center", height: L.past.h }}>
            <StreakLine style={{ fontSize: PAST_LINE_PX }} />
            <LastRuns most={MARKS} />
          </div>
        )}
      </div>
      {L.link !== null && <StartLink send={props.send} style={{ ...at(L.link), display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", fontSize: TITLE_LINE_PX, color: "var(--paper)" }} />}
    </div>
  );
}

/** The new-run page on a phone: the poster, and on the board the difficulty, its notices, and BACK and START. */
export function PhoneNewRun(props: Props) {
  const store = useStore();
  const variants = store.game.engine.variants;
  const [difficulty, setDifficulty] = useState<Difficulty>(store.lastDifficulty);
  const [variant, setVariant] = useState<string | null>(props.model.shell.variant);
  const tuning = store.inTuning && variants.length > 1;
  const givesUp = store.givesUp();
  const notes = [...(store.recordNotice ? [RECORD_NOTICE] : []), ...(givesUp === null ? [] : [givesUpLine(givesUp)])];
  // Its room is kept where either difficulty has something to say, so START stands still as he picks one.
  const line = DIFFICULTIES.map((d) => streakLine(store.past.streaks[d], d)).find((l) => l !== null) ?? "";
  const L = phoneTitleLayout(props.box.size, { line, rows: [["REGULAR", "HARD", "BACK", "START"], ...(tuning ? [variants.map((v) => v.title.toUpperCase())] : [])], notes });
  return (
    <div data-region="new-run" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <PhonePoster L={L} alt={store.game.words.title} />
      <div data-region="title-board" className="plate" style={{ ...at(L.board), ...BOARD }}>
        <StreakLine difficulty={difficulty} style={{ fontSize: TITLE_LINE_PX, lineHeight: 1.32 }} />
        {store.recordNotice && (
          <p className="small" data-region="record-notice" style={{ margin: 0, fontSize: 12 }}>
            {RECORD_NOTICE}
          </p>
        )}
        <GivesUp style={{ fontSize: 12, maxWidth: "none" }} />
        <div style={BUTTONS}>
          <span role="radiogroup" aria-label="Difficulty" style={{ display: "contents" }}>
            {difficulties(store.game.words.hard ?? HARD_LINE).map((d) => (
              <DifficultyButton key={d.v} d={d} on={difficulty === d.v} onPick={() => setDifficulty(d.v)} style={BUTTON} />
            ))}
          </span>
          <TipButton words={{ title: "Back", line: "Return to the title." }} data-control="back" onClick={() => props.send({ kind: "title" })} style={BUTTON}>
            BACK
          </TipButton>
          <TipButton words={{ title: "Start", line: `Begin the run on ${difficulty === "hard" ? "Hard" : "Regular"}.` }} data-control="start" data-move-on="start" onClick={() => props.send({ kind: "newRun", difficulty, variant })} style={BUTTON}>
            START
          </TipButton>
        </div>
        {tuning && (
          <div role="radiogroup" aria-label="Tuning" style={BUTTONS}>
            {variants.map((v) => (
              <TipButton key={v.name} words={{ title: v.title, line: "Play the game as it is tuned this way." }} role="radio" aria-checked={variant === v.name} data-selected={variant === v.name ? "true" : undefined} data-setting={`variant-${v.name}`} onClick={() => setVariant(v.name)} style={BUTTON}>
                {v.title.toUpperCase()}
              </TipButton>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---- a Berth's row, in a page's column ---------------------------------------------------------------------------------

/** A Berth's choice in the content's column on a phone: its heading, and its cards in a row that scrolls sideways. */
function PhoneBerth(props: { readonly berth: readonly BerthItem[]; readonly o: NonNullable<ReturnType<typeof pageObs>>["inner"] }) {
  const first = props.berth[0]!;
  const f = fittingOf(props.o, first.fitting);
  return (
    <div data-region="berth" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, marginTop: 8 }}>
      <BerthHead fitting={first.fitting} title={f.name} line={f.text} style={{ height: TAP, minWidth: TAP }}>
        <span style={{ fontSize: 16 }}>
          <Words text={`Pick a card for carriage ${first.flatcar}`} />
        </span>
      </BerthHead>
      <div data-zone="berth" style={{ display: "flex", gap: GAP, alignSelf: "stretch", ...SCROLLS_ALONG }}>
        {props.berth.map((b) => {
          const c = props.o.run.deck.find((x) => (x.uid as unknown as number) === b.card);
          const name = c?.name ?? "this card";
          return (
            <BerthCard key={b.key} actionKey={b.key} tip={{ title: `Put ${name} on carriage ${b.flatcar}`, line: "It rides there in every fight from now on, coupled free from the first turn." }}>
              {c !== undefined && <Card face={faceOf(c)} w={PHONE_FACE.w} h={PHONE_FACE.h} zone="berth" kindWord={false} />}
            </BerthCard>
          );
        })}
      </div>
    </div>
  );
}

// ---- the reward ------------------------------------------------------------------------------------------------------

/** What a fight paid and healed, each a finger's size. */
const PaidGold = (props: { readonly n: number }) => <Paid style={FINGER} glyph="gold" n={`+${props.n}`} tip={{ title: `Paid ${props.n}`, line: "The fight's pay, for the Cash Cow's shop." }} />;
const PaidHeal = (props: { readonly n: number }) => <Paid style={FINGER} glyph="health" n={`+${props.n}`} tip={{ title: `Healed ${props.n}`, line: "Daisy's health, back after the fight." }} />;

/** After a fight, on a phone: the heading and what it paid over the cards; its closing line and SKIP in the column. */
export function PhoneReward(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined || o.screen.view !== "reward") return <TrainBar model={m} send={props.send} />;
  const choice = o.screen.choice;
  if (choice.choice !== "card") return <PhoneFind {...props} />;
  const keyOf = (card: string): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeCard" && (l.action.action as { card?: string }).card === card)?.key ?? null;
  const skip = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")?.key ?? null;
  const berth = berthOf(m);
  const won = m.won ?? null;
  const beaten = won === null ? undefined : Object.values(game.content.cases).find((c) => c.name === won.fight);
  const close = beaten === undefined ? null : closingOf(beaten.id as string, metBefore(o, won!.fight));
  const paid = won === null ? 0 : (won.gold > 0 ? 1 : 0) + (won.heal > 0 ? 1 : 0);
  const set = berth.length === 0 && m.berthed !== undefined ? `${m.berthed.name} rides on carriage ${m.berthed.flatcar}` : "";
  const L = phoneRewardLayout(props.box.size, { cards: choice.options.length, paid, ways: skip === null ? 0 : 1, berth: berth.length, close: close === null ? "" : `${close.by}: ${close.text}`, set });
  const f = L.frame;
  const way = (i: number) => L.parts.find((p) => p.name === `way ${i + 1}`)!.r;
  return (
    <>
      <div data-region="reward" style={{ ...at(f.content), ...SCROLLS_DOWN }}>
        {won !== null && (
          <div data-region="haul" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h2 className="display" style={{ margin: 0, fontSize: REWARD_HEAD_PX, lineHeight: 1.32 }}>
              {won.fight}: beaten
            </h2>
            {won.gold > 0 && <PaidGold n={won.gold} />}
            {won.heal > 0 && <PaidHeal n={won.heal} />}
          </div>
        )}
        <Along past={0} zone={ZONE.reward} style={{ justifyContent: L.scrolls ? "flex-start" : "center" }}>
          {choice.options.map((c, i) => (
            <OfferedCard key={`${c.card}-${i}`} face={c} uid={1000 + i} actionKey={keyOf(c.card)} zone={ZONE.reward} w={L.face.w} h={L.face.h} kindWord={false} tip={{ title: `Take ${c.name}`, line: `${kindSays(c.type)}It goes into your deck.` }} />
          ))}
        </Along>
        {berth.length > 0 && <PhoneBerth berth={berth} o={o} />}
      </div>
      {set !== "" && (
        <Abs r={L.setBox}>
          <p data-region="berth-set" style={{ margin: 0, fontSize: 13, lineHeight: 1.32 }}>
            <Words text={set} />
          </p>
        </Abs>
      )}
      {close !== null && (
        <Abs r={L.closeBox} style={SCROLLS_DOWN}>
          <p data-said="close" data-words="story" style={{ margin: 0, fontSize: 12, lineHeight: 1.32 }}>
            <span className="display">{close.by}: </span>
            {close.text}
          </p>
        </Abs>
      )}
      {skip !== null && (
        <Way r={way(0)} actionKey={skip} tip={{ title: "Skip", line: "Take no card, and go on." }} moveOn="skip">
          SKIP
        </Way>
      )}
      <TrainBar model={m} send={props.send} />
    </>
  );
}

/** How far the land fades out before the column of words. */
const COLUMN_FADE = 28;

/**
 * Where fittings are found, on a phone (find.tsx): the place over the whole page, the carriage with the fittings on it in
 * the content's column, and in the column at the right what the page is and who says it, over LEAVE.
 */
function PhoneFind(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const found = fittingsOf(m);
  if (o === null || found === null) return null;
  const { size, bleed } = props.box;
  const berth = berthOf(m);
  const spread = Math.max(bleed?.left ?? 0, bleed?.right ?? 0);
  const won = m.won ?? null;
  const beaten = won === null ? undefined : Object.values(game.content.cases).find((c) => c.name === won.fight);
  const close = won === null ? { by: FIND_SAID.by, text: FIND_SAID.line } : beaten === undefined ? null : closingOf(beaten.id as string, metBefore(o.inner, won.fight));
  const leave = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "leaveRelic")?.key ?? null;
  const col = phoneFrame(size).column;
  const { ways, top } = phoneWays(col, leave === null ? 0 : 1);
  const l = findLayout({ w: col.x - GAP, h: size.h - BAR_H, bleed: spread, spread: size.w - col.x + GAP, n: found.length, head: 0, phone: true });
  const words: Rect = { ...col, h: top - col.y };
  return (
    <>
      <div data-region="reward" style={{ position: "absolute", left: 0, right: 0, top: BAR_H, bottom: 0 }}>
        <FindPlace l={l} picture={backdropOf(o.inner.run.act)} cars={trainNow(o)} found={found} finder={false} phone />
        {/* The words' ground at the right, the land going under it with no hard edge. */}
        <div aria-hidden="true" style={{ position: "absolute", left: col.x - GAP - COLUMN_FADE, right: -spread, top: 0, bottom: 0, background: `linear-gradient(to right, transparent, color-mix(in srgb, var(--ground) 88%, transparent) ${COLUMN_FADE}px)` }} />
      </div>
      <Abs r={words} style={{ ...SCROLLS_DOWN, display: "flex", flexDirection: "column", gap: 6 }}>
        <h2 className="display" style={{ margin: 0, fontSize: REWARD_HEAD_PX, lineHeight: 1.2 }}>
          {won === null ? FIND_SAID.title : `${won.fight}: beaten`}
        </h2>
        {won !== null && (won.gold > 0 || won.heal > 0) && (
          <div data-region="haul" style={{ display: "flex", gap: 8 }}>
            {won.gold > 0 && <PaidGold n={won.gold} />}
            {won.heal > 0 && <PaidHeal n={won.heal} />}
          </div>
        )}
        {close !== null && (
          <p data-said={won === null ? "find" : "close"} data-words="story" style={{ margin: 0, fontSize: 13, lineHeight: 1.32 }}>
            <span className="display">{close.by}: </span>
            {close.text}
          </p>
        )}
        {/* Who says so, where the column has the room under his words. */}
        {won === null && berth.length === 0 && (
          <span aria-hidden="true" data-stood="stoker" style={{ flex: "1 1 0", minHeight: 0, maxHeight: 150, marginTop: "auto" }}>
            <Art artKey="char/stoker/idle" w={col.w} h={150} fit="contain" alt="" style={{ width: "100%", height: "100%", objectPosition: "bottom" }} />
          </span>
        )}
        {/* A Berth still waiting for its card is offered wherever the run stands. */}
        {berth.length > 0 ? <PhoneBerth berth={berth} o={o.inner} /> : m.berthed !== undefined && (
          <p data-region="berth-set" style={{ margin: 0, fontSize: 13, lineHeight: 1.32 }}>
            <Words text={`${m.berthed.name} rides on carriage ${m.berthed.flatcar}`} />
          </p>
        )}
      </Abs>
      {leave !== null && (
        <Way r={ways[0]!} actionKey={leave} tip={{ title: "Leave it", line: `Take no ${RELIC}, and go on.` }} moveOn="leave">
          LEAVE
        </Way>
      )}
      <TrainBar model={m} send={props.send} />
    </>
  );
}

// ---- the shop ----------------------------------------------------------------------------------------------------------

/** What she asks for one thing on the crate, under it, `h` tall (phone/pages.tsx `phoneShopLayout`). */
function CratePrice(props: { readonly n: number; readonly h: number; readonly on: ActionKey | null }) {
  const small = props.h < TAP;
  return (
    <span style={{ height: props.h, minWidth: TAP, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Price n={props.n} on={props.on === null ? [] : [props.on]} tip={{ title: `Costs ${props.n}`, line: "What she asks for it." }} still={small} dim={props.on === null} style={small ? { lineHeight: 1 } : FINGER} />
    </span>
  );
}

/** The width a fitting of the crate is drawn at on a phone: the shell's offer row, its picture beside its words. */
const CRATE_RELIC_W = 240;

/** The removal's control in the column. */
const REMOVE_PHONE: CSSProperties = { minWidth: 0, padding: "0 4px", fontSize: 13, gap: 4, textAlign: "center" };

/** The Cash Cow's shop on a phone: the crate in a row that scrolls sideways; her line, the removal and LEAVE in the column. */
export function PhoneShop(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined || o.screen.view !== "fence") return <TrainBar model={m} send={props.send} />;
  const s = o.screen;
  const key = (t: string, test: (a: Record<string, unknown>) => boolean): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === t && test(l.action.action as unknown as Record<string, unknown>))?.key ?? null;
  const leave = key("leaveFence", () => true);
  const removal = removalOf(m);
  const said = breaths(castName("trader"), bible(`shop/act-${o.run.act}`));
  // The removal keeps its place while the scrip does not reach it, as on a desk.
  const L = phoneShopLayout(props.box.size, { cards: s.cards.length, relics: s.relics.length, removal: !s.removalUsed, line: said.map((x) => x.text).join(" ") });
  const f = L.frame;
  const named = (n: string) => L.parts.find((p) => p.name === n)?.r;
  return (
    <WithRemoval {...props} top={BAR_H}>
      <div data-region="shop" style={{ ...at(f.content), ...SCROLLS_DOWN }}>
          <Along past={s.cards.length + s.relics.length - L.parts.filter((p) => p.name.startsWith("price")).length} style={{ alignItems: "flex-start" }}>
            {s.cards.map((c, i) => {
              const k = c.sold ? null : key("buyCard", (a) => a["card"] === c.card.card);
              return (
                <div key={`${c.card.card}-${i}`} data-zone={ZONE.shop} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "none" }}>
                  {c.sold ? <SoldSlot w={L.face.w} h={L.face.h} /> : <OfferedCard face={c.card} uid={2000 + i} actionKey={k} zone={ZONE.shop} w={L.face.w} h={L.face.h} kindWord={false} tip={{ title: `Buy ${c.card.name} for ${c.price}`, line: `${kindSays(c.card.type)}It goes into your deck.` }} why={{ title: `${c.card.name} costs ${c.price}`, line: `You have ${o.run.gold}.` }} />}
                  {!c.sold && (
                    <CratePrice n={c.price} h={L.priceH} on={k} />
                  )}
                </div>
              );
            })}
            {s.relics.map((r) => {
              const k = r.sold ? null : key("buyRelic", (a) => a["relic"] === r.relic);
              return (
                <div key={r.relic} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: "none", width: CRATE_RELIC_W }}>
                  {r.sold ? <SoldSlot w={CRATE_RELIC_W} h={L.face.h} /> : k === null ? <RelicDim width={CRATE_RELIC_W} name={r.name} text={r.text} relic={r.relic} why={{ title: `${r.name} costs ${r.price}`, line: `You have ${o.run.gold}.` }} least={L.face.h} /> : <ThingOffer thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} actionKey={k} width={CRATE_RELIC_W} take={{ title: `Buy ${r.name} for ${r.price}`, line: `Bolt this ${RELIC} on for the rest of the run.` }} style={{ width: CRATE_RELIC_W, minHeight: L.face.h }} />}
                  {!r.sold && (
                    <CratePrice n={r.price} h={L.priceH} on={k} />
                  )}
                </div>
              );
            })}
          </Along>
      </div>
      <Abs r={L.lineBox} region="shop-line" style={{ ...SCROLLS_DOWN, display: "flex", flexDirection: "column", gap: 4 }}>
        <TraderPicture />
        {/* Her line at the size the column is laid out for (a caption's 20 px would not fit its width). */}
        <p data-said="shop" style={{ margin: 0, fontSize: 12, lineHeight: 1.32 }}>
          <span className="display" data-words="screen">
            {castName("trader")}:{" "}
          </span>
          <span data-words="story">{bible(`shop/act-${o.run.act}`)}</span>
        </p>
      </Abs>
      {removal !== null ? <RemoveCard price={removal.price} on={removal.keys} onOpen={() => props.send(OPEN_REMOVAL)} style={{ ...at(named("remove a card")!), ...REMOVE_PHONE }} /> : !s.removalUsed && <RemovalDim price={s.removalPrice} gold={o.run.gold} style={{ ...at(named("remove a card")!), ...REMOVE_PHONE }} />}
      {leave !== null && (
        <Way r={named("leave")!} actionKey={leave} tip={{ title: "Leave", line: `${W.leaveShop[0]!.toUpperCase()}${W.leaveShop.slice(1)}, and roll on.` }} moveOn="leave">
          LEAVE
        </Way>
      )}
      <TrainBar model={m} send={props.send} />
    </WithRemoval>
  );
}

// ---- the engine shed ---------------------------------------------------------------------------------------------------

/** The engine shed on a phone: each card as it is beside its copies worked on, down a column that scrolls; DONE in the corner. */
export function PhoneShed(props: Props) {
  const m = props.model;
  const lt = pageObs(m);
  const o = lt?.inner;
  if (o === undefined || o.screen.view !== "study") return <TrainBar model={m} send={props.send} />;
  const ups = o.screen.upgrades;
  const key = (uid: number): ActionKey | null => m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "upgrade" && (l.action.action.card as unknown as number) === uid)?.key ?? null;
  const done = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "finishStudy")?.key ?? null;
  const now = (uid: number) => o.run.deck.find((d) => (d.uid as unknown as number) === uid);
  const groups = pilesOf(ups, (c) => {
    const uid = c.uid as unknown as number;
    return copyOf(now(uid) ?? c, berthOfCard(lt ?? null, uid));
  });
  const L = phoneShedLayout(props.box.size);
  const f = L.frame;
  const named = (n: string) => L.parts.find((p) => p.name === n)!.r;
  return (
    <>
      <div data-region="shed" style={{ ...at(f.content), ...SCROLLS_DOWN }}>
        <div data-zone={ZONE.shed} style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {groups.map((g) => {
            return <ShedPair key={g.id} copies={g.copies.map((c) => ({ up: c, uid: c.uid as unknown as number, actionKey: key(c.uid as unknown as number) }))} now={now} berth={berthOfCard(lt ?? null, g.copies[0]!.uid as unknown as number)} face={L.face} arrow={24} step={PILE_STEP_PHONE} />;
          })}
        </div>
      </div>
      <Abs r={named("heading")}>
        <h2 className="display" style={{ margin: 0, fontSize: REWARD_HEAD_PX, lineHeight: 1.32 }}>
          {W.dayOffName.study}
        </h2>
      </Abs>
      {done !== null && (
        <Way r={named("done")} actionKey={done} tip={shedOut(o).tip} moveOn="done">
          {shedOut(o).word}
        </Way>
      )}
      <TrainBar model={m} send={props.send} />
    </>
  );
}

// ---- the ending --------------------------------------------------------------------------------------------------------

/** A way on in its own rect. */
const WAY: CSSProperties = { minWidth: 0, minHeight: 0, padding: 0, fontSize: WAY_PX };

/** The run's end on a phone: its picture at the left over the story's lines; what the run was and the ways on in the column at the right. */
export function PhoneEnding(props: Props) {
  const lt = pageObs(props.model);
  const o = lt?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const panel = o?.screen.view === "over" ? o.screen.ending[0] : undefined;
  const lines = won
    ? (panel?.lines ?? []).map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says }))
    : [
        { by: castName("villain"), text: bible("loss/line") },
        { by: castName("player"), text: bible("loss/answer") },
      ];
  const title = won ? (story.scenes.find((s) => s.key === "a3-end")?.title ?? "") : "";
  const L = phoneEndingLayout(props.box.size, { won, lines });
  const { w: Wd, h: Hd } = props.box.size;
  return (
    <>
      {!won && o !== undefined && (
        <div data-region="ending-place" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Art artKey={backdropOf(o.run.act)} w={Wd} h={Hd} fit="cover" />
          <span style={{ position: "absolute", inset: 0, background: "var(--game-band)", opacity: 0.55 }} />
        </div>
      )}
      <div data-region="ending" style={{ position: "absolute", inset: 0 }}>
        <span data-region="ending-picture" style={{ ...at(L.picture), display: "block", borderRadius: won ? 8 : 0, overflow: "hidden" }}>
          {won ? panel === undefined ? <TrainAtRest cars={trainBuilt(props.model)} w={L.picture.w} h={L.picture.h} /> : <Art artKey={panelKey(panel.panel)} w={L.picture.w} h={L.picture.h} fit="cover" /> : <Art artKey="char/villain/idle" w={L.picture.w} h={L.picture.h} fit="contain" alt={castName("villain")} />}
        </span>
        <Abs r={L.lines} style={{ ["--fs-lg" as string]: `${ENDING_LINE_PX}px`, ["--fs-sm" as string]: `${ENDING_NAME_PX}px` } as CSSProperties}>
          <Lines lines={lines} />
        </Abs>
        <Abs r={L.run} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: GAP, textAlign: "center" }}>
          {title !== "" && <h1 style={{ fontSize: 22, margin: 0 }}>{title}</h1>}
          <BeatBy />
          <EndLine style={{ fontSize: 14, lineHeight: 1.32 }} />
          <LastRuns />
        </Abs>
        {o !== undefined && <AgainButton label={AGAIN} difficulty={o.run.difficulty} send={props.send} style={{ ...at(L.again), ...WAY }} />}
        <ChooseButton send={props.send} style={{ ...at(L.choose), ...WAY }} />
        <TipButton words={{ title: "Title", line: won ? "Back to the title. The run is won." : "Back to the title." }} data-control={CONTROL.toTitle} data-move-on="title" onClick={() => props.send({ kind: "title" })} style={{ ...QUIET, ...at(L.title), ...WAY }}>
          TITLE
        </TipButton>
      </div>
      <TrainBar model={props.model} send={props.send} />
    </>
  );
}

// ---- the water tower ---------------------------------------------------------------------------------------------------

/** A drink just taken at Water, on a phone: what it healed, Clinker and his line, in the row over the chart whose ways go on. */
export function PhoneRest(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const tip = useTip({ title: `Healed ${heal}`, line: "Daisy's health, back from the water tower." }, { page: "t:water" });
  const note = (
    <>
      <span {...tip} role="img" aria-label={`Healed ${heal}`} className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minWidth: TAP, minHeight: TAP, flex: "none", fontSize: 22, color: "var(--game-chart-creek, currentColor)" }}>
        <Glyph name="water" size={28} />
        <span>+{heal}</span>
      </span>
      <span data-region="rest-stoker" style={{ display: "block", width: TAP, height: TAP, flex: "none" }}>
        <Art artKey="char/stoker/idle" w={TAP} h={TAP} fit="contain" alt="" />
      </span>
      <p data-said="rest" style={{ margin: 0, flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1.3 }}>
        <span className="display" data-words="screen" style={{ marginRight: 6 }}>
          {castName("stoker")}
        </span>
        <span data-words="story">{bible("water/line")}</span>
      </p>
    </>
  );
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <PhoneRunBody model={props.model} size={props.box.size} note={note} />
      <TrainBar model={props.model} send={props.send} />
    </div>
  );
}
