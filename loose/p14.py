exec(open('/tmp/pr.py').read())
m=table({"board":["Forest"]*3+["Icetill Explorer"],"hand":["Forest"]*3,"graveyard":["Forest","Fabled Passage"],"library":["Shock"]*9},{}); print(L(m)); do(m,"Play Forest"); print(L(m)); do(m,L(m)[0]); print(L(m))
m=table({"board":["Forest"]*4,"hand":["Icetill Explorer"]+["Forest"]*3,"graveyard":["Forest","Fabled Passage"],"library":["Shock"]*9},{});do(m,"Cast Ice"); print(L(m)); do(m,"Play Forest"); print(L(m)); do(m,L(m)[0]); print(L(m))
