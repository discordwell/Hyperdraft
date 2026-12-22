/**
 * The SCP board's parts, drawn the same for play (SCPGameView) and for replays and spectators
 * (SCPBoard): the three tracks, each seat's bar, the Foundation's cells, centrals, score area and
 * assets, the Insurgency's rig, and the hand.
 *
 * A card face (`data-card`) holds its name and icons with numbers, at most 8 words at rest. Every icon
 * and number names itself on hover and focus and links to its glossary entry (the kit's KeywordTip);
 * the face shows its rules text on hover and focus, and right-click opens the kit's Inspector. A face
 * is a button only where it is a control, enabled when the server's offer is.
 *
 * Controls come from the server's offers alone (`SCPControls`): a part looks an offer up by the id the
 * server gives it (`SCPAction.id` in src/engine/scp_actions.py) and draws nothing where none is offered.
 */
import { useId, useState, type ReactNode } from 'react';
import { DisabledReason, KeywordTip, type FaceHandlers, type InspectorCard } from '../draft';
import type {
  SCPCard,
  SCPCell,
  SCPCellAnomaly,
  SCPCentralName,
  SCPContained,
  SCPLayer,
  SCPLayerType,
  SCPOffer,
  SCPRun,
  SCPSeat,
  SCPState,
  SCPTargets,
} from '../../hooks/useSCPGame';
import { SCP_ICONS, meaningOf, type SCPTerm } from './SCPTerms';

// ---------------------------------------------------------------------------
// Offers
// ---------------------------------------------------------------------------

/** What a board needs to draw controls: the viewer's offers, and how to send one. Absent when read-only. */
export interface SCPControls {
  offer: (id: string) => SCPOffer | undefined;
  send: (offer: SCPOffer) => void;
  busy: boolean;
  /** The selected hand card's play offers by place ("new", "cell/2", "central/hq"); empty with none selected. */
  places: ReadonlyMap<string, SCPOffer>;
}

/** A move the server offers, as a button: disabled with the server's reason on hover when it has one. */
export function OfferButton({
  offer, controls, children, label, className = '', primary = false,
}: {
  offer: SCPOffer;
  controls: SCPControls;
  children: ReactNode;
  /** The accessible name, when the visible text is shorter than the server's label. */
  label?: string;
  className?: string;
  primary?: boolean;
}) {
  return (
    <DisabledReason reason={offer.disabledReason}>
      <button
        type="button"
        aria-label={label}
        data-primary-action={primary ? '' : undefined}
        disabled={controls.busy || !!offer.disabledReason}
        onClick={() => controls.send(offer)}
        className={`rounded px-2 py-1 text-xs font-semibold disabled:opacity-40 ${className}`}
      >
        {children}
      </button>
    </DisabledReason>
  );
}

// ---------------------------------------------------------------------------
// Icons with numbers
// ---------------------------------------------------------------------------

/** An icon, a number or both, that names itself on hover and links to its glossary entry. */
export function Glyph({
  term, icon, value, note, targets, className = '',
}: {
  term: SCPTerm;
  icon?: string;
  value?: ReactNode;
  /** A sentence about this number, put before the term's own. */
  note?: string;
  targets?: SCPTargets;
  className?: string;
}) {
  const meaning = note ? `${note} ${meaningOf(term, targets)}` : meaningOf(term, targets);
  return (
    <KeywordTip game="scp" term={term} meaning={meaning} className={className}>
      <span className="whitespace-nowrap font-mono text-[11px]">
        {icon}
        {value != null && <span className="tabular-nums">{value}</span>}
      </span>
    </KeywordTip>
  );
}

// ---------------------------------------------------------------------------
// Card faces
// ---------------------------------------------------------------------------

export type FaceKind = 'anomaly' | 'trap' | 'layer' | 'breaker' | 'tool' | 'asset' | 'operation' | 'event' | 'identity';

/** One face's content, from any of the payload's card shapes. */
export interface Face {
  id: string;
  name: string;
  hidden: boolean;
  kind: FaceKind | null;
  text?: string;
  /** The Inspector's only: never on the face or in its tooltip. */
  flavor?: string;
  /** Shown for a card in hand only; paid in `money`. */
  cost?: number;
  money?: 'Funding' | 'Cells';
  heat?: number;
  threshold?: number;
  value?: number;
  ltype?: SCPLayerType | null;
  strength?: number;
  rez?: number;
  rezzed?: boolean;
  breaks?: SCPLayerType | null;
  power?: number;
  boost?: number;
}

