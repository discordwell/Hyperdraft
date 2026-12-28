// The wiki's frame on a page of the shell's: what the root (Root.tsx) is given to draw with here. The way through the wiki
// is the shell's store (wiki/store.ts), the cards, the pictures and the signs are the ones the game's own pages draw, and
// under it stands the page itself, stepped back (wiki/StepBack.tsx).

import type { ComponentType } from "react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Entries } from "../../../../wiki/src/entries.ts";
import { signOf } from "../../../../wiki/src/meant.ts";
import { useDesignBox, useForm } from "../../app/box.ts";
import { useSnap, useStore } from "../../app/context.tsx";
import { hasCorner } from "../../app/corner.ts";
import { inputKind } from "../../app/input.ts";
import { tutorialTip } from "../../app/starts.ts";
import type { Store } from "../../app/store.ts";
import type { CardFace, GameShape, WikiFrame } from "../../game.ts";
import { WhyLost } from "../../lookback/WhyLost.tsx";
import { useLostFight } from "../../lookback/asking.ts";
import { Art } from "../../ui/Art.tsx";
import { FoeSheets, paintedOf, useFoePicture } from "../../ui/Foe.tsx";
import { Glyph } from "../../ui/Glyph.tsx";
import { SoundButton, Speaker } from "../../ui/Sound.tsx";
import { against } from "../../ui/Tip.tsx";
import { Card } from "../../ui/card/Card.tsx";
import type { ExplainAt } from "../../ui/explain.ts";
import { ExplainContext } from "../../ui/explain.ts";
import { chassisOf } from "../../ui/sort.ts";
import { hostedPage } from "../ask-site.ts";
import { litNow, onLit } from "../Framed.tsx";
import { isLooking } from "../glance.ts";
import type { LitThing } from "../lit-thing.ts";
import { pilesIn, standsAt } from "../lit.ts";
import { pagesNow, reachedNow, subscribePages } from "../pages.ts";
import { railOf, stoodBack } from "../room.ts";
import { Z, pageAway } from "../StepBack.tsx";
import type { WikiState } from "../store.ts";
import { wiki } from "../store.ts";
import type { CardLook, Draw, PicLook, SignLook } from "./draw.ts";
import { madeOf, nowAt, untold } from "./made.ts";
import { Plan } from "../Planned.tsx";
import type { Nav } from "./Root.tsx";
import { WikiRoot } from "./Root.tsx";
import type { LitPage } from "./state.ts";

// ---- what the game's own pages draw ------------------------------------------------------------------------------------

type Game = Store<GameShape>["game"];

/** Each card with what it becomes, as printed: made once a card, for a list draws a hundred of them. */
const drawn = new WeakMap<Game, Map<string, readonly CardFace[]>>();
function facesOf(store: Store<GameShape>, id: string): readonly CardFace[] {
  const { game } = store;
  const known = drawn.get(game) ?? new Map<string, readonly CardFace[]>();
  drawn.set(game, known);
  const had = known.get(id);
  if (had !== undefined) return had;
  const face = game.wiki?.cardFace?.(id) ?? null;
  const faces = face === null ? [] : [face, ...against(face, game.upgradesOf?.(face, store.getSnapshot().model) ?? [])];
  known.set(id, faces);
  return faces;
}

/**
 * Which of its faces a card on the page has, 0 as found. Regression (2026-12-24): a game may count its tiers from 1 (core
 * `Tuning.starterTier`), and the list of what stands on the page had each card of the hand a level higher than it was.
 */
export function stepAmong(faces: readonly Pick<CardFace, "tier">[], has: NonNullable<LitThing["face"]>): number {
  const at = has.tier === undefined ? -1 : faces.findIndex((f) => f.tier === has.tier);
  return at >= 0 ? at : (has.tier ?? (has.upgraded ? 1 : 0));
}

/** A card's height for its width of 1, as the shell's pages offer it. */
const TALL = 1.4;
/** From this width on a card says its kind: on a phone's smallest its picture is a strip, and the kind's word lay over the name. */
const KIND_FROM = 110;
/**
 * The least a card's name goes down to, px, by how wide the card stands: as its words, less on a small one, and on the
 * smallest, which is a phone's, as on every small card there. Regression (2026-12-24, one game's lead): it was told nothing,
 * and on the small cards of a desk the names went down to 9 px.
 */
