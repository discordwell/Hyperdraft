// A run's five signs: her cards, the map, the wiki, the sound and the settings, in that order at the top right of every page of a run,
// as every game of the yard has them (the owner, 2026-12-24: "You should always have a map button that you can pull up
// because sometimes when you're taking a card, you have to decide on the map"). The shell lays them there, over what they
// open too, and presses the first two for D and M (packages/shell/src/ui/Corner.tsx); here is how they are drawn. While what
// a sign has opened lies over the page the sign is a cross.

import type { CSSProperties, ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, Rect, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { DeckButton, MapButton } from "../../../packages/shell/src/ui/Corner.tsx";
import { SettingsButton, WIKI_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import { SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { WIKI_KEY } from "../../../packages/shell/src/wiki/glance.ts";
import { openWiki, wiki } from "../../../packages/shell/src/wiki/store.ts";
import { cardsArt, mapArt, seahorseArt, snailArt } from "../skin/line.ts";
import { GANG_DRAWER, MAP_DRAWER } from "./drawers.ts";
import { cornerRoom } from "./frame.ts";
import { LINE_CSS, Pressed, picture } from "./line.tsx";
import { route } from "./route.ts";
import type { Shape } from "./shape.tsx";
import { THING, pageObs } from "./shape.tsx";
import { saidOf } from "./stirs.ts";
import { Bubble, Triton } from "./triton.tsx";
import { RoadUndo } from "./undo.tsx";

/** Each sign's place in the corner, by the window alone. Without a map, as in a hunt opened by itself, her cards stand in its place, so that there is no hole. */
export function cornerAt(form: DesignBox["form"], map: boolean): { readonly deck: Rect; readonly map: Rect; readonly wiki: Rect; readonly sound: Rect; readonly menu: Rect } {
  const { each, gap, top, right, wide } = cornerRoom(form === "phone");
  const from = (i: number): Rect => ({ x: wide - right - i * (each + gap) + gap, y: top, w: each, h: each });
  return { menu: from(1), sound: from(2), wiki: from(3), map: from(4), deck: from(map ? 5 : 4) };
}

const SAY = {
  deck: { title: "Gang page", line: "Who goes down with you and who stays home; in a fight, who is still to come." },
  map: { title: "The map", line: "Every stop down this slope, and the ways between them." },
  here: { title: "The map", line: "You are on it: every stop down this slope, and the ways between them." },
  shut: { title: "Close", line: "Back to the page you were on." },
} as const;

/** What stands on a sign that would shut what it has opened. `onPaper`: over the wiki, whose own sheet makes it dark with the paper it brings (skin-wiki.tsx), so that it is pale over the dark that stands there first. */
const Cross = (props: { readonly size: number; readonly onPaper?: true }) => <span aria-hidden="true" data-cross={props.onPaper === true ? "paper" : ""} className="display" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: props.size, lineHeight: 1 }}>✕</span>;

export function RunCorner({ box, model, send }: ViewProps<Shape>) {
  const store = useStore(), { shell } = useSnap();
  const o = pageObs(model);
  // The lesson's hunts are of no run: they have no signs, and M and D open nothing.
  if (o === null || store.lesson() !== null) return null;
  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
  const map = o.run.map !== undefined, here = route(model).view === "run";
  const at = cornerAt(box.form, map), { each, wide, foot } = cornerRoom(box.form === "phone"), k = each / 52;
  const lies = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });
  /** The shell's button where a sign of ours stands. */
  const button = (r: Rect): CSSProperties => ({ position: "absolute", minWidth: 0, minHeight: 0, padding: 0, pointerEvents: "auto", ...lies(r) });
  const bubble = <Bubble each={each} />;
  /** A picture `w` wide and `top` down, in the middle of its sign's room. */
  const drawn = (html: string, w: number, top: number): ReactNode => (
    <span data-hangs="" aria-hidden="true" style={{ position: "absolute", left: (each - w) / 2, top: top * k, width: w, scale: `${k}`, transformOrigin: "50% 0" }} dangerouslySetInnerHTML={picture(html)} />
  );
  const opens = (drawer: string, it: ReactNode): ReactNode => <>{bubble}{shell.drawer === drawer ? <Cross size={26 * k} /> : it}</>;
  return (
    <div data-signs="" data-line={levelOf(shell.settings.motion) === "off" || frozen ? "" : "alive"} className="display" style={{ position: "relative", width: wide, height: foot, pointerEvents: "none", textTransform: "none", color: "var(--paper)" }}>
      <style>{LINE_CSS}</style>
      <DeckButton opens={GANG_DRAWER} tip={shell.drawer === GANG_DRAWER ? SAY.shut : SAY.deck} style={button(at.deck)}>
        {/* Where a card goes that joins her, and comes from that stays home (homing.tsx, stays.tsx). */}
        <span data-zone="deck" style={{ position: "absolute", inset: 0 }}>{opens(GANG_DRAWER, drawn(cardsArt, 48, 0))}</span>
      </DeckButton>
      {map && <MapButton opens={MAP_DRAWER} tip={here ? SAY.here : shell.drawer === MAP_DRAWER ? SAY.shut : SAY.map} style={button(at.map)}>{here ? drawn(mapArt, 46, 5) : opens(MAP_DRAWER, drawn(mapArt, 46, 5))}</MapButton>}
      <Seahorse asks={model.local.asks} send={send} each={each} at={lies(at.wiki)}>{drawn(seahorseArt, 28, 3)}</Seahorse>
      <SoundButton style={button(at.sound)}><Triton each={each} /></SoundButton>
      <SettingsButton style={button(at.menu)}>{bubble}{drawn(snailArt, 34, 9)}</SettingsButton>
      {/* Laid with the signs, which stand still while one page turns into the next. */}
      <RoadUndo m={model} box={box} left={box.size.w - wide} />
    </div>
  );
}

/** The seahorse, who opens the wiki and shuts it. It has stirred for the word `asks` (stirs.ts): it is lit, says that word where it is pointed at, and opens the wiki there. */
function Seahorse(props: { readonly asks: string | null; readonly send: Send<Shape>; readonly each: number; readonly at: CSSProperties; readonly children: ReactNode }) {
  const { asks, send, each } = props;
  const { terms } = useStore().game.words;
  const open = useSyncExternalStore(wiki.subscribe, wiki.isOpen, () => false);
  if (terms === undefined) return null;
  const word = asks === null ? undefined : terms.terms.find((t) => t.id === asks);
  const press = (): void => {
    if (open) return wiki.close();
    openWiki(word === undefined ? null : THING.term(word.id));
    if (word !== undefined) send({ kind: "local", msg: { t: "heard" } });
  };
  return (
    <Pressed w={each} {...(word === undefined ? {} : { stirs: word.id })} bubble={[each, 0]} control="rules" label={WIKI_TIP.title} tip={open ? SAY.shut : word === undefined ? { ...WIKI_TIP, key: WIKI_KEY } : { title: word.name, line: saidOf(word) }} at={props.at} onClick={press}>
      {open ? <Cross size={each / 2} onPaper /> : props.children}
    </Pressed>
  );
}
