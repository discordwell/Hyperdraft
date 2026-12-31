// The wiki on a page of its own, `wiki/` beside the game (packages/shell/src/wiki/own-page.tsx): the dress and the entries of the wiki in the
// game, the game's paintings as small stills, and its keys drawn as the game draws them.

import { useLayoutEffect, useRef, useState } from "react";
import type { CardEntry, Entries } from "../../../packages/wiki/src/entries.ts";
import { runs } from "../../../packages/wiki/src/entries.ts";
import type { CardLook, Draw } from "../../../packages/shell/src/wiki/frame/draw.ts";
import { openWiki } from "../../../packages/shell/src/wiki/own-page.tsx";
import { glyphs } from "./glyphs.tsx";
import { Black, Fork, RARE, asks } from "./key-parts.tsx";
import { DRESS } from "./skin-wiki.tsx";
import { INK, skins } from "./skin.tsx";
import { Still } from "./stills.tsx";

const Sign = ({ name, size }: { readonly name: string; readonly size: number }) => ((g) => (g === undefined ? null : <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }} dangerouslySetInnerHTML={{ __html: g.svg }} />))(glyphs[name]);

/** From this width on a key has room for its sentence. */
const READS = 110;
/** Its words step down through these until they stand whole: how large, and what share of the key its picture keeps. */
const STEPS = [...[19, 18, 17, 16, 15].map((size) => ({ size, back: 0.42 })), { size: 15, back: 0.34 }, { size: 14, back: 0.32 }, { size: 13, back: 0.28 }, { size: 12, back: 0.24 }, { size: 11, back: 0.2 }] as const;
/** The front of a key, and how far the black keys reach. */
const LIP = 12, BLACK = 0.26;

function Paper({ c, tier, w }: { readonly c: CardEntry; readonly tier: number; readonly w: number }) {
  const t = c.tiers[tier] ?? c.tiers[0], h = Math.round(w * TALL), reads = w >= READS, face = { id: c.id, cost: t.cost === undefined ? null : Number(t.cost) }, better = tier > 0;
  const [step, setStep] = useState(0), box = useRef<HTMLDivElement>(null), { size, back } = STEPS[step]!, lip = Math.round(LIP * Math.min(1, w / 190));
  useLayoutEffect(() => {
    const el = box.current;
    if (el !== null && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && step < STEPS.length - 1) setStep(step + 1);
  }, [step, w]);
  const high = Math.round(h * (reads ? back : 0.62)), named = Math.max(12, Math.min(22, Math.round(w / 9.5)));
  return (
    <div style={{ position: "relative", height: "100%", overflow: "hidden", textAlign: "center", color: INK.lacquer, borderRadius: "3px 3px 9px 9px", background: `linear-gradient(90deg, ${INK.bone} 0, ${INK.ivory} 5%, ${INK.ivory} 94%, ${INK.bone} 100%)`, boxShadow: `0 3px 0 ${INK.shade}` }}>
      <div style={{ position: "absolute", inset: `0 0 auto`, height: high, overflow: "hidden" }}><Still pic={`c:${c.id}`} w={w} h={high} fit="cover" /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: high, height: 3, background: RARE[c.rarity ?? ""] ?? INK.bone }} />
      {face.cost !== null && ([0, 1] as const).map((e) => (({ n, flat }) => (n > 0 || flat) && (
        <span key={e} style={{ position: "absolute", top: 0, ...(e === 0 ? { left: w * 0.05 } : { right: w * 0.05 }), display: "flex", gap: w * 0.03 }}>
          {Array.from({ length: Math.max(1, n) }, (_, i) => <Black key={i} e={e} w={Math.max(14, Math.round(w * 0.16))} h={Math.round(h * BLACK)} flat={flat}>{flat ? 0 : i === n - 1 ? n : ""}</Black>)}
        </span>
      ))(asks(face, e)))}
      <div ref={box} style={{ position: "absolute", left: w * 0.05, right: w * 0.05, top: high + Math.round(w * 0.04), bottom: lip + 3, overflow: "hidden" }}>
        <b style={{ display: "block", font: `500 ${named}px/1.05 var(--font-display)`, textTransform: "uppercase", overflowWrap: "break-word", hyphens: "manual" }}>{t.name}{better && w >= READS && <Fork />}</b>
        {reads && <span style={{ display: "block", marginTop: 4, font: `400 ${size}px/1.2 var(--font-body)`, textWrap: "balance" }}>{runs(t.text[0]!.text).map((r, i) => (r.to === undefined ? r.text : <b key={i} data-wk-to={r.to} style={{ fontWeight: 600 }}>{r.text}</b>))}</span>}
      </div>
      <div style={{ position: "absolute", inset: "auto 0 0", height: lip, background: `linear-gradient(180deg, ${INK.bone}, #b9ac93)`, borderTop: `1px solid ${INK.ivory}` }} />
    </div>
  );
}

/** A key's height for its width of 1, as the game's pages have it. */
const TALL = 1.4;
function drawing(e: Entries): Draw {
  const cards = new Map(e.cards.map((c) => [c.id, c]));
  return {
    Card: ({ id, tier, w }: CardLook) => ((c) => (c === undefined ? null : <Paper key={`${id} ${tier} ${w}`} c={c} tier={tier} w={w} />))(cards.get(id)),
    shape: 1 / TALL, tiers: (id) => cards.get(id)?.tiers.length ?? 0, Pic: Still, Sign, ...(DRESS.Eyes === undefined ? {} : { Eyes: DRESS.Eyes }),
  };
}

void openWiki({ game: "put-it-down", skin: skins.skins[0], css: `${DRESS.css ?? ""}\n.wk-root .display { font-family: var(--font-display); }\n.wk-root .wk-hole { background: url("wiki/pics/bg.house.webp") 50% 80% / cover; }`, draw: drawing });
