/** A match or a lamp between the box and where it is spent: struck, carried with its flame behind it, and what is left of it. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';

export const Match = ({ burnt }: { burnt?: boolean }) => (
  <svg className="scp-match" viewBox="0 0 14 112" aria-hidden>
    <path d="M4.4 12L9.4 12 9 112 5 112Z" fill="#e3c792" /><path d="M7.6 12L9.4 12 9 112 7.2 112Z" fill="#b8935a" />
    {burnt ? <path d="M4 40C5 28 2 18 6 4 11 12 9 28 9.6 42Z" fill="#1c1a19" /> : <><ellipse cx="7" cy="9" rx="5.2" ry="8.4" fill="#2f6d63" /><ellipse cx="5.6" cy="6.4" rx="1.8" ry="3.2" fill="#fff" opacity=".4" /></>}
  </svg>
);
const Flame = () => (
  <svg className="scp-flame" viewBox="0 0 40 76" aria-hidden>
    <defs><radialGradient id="scp-fg" cx=".5" cy=".62" r=".6"><stop offset="0" stopColor="#fffbe6" /><stop offset=".45" stopColor="#ffe27a" /><stop offset="1" stopColor="#ffab3d" /></radialGradient></defs>
    <path d="M20 2C24 20 37 34 35 53A15 17 0 0 1 5 53C4 38 15 26 20 2Z" fill="url(#scp-fg)" /><path d="M20 34C22 44 28 50 27 58A7 9 0 0 1 13 58C12 50 18 44 20 34Z" fill="#fffef4" />
  </svg>
);

/** Theirs, struck in the shaft they come up: what the guards see of a break-in before they are at the door. */
export const Struck = () => <span className="scp-carried scp-struck" data-side="thieves" aria-hidden><i className="scp-flare" /><span className="scp-flame-of"><Flame /></span><Match /></span>;

interface At {
  x: number;
  y: number;
}

/** In the hand. The flame leans away from where it is going, and is small while it is moved fast. */
export function Carried({ thieves, at, over }: { thieves: boolean; at: At; over: boolean }) {
  const flame = useRef<HTMLSpanElement>(null), to = useRef(at);
  to.current = at;
  useEffect(() => {
    say(thieves ? 'strike' : 'lamp');
    if (!thieves || still()) return;
    let was = to.current, lean = 0, speed = 0, last = performance.now(), frame = requestAnimationFrame(function sway(now) {
      const dt = Math.min(0.05, (now - last) / 1000) || 0.016, vx = (to.current.x - was.x) / dt, vy = (to.current.y - was.y) / dt;
      last = now;
      was = to.current;
      const wants = Math.max(-62, Math.min(62, vx * -0.05));
      speed += ((wants - lean) * 190 - speed * 15) * dt; // a flame comes back past the middle
      lean += speed * dt;
      const low = Math.min(0.34, Math.hypot(vx, vy) / 5200);
      if (flame.current) flame.current.style.transform = `rotate(${lean.toFixed(1)}deg) scale(${(1 + low * 0.3).toFixed(3)}, ${(1 - low).toFixed(3)})`;
      frame = requestAnimationFrame(sway);
    });
    return () => cancelAnimationFrame(frame);
  }, [thieves]);
  return (
    <div className="scp-carried" data-side={thieves ? 'thieves' : 'guards'} data-over={over ? '' : undefined} style={{ left: at.x, top: at.y }} aria-hidden>
      {thieves ? <><i className="scp-flare" /><span ref={flame} className="scp-flame-of"><Flame /></span><Match /></> : <b />}
    </div>
  );
}

export interface LetGo extends At {
  /** Where it goes: spent here, or back to the box, this far away. */
  home: At | null;
  key: number;
}

/** What is left of it where it was let go: spent, it flares up once and leaves its smoke; otherwise it is shaken out on its way back. */
export function Left({ thieves, gone }: { thieves: boolean; gone: LetGo }) {
  const [over, setOver] = useState(false);
  useEffect(() => {
    say(gone.home ? 'back' : thieves ? 'snuff' : 'lamp-set');
    const timer = setTimeout(() => setOver(true), 900);
    return () => clearTimeout(timer);
  }, []);
  if (over || still()) return null;
  return (
    <div className="scp-carried scp-left" data-side={thieves ? 'thieves' : 'guards'} data-home={gone.home ? '' : undefined} style={{ left: gone.x, top: gone.y, '--hx': `${gone.home?.x ?? 0}px`, '--hy': `${gone.home?.y ?? 0}px` } as CSSProperties} aria-hidden>
      {thieves ? <><i className="scp-flare" /><span className="scp-flame-of"><Flame /></span><i className="scp-wisp" /><i className="scp-wisp" /><Match burnt={!gone.home} /></> : <b />}
    </div>
  );
}
