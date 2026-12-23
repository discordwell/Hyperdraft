# bar: notes (lane bar, ~/wt/bar, detached at 7da8290027 of pelagic/screen, 2026-12-23)
Film: `cd ~/wt/bar/yard && pnpm yard film ... pelagic`; sheets in ~/wt/bar/yard/loops/.cache/pelagic/film/
- title: 3 (title.jpg, title-idle.jpg; she blushes when NEW RUN is pointed at: new-run.jpg). Load film: her picture not there until >4.3 s here (software GL), buttons at 317 ms.
- TITLE -> STORY JUMP is real: start-zoom.jpg, Maren leaps 1.2x and 9% down in one frame at +83, stands frozen 130 ms, then fades. Cause: turn.ts dress() runs before begin(), and turns.ts each("down"/"up", WATER...) has no way to tell the page that goes from the one that comes, so [data-maren]/[data-scene] of the OLD page takes from-below's first state before the browser's picture. Same for story -> slope and for "up".
- story: fine; pictures flipping there are the tool's (old captures).
