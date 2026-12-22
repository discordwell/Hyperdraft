/** Over the board while a seat waits for the person's own AI to sit down. */
import type { Guest as Seat } from './types';

export function Guest({ guest }: { guest: Seat }) {
  return (
    <div className="t-guest" role="status">
      <strong>Waiting for your AI</strong>
      <code>{guest.code}</code>
    </div>
  );
}