const KIND_OF: Record<string, FaceKind> = {
  SCP_ANOMALY: 'anomaly', SCP_LAYER: 'layer', SCP_OPERATIVE: 'breaker', SCP_TOOL: 'tool', SCP_ASSET: 'asset',
  SCP_OPERATION: 'operation', SCP_EVENT: 'event', SCP_IDENTITY: 'identity',
};

export function cardFace(card: SCPCard, money: 'Funding' | 'Cells', inHand = false): Face {
  const kind = card.kind ? KIND_OF[card.kind] ?? null : null;
  return {
    id: card.id, name: card.name, hidden: card.hidden, text: card.text, flavor: card.flavor,
    kind: kind === 'anomaly' && card.trap ? 'trap' : kind,
    cost: inHand ? card.cost : undefined, money,
    threshold: card.threshold, value: card.value,
    ltype: card.ltype, strength: card.strength, rez: card.rez, rezzed: card.rezzed,
    breaks: card.breaks, power: card.power, boost: card.boost,
  };
}

export function anomalyFace(a: SCPCellAnomaly): Face {
  return {
    id: a.id, name: a.name, hidden: a.hidden, text: a.text, flavor: a.flavor, kind: a.trap ? 'trap' : 'anomaly',
    heat: a.advancement, threshold: a.threshold, value: a.value,
  };
}

export function layerFace(l: SCPLayer): Face {
  return {
    id: l.id, name: l.name, hidden: l.hidden, text: l.text, kind: 'layer',
    ltype: l.ltype, strength: l.strength, rez: l.rez, rezzed: l.rezzed,
  };
}

export function containedFace(c: SCPContained): Face {
  return { id: c.id, name: c.name, hidden: false, kind: 'anomaly', value: c.value };
}

/** The face's icons with numbers, each naming itself. */
function faceGlyphs(face: Face, targets: SCPTargets): ReactNode[] {
  const out: ReactNode[] = [];
  const add = (key: string, node: ReactNode) => out.push(<span key={key}>{node}</span>);
  if (face.hidden) {
    add('down', <Glyph term="face-down" icon={SCP_ICONS['face-down']} />);
    if (face.heat != null) add('heat', <Glyph term="heat" icon={SCP_ICONS.heat} value={face.heat} />);
    return out;
  }
  if (face.cost != null && face.money) {
    add('cost', <Glyph term={face.money} icon={SCP_ICONS.money} value={face.cost} note={`Costs ${face.cost} ${face.money}.`} />);
  }
  if (face.kind === 'layer' && face.ltype) {
    add('type', <Glyph term={face.ltype} icon={SCP_ICONS[face.ltype]} />);
  } else if (face.kind === 'breaker' && face.breaks) {
    add('type', <Glyph term="breaker" icon={SCP_ICONS[face.breaks]} note={`Breaks ${face.breaks} layers.`} />);
  } else if (face.kind) {
    add('type', <Glyph term={face.kind} icon={SCP_ICONS[face.kind]} />);
  }
  if (face.heat != null) {
    const of = face.threshold != null ? `${face.heat}/${face.threshold}` : face.heat;
    const note = face.threshold != null ? `Heat ${face.heat} of threshold ${face.threshold}.` : `Heat ${face.heat}.`;
    add('heat', <Glyph term="heat" icon={SCP_ICONS.heat} value={of} note={note} />);
  } else if (face.threshold != null) {
    add('threshold', <Glyph term="threshold" icon={SCP_ICONS.heat} value={face.threshold} note={`Contain at heat ${face.threshold}.`} />);
  }
  if (face.value != null) add('value', <Glyph term="Value" icon={SCP_ICONS.value} value={face.value} targets={targets} />);
  if (face.strength != null) add('strength', <Glyph term="strength" icon={SCP_ICONS.strength} value={face.strength} />);
  if (face.rez != null) {
    const note = face.rezzed ? 'Rezzed.' : `Rez cost ${face.rez} Funding.`;
    add('rez', <Glyph term="rez" icon={SCP_ICONS.rez} value={face.rezzed ? undefined : face.rez} note={note} />);
  }
  if (face.power != null) add('power', <Glyph term="power" icon={SCP_ICONS.power} value={face.power} />);
  if (face.boost != null) add('boost', <Glyph term="boost" icon={SCP_ICONS.boost} value={face.boost} />);
  return out;
}

