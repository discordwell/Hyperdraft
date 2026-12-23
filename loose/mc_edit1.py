import re,sys
p='beats.ts'; s=open(p).read()
s=s.replace("""import type { Beat, Step, Who } from '../../types';
import { known, other, type Mats, type McBoard } from './board';
""","""import { patched } from '../../kit/compare';
import type { Beat, Step, Who } from '../../types';
import { known, other, type Mats, type McBoard } from './board';
""")
s=s.replace("""/** A blow has this part of the time of a beat until it lands: your own answers sooner. */
const OWN = [0.62, 1] as const;
""","""/** What a blow does is told as one: who is struck strikes back in the same moment, though the core logs it last. */
interface Part {
  /** Falls together with it. */
  also?: Log;
  /** Has been told with another. */
  told?: true;
  /** More of the same blow comes after it. */
  goesOn?: true;
}
type Raw = Record<string, unknown>;
const parts = new WeakMap<Step<McBoard>, Map<Raw, Part>>();
function partsOf(step: Step<McBoard>): Map<Raw, Part> {
  const known = parts.get(step);
  if (known) return known;
  const all = new Map<Raw, Part>();
  const put = (raw: Raw, part: Part) => all.set(raw, { ...all.get(raw), ...part });
  let blow: { raw: Raw; by?: string; at?: string; met?: Raw; fell?: Raw; last?: Raw } | null = null;
  for (const raw of step.beats as Raw[]) {
    const { is, id, side, target, left } = raw as unknown as Log;
    if (is === 'strike' || is === 'hit') blow = { raw, by: id ?? side, at: target };
    if (!blow || !/^(hurt|die|player)$/.test(is)) continue;
    const back = (is === 'player' ? side : id) === blow.by;
    if (back && is !== 'die' && blow.met && left !== undefined && (left > 0 || is === 'hurt')) {
      for (const first of [blow.raw, blow.met]) put(first, { also: raw as unknown as Log });
      put(raw, { told: true });
      continue;
    }
    if (back && is === 'die' && blow.fell) {
      put(blow.fell, { also: raw as unknown as Log });
      put(raw, { told: true });
      continue;
    }
    if (is === 'hurt' && id === blow.at) blow.met = raw;
    if (is === 'die' && id === blow.at) blow.fell = raw;
    if (blow.last) put(blow.last, { goesOn: true });
    blow.last = raw;
  }
  parts.set(step, all);
  return all;
}

/** A blow has this part of the time of a beat until it lands: your own answers sooner. */
const OWN = [0.62, 0.84] as const;
/** What comes of a blow, while more of it follows; and the last of your own, after which you go on. */
const GOES_ON = 0.62;
const DONE = 0.8;
""")
s=s.replace("""  const there = id in board.cards;
  switch (is) {
    case 'strike': {""","""  const there = id in board.cards;
  const { also, told, goesOn } = partsOf(step).get(raw) ?? {};
  if (told) return null;
  const lasts = goesOn ? GOES_ON : own && /^(strike|hit)$/.test(step.kind) ? DONE : undefined;
  switch (is) {
    case 'strike': {""")
s=s.replace("""lasts: OWN[own ? 0 : 1], n: log.n, targets: [at === 'you'""","""lasts: OWN[own ? 0 : 1], n: log.n, back: also?.n, targets: [at === 'you'""")
s=s.replace("""lasts: OWN[own ? 0 : 1], n: log.n, targets: at === 'torch'""","""lasts: OWN[own ? 0 : 1], n: log.n, back: also?.n, targets: at === 'torch'""")
s=s.replace("""    case 'hurt': return there ? { kind: 'hurt', targets: [id], n: log.n, set: { [`${id}.health`]: log.left } } : null;
    case 'player': return { kind: 'hurt', targets: [figure(side)], n: log.n, ...(step""","""    case 'hurt': {
      if (!there) return null;
      const [back, health] = !also ? [] : also.is === 'player' ? [figure(also.side!), `${also.side}.health`] : [also.id!, `${also.id}.health`];
      return { kind: 'hurt', lasts, targets: back ? [id, back] : [id], n: log.n, back: also?.n, set: { [`${id}.health`]: log.left, ...(health && { [health]: also!.left }) } };
    }
    case 'player': return { kind: 'hurt', lasts, targets: [figure(side)], n: log.n, ...(step""")
s=s.replace("""    case 'die': return there ? { kind: 'die', set: without(board, id) } : null;
""","""    case 'die': {
      if (!there) return null;
      const set = without(board, id);
      return { kind: 'die', lasts, set: also?.id ? { ...set, ...without(patched(board, set), also.id) } : set };
    }
""")
open(p,'w').write(s)
