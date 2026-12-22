from core import *
def C(name, side, c, a, h, pace=1, reach=1, kw="", **k):
    return Card(name, side, cost(c), a, h, pace, reach, frozenset(kw.split()), **k)
def swing(w, m): w.seats[m.owner].swings += 1
def drawn(w, m):
    s = w.seats[m.owner]
    if s.lib: s.hand.append(s.lib[0]); s.lib = s.lib[1:]
ALL = {c.name: c for c in [
 C("zombie","dark","2k",3,3,1,1,"undead"), C("skeleton","dark","3k",2,2,1,3,"undead"), C("spider","dark","3k",3,2,3),
 C("creeper","dark","3k",5,1,2,1,"blast"), C("enderman","dark","5k",5,4,3), C("phantom","dark","4k",3,2,3,1,"undead fly"),
 C("ghast","dark","6k",4,5,1,3,"fly"), C("warden","dark","9k",8,9,1),
 C("miner","light","1w",1,2,2,1,"breaker",turn=swing), C("wolf","light","2w",2,2,3,1,"quick"), C("guard","light","1s1w",2,5,2),
 C("archer","light","1w1i",2,3,2,3), C("golem","light","3i",6,7,1), C("snowman","light","1s",1,3,1,2),
 C("trader","light","1w",1,1,2,1,"",play=drawn), C("knight","light","1d1i",5,5,2), C("rider","light","2r",4,3,3),
 C("beacon","light","3d",0,8,0,1,"glow"),
]}
def deck(t): return [ALL[n] for part in t.split(",") for n in [part.split("*")[0].strip()] for _ in range(int(part.split("*")[1]))]
DECKS = {
 "night": deck("zombie*5,skeleton*4,spider*4,creeper*4,enderman*4,phantom*3,warden*2,ghast*2,miner*2"),
 "village": deck("miner*4,wolf*5,guard*4,archer*5,golem*4,snowman*3,trader*3,knight*2"),
 "mix": deck("zombie*3,skeleton*3,spider*2,creeper*3,enderman*2,miner*3,archer*3,golem*3,wolf*3,knight*3,trader*2"),
}