/** The Inspector's view of a face: its rules text, current numbers and the term for its type. */
export function inspectorCard(face: Face, targets: SCPTargets): InspectorCard {
  const meta: { label: string; value: string }[] = [];
  if (face.heat != null) meta.push({ label: 'Heat', value: face.threshold != null ? `${face.heat}/${face.threshold}` : `${face.heat}` });
  else if (face.threshold != null) meta.push({ label: 'Threshold', value: `${face.threshold}` });
  if (face.value != null) meta.push({ label: 'Value', value: `${face.value}` });
  if (face.ltype) meta.push({ label: 'Type', value: face.ltype });
  if (face.strength != null) meta.push({ label: 'Strength', value: `${face.strength}` });
  if (face.rez != null) meta.push({ label: 'Rez cost', value: face.rezzed ? `${face.rez} (rezzed)` : `${face.rez}` });
  if (face.breaks) meta.push({ label: 'Breaks', value: face.breaks });
  if (face.power != null) meta.push({ label: 'Power', value: `${face.power}` });
  if (face.boost != null) meta.push({ label: 'Boost', value: `${face.boost}` });
  const term: SCPTerm | null = face.kind === 'layer' && face.ltype ? face.ltype : face.kind;
  return {
    id: face.id,
    name: face.name,
    text: face.text || undefined,
    flavor: face.flavor || undefined,
    cost: face.cost != null && face.money ? `${face.cost} ${face.money}` : undefined,
    subtitle: face.kind ?? undefined,
    meta,
    keywords: term ? [{ term, reminder: meaningOf(term, targets) }] : [],
  };
}

/** What makes a face a control: its accessible name, what a click does, and the server's reason when it cannot. */
export interface FaceControl {
  label: string;
  onClick: () => void;
  disabledReason?: string | null;
  pressed?: boolean;
  busy?: boolean;
}

