// What one keeps for the rest of the run: all of them by how they are come by, and one of them with the cards it goes with.

import { Chance, Copy, Exact, Friends, Head, Pic, Plain, Rar, SmallAsks, Txt, WordList, rarityName, useShut } from "../bits.tsx";
import { cap, entry, headOf, once, rarer, untold } from "../made.ts";
import { useFrame } from "../state.ts";

export function RelicsPage() {
  const { w, form, reached } = useFrame();
  const shut = useShut();
  const { say, relics } = w.e;
  const told = relics.filter((r) => !untold(w.at.get(`r:${r.id}`), reached));
  const size = form !== "desk" ? 54 : 74;
  return (
    <div className="wk-relics">
      <Head name={w.e.sections.relics?.name ?? cap(say.relic?.[1] ?? headOf(w, "relics"))}>
        <p>{w.e.sections.relics?.line ?? "Yours for the rest of the run."}</p>
      </Head>
      {[...once(told.map((r) => r.rarity ?? ""))].sort((a, b) => rarer(a) - rarer(b)).map((rarity) => {
        const xs = told.filter((r) => (r.rarity ?? "") === rarity);
        return (
          <section key={rarity}>
            {rarity !== "" && (
              <h2>
                <span>
                  <Rar id={rarity} />
                  {rarityName(say, rarity)}
                </span>
                <small>{say.relicHow?.[rarity] ?? ""}</small>
                <em>{xs.length}</em>
              </h2>
            )}
            <div className="wk-rg">
              {xs.map((r) => {
                const hidden = shut(w.at.get(`r:${r.id}`)) !== null;
                return (
                  <div key={r.id} className="wk-relic" data-wk-to={`r:${r.id}`} role="link" tabIndex={0} {...(hidden ? { "data-wk-opens": "" } : {})}>
                    <Pic pic={hidden ? null : `r:${r.id}`} w={size} h={size} alt={hidden ? "" : r.name} />
                    <div>
                      <b>{hidden ? "Still ahead" : r.name}</b>
                      <p>{hidden ? `In Act ${r.waits?.act ?? "?"}. Press to see it.` : <Txt text={r.text} still />}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function RelicPage(props: { readonly id: string; readonly ask: string | null }) {
  const { w, form } = useFrame();
  const { say } = w.e;
  const r = entry(w, "r", props.id);
  if (r === null) return null;
  const size = form !== "desk" ? 130 : 260;
  return (
    <div className="wk-one">
      <div className="wk-onetop">
        <div className="wk-shelf">
          <Pic pic={`r:${r.id}`} w={size} h={size} alt={r.name} />
        </div>
        <div className="wk-side">
          <h1>{r.name}</h1>
          <p className="wk-sort">
            {r.rarity !== undefined && (
              <span>
                <Rar id={r.rarity} />
                {rarityName(say, r.rarity)}
              </span>
            )}
            {r.price !== undefined && (
              <span>
                {r.price} {say.money ?? "gold"} in a shop
              </span>
            )}
            {(r.from ?? 1) > 1 && <span>from Act {r.from} on</span>}
            <Copy />
          </p>
          <p className="wk-big">
            <Txt text={r.text} />
          </p>
          {r.rarity !== undefined && say.relicHow?.[r.rarity] !== undefined && (
            <p className="wk-quiet">
              <Plain text={say.relicHow[r.rarity]!} />
            </p>
          )}
          <WordList ids={r.words} />
          <Chance seen={r.seen} />
        </div>
      </div>
      <div className="wk-under">
        <Friends rows={r.goes} />
        <div className="wk-cols">
          <SmallAsks on={`r:${r.id}`} asked={props.ask} />
          <Exact lines={r.exact} />
        </div>
        {(r.told !== undefined || r.source !== undefined) && (
          <section className="wk-told">
            {(r.told ?? []).map((line, i) => (
              <p key={i}>
                <Txt text={line} />
              </p>
            ))}
            {r.source !== undefined && (
              <p>
                <a className="wk-k" href={r.source.page} target="_blank" rel="noreferrer" data-wk-from="">
                  {r.source.says}
                </a>
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
