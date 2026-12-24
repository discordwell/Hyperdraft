// One picture a frame. In a frame where a blow lands a 3D stage has three reasons to draw: its own round of the page's
// clock, the cue the replay tells it, and the scene the page then writes. Each asks here and the picture is drawn once,
// at the frame's end, so a blow lands on the frame its number shows and costs no more than any other.
// Regression (the kit, 2026-12-22): a stage drew three pictures in each such frame, and one for every cue left in the
// press that ends a foe's turn, 37 before the page answered (12 s where a machine draws by software).

export type FrameEnd = {
  /** Has the stage drawn at the end of this frame, once, however often it is asked. */
  readonly ask: () => void;
  /** Says the stage is drawing now, whoever had it draw: nothing asked for before is still owed. */
  readonly drew: () => void;
  /** Draws what is owed now, for one who reads the picture before the frame is over. */
  readonly settle: () => void;
};

export function frameEnd(draw: () => void): FrameEnd {
  let owed = false;
  const settle = (): void => {
    if (!owed) return;
    owed = false;
    draw();
  };
  return {
    settle,
    drew: () => {
      owed = false;
    },
    ask: () => {
      if (owed) return;
      owed = true;
      // Behind the page's own writing (React's), which waits its turn once: a scene it writes is in the picture.
      queueMicrotask(() => queueMicrotask(settle));
    },
  };
}
