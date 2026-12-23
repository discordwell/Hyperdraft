exec(open('/tmp/kin7/edit1.py').read().split("# ---- acts.ts")[0])
s=open(D+'Fx.tsx').read()
i=s.index("        s.add(<span className=\"kin-walks\""); j=s.index("</span>, comes + 60);",i)+len("</span>, comes + 60);")
new=s[i:j].replace("s.add(<span","s.add(<Behind at={at}><span").replace("</span>, comes + 60);","</span></Behind>, comes + 60);")
s=s[:i]+new+s[j:]
open(D+'Fx.tsx','w').write(s)
sub('Fx.tsx',[
("y={Math.min(at.y + at.h / 2, (s.rect(`theirs:mouth_${b.id}`) ?? s.rect(`place:mouth_${b.id}`))?.y ?? Infinity)}","y={footOf(at)}"),
("quick: between(0.5, beatMs / (390 * (beat.lasts ?? 1)), 1),","quick: quickness(beat, beatMs),"),
("import { burning, flight } from './beat';","import { burning, flight, quickness } from './beat';"),
("const comes = (mine ? 150 : 260) * quick, burns = 480 * quick;","const { comes, burns } = burning(mine, quick);"),
])
sub('beat.ts',[
("""export function beat(raw:""","""/** 1, or less where the match is told faster. */
export const quickness = (beat: Beat, ms: number) => Math.max(0.5, Math.min(1, ms / (390 * (beat.lasts ?? 1))));
/** A card that is fed: so long on its way, and then so long in flames, in ms. */
export const burning = (mine: boolean, quick: number) => ({ comes: (mine ? 150 : 260) * quick, burns: 480 * quick });

export function beat(raw:"""),
])
