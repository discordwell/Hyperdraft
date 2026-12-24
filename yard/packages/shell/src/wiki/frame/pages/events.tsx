// The map's stops, and what one can meet at them: every event with every choice and what comes of it.
//
// The owner, 2026-12-24: "it would be nice, if I had the cow who reveals unknown events, to actually be able to look up what
// those are in the wiki!" The owner's Mac, the same day: "Events are a section of their own with every choice and what it
// gives"; "What is still ahead stays behind one press."

import type { EventEntry, EventKind } from "../../../../../wiki/src/entries.ts";
import { bare } from "../../../../../wiki/src/entries.ts";
import { Copy, Exact, Head, Pic, Plain, SmallAsks, Things, To, Txt, Wide, cls, useShut } from "../bits.tsx";
import { actName, cap, entry, headOf, once, picOf, untold } from "../made.ts";
import { reading, useFrame, useReading } from "../state.ts";
import { Speaking } from "./words.tsx";

/** Every way through an event, what it asks and what it gives. */
export function WaysOf(props: { readonly of: EventEntry }) {
  const { w, reached } = useFrame();
  const v = props.of;
  return (
    <>
      {v.text !== undefined && (
        <p className="wk-big">
          <Txt text={v.text} />
        </p>
      )}
      {(v.ways ?? []).length > 0 && (
        <div className="wk-waysof">
          {v.ways!.map((way, i) => {
            const leads = (way.leads ?? []).filter((to) => !untold(w.at.get(to), reached));
            return (
              <div key={i} className="wk-way">
                <header>
                  <b>
                    <Plain text={way.name} />
                  </b>
                  {way.asks !== undefined && (
                    <i className="wk-asks">
                      <Txt text={cap(way.asks)} />
                    </i>
                  )}
                </header>
                <p>
                  <Txt text={cap(way.gives)} />
                </p>
                {leads.length > 0 && <Things of={leads.filter((to) => !to.startsWith("c:"))} />}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function Tile(props: { readonly of: EventEntry }) {
  const { w } = useFrame();
  const shut = useShut();
  const v = props.of;
  const hidden = shut(w.at.get(`v:${v.id}`)) !== null;
  const ways = (v.ways ?? []).map((x) => x.name).join(" · ");
  return (
    <To to={`v:${v.id}`} className={cls("wk-evt", v.pic === undefined && "wk-evt-bare")} opens={hidden}>
      {v.pic !== undefined && !hidden && <Wide pic={v.pic} alt="" />}
      <b>{hidden ? "?" : <Plain text={v.name} />}</b>
      {!hidden && (v.text !== undefined || v.pic === undefined) && (
        <p>
          <Plain text={v.text === undefined ? ways : bare(v.text)} />
        </p>
      )}
    </To>
  );
}

function OfKind(props: { readonly kind: EventKind | null; readonly events: readonly EventEntry[] }) {
  const { w, reached, form } = useFrame();
  const { opened } = useReading();
  const { kind, events } = props;
  const sign = kind?.pic ?? (kind?.stop === undefined ? undefined : entry(w, "s", kind.stop)?.pic) ?? null;
  const acts = once(events.map((v) => v.act ?? 0)).slice().sort((a, b) => a - b);
  return acts.map((act, i) => {
    const xs = events.filter((v) => (v.act ?? 0) === act);
    const ahead = act > reached.act && !opened.has(`act:${act}`) && xs.every((v) => (v.waits?.act ?? 0) > reached.act);
    const where = act === 0 ? (acts.length > 1 ? "in any act" : "") : `Act ${act}${actName(w, act) === `Act ${act}` ? "" : `, ${actName(w, act)}`}`;
    return (
      <section key={act}>
        <h2>
          {sign !== null && <Pic pic={sign} w={form !== "desk" ? 30 : 40} h={form !== "desk" ? 30 : 40} className="wk-hs" />}
          {kind?.name ?? "Others"}
          <small>
            {where}
            {i === 0 && kind?.line !== undefined && `${where === "" ? "" : ". "}${kind.line}`}
          </small>
        </h2>
        {ahead ? (
          <button type="button" className="wk-btn" onClick={() => reading.open(`act:${act}`)}>
            Show me {xs.length === 1 ? "it" : `all ${xs.length}`}
          </button>
        ) : (
          <div className="wk-eg">
            {xs.map((v) => (
              <Tile key={v.id} of={v} />
            ))}
          </div>
        )}
      </section>
    );
  });
}

export function EventsPage() {
  const { w, form, reached } = useFrame();
  const { stops, eventKinds } = w.e;
  const events = w.e.events.filter((v) => !untold(w.at.get(`v:${v.id}`), reached));
  const size = form !== "desk" ? 44 : 64;
  return (
    <div className="wk-events">
      <Head name={headOf(w, "events")}>
        <p>{w.e.sections.events?.line ?? "Where you can stop, and what you find there."}</p>
      </Head>
      <div className="wk-stops">
        {stops.map((s) => (
          <To key={s.id} to={`s:${s.id}`} className="wk-stop">
            <Pic pic={s.pic ?? null} w={size} h={size} />
            <b>{s.name}</b>
            <p>
              <Plain text={s.line} />
            </p>
          </To>
        ))}
      </div>
      {eventKinds.map((k) => (
        <OfKind key={k.id} kind={k} events={events.filter((v) => v.kind === k.id)} />
      ))}
      <OfKind kind={null} events={events.filter((v) => !eventKinds.some((k) => k.id === v.kind))} />
    </div>
  );
}

export function EventPage(props: { readonly id: string; readonly ask: string | null }) {
  const { w, reached } = useFrame();
  const v = entry(w, "v", props.id);
  if (v === null) return null;
  const kind = w.e.eventKinds.find((k) => k.id === v.kind);
  const like = w.e.events.filter((x) => x.id !== v.id && x.kind === v.kind && x.act === v.act && !untold(w.at.get(`v:${x.id}`), reached));
  return (
    <>
      <div className={cls("wk-one-event", v.pic === undefined && "wk-bare")}>
        {v.pic !== undefined && <Wide pic={v.pic} alt={v.name} />}
        <div>
          <h1>
            <Plain text={v.name} />
          </h1>
          <p className="wk-sort">
            {kind !== undefined && (kind.stop === undefined ? <span>{kind.name}</span> : <To to={`s:${kind.stop}`}>{kind.name}</To>)}
            {v.act !== undefined && <span>{actName(w, v.act) === `Act ${v.act}` ? `Act ${v.act}` : `Act ${v.act}, ${actName(w, v.act)}`}</span>}
            <Copy />
          </p>
          {v.says !== undefined && (
            <blockquote>
              {v.says.text}
              {v.says.by !== undefined && <cite>{v.says.by}</cite>}
            </blockquote>
          )}
          <WaysOf of={v} />
          {v.note !== undefined && (
            <p className="wk-quiet wk-note">
              <Plain text={v.note} />
            </p>
          )}
          <SmallAsks on={`v:${v.id}`} asked={props.ask} />
        </div>
      </div>
      {like.length > 0 && (
        <section className="wk-also">
          <h3>
            {kind?.name ?? "Also"}
            {v.act !== undefined && `, in Act ${v.act} too`}
          </h3>
          <div className="wk-eg">
            {like.map((x) => (
              <Tile key={x.id} of={x} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function StopPage(props: { readonly id: string; readonly ask: string | null }) {
  const { w, form, reached } = useFrame();
  const s = entry(w, "s", props.id);
  if (s === null) return null;
  const kinds = w.e.eventKinds.filter((k) => k.stop === s.id);
  const word = s.word === undefined ? null : entry(w, "t", s.word);
  const size = form !== "desk" ? 84 : 150;
  return (
    <div className="wk-one-word">
      <div className="wk-wordtop">
        {picOf(w, `s:${s.id}`) !== null && <Pic pic={`s:${s.id}`} w={size} h={size} className="wk-bigsign" />}
        <div>
          <h1>{s.name}</h1>
          <p className="wk-big">
            <Plain text={s.line} />
          </p>
          <Copy />
        </div>
      </div>
      <div className="wk-cols">
        <SmallAsks on={`s:${s.id}`} asked={props.ask} />
        {word !== null && <SmallAsks on={`t:${word.id}`} title="Asked before" asked={props.ask} />}
        <Exact lines={[...(s.text ?? []), ...(word === null ? [] : [word.short, ...(word.exact ?? [])])]} later={word?.later} of={`t:${s.word ?? s.id}`} />
      </div>
      {kinds.map((k) => (
        <OfKind key={k.id} kind={k} events={w.e.events.filter((v) => v.kind === k.id && !untold(w.at.get(`v:${v.id}`), reached))} />
      ))}
      {word !== null && <Speaking of={word} />}
    </div>
  );
}