const nameLeast = (w: number): number => (w >= 160 ? 15 : w >= 136 ? 13 : 11);

/** The card of the game's pages: its own, where its dress has one. */
const cardBy = ({ Card: Own = Card }: WikiFrame): ComponentType<CardLook> => (props) => {
  const faces = facesOf(useStore(), props.id), face = faces[Math.min(props.tier, faces.length - 1)];
  // Its words lead to their pages by the frame's own listener, and open no explanation of the page's.
  return face === undefined ? null : <Own face={face} w={props.w} h={Math.round(props.w * TALL)} read tips={false} textLeast={15} nameLeast={nameLeast(props.w)} wordsFirst kindWord={props.w >= KIND_FROM} />;
};

/** A foe as it stands: on the floor of its box, and as large as the box lets it be. */
function FoeOf(props: { readonly foe: string; readonly w: number; readonly h: number }) {
  const { game } = useStore();
  const { foe, w, h } = props;
  const picture = useFoePicture(foe), painted = paintedOf(game, foe);
  if (picture === "waiting") return null;
  if (picture === null) return <Art artKey={game.wiki?.foes?.key(foe) ?? `enemy/${foe}`} w={w} h={h} fit="contain" />;
  if (painted === null) return <FoeSheets of={picture} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%" }} />;
  const [l, t, r, b] = painted.box, k = Math.min(w / (r - l), h / (b - t));
  return <FoeSheets of={picture} style={{ position: "absolute", maxWidth: "none", width: painted.w * k, height: painted.h * k, left: (w - (l + r) * k) / 2, top: h - b * k }} />;
}

function PicOf(props: PicLook) {
  const store = useStore();
  const { pic, w, h } = props, id = pic.slice(2), alt = props.alt === undefined ? {} : { alt: props.alt };
  if (pic.startsWith("e:")) return <FoeOf foe={id} w={w} h={h} />;
  if (pic.startsWith("r:")) return <Art artKey={`relic/${id}`} w={w} h={h} fit="contain" {...alt} />;
  if (!pic.startsWith("c:")) return <Art artKey={pic} w={w} h={h} fit={props.fit ?? "contain"} {...alt} />;
  const face = facesOf(store, id)[0];
  if (face === undefined) return null;
  if (face.art !== null) return <Art artKey={face.art} w={w} h={h} fit={props.fit ?? "cover"} {...alt} />;
  return face.glyph === null ? null : <SignOf name={face.glyph} size={Math.round(Math.min(w, h) * 0.8)} />;
}

/** A picture as the game draws it itself, over what the frame has for it. */
const picBy = ({ Pic: Own }: WikiFrame): ComponentType<PicLook> => (Own === undefined ? PicOf : (props) => <Own {...props} otherwise={<PicOf {...props} />} />);

/** Its name stands beside it wherever it is drawn. */
const SignOf = (props: SignLook) => <Glyph name={props.name} size={props.size} title="" />;

const drawOf = (store: Store<GameShape>, dress: WikiFrame): Draw => ({
  Card: cardBy(dress),
  shape: 1 / TALL,
  tiers: (id) => facesOf(store, id).length,
  Pic: picBy(dress),
  Sign: SignOf,
  ...(dress.Eyes === undefined ? {} : { Eyes: dress.Eyes }),
  ...(dress.Placed === undefined ? {} : { Placed: dress.Placed }),
  ...(dress.bare === undefined ? {} : { bare: dress.bare }),
  ...(dress.right === undefined ? {} : { right: dress.right }),
});

// ---- the page under it -------------------------------------------------------------------------------------------------

/** What the chassis says of the page that is asked here; every part of it may be missing in a game with rules of its own. */
type Seen = {
  readonly run?: { readonly difficulty?: string };
  readonly screen?: { readonly view?: string; readonly turn?: number; readonly case?: { readonly id: string } };
};

/** The button that asks why the last fight was lost, on that fight's page: what it shows is on the stage, so the wiki shuts first. */
const WhyButton = () => <WhyLost onShow={() => wiki.close()} />;

/**
 * What stands in the wiki is the wiki's to press, and opens no explanation of the page's own. Regression (by finger at 844x390,
 * 2026-12-24): a tap on a card of the list opened the card's explanation over the wiki, and never the card's page.
 */
const IN_WIKI: ExplainAt = { depth: 0, held: false };