export function SCPFace({
  face, targets, control, lit = false, inspect, className = '',
}: {
  face: Face;
  targets: SCPTargets;
  control?: FaceControl;
  /** Marked for the pending prompt (the layer a run is at). */
  lit?: boolean;
  /** The kit's Inspector handlers (`useInspector().bind`); none for a face-down card. */
  inspect?: (card: InspectorCard) => FaceHandlers;
  className?: string;
}) {
  const [shown, setShown] = useState(false);
  const tipId = useId();
  const show = () => setShown(true);
  const hide = () => setShown(false);
  const tip = !face.hidden && face.text ? face.text : null;
  // While its control has a reason, the rules text is drawn in the reason's tooltip, the one the face shows.
  const ownTip = control?.disabledReason ? null : tip;
  const name = face.hidden ? null : <span className="leading-tight">{face.name}</span>;
  const tone = face.rezzed
    ? 'border-amber-500/70 bg-amber-950/30'
    : face.hidden
      ? 'border-slate-700 bg-slate-900/80'
      : 'border-slate-600 bg-slate-900';
  return (
    <div
      data-card={face.id}
      data-lit={lit ? '' : undefined}
      onMouseEnter={show}
      onMouseLeave={hide}
      {...(inspect && !face.hidden ? inspect(inspectorCard(face, targets)) : {})}
      className={`relative flex min-w-0 flex-col gap-0.5 rounded border px-1.5 py-1 text-[12px] text-slate-100 ${tone} ${
        lit ? 'ring-2 ring-amber-400' : ''
      } ${control?.pressed ? 'ring-2 ring-violet-400' : ''} ${className}`}
    >
      {control ? (
        <DisabledReason reason={control.disabledReason} tip={tip}>
          <button
            type="button"
            aria-label={control.label}
            aria-pressed={control.pressed}
            aria-describedby={shown && ownTip ? tipId : undefined}
            disabled={!!control.disabledReason || control.busy}
            onClick={control.onClick}
            onFocus={show}
            onBlur={hide}
            className="text-left hover:text-violet-200 disabled:cursor-default"
          >
            {name ?? SCP_ICONS['face-down']}
          </button>
        </DisabledReason>
      ) : (
        name && (
          <span tabIndex={tip ? 0 : undefined} onFocus={show} onBlur={hide} aria-describedby={shown && tip ? tipId : undefined}>
            {name}
          </span>
        )
      )}
      <div className="flex flex-wrap items-center gap-1.5 text-slate-300">{faceGlyphs(face, targets)}</div>
      {shown && ownTip && (
        <span
          role="tooltip"
          id={tipId}
          className="pointer-events-none absolute left-0 top-full z-[80] mt-1 w-max max-w-[16rem] rounded bg-gray-900 px-2 py-1 text-xs text-gray-100 shadow-lg ring-1 ring-gray-700"
        >
          {ownTip}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tracks and seat bars
// ---------------------------------------------------------------------------

export function seatsOf(state: SCPState): { foundation: SCPSeat | null; insurgency: SCPSeat | null } {
  const { me, opponent } = state;
  return {
    foundation: me?.faction === 'foundation' ? me : opponent?.faction === 'foundation' ? opponent : null,
    insurgency: me?.faction === 'insurgency' ? me : opponent?.faction === 'insurgency' ? opponent : null,
  };
}

function Track({ term, value, target, targets, color }: {
  term: SCPTerm; value: number; target: number; targets: SCPTargets; color: string;
}) {
  const pct = Math.min(100, Math.round((value / Math.max(1, target)) * 100));
  return (
    <div className="flex min-w-[110px] flex-col gap-0.5">
      <Glyph term={term} targets={targets} value={<span className="text-[11px] text-slate-300">{term} {value}/{target}</span>} />
      <div className="h-1.5 overflow-hidden rounded bg-slate-800">
        <div className="h-full rounded" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export function SCPTracks({ state }: { state: SCPState }) {
  const { foundation, insurgency } = seatsOf(state);
  const t = state.targets;
  return (
    <div className="flex flex-wrap gap-3">
      <Track term="Containment" value={foundation?.containment_points ?? 0} target={t.containment} targets={t} color="#34d399" />
      <Track term="Liberation" value={insurgency?.liberation_points ?? 0} target={t.liberation} targets={t} color="#f87171" />
      <Track term="Total Breach" value={foundation?.total_breach ?? 0} target={t.breach} targets={t} color="#fbbf24" />
    </div>
  );
}

const ACCENT = { foundation: 'border-violet-500/50', insurgency: 'border-rose-500/50' } as const;

/** A seat's identity and counts: money, actions, hand against its limit, deck, discard, exposure. */
export function SCPSeatBar({ seat, targets, inspect }: {
  seat: SCPSeat; targets: SCPTargets; inspect?: (card: InspectorCard) => FaceHandlers;
}) {
  const money = seat.faction === 'foundation' ? 'Funding' : 'Cells';
  return (
    <div className={`flex flex-wrap items-center gap-3 border-l-2 pl-2 ${ACCENT[seat.faction]}`}>
      {seat.identity && (
        <SCPFace face={{ id: `identity-${seat.faction}`, name: seat.identity, hidden: false, kind: 'identity', flavor: seat.identity_flavor }}
          targets={targets} inspect={inspect} />
      )}
      <Glyph term={money} icon={SCP_ICONS.money} value={seat.credits} />
      <Glyph term="actions" icon={SCP_ICONS.actions} value={seat.ap} />
      <Glyph term="hand" icon={SCP_ICONS.hand} value={`${seat.hand_count}/${seat.hand_limit}`}
        note={`${seat.hand_count} in hand, limit ${seat.hand_limit}.`} />
      <Glyph term="deck" icon={SCP_ICONS.deck} value={seat.deck_count} />
      <Glyph term="discard" icon={SCP_ICONS.discard} value={seat.discard_count} />
      {seat.faction === 'insurgency' && <Glyph term="exposed" icon={SCP_ICONS.exposed} value={seat.exposed} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The Foundation's site: cells, centrals, score area, assets
// ---------------------------------------------------------------------------

const CENTRALS: { name: SCPCentralName; term: SCPTerm }[] = [
  { name: 'hq', term: 'HQ' }, { name: 'research', term: 'Research' }, { name: 'archives', term: 'Archives' },
];

const runTargets = (run: SCPRun | null, kind: string, name: string) =>
  run != null && run.target[0] === kind && run.target[1] === name;

/** The selected card's offer for one place, as a control that plays it there. */
function PlaceButton({ offer, controls, children }: { offer: SCPOffer | undefined; controls?: SCPControls; children: ReactNode }) {
  if (!offer || !controls) return null;
  return (
    <OfferButton offer={offer} controls={controls} label={offer.label}
      className="bg-amber-700/80 text-amber-50 hover:bg-amber-600">
      {children}
    </OfferButton>
  );
}

function LayerRow({ layers, targets, run, inspect }: {
  layers: SCPLayer[]; targets: SCPTargets; run: SCPRun | null; inspect?: (card: InspectorCard) => FaceHandlers;
}) {
  if (layers.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {layers.map((l) => (
        <SCPFace key={l.id} face={layerFace(l)} targets={targets} lit={run?.layer === l.id} inspect={inspect} />
      ))}
    </div>
  );
}

function CellBox({ cell, targets, controls, run, inspect }: {
  cell: SCPCell; targets: SCPTargets; controls?: SCPControls; run: SCPRun | null;
  inspect?: (card: InspectorCard) => FaceHandlers;
}) {
  const a = cell.anomaly;
  const place = controls?.places.get(`cell/${cell.id}`);
  const lit = runTargets(run, 'cell', String(cell.id));
  const advance = a ? controls?.offer(`advance:${a.id}`) : undefined;
  const contain = a ? controls?.offer(`contain:${a.id}`) : undefined;
  const runIt = controls?.offer(`infiltrate:cell/${cell.id}`);
  return (
    <section
      aria-label={`Cell ${cell.id}`}
      data-lit={lit ? '' : undefined}
      className={`flex min-w-[9rem] flex-col gap-1 rounded-lg border p-1.5 ${
        lit ? 'border-amber-400 ring-2 ring-amber-400/60' : place ? 'border-amber-500/70 border-dashed' : 'border-slate-700'
      } bg-slate-900/60`}
    >
      <div className="flex items-center justify-between gap-1 text-[10px] uppercase tracking-widest text-slate-500">
        <span>Cell {cell.id}</span>
        <PlaceButton offer={place} controls={controls}>Here</PlaceButton>
      </div>
      {a && <SCPFace face={anomalyFace(a)} targets={targets} inspect={inspect} />}
      <LayerRow layers={cell.layers} targets={targets} run={run} inspect={inspect} />
      {controls && (advance || contain || runIt) && (
        <div className="flex gap-1">
          {advance && <OfferButton offer={advance} controls={controls} className="bg-violet-900/70 text-violet-100 hover:bg-violet-800">Advance</OfferButton>}
          {contain && <OfferButton offer={contain} controls={controls} className="bg-emerald-900/70 text-emerald-100 hover:bg-emerald-800">Contain</OfferButton>}
          {runIt && <OfferButton offer={runIt} controls={controls} className="bg-rose-900/70 text-rose-100 hover:bg-rose-800">Run</OfferButton>}
        </div>
      )}
    </section>
  );
}

function CentralBox({ name, term, layers, targets, controls, run, inspect }: {
  name: SCPCentralName; term: SCPTerm; layers: SCPLayer[]; targets: SCPTargets; controls?: SCPControls;
  run: SCPRun | null; inspect?: (card: InspectorCard) => FaceHandlers;
}) {
  const place = controls?.places.get(`central/${name}`);
  const lit = runTargets(run, 'central', name);
  const runIt = controls?.offer(`infiltrate:central/${name}`);
  return (
    <section
      aria-label={term}
      data-lit={lit ? '' : undefined}
      className={`flex min-w-[6rem] flex-col gap-1 rounded-lg border p-1.5 ${
        lit ? 'border-amber-400 ring-2 ring-amber-400/60' : place ? 'border-amber-500/70 border-dashed' : 'border-slate-800'
      } bg-slate-900/40`}
    >
      <div className="flex items-center justify-between gap-1 text-[11px] text-slate-400">
        <KeywordTip game="scp" term={term} meaning={meaningOf(term, targets)}>{term}</KeywordTip>
        <PlaceButton offer={place} controls={controls}>Here</PlaceButton>
      </div>
      <LayerRow layers={layers} targets={targets} run={run} inspect={inspect} />
      {controls && runIt && (
        <OfferButton offer={runIt} controls={controls} className="bg-rose-900/70 text-rose-100 hover:bg-rose-800">Run</OfferButton>
      )}
    </section>
  );
}

/** Installed cards with an ability: the face is the Activate control where the server offers it. */
function CardRow({ cards, money, targets, controls, inspect }: {
  cards: SCPCard[]; money: 'Funding' | 'Cells'; targets: SCPTargets; controls?: SCPControls;
  inspect?: (card: InspectorCard) => FaceHandlers;
}) {
  if (cards.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {cards.map((card) => {
        const activate = controls?.offer(`activate:${card.id}`);
        const control: FaceControl | undefined = activate && controls
          ? { label: activate.label, onClick: () => controls.send(activate), disabledReason: activate.disabledReason, busy: controls.busy }
          : undefined;
        return <SCPFace key={card.id} face={cardFace(card, money)} targets={targets} control={control} inspect={inspect} />;
      })}
    </div>
  );
}

export function SCPFoundationSite({ seat, targets, controls, run, inspect }: {
  seat: SCPSeat; targets: SCPTargets; controls?: SCPControls; run: SCPRun | null;
  inspect?: (card: InspectorCard) => FaceHandlers;
}) {
  const newCell = controls?.places.get('new');
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-start gap-2">
        {seat.cells.map((cell) => (
          <CellBox key={cell.id} cell={cell} targets={targets} controls={controls} run={run} inspect={inspect} />
        ))}
        {newCell && controls && (
          <div className="flex min-h-[4rem] min-w-[6rem] items-center justify-center rounded-lg border border-dashed border-amber-500/70">
            <PlaceButton offer={newCell} controls={controls}>New cell</PlaceButton>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-start gap-2">
        {CENTRALS.map(({ name, term }) => (
          <CentralBox key={name} name={name} term={term} layers={seat.centrals[name]} targets={targets}
            controls={controls} run={run} inspect={inspect} />
        ))}
        {seat.contained.length > 0 && (
          <section aria-label="Contained" className="flex flex-wrap items-start gap-1 rounded-lg border border-emerald-800/60 p-1.5">
            <Glyph term="Containment" icon="🔒" value={seat.containment_points} targets={targets} />
            {seat.contained.map((c) => (
              <SCPFace key={c.id} face={containedFace(c)} targets={targets} inspect={inspect} />
            ))}
          </section>
        )}
        <CardRow cards={seat.assets} money="Funding" targets={targets} controls={controls} inspect={inspect} />
      </div>
    </div>
  );
}

export function SCPInsurgencyRig({ seat, targets, controls, inspect }: {
  seat: SCPSeat; targets: SCPTargets; controls?: SCPControls; inspect?: (card: InspectorCard) => FaceHandlers;
}) {
  return (
    <div className="flex flex-wrap items-start gap-1">
      <CardRow cards={seat.rig} money="Cells" targets={targets} controls={controls} inspect={inspect} />
      <CardRow cards={seat.assets} money="Cells" targets={targets} controls={controls} inspect={inspect} />
    </div>
  );
}

/** A seat's bar and its side of the table. */
export function SCPSeatArea({ seat, targets, controls, run, inspect }: {
  seat: SCPSeat; targets: SCPTargets; controls?: SCPControls; run: SCPRun | null;
  inspect?: (card: InspectorCard) => FaceHandlers;
}) {
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/40 p-2">
      <SCPSeatBar seat={seat} targets={targets} inspect={inspect} />
      {seat.faction === 'foundation'
        ? <SCPFoundationSite seat={seat} targets={targets} controls={controls} run={run} inspect={inspect} />
        : <SCPInsurgencyRig seat={seat} targets={targets} controls={controls} inspect={inspect} />}
    </section>
  );
}
