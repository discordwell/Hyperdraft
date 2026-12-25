cd /tmp/pm/w0 && cp ~/wt/clean-magic/frontend/src/table/magic/board.test.tsx src/table/magic/ && cp ~/wt/clean-magic/frontend/src/table/games/mtg/Figure.tsx src/table/games/mtg/Figure.tsx
python3 - <<'P'
p='src/table/games/mtg/Figure.tsx'; s=open(p).read()
s=s.replace("Math.max(0, Math.min(says + (air ?? 0), stood.current))","(console.log('W', says, air, stood.current), Math.max(0, says + (air ?? 0)))"); open(p,'w').write(s)
P
npx vitest run src/table/magic/board.test.tsx -t "a planeswalker that is hit" 2>&1 | grep "^W\|✓\|×\|passed\|failed"; cp ~/wt/clean-magic/frontend/src/table/games/mtg/Figure.tsx src/table/games/mtg/Figure.tsx
