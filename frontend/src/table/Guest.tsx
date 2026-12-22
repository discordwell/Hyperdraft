/** A person's own AI at the table: how it gets to its seat, and what it says from there. No key of theirs comes here. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Guest, Page } from './types';

const NAME = 'hyperdraft';
export const guestAddress = (): string => `${location.origin}/mcp`;
export const guestCommand = (): string => `claude mcp add --transport http ${NAME} ${guestAddress()}`;
export const guestWords = (code: string): string => `Take the seat with code ${code} at Hyperdraft and play the match to its end. Play to win.`;

/** Who sits across, in words: the AI's name once it sits, otherwise the deck. */
export const across = (page: Omit<Page, 'steps'>): string =>
  (page.guest?.side === 'foe' ? page.guest.name ?? 'Your AI' : page.decks.foe.name);

type App = 'claude' | 'code' | 'other';
const APPS: Record<App, string> = { claude: 'Claude app', code: 'Claude Code', other: 'Another AI' };

/** Stands over the board until the AI has sat down. */
export function Connect({ guest, onLeave }: { guest: Guest; onLeave: () => void }) {
  const [app, setApp] = useState<App>('claude');
  const address = guestAddress();
  return (
    <div className="t-shade t-guest-shade">
      <section className="t-sheet t-guest" role="dialog" aria-label="Connect your AI">
        <h2>Bring your AI to the table</h2>
        <div className="t-guest-apps" role="radiogroup" aria-label="Which app it runs in">
          {(Object.keys(APPS) as App[]).map((a) => (
            <button key={a} type="button" role="radio" aria-checked={a === app} className="t-button" onClick={() => setApp(a)}>{APPS[a]}</button>
          ))}
        </div>
        <ol className="t-guest-steps">
          {app === 'claude' && (
            <Once words={<>Open <a href="https://claude.ai/customize/connectors" target="_blank" rel="noreferrer">Connectors</a> in Claude, press Add, then “Add custom connector”, and paste this address. No sign-in.</>}>
              <Copied text={address} what="address" />
            </Once>
          )}
          {app === 'code' && <Once words="Run this in a terminal, then start Claude Code."><Copied text={guestCommand()} what="command" /></Once>}
          {app === 'other' && <Once words="Add this address as an MCP server (streamable HTTP, no sign-in)."><Copied text={address} what="address" /></Once>}
          <li>
            <p>{app === 'claude' ? 'Start a chat with Hyperdraft switched on under +, and send it this.' : 'Tell it this.'}</p>
            <Copied text={guestWords(guest.code)} what="message" main />
          </li>
        </ol>
        <p className="t-guest-wait" aria-live="polite"><i aria-hidden />Waiting for it to sit down</p>
        <button type="button" className="t-button" onClick={onLeave}>Leave</button>
      </section>
    </div>
  );
}

function Once({ words, children }: { words: ReactNode; children: ReactNode }) {
  return <li><p>{words} <small>Only the first time.</small></p>{children}</li>;
}

function Copied({ text, what, main }: { text: string; what: string; main?: boolean }) {
  const [said, setSaid] = useState<'Copy' | 'Copied' | 'Select it'>('Copy');
  const words = useRef<HTMLElement>(null);
  useEffect(() => {
    if (said !== 'Copied') return;
    const timer = setTimeout(() => setSaid('Copy'), 2000);
    return () => clearTimeout(timer);
  }, [said]);
  const copy = () => navigator.clipboard.writeText(text).then(() => setSaid('Copied'), () => {
    if (words.current) getSelection()?.selectAllChildren(words.current);
    setSaid('Select it');
  });
  return (
    <div className="t-guest-copy">
      <code ref={words}>{text}</code>
      <button type="button" className={`t-button${main ? ' t-main' : ''}`} aria-label={`Copy the ${what}`} onClick={copy}>{said}</button>
    </div>
  );
}

const SAID_MS = 9000;

/** What the AI said with its last turn, beside its side of the board for a while. */
export function Said({ guest, watch }: { guest: Guest; watch: boolean }) {
  const { said } = guest;
  const [gone, setGone] = useState<number | null>(null);
  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(() => setGone(said.at), SAID_MS);
    return () => clearTimeout(timer);
  }, [said?.at, said?.text]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!said || gone === said.at) return null;
  return (
    <button type="button" className="t-said" data-side={watch ? 'you' : 'foe'} title="Send it away" onClick={() => setGone(said.at)}>
      <b>{guest.name}</b> {said.text}
    </button>
  );
}
