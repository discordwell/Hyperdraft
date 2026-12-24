exec(open('/tmp/pr.py').read())
S="Sentinel of the Nameless City"; EL="Llanowar Elves"
def szs(m,side='you'): return [(m.board()['cards'][i]['name'],m.board()['cards'][i].get('power'),m.board()['cards'][i].get('toughness'),m.board()['cards'][i].get('tapped')) for i in m.board()[side]['creatures']]
m=table({"board":["Swamp"]*6,"hand":["Shoot the Sheriff"]},{"board":["The Unagi of Kyoshi Island"]}); print(L(m))
m=table({"board":["Forest"]*3+["Icetill Explorer"],"hand":["Forest"],"graveyard":["Forest","Fabled Passage"],"library":["Shock"]*9},{}); print(L(m)); do(m,"Play Forest"); print(L(m),names(m,'you','graveyard'),names(m,'you','hand')); 
m=table({"board":["Forest"]*3+["Icetill Explorer"],"hand":[],"graveyard":["Forest","Fabled Passage"],"library":["Shock"]*9},{}); print(L(m)); 
m=table({"board":["Forest"]*4+[EL],"hand":["Ouroboroid"],"library":["Forest"]*9},{"library":["Forest"]*9}); do(m,"Cast Ouro"); print(L(m)); do(m,"Attack them with Llan"); print(L(m),szs(m)); do(m,"Declare"); print(m.board()['step'] if 'step' in m.board() else m.board().get('phase'),L(m),szs(m)); do(m,L(m)[-1]); print(L(m),szs(m))
