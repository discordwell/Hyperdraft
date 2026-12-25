import random,sys,itertools
sys.path.insert(0,"~/wt/clean-house-read")
from dataclasses import replace
from src.ai.finance.mind import LEVELS, Mind
from tests.table.finance_floor import at, table
lv=replace(LEVELS["hard"],tries=16)
for lib in (["Riptide"]*9,["Day Trader"]*9,["Tripwire","Day Trader"]*5,["Poison Pill"]*9):
  for cap in ((8,20),(8,5),(30,3)):
    f=table([("Stag",0)],["Dove"],cash=0,capital=cap,tape=[0,0,0,1],hidden=["Tripwire"],their_library=lib)
    print(lib[0],cap,[Mind(0,lv,random.Random(s)).move(f)[0] for s in range(4)])
