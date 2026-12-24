/** A person's own AI at the table: how it gets to its seat, and what it says from there. No key of theirs comes here. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Sheet } from './kit/Sheet';
import type { Visitor } from './types';

const NAME = 'hyperdraft';
export const guestAddress = (): string => `${location.origin}/mcp`;
export const guestCommand = (): string => `claude mcp add --transport http ${NAME} ${guestAddress()}`;
export const guestWords = (code: string): string => `Take the seat with code ${code} at Hyperdraft and play the match to its end. Play to win.`;
export const drafterWords = (code: string): string => `Take the seat with code ${code} at Hyperdraft, draft a deck and play your three matches to the end. Play to win.`;

type App = 'claude' | 'code' | 'other';
const APPS: Record<App, string> = { claude: 'Claude app', code: 'Claude Code', other: 'Another AI' };

/** Stands over the board until the AI has sat down. */
export function Connect({ words, onLeave }: { words: string; onLeave: () => void }) {
  const [app, setApp] = useState<App>('claude');
  const address = guestAddress();
  return (
    <div className="t-shade t-guest-shade">
      <section className="t-sheet t-guest t-stuff t-large" role="dialog" aria-label="Connect your AI">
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
            <Copied text={words} what="message" main />
          </li>
        </ol>
        <p className="t-guest-wait" aria-live="polite"><i aria-hidden />Waiting for it to sit down</p>
        <button type="button" className="t-button" onClick={onLeave}>Leave</button>
      </section>
    </div>
  );
}

/** `calls`: the button beside these words has the message for it. */
export const quietWords = (name: string, calls: boolean): string => `${name} has gone quiet.${calls ? '' : ' Tell it to go on in its own app.'}`;

/** What the button says; the server calls one that never said its name "An AI". */
export const backWords = (name: string): string => `Call ${name === 'An AI' ? 'your AI' : name} back`;

/** The message again, for an AI that has stopped or whose chat is gone. */
export function CallBack({ name, words, onClose }: { name: string; words: string; onClose: () => void }) {
  return (
    <Sheet title={backWords(name)} onClose={onClose} className="t-guest" opened="call">
      <p>Send it this in its chat, or in a new one. It goes on where it stood.</p>
      <Copied text={words} what="message" main />
    </Sheet>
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
export function Said({ guest, watch }: { guest: Visitor; watch: boolean }) {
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