const NAV: Nav = {
  open: (page) => wiki.open(page),
  back: () => wiki.back(),
  close: () => wiki.close(),
  onTypes: (told) => wiki.onTypes(told),
  looking: isLooking,
};

export function WikiFrameView(props: { readonly state: WikiState; readonly entries: Entries; readonly dress: WikiFrame }) {
  const { state, entries, dress } = props;
  const store = useStore(), snap = useSnap();
  const { game } = store;
  const w = madeOf(entries);
  const form = useForm(), box = useDesignBox()!, { size } = box;
  const pages = useSyncExternalStore(subscribePages, pagesNow, pagesNow);
  const reached = useMemo(reachedNow, [pages]);
  const draw = useMemo(() => drawOf(store, dress), [store, dress]);
  const [types] = useState(() => inputKind() !== "touch");

  const obs = snap.shown ?? snap.obs;
  const seen = (obs === null ? null : chassisOf(game, obs)) as Seen | null;
  const { view, turn, case: at } = seen?.screen ?? {};
  const fight = view === "encounter" && at !== undefined && turn !== undefined ? at.id : null;
  // Read before anybody knew what has an entry, it may be, and more may come to the page while the wiki stands over it.
  const read = useSyncExternalStore(onLit, litNow, litNow);
  const things = useMemo(() => {
    const faced = (t: LitThing): LitThing => (t.face === undefined || !t.to.startsWith("c:") ? t : { ...t, face: { ...t.face, tier: stepAmong(facesOf(store, t.to.slice(2)), t.face) } });
    return read.map((t) => ({ ...t, to: nowAt(w, t.to) })).filter((t) => w.at.has(t.to) && !untold(w.at.get(t.to), reached)).map(faced);
  }, [w, read]);
  const lit = useMemo(
    (): LitPage => ({
      things,
      stands: () => {
        const page = pageAway()?.getBoundingClientRect();
        return things.map((t) => (page === undefined ? null : standsAt(t, page, size.w)));
      },
      at: stoodBack("table", size, form),
      fight: fight === null ? null : { id: fight, turn: turn!, ...(game.words.turn === undefined ? {} : { says: `${game.words.turn[0]!.toUpperCase()}${game.words.turn.slice(1)} ${turn}` }) },
      // A figure is named by its letter and its number in the fight ("e2"); the game knows its foes by the number.
      over: (who) => (obs === null ? null : (game.wiki?.meant?.(obs, Number(who.replace(/^\D+/, "")))?.map(signOf) ?? null)),
      piles: pilesIn(seen, game.words.drawers),
    }),
    [things, size.w, size.h, form, railOf(form), fight, turn, obs],
  );
  // The page was read before anybody knew what has an entry, and nothing on it has.
  useEffect(() => {
    if (state.stack.at(-1) === null && things.length === 0) wiki.open("/how");
  }, []);

  const asked = useLostFight()?.fight ?? null;
  const lost = useMemo(() => (asked === null ? null : { fight: asked.id, Button: WhyButton }), [asked]);
  // It lies over the page the wiki was opened on, and gives that back.
  const has = store.tutorial !== null && store.inTutorial() === null;
  const tutorial = useMemo(() => (has ? { ...tutorialTip(store), open: () => (wiki.close(), void store.openTutorial()) } : undefined), [store, has]);
  const why = useMemo(() => (state.why === null ? null : { reason: state.why.reason, state: { ...state.why, ...(game.wiki?.why?.(snap.model) ?? {}) } }), [state.why]);
  const difficulty = seen?.run?.difficulty ?? store.lastDifficulty;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: Z.frame, pointerEvents: "none" }}>
      <ExplainContext.Provider value={IN_WIKI}>
        <WikiRoot
          w={w}
          draw={draw}
          css={dress.css}
          stack={state.stack}
          lit={lit}
          hard={difficulty === "hard"}
          reached={reached}
          form={form}
          box={size}
          home={`${location.origin}${location.pathname}`}
          nav={NAV}
          types={types}
          shuts={!hasCorner(game.views, snap)}
          sound={<SoundButton row className="wk-shut wk-sound"><Speaker size={22} /></SoundButton>}
          lost={lost}
          tutorial={tutorial}
          Plan={Plan}
          why={why}
          answers={hostedPage()}
        />
      </ExplainContext.Provider>
    </div>
  );
}
