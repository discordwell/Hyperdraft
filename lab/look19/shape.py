import sys,os; root=os.path.expanduser("~/lab/look19/n99"); os.chdir(root); sys.path.insert(0,root); os.environ["HYPERDRAFT_TABLE_DIR"]="/tmp/look19-shape"
import logging; logging.disable(logging.CRITICAL)
from src.server.main import app
from fastapi.testclient import TestClient
import json
with TestClient(app) as c:
    m=c.post("/api/match/create",json={"game_mode":"cats","ai_difficulty":"easy"}).json(); U="/api/match/"+m["match_id"]; c.post(U+"/start"); st=c.get(U+"/state?player_id="+m["player_id"]).json()
    ct=st["cats"]; print({k:(str(x)[:70]) for k,x in ct.items()}); print(st.get("is_game_over"),st.get("game_over")); h=ct["player"]["hand"][0]
    r=c.post(U+"/action",json={"action_type":"CATS_PLAY_CARD","player_id":m["player_id"],"card_id":h["id"]}); print(r.status_code,{k:str(x)[:80] for k,x in r.json().items()})
