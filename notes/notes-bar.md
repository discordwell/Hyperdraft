# bar: notes (lane bar, ~/wt/bar, detached at 7da8290027 of pelagic/screen, 2026-12-23)
Film: `cd ~/wt/bar/yard && pnpm yard film ... pelagic`; sheets in ~/wt/bar/yard/loops/.cache/pelagic/film/
- title: 3 (title.jpg, title-idle.jpg; she blushes when NEW RUN is pointed at: new-run.jpg). Load film: her picture not there until >4.3 s here (software GL), buttons at 317 ms.
- TITLE -> STORY JUMP is real: start-zoom.jpg, Maren leaps 1.2x and 9% down in one frame at +83, stands frozen 130 ms, then fades. Cause: turn.ts dress() runs before begin(), and turns.ts each("down"/"up", WATER...) has no way to tell the page that goes from the one that comes, so [data-maren]/[data-scene] of the OLD page takes from-below's first state before the browser's picture. Same for story -> slope and for "up".
- story: fine; pictures flipping there are the tool's (old captures).
- slope1-big.jpg: map. new-run (choose): REGULAR/HARD only, no picture of what a beginning does (on purpose: few words) .
- dive1.jpg: slope -> fight: WHITE 67..400 ms (check: tool or real?). Deal 6 cards 1398..1850, 90 ms apart, sounds draw.1-6: 3. Under ?hooks=1 the lesson does not come: Settings > PLAY THE LESSON.
- shop (shop-big, shop-idle, shop-buy2, shop-ref): 3. Gap stays, catch counts, too dear shakes and says ui.refused. Tooltip over a keepsake (3034) repeats what its box says and covers two cards' words.
- upgrade (prac-big, prac-do): 3 (hoop, ring, new words marked). But the chooser opens (100 ms) and closes (50 ms) in ONE frame: page-change.
- music: 11 beds; title = slope = shop = den = treasure = reward = end all d.calm: no own for shop, end. cues.ts bedFor.
- dive2b.jpg: slope -> hunt is lovely (she darts, slope nears, 550 ms). The white of dive1 came once, on the first hunt after a load: test again.
- shop-leave.jpg out: 3. After it the slope hardly moves (idle).
- pointing (point2.jpg): up in <=83 ms with tick, 6 px and outline (small rise on purpose), tip at 270 ms says only "Drag it onto Snake Mackerel, or press it" (no meaning of the words), lies on the hint bar.
- aim (aim2, aimring): home in <200 ms after Escape. BUG: a dived hunter (Snake Mackerel) has its target ring 110-120 px above its body in empty water; body itself cut by the hand's edge. Drop on the body works.
- let-go/blow by trick (nip2.jpg): leaves next frame, contact +355 ms, number with it, count 30->29->28 in 60, sound hit.0 same frame, number stands 900 ms. 3.
