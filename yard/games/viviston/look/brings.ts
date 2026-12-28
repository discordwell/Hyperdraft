// As a fight begins one of her arms sets down the last of her containers, from above: about a second, once, and all of the game is told in it; and when the hand is home the doors over her back fall shut (asked for so, 2026-12-23).
// It is a picture only. The fight does not wait for it, whatever is pressed is done at once, and then the arm hurries home; where nothing is to move the container simply stands there.
import { useEffect, useState } from 'react';
import { stageNow } from '../client/fight/board.tsx';
import { type Fight, meets, untouched } from '../client/fight/seam.ts';
import { boxPart } from '../client/her.ts';
import { calm, her, placeOf } from '../client/her-layer.tsx';
import { opening } from '../client/move/pace.ts';
import type { Hauling } from '../client/ship.ts';
import { sound } from '../client/sound/mouth.ts';
import { wanted } from './wanted.ts';

/** From where it comes: so far beside its place and so far over her back, in halves of its palm; and how long the board has to be there, ms. */
const FROM = { x: 1.2, y: 9 }, WAITS = 4000, PACE = 1.5;
const NONE: readonly string[] = [];
/** The last of her racks: nothing stands on it. A boss has its own way to come, and where a hand begins with something in it, that is what is seen. */
const last = (see: Fight, containers: number, phone: boolean): readonly string[] => (wanted && !phone && containers > 0 && untouched(see) && see.arms.every((a) => a.on === null) && !meets(see) && opening() > 0 && !calm() ? [boxPart(containers - 1)] : NONE);

/** `gone`: which of her containers is on its way, and is not to be seen on her. `busy`: until the hand is home. `light`: it is seen, and begins. */
export function useSetDown(see: Fight | null, containers: number, phone: boolean, light: boolean): { readonly gone: readonly string[]; readonly busy: boolean } {
  const [up, setUp] = useState(() => (see === null ? NONE : last(see, containers, phone))), box = up[0];
  const [did, setDid] = useState(false), [busy, setBusy] = useState(box !== undefined);
  useEffect(() => {
    if (box === undefined || did || !light) return; const since = performance.now(); let gone = false, frame = 0, hauling: Hauling | null = null, back: (() => void) | null = null, hurried = false;
    const stands = (): void => { if (!gone) setUp(NONE); }, /* it is heard as she has its weight, a little less than one that is put there by whoever plays */ heard = (): void => { if (!gone) sound.rack({ gain: -3 }); }, home = (): void => { back?.(); back = null; }, ends = (): void => { home(); if (!gone) setBusy(false); };
    const hurry = (): void => { hurried = true; home(); hauling?.hurry(); };
    const begins = (): void => {
      if (gone) return; if (hurried || performance.now() - since > WAITS) { ends(); return stands(); }
      const at = placeOf(box), ship = her(), lent = at === null || ship?.haul === undefined ? null : (stageNow()?.lends(at.x) ?? null); if (at === null || ship?.haul === undefined || lent === null) { frame = requestAnimationFrame(begins); return; }
      back = lent.back; const { arm, rests, palm } = lent, root = placeOf(`arm:${arm[0]}/${arm[1]}`) ?? at, over = Math.min(at.y, root.y), side = root.x > at.x ? 1 : -1;
      void ship.haul({ what: box, from: { x: at.x - side * FROM.x * palm, y: over - FROM.y * palm }, to: null, arm, rests, palm, held: true, pace: PACE }).then((h) => { if (h === null || gone) { h?.end(); ends(); return stands(); } hauling = h; if (hurried) h.hurry(); void h.stands.then(() => { heard(); stands(); }); void h.done.then(ends); }, () => { ends(); stands(); });
    };
    begins(); addEventListener('pointerdown', hurry, true); addEventListener('keydown', hurry, true);
    return () => { gone = true; cancelAnimationFrame(frame); removeEventListener('pointerdown', hurry, true); removeEventListener('keydown', hurry, true); home(); hauling?.end(); };
  }, [did, light]);
  // Another board is there before this was over: then it is over.
  const turned = see !== null && !untouched(see); useEffect(() => { if (turned) { setDid(true); setUp(NONE); setBusy(false); } }, [turned]);
  return { gone: up, busy };
}
