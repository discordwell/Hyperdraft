def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
f='frontend/src/table/games/kindling/'
sub(f+'Table.tsx',"import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';","import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';")
sub(f+'Table.tsx','''function On({ board }: { board: KinBoard }) {
  const [pointed, point] = useState<string | null>(null);
''','''const ON_ITS_WAY = 1200; // ms

/** The creature pointed at. It stays so for a moment after the pointer has left it, which may be on its way to a shadow to read it. */
function usePointed(): [string | null, (id: string | null) => void] {
  const [pointed, set] = useState<string | null>(null);
  const leaves = useRef<ReturnType<typeof setTimeout>>(undefined);
  const point = useCallback((id: string | null) => {
    clearTimeout(leaves.current);
    if (id) set(id);
    else leaves.current = setTimeout(() => set(null), ON_ITS_WAY);
  }, []);
  useEffect(() => () => clearTimeout(leaves.current), []);
  return [pointed, point];
}

function On({ board }: { board: KinBoard }) {
  const [pointed, point] = usePointed();
''')
sub(f+'Table.tsx','<Wall key={who} who={who} id={shown[who]} />','<Wall key={who} who={who} id={shown[who]} onPoint={point} />')
sub(f+'Wall.tsx','export function Wall({ who, id }: { who: Who; id: string | null }) {','export function Wall({ who, id, onPoint }: { who: Who; id: string | null; onPoint: (id: string | null) => void }) {')
sub(f+'Wall.tsx','<Shadow key={`${id} ${b.form}`} who={who} id={id} b={b} ','<Shadow key={`${id} ${b.form}`} who={who} id={id} onPoint={onPoint} b={b} ')
sub(f+'Wall.tsx','function Shadow({ who, id, b, was, lights, form, tint, spot }: {\n  who: Who; id: string; b: Become;','function Shadow({ who, id, onPoint, b, was, lights, form, tint, spot }: {\n  who: Who; id: string; onPoint: (id: string | null) => void; b: Become;')
sub(f+'Wall.tsx','''      data-look={b.form}>
''','''      data-look={b.form} onPointerEnter={(e) => e.pointerType === 'mouse' && onPoint(id)} onPointerLeave={(e) => e.pointerType === 'mouse' && onPoint(null)}>
''')
