"""A server on which a Magic or a Yu-Gi-Oh! match starts where a card can send another back. Test only."""
import os, sys
PORT = int(sys.argv[1])
os.environ.setdefault("HYPERDRAFT_PICTURES", os.path.expanduser("~/pictures")); os.environ["HYPERDRAFT_PICTURES_MADE"] = "/tmp/hd-pictures"; os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{PORT}"
sys.path.insert(0, os.getcwd())
from src.table.game import Dealt
from src.table.games.mtg import MagicTable
import src.table.games.yugioh as YT
from src.table.game import table_game
from tests.table.mtg_table import lay, sit, Passer
from tests.yugioh_scene import Scene
def deal(self, setup):
    game, me, other = lay({"board": ["Island"] * 3, "hand": ["Boomerang Basics", "Island"]}, {"board": ["Llanowar Elves", "Badgermole Cub", "Forest"]})
    sit(game, me)
    return Dealt(game, (me, other), {other: Passer()})
MagicTable.deal = deal
Y = type(table_game("yugioh")); real = Y.deal
def deal2(self, setup):
    dealt = real(self, setup)
    d = Scene(mine=["Sangan"], theirs=["Luster Dragon", "Sangan/set"], backs=["Compulsory Evacuation Device"], hand=["Kuriboh"]).d
    d.silent = dealt.game.duel.silent
    dealt.game.duel = d
    return dealt
Y.deal = deal2
from src.server.main import socket_app
import uvicorn
uvicorn.run(socket_app, host="127.0.0.1", port=PORT, log_level="warning")
