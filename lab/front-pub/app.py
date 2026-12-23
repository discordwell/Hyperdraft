import sys
from pathlib import Path
sys.path.insert(0, '~/wt/frame')
from fastapi import FastAPI
from src.server.roguelike import mount_roguelikes
from src.server.client_pages import add_client_pages
L = Path('~/lab/front-pub')
app = FastAPI()
@app.get('/api/{rest:path}')
def none(rest: str): return {'games': []}
mount_roguelikes(app, L / 'shelf')
add_client_pages(app, L / 'dist')
