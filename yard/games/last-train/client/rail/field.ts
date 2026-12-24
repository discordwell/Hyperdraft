// The last field, on the stage (a won run's page: ../ended.tsx, scene.tsx `fieldScene`): the painting stands where the land
// goes by on every other page, her train rolls in on its rails and stops, and whoever rode it comes down off it into the
// grass, each a drawing of its own from the first frame to the last. Where nothing moves, and on a page opened on it,
// they stand there.

import { Container, Sprite, Texture } from "pixi.js";
import { again } from "../../../../packages/shell/src/art/again.ts";
import type { ArtTable, Rect } from "../../../../packages/shell/src/game.ts";
import type { FieldSeen, VehicleOff } from "../last-field.ts";
import { FIELD, fieldLoads, fieldUp, herdAt } from "../last-field.ts";
import type { Outlines } from "./outline.ts";

export class Field {
  /** The painting, and who rides in the cab or the coal, behind the train; and before it who rides on a carriage, and who has left it. */
  readonly back = new Container();
  readonly front = new Container();
  private readonly painting = new Sprite();
  private readonly riding = new Container();
  private readonly art: ArtTable;
  private readonly outlines: Outlines;
  private seen: FieldSeen | null = null;
  private readonly herd: Sprite[] = [];
  private painted = false;
  private coming: Promise<void> | null = null;
  private stop = (): void => {};
  /** Taken down: a picture that comes now is nobody's. */
  private gone = false;
  /** Whether she is to roll in, once all of it is here. */
  private rolls = false;

  constructor(art: ArtTable, outlines: Outlines) {
    this.art = art;
    this.outlines = outlines;
    this.back.addChild(this.painting, this.riding);
    this.back.visible = this.front.visible = false;
    // They lie over each other as they stand, whoever came down first.
    this.front.sortableChildren = true;
    fieldLoads((arts) => {
      void this.load();
      for (const a of arts) void this.outlines.load(a);
    });
  }

  get on(): boolean {
    return this.seen !== null;
  }
  get speed(): number {
    return this.seen?.speed ?? 0;
  }
  /** Whether everything of it is here to be drawn. */
  get ready(): boolean {
    return this.painted && (this.seen?.herd.every((g) => this.outlines.of(g.art) !== null) ?? false);
  }

  private load(): Promise<void> {
    return (this.coming ??= new Promise((done) => {
      const url = this.art.picture(FIELD);
      if (url === null) return done();
      const get = (): void => {
        const image = new Image();
        image.src = url;
        image.decode().then(
          () => {
            if (!this.gone) {
              this.painting.texture = Texture.from(image);
              this.painted = true;
            }
            done();
          },
          () => void (this.gone || (this.stop = again(url, get))),
        );
      };
      get();
    }));
  }

  /** The page's field, or none; `rolls`: she comes into it now. */
  place(seen: FieldSeen | null, rolls: boolean): readonly Promise<unknown>[] {
    if (seen === null) {
      if (this.seen !== null) fieldUp.tell("no");
      this.seen = null;
      this.back.visible = this.front.visible = false;
      return [];
    }
    if (this.seen === null) this.rolls = rolls && seen.speed > 0;
    this.seen = seen;
    return [this.load(), ...seen.herd.map((g) => this.outlines.load(g.art))];
  }

  /** Whether she sets off into it this frame: once, as soon as all of it is here. */
  setsOff(): boolean {
    if (this.seen === null || !this.ready || fieldUp.get() !== "no") return false;
    fieldUp.tell(this.rolls ? "rolls" : "stood");
    return this.rolls;
  }

  /** `since`: ms since she stopped, or null while she rolls; `off`: how far each of her vehicles stands off its place now. */
  draw(since: number | null, clock: number, moving: boolean, off: VehicleOff): void {
    const s = this.seen;
    this.back.visible = this.front.visible = s !== null && this.ready;
    if (s === null || !this.ready) return;
    this.painting.position.set(s.at.x, s.at.y);
    this.painting.width = s.at.w;
    this.painting.height = s.at.h;
    s.herd.forEach((g, i) => {
      const o = this.outlines.of(g.art)!.art;
      const sprite = (this.herd[i] ??= new Sprite());
      sprite.texture = o.texture;
      sprite.anchor.set((o.left + o.right) / 2 / o.texture.width, o.bottom / o.texture.height);
      const at = herdAt(g, i, since, moving && this.rolls ? s.speed : 0, off);
      // On a carriage she stands before what it carries, and behind everybody who is down already; in the cab and in the coal, behind their sides.
      const to = at.rides && typeof g.from.on !== "number" ? this.riding : this.front;
      if (sprite.parent !== to) to.addChild(sprite);
      sprite.zIndex = at.rides ? i - s.herd.length : i;
      const k = at.h / (o.bottom - o.top);
      const breath = moving && !at.rides ? 0.006 * Math.sin(clock / 620 + i * 1.7) : 0;
      sprite.position.set(at.x, at.y);
      sprite.scale.set(k * (1 + at.gives * 0.6 - breath * 0.4), k * (1 - at.gives + breath));
    });
    for (const x of this.herd.slice(s.herd.length)) x.removeFromParent();
  }

  destroy(): void {
    this.gone = true;
    this.stop();
    fieldLoads(null);
    fieldUp.tell("no");
    if (this.painted) this.painting.texture.destroy(true);
    for (const x of this.herd) x.destroy();
    this.back.destroy({ children: true });
    this.front.destroy({ children: true });
  }
}
