"""stage12.py <port>: the server of ~/wt/cats, whose other side makes the moves written in /tmp/cats12-script/<match>.json as long as they fit."""
import json, os, sys
os.environ.setdefault("HYPERDRAFT_PICTURES", os.path.expanduser("~/pictures")); os.environ["HYPERDRAFT_PICTURES_MADE"] = "/tmp/hd-pictures"
os.environ["HYPERDRAFT_TABLE_DIR"] = f"/tmp/hd-table-{sys.argv[1]}"; sys.path.insert(0, "~/wt/cats")
import uvicorn, src.server.main as S
from src.table.match import Match
old = Match.foe_step
def step(self):
    try: log = json.load(open(f"/tmp/cats12-script/{self.id}.json"))
    except OSError: return old(self)
    now, k = self.now, len(self.log)
    if now.mover not in self.bots: return False
    move = self._named(log[k]) if k < len(log) else None
    if move is None or move.disabled_reason: return old(self)
    with self._hand_on: self._take(move)
    return True
Match.foe_step = step
uvicorn.run(S.socket_app, host="127.0.0.1", port=int(sys.argv[1]), log_level="warning")
