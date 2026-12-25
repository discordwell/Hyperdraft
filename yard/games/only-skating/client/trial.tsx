// TRIAL, never committed
import { useEffect, useState } from "react";
import { HandFace } from "./hand-face.tsx";
import { PageCard } from "./pick.tsx";
import { LISTED, ListFace } from "./card-list.tsx";
import { RaisedCard, SmallCard } from "./phone/card.tsx";
import { LETTER } from "./closer.tsx";
import { faceOf } from "./table.tsx";
import { pageObs } from "./shape.tsx";
export function Trial({ model }: { model: any }) {
  const [s, set] = useState<any>(null);
  useEffect(() => void ((window as any).__trial = set), []);
  if (s === null) return null;
  const all: any[] = (pageObs(model)?.run.deck ?? []).map((c: any) => faceOf(c)).sort((a: any, b: any) => (a.title < b.title ? -1 : a.title > b.title ? 1 : a.tier - b.tier));
  const faces = (s.only ? s.only.map((t: string) => all.find((f) => `${f.title}${f.upgraded ? "+" : ""}` === t)).filter(Boolean) : all).slice(s.from ?? 0, s.to ?? 1000);
  const one = (f: any, i: number) => {
    const { w, h } = s;
    switch (s.kind) {
      case "hand": return <HandFace face={f} w={w} h={h} zone="hand" playable kindWord={false} tips selected={false} upright={s.upright === true} />;
      case "page": return <PageCard face={f} size={{ w, h }} zone={s.zone ?? "reward"} {...(s.words === undefined ? {} : { words: s.words })} {...(s.even === undefined ? {} : { even: { lean: 0, ...s.even } })} />;
      case "list": return <ListFace face={f} zone="deck" at={(LISTED as any)[s.at]} />;
      case "small": return <SmallCard face={f} w={w} h={h} zone="shop" tips kindWord={false} />;
      case "peek": return <div style={LETTER}><RaisedCard face={{ ...f, uid: -1 - i }} w={w} h={h} zone="peek" playable kindWord={false} /></div>;
    }
    return null;
  };
  const tall = s.h ?? (LISTED as any)[s.at].h, wide = s.w ?? (LISTED as any)[s.at].w;
  return (
    <div data-trial="" style={{ position: "absolute", left: 0, top: 0, width: s.across ?? 1700, zIndex: 100000, display: "flex", flexWrap: "wrap", gap: s.gap ?? 14, padding: 10, alignItems: "flex-end", background: s.ground ?? "#2b3440" }}>
      {faces.map((f: any, i: number) => (
        <div key={`${f.title}${f.tier}${s.kind}`} data-one={`${f.title}${f.upgraded ? "+" : ""}`} style={{ position: "relative", width: wide, height: tall, flex: "none" }}>{one(f, i)}</div>
      ))}
    </div>
  );
}
