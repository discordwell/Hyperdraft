"""One match of the draft with a creature in hand whose strength hangs on hidden cards, seated in this worktree's server. PORT NAME"""
import sys; sys.path.insert(0, "~/lab/unsure"); import mixed
import uvicorn
from tests.table import test_arrivals as T
from src.server.routes import table as R
from src.server import main
port, kind, name = int(sys.argv[1]), sys.argv[2], sys.argv[3]
m = (mixed.drafting if kind == "draft" else T.magic)(name)
m.id = "look-" + kind
seated = R.Seated(m)
box = next(v for k, v in vars(R).items() if isinstance(v, dict) and k.lower().strip("_") in ("seated", "tables", "matches", "seats", "_seated", "live", "open_matches")) if len(sys.argv) < 5 else getattr(R, sys.argv[4])
box[m.id] = seated
uvicorn.run(main.socket_app, host="127.0.0.1", port=port, log_level="warning")
