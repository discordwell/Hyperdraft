import shutil
R='~/wt/mend2-draft/frontend/src/table/magic/'
shutil.copy('~/lab/draft2/kept.ts',R+'kept.ts')
p=R+'board.tsx'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("import { fit } from './fit';","import { fit } from './fit';\nimport { covers } from './kept';")
r("  const [p, t] = card?.base ?? [];\n","""  const [p, t] = card?.base ?? [], art = card ? drawn(card.art) : null, body = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const img = body.current?.querySelector<HTMLImageElement>(':scope > img.t-painting');
    return img && art ? covers(img, art) : undefined;
  }, [art]);
""")
r("""      <span className="mx-unit-in">
        <Painting art={card ? drawn(card.art) : null} width={250}""","""      <span ref={body} className="mx-unit-in">
        <Painting art={art} width={250}""")
open(p,'w').write(s)
