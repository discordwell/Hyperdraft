#!/bin/bash
# push.sh "<message>"   commits what is mine (never yard/) and pushes the branch
cd ~/wt/wiki-frame && git add -- .dockerignore Dockerfile frontend/kit-wiki.mjs frontend/src frontend/tsconfig.json frontend/vite.config.ts frontend/vitest.config.ts src/wiki tests && ! git diff --cached --name-only | grep '^yard/' && git commit -q -m "$1" && git push -q origin HEAD:cards/wiki-frame && git log --oneline -1
