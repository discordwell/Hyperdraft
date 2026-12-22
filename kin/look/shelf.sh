#!/bin/bash
# shelf.sh [--look] : the shelf's photograph
cd ~/tools && SERVER=http://127.0.0.1:8291 node ~/wt/kin/scripts/shelf/shoot.mjs "$@" 2>&1 | tail -20
