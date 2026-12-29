/** The two pictures of the introduction. They are made of the board's own parts. */
import kilnOf from './room/kiln.webp';
import { useEffect } from 'react';
import { bake, useBaked, type Job } from './bake';
import { Gem } from './Gem';
import { Fire } from './Hearth';
import { jobOf, Lit, Pane, Picture, Scale } from './Pane';
import { beds } from './layout';

const K = 1.4;
const pictureOf = (name: string) => `/api/pic/card/beyond/${name.includes('/') ? name : `kamigawa/${name}`}.png`;
const CARD = 'jugan_the_rising_star', TROUGH = { x: 0, y: 0, w: 330, h: 78, bed: [68, 76] as [number, number], across: 4 };

/** The second screen's, which are cut while the first is read. */
const MINE = pictureOf('ravnica/watchwolf'), THEIRS = pictureOf('cloud_cuckoo_land'), SIZE: [number, number] = [190, 283];
const CRACK: Job = { what: 'cracks', w: 224, h: 292, seed: 2, much: 2 };

/** A card goes into the fire, and shines as a stone; one more mana. Then the same again. */
export function BurnScreen() {
  const brick = useBaked({ what: 'kiln', w: 200, h: 206, k: K, art: kilnOf }), places = beds(TROUGH, 4);
  useEffect(() => { for (const job of [jobOf(MINE, 'pane', 'warm', K), jobOf(THEIRS, 'hero', 'cool', K, SIZE), CRACK]) void bake(job, true); }, []);
  return (
    <Scale.Provider value={K}>
      <div className="hs-screen hs-burn" data-lit="">
        <span className="hs-burn-kiln" data-fire="burns">{brick !== undefined && <span className="hs-mouth"><Fire /></span>}<Picture of={brick?.on} className="hs-kiln-brick" /></span>
        <span className="hs-burn-card"><Pane art={pictureOf(CARD)} shape="pane" /></span>
        <span className="hs-burn-trough">
          <Lit className="hs-trough-glass" job={{ what: 'trough', whose: 'you', w: TROUGH.w, h: TROUGH.h, k: K, beds: places, bed: TROUGH.bed }} />
          {['ninja_grandmaster_sasuke', 'lightning_bolt', CARD].map((art, i) => (
            <span key={art} className="hs-burn-stone" data-new={i === 2 ? '' : undefined} style={{ left: `${(places[i][0] / TROUGH.w) * 100}%` }}><Pane art={pictureOf(art)} shape="stone" /></span>
          ))}
        </span>
        <span className="hs-burn-mana"><Gem kind="mana" n={3} className="hs-burn-was" /><Gem kind="mana" n={4} className="hs-burn-is" /></span>
      </div>
    </Scale.Provider>
  );
}

/** A minion strikes the other window: a crack, and less life. */
export function FightScreen() {
  const crack = useBaked(CRACK);
  return (
    <Scale.Provider value={K}>
      <div className="hs-screen hs-fight">
        <span className="hs-fight-mine" data-lit=""><Pane art={MINE} shape="pane" /><Gem kind="attack" n={3} className="hs-attack" /><Gem kind="health" n={3} className="hs-health" /></span>
        <span className="hs-fight-hero" data-lit=""><Pane art={THEIRS} shape="hero" edge="cool" size={SIZE} /><Picture of={crack?.on} className="hs-fight-crack" />
          <span className="hs-fight-life"><Gem kind="health" n={3} className="hs-burn-was" /><Gem kind="health" n={0} className="hs-burn-is" /></span>
        </span>
      </div>
    </Scale.Provider>
  );
}
