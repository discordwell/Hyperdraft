/** A painting at the size it is drawn, and a plain card face that a game colours with its own CSS. */
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';

const WIDTHS = [160, 320, 640, 960, 1280];
const onPhone = (): boolean => typeof screen === 'object' && screen.width > 0 && Math.min(screen.width, screen.height) < 600;

/**
 * The address of a painting at about this width: "card/depths/submarine_fleet/x.png", "scp/...", "clankers/CLAN/..."
 * (see `/api/pic`), or the whole address, as a game's rules send it.
 */
export function pic(art: string, width: number): string {
  // Twice the 480 of a card that is read is 960, and 1280 px were fetched for it, some 200 KB a card: on a phone it is read 300 px wide (weighed on 2026-12-29).
  const w = WIDTHS.find((x) => x >= (width > 640 && width <= 960 && onPhone() ? 640 : width)) ?? 1280;
  if (art.startsWith('/api/pic/')) return `${art.replace(/\?.*/, '')}?w=${w}`;
  if (/^(https?:)?\//.test(art)) return art;
  return `/api/pic/${art.split('/').map(encodeURIComponent).join('/')}?w=${w}`;
}

export interface PaintingProps {
  art?: string | null;
  /** About how wide it is drawn, in CSS pixels. */
  width: number;
  alt?: string;
  className?: string;
  /** Where to look when it is cropped, as CSS object-position. */
  focus?: string;
  /** Drawn when there is no picture. */
  children?: ReactNode;
}

/** What has been seen once is there with the next frame: an element made anew for it (a card lifted, one that comes to the table) is no blank sheet. */
const seen = new Set<string>();
/** What was unpacked and is not shown yet. The browser lets go of a picture nobody holds, and fetches it anew from its cache on disk: a blank sheet for 50 to 85 ms. */
const held = new Map<string, HTMLImageElement>();
const HELD = 120;

/** Fetches and unpacks a painting as `Painting` will ask for it at this width: from then on it is there with its first frame. */
export function unpack(art: string, width: number): Promise<void> {
  if (typeof Image === 'undefined' || !Image.prototype.decode) return Promise.resolve();
  const own = pic(art, width), one = held.get(own) ?? new Image();
  held.delete(own);
  held.set(own, one);
  if (held.size > HELD) held.delete(held.keys().next().value!);
  if (!one.src) {
    if (own.startsWith('/api/pic/')) one.srcset = `${own} 1x, ${pic(art, width * 2)} 2x`;
    one.src = own;
  }
  return one.decode().then(() => void seen.add(own), () => void held.delete(own));
}
/** Whether that has happened. */
export const unpacked = (art: string, width: number): boolean => seen.has(pic(art, width));

/** How long after a refusal it is asked for again, each time from the last one. */
const AGAIN_MS = [1500, 4000, 10_000, 30_000];
const comesBack = (): Promise<void> => new Promise((then) => {
  const back = () => {
    if (document.visibilityState === 'hidden') return;
    window.removeEventListener('online', back);
    document.removeEventListener('visibilitychange', back);
    then();
  };
  window.addEventListener('online', back);
  document.addEventListener('visibilitychange', back);
});
const askedFor = new Map<string, Promise<void>>();
/** A picture the server refused, asked for again out of sight: it was just being started anew, or the line broke off. */
function again(art: string, width: number): Promise<void> {
  const own = pic(art, width);
  const asks = async () => {
    for (const ms of AGAIN_MS) {
      await new Promise((then) => setTimeout(then, ms));
      await unpack(art, width);
      if (seen.has(own)) return;
    }
    for (;;) { // and then whenever somebody comes back to the page
      await comesBack();
      await unpack(art, width);
      if (seen.has(own)) return;
    }
  };
  const going = askedFor.get(own) ?? asks().finally(() => askedFor.delete(own)); // once for all that show it
  askedFor.set(own, going);
  return going;
}

/** The width to ask for: the next larger one where that is what has been seen. A card that goes from being read to the table is the same picture, and no blank sheet while a smaller one is fetched. */
function at(art: string, width: number): number {
  const larger = WIDTHS[WIDTHS.findIndex((x) => x >= width) + 1];
  return larger && !seen.has(pic(art, width)) && seen.has(pic(art, larger)) ? larger : width;
}

export function Painting({ art, width: asked, alt = '', className = '', focus, children }: PaintingProps) {
  const [broken, setBroken] = useState<string | null>(null);
  const width = useMemo(() => (art ? at(art, asked) : asked), [art, asked]); // for as long as it is this picture
  useEffect(() => {
    if (!art || broken !== art) return;
    let on = true;
    void again(art, width).then(() => { if (on) setBroken(null); });
    return () => { on = false; };
  }, [art, broken, width]);
  if (!art || broken === art) return <div className={`t-painting t-blank ${className}`}>{children}</div>;
  const own = pic(art, width);
  return (
    <img
      className={`t-painting ${className}`} src={own} alt={alt} draggable={false} decoding={seen.has(own) ? 'sync' : 'async'} onLoad={() => seen.add(own)}
      srcSet={own.startsWith('/api/pic/') ? `${own} 1x, ${pic(art, width * 2)} 2x` : undefined}
      style={focus ? { objectPosition: focus } : undefined} onError={() => setBroken(art)}
    />
  );
}

export interface CardFaceProps {
  name: string;
  art?: string | null;
  /** About how wide it is drawn, in CSS pixels, for the painting. The face itself scales with its box. */
  width?: number;
  focus?: string;
  /** Top left. */
  cost?: ReactNode;
  /** Bottom left and right: attack and health, value, points. */
  left?: ReactNode;
  right?: ReactNode;
  /** Rules text; draw it only where it can be read (`size === 'large'`). */
  text?: ReactNode;
  /** A line over the text: the kind of card. */
  line?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Drawn in place of a missing painting. */
  children?: ReactNode;
}

/** The painting fills the card; the name lies along its foot. Colour it by `--t-frame`; sizes are in `cqw`, so it reads the same at any width. */
export function CardFace({ name, art, width = 160, focus, cost, left, right, text, line, className = '', style, children }: CardFaceProps) {
  return (
    <div className={`t-face ${className}`} style={style} data-text={text ? '' : undefined}>
      <div className="t-face-in">
        <Painting art={art} width={width} focus={focus}>{children}</Painting>
        {cost !== undefined && <span className="t-face-cost">{cost}</span>}
        <div className="t-face-foot">
          <span className="t-face-name">{name}</span>
          {line && <span className="t-face-line">{line}</span>}
          {text && <div className="t-face-text">{text}</div>}
        </div>
        {left !== undefined && <span className="t-face-left">{left}</span>}
        {right !== undefined && <span className="t-face-right">{right}</span>}
      </div>
    </div>
  );
}

/** The back of a card nobody may see. */
export function CardBack({ className = '', leaves, children }: { className?: string; /** It is held up just now, and comes from here (`comesFrom`). */ leaves?: boolean; children?: ReactNode }) {
  return <div className={`t-face t-back ${className}`} data-leaves={leaves ? '' : undefined}><div className="t-face-in">{children}</div></div>;
}
