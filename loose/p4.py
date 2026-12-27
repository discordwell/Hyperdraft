exec(open('/tmp/pr.py').read())
S="Sentinel of the Nameless City"; CUB="Badgermole Cub"; R="Marang River Regent"
m=table({"board":["Island"]*6,"hand":[R]},{"board":[S,CUB,"Forest"],"hand":["Forest"]}); print({k:v for k,v in m.board()['foe'].items()})
do(m,"Cast Marang"); print(L(m)); do(m,L(m)[0]); print(L(m)); 
m=table({"board":["Island"]*3+["Quantum Riddler"],"hand":["Stock Up"],"library":["Forest"]*9},{"board":["The Unagi of Kyoshi Island"]}); do(m,"Cast Stock"); print(L(m),m.board()['ask']); do(m,L(m)[0]); print(L(m)); do(m,L(m)[1]); print(L(m)); do(m,"Done"); print(L(m),names(m,'you','hand'))
m=table({"board":["Island"]*4,"hand":["Consult the Star Charts"],"library":["Forest"]*9},{},active="foe",at="end_step"); print(L(m)); do(m,L(m)[1]); print(L(m), m.board()['ask'])
