import sys,os,json
sys.path.insert(0,sys.argv[1])
from src.decks import netdecks as n
import inspect
from src.table.games import mtg
sys.path.insert(0,os.path.expanduser('$LEAD/reports/even'))
