/** The thieves must burn a card and have none, and that is the end of them. The places of the cards that are not there, the marks that look for them
 *  and find nothing, and then the skull that has stood there as the risk (a new player and a film, 2026-12-29: the card that ended the match was gone in half
 *  a second, and only the last page said that the hand had been empty). */
import type { CSSProperties } from 'react';
import { Sign } from './marks';

const MOST = 5;
/** `n`: so many cards are missing. `still`: it is over, and this is what stands where the hand was. */
export function Doom({ n, still }: { n: number; still?: boolean }) {
  return (
    <div className="scp-doom" data-still={still ? '' : undefined} role="img" aria-label="No card is left to burn">
      {Array.from({ length: Math.max(1, Math.min(MOST, n)) }, (_, i) => <span key={i} style={{ '--i': i } as CSSProperties}><i><Sign is="burn" /></i></span>)}
      <b><Sign is="skull" /></b>
    </div>
  );
}
