import re
p='games/finance/Board.tsx'; s=open(p).read()
a=s.index("const taper ="); b=s.index("/** Who blocks whom, who bet")
s=s[:a]+"""const taper = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, wide: number): string => {
  const far = Math.hypot(x1 - x0, y1 - y0) || 1, x = -(y1 - y0) / far * wide, y = (x1 - x0) / far * wide;
  return `M${x0 + x} ${y0 + y}Q${cx + x * 0.6} ${cy + y * 0.6} ${x1} ${y1}Q${cx - x * 0.6} ${cy - y * 0.6} ${x0 - x} ${y0 - y}Z`;
};

"""+s[b:]
s=s.replace("""
 const cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + a.height * 0.12; // under the numbers of who strikes
        const d = pair.kind === 'aim' ? taper(x0, y0, cx, cy, x1, y1, a.width * 0.11) : hose""","""
        const d = pair.kind === 'aim' ? taper(x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + a.height * 0.12, x1, y1, a.width * 0.11) : hose""")
open(p,'w').write(s)
