p='~/wt/mtg/frontend/src/table/magic/away.ts'; s=open(p).read()
s=s.replace("  rest.dataset.flung = '';\n","  console.error('AWAY', JSON.stringify([r, to, dx, dy, small, turn, after]));\n  rest.dataset.flung = '';\n",1); open(p,'w').write(s)
