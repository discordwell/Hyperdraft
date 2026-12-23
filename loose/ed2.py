exec(open('/tmp/ed.py').read().split("ed('scene")[0])
ed('Board.tsx',[
("  const { notes } = play;\n  const lately","""  const raised = table.shows?.id ?? null;
  useEffect(() => { // where their card is held up, the boat goes in
    const at = raised === null ? null : document.querySelector('.t-announce-face')?.getBoundingClientRect();
    if (at?.width) stage.current?.raise(raised!, { x: at.left + at.width / 2, y: at.top + at.height / 2 });
  }, [raised]);

  const { notes } = play;
  const lately"""),
])
ed('sound.ts',[
("function boatsMove(before: DepthsBoard, after: DepthsBoard): Cue[] {","/** `falls`: the boat that comes down into the water from where its card was held up, and is heard as it gets there. */\nfunction boatsMove(before: DepthsBoard, after: DepthsBoard, falls: string | null): Cue[] {"),
("Math.min(1, w * 0.7 - 4) });","Math.min(1, w * 0.7 - 4), after: id === falls ? FALLS_S : 0 });"),
("map((cue, i) => ({ ...cue, after: i * 0.09 }))","map((cue, i) => ({ ...cue, after: (cue.after ?? 0) + i * 0.09 }))"),
("boatsMove(before, after);","boatsMove(before, after, theirs ? step.source : null);"),
])
