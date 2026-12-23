import re
d='~/wt/mend2-depths/frontend/src/table/games/depths/'
def ed(f,pairs):
    s=open(d+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a); s=s.replace(a,b)
    open(d+f,'w').write(s)
ed('scene/stage.ts',[
("  /** Where it was last bound for. */\n","  /** Their card has become it, and it has not reached the water yet. */\n  falls: boolean;\n  /** Where it was last bound for. */\n"),
("  private trails: Trail[] = [];\n","  private trails: Trail[] = [];\n  /** A card of theirs was held up here: if it is a boat, it goes in from there. */\n  private raised: { id: string; at: XY } | null = null;\n"),
("  start(): void {\n","  raise(id: string, at: XY): void {\n    this.raised = { id, at };\n  }\n\n  start(): void {\n"),
("near: 0, vents: 0, goal: null,\n","near: 0, vents: 0, falls: false, goal: null,\n"),
("      this.bodies.set(id, b);\n    }\n    if (b.ghost)","      if (!first && !this.still && this.raised?.id === id) Object.assign(b, { ...this.raised.at, born: 0.5, falls: true });\n      this.raised = null;\n      this.bodies.set(id, b);\n    }\n    if (b.ghost)"),
("      b.turn = mix(b.turn, want","      if (b.falls && Math.hypot(at.x - b.x, at.y - b.y) < b.long * 0.12) {\n        b.falls = false;\n        this.launched(b, at.y);\n      }\n      b.turn = mix(b.turn, want"),
])
ed('beats.ts',[
("      return { kind, to: id, says, set: { [`${side}.boats`]: boats.includes(id)","      const falls = id === step.source && !!then.seen; // its card was held up: it goes into the water from there\n      return { kind, to: id, says, ...(falls ? { down: true, lasts: 1.5 } : {}), set: { [`${side}.boats`]: boats.includes(id)"),
])
