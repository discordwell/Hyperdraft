import sys,time,random
sys.path.insert(0,'~/wt/strong-scp')
from src.table.match import Match
from src.table.guest import *
from src.table import thinking
from src.table.games.scp import GAME, read_now
from src.table.game import Setup
import inspect; print(inspect.signature(Setup)); print(inspect.signature(Match))
