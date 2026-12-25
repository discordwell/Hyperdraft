// The fixture game with an opening story of its own, for the story before the script (story-planted.touch.spec.ts): three
// pages, each a picture of a file of its own, a plate counted from the page's size, one that stands where the page's width
// takes it in steps, a move that goes on for good, and a thing that blinks once the script is there. The page under it has a
// curtain that stands high.

import { useEffect, useState } from "react";
import type { GameClient, ViewProps } from "../../src/game.ts";
import { Art } from "../../src/ui/Art.tsx";
import { tiny } from "../../test/fixture/game.tsx";
import type { TinyShape } from "../../test/fixture/engine.ts";

/** The story's pictures by their keys; in Node, where the build draws its pages, the file each is made from. */
export const PICTURES = ["one", "two", "three"] as const;
const FROM = (globalThis as { storyFiles?: Readonly<Record<string, string>> }).storyFiles;
const addressOf = (name: string): string => FROM?.[name] ?? new URL(`./assets/${name}.webp`, document.baseURI).href;

const SAID = ["Somebody walks in.", "Nobody is at home.", "The door shuts."];

const Fight = (props: ViewProps<TinyShape>) => (
  <>
    <tiny.views.fight {...props} />
    {props.model.shell.intro && <div data-curtain="" style={{ position: "absolute", inset: 0, zIndex: 40, background: "var(--ground)", pointerEvents: "none" }} />}
  </>
);

/** What comes and goes on the script's page alone, seen as it begins. */
function Blinks() {
  const [lives, begin] = useState(false);
  useEffect(() => begin(true), []);
  return lives ? <div style={{ position: "absolute", right: 20, top: 20, width: 12, height: 12, background: "var(--paper)", animation: "story-blinks 800ms infinite" }} /> : null;
}

const game: GameClient<TinyShape> = {
  ...tiny,
  views: { ...tiny.views, fight: Fight },
  audio: {
    sounds: {
      tick: {
        bus: "ui", variants: 1, ms: 60, level: 0,
        draw: (ctx) => {
          const tone = ctx.createOscillator();
          tone.connect(ctx.destination);
          tone.start(0);
        },
      },
    },
    beds: {},
    bed: () => null,
    touch: (what, on) => (what === "press" && on.kind === "control" ? { sound: "tick" } : null),
  },
  art: { ...tiny.art, picture: (key) => (key.startsWith("panel/") ? addressOf(key.slice("panel/".length)) : null) },
  words: {
    ...tiny.words,
    intro: {
      who: "somebody",
      doing: "walking in",
      screens: PICTURES.map((name, i) => ({ picture: `panel/${name}`, lines: [SAID[i]!] })) as never,
      draw: ({ screen, box, level, skip, dots, go }) => {
        const { w, h } = box.size, u = w / 1000;
        return (
          <div style={{ position: "absolute", inset: 0, background: "var(--ground)", color: "var(--paper)" }}>
            <style>{"@keyframes story-sways { from { rotate: -4deg } to { rotate: 4deg } } @keyframes story-blinks { 0%, 50% { opacity: 1 } 50.1%, 100% { opacity: 0 } } .story-said { left: calc(var(--u) * 40) }"}</style>
            <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h * 0.7 }}>
              <Art artKey={screen.picture} w={w} h={h * 0.7} fit="cover" />
            </div>
            <div className="story-said" style={{ ["--u" as string]: `${u}px`, position: "absolute", top: h * 0.72, transformOrigin: "0 0", ...(level === "off" ? {} : { animation: "story-sways 3s linear infinite alternate" }) }}>
              {screen.lines.map((l) => (typeof l === "string" ? l : l.text)).join(" ")}
            </div>
            <Blinks />
            <div data-steps="" style={{ position: "absolute", left: 20 * Math.round(w / 23), top: 20, width: 40, height: 40, background: "var(--paper)" }} />
            <div style={{ position: "absolute", left: 20, right: 20, bottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              {skip}
              {dots}
              {go}
            </div>
          </div>
        );
      },
    },
  },
};
export default game;
