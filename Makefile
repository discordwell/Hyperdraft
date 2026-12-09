# Hyperdraft top-level Makefile.
#
# Most day-to-day work happens via deploy.sh and pytest directly; targets
# here capture the rarely-used one-shots that benefit from being a named
# command rather than tribal knowledge.

SSH_HOST ?= hetzner-gpu
REMOTE_DIR ?= /opt/hyperdraft

.PHONY: help seed-art seed-art-local seed-yard-art seed-yard-art-local docker-build docker-up docker-down docker-logs

# YARD's art for the roguelike shelf: the frozen finals folder Four Dollars
# ships with (art-runs/yard-noir/final/<folder>, in Git LFS), taken from the
# ref that deploys. docker-compose.prod.yml mounts the same folder. To serve
# another: seed it with YARD_ART_FOLDER=<folder>, set
# HYPERDRAFT_YARD_ART_PATH=/opt/hyperdraft/art-runs/yard-noir/final/<folder>
# in the host's .env, and recreate the container (no rebuild).
YARD_ART_FOLDER ?= B-frozen-story3
YARD_ART_REF ?= origin/main
YARD_ART_DIR = art-runs/yard-noir/final/$(YARD_ART_FOLDER)

help:
	@echo "Hyperdraft targets:"
	@echo "  seed-art        Pull card art + scp-art onto the production host via Git LFS."
	@echo "                  Idempotent. Run after first deploy or when art changes."
	@echo "  seed-art-local  Same as seed-art but for the local checkout."
	@echo "  seed-yard-art   Pull Four Dollars' frozen art onto the production host via Git LFS."
	@echo "                  YARD_ART_FOLDER=<folder> picks another finals folder."
	@echo "  seed-yard-art-local  Same as seed-yard-art but for the local checkout."
	@echo "  docker-build    Build the production image locally (no push)."
	@echo "  docker-up       Start the local docker-compose stack."
	@echo "  docker-down     Stop the local docker-compose stack."
	@echo "  docker-logs     Tail the local container logs."

# Hydrate art on the production host via Git LFS (cheap, R2-backed).
# The docker-compose bind mounts depend on these directories existing.
seed-art:
	@echo ">> Seeding art on ${SSH_HOST}:${REMOTE_DIR} via Git LFS..."
	ssh ${SSH_HOST} "cd ${REMOTE_DIR} && \
	  (command -v git-lfs >/dev/null || (echo 'install git-lfs first: sudo apt-get install -y git-lfs' && exit 1)) && \
	  git lfs install --local && \
	  git lfs pull --include='assets/card_art/**,frontend/public/scp-art/**'"
	@echo ">> Art seed complete."

seed-art-local:
	@echo ">> Seeding art locally via Git LFS..."
	git lfs install --local
	git lfs pull --include='assets/card_art/**,frontend/public/scp-art/**'
	@echo ">> Local art seed complete."

# scripts/roguelike/seed-yard-art.sh: writes only that folder as real
# pictures, from the LFS pointers in $(YARD_ART_REF) on THIS machine, streamed
# to the host as a tar; the host turns each pointer into its picture with
# `git lfs smudge` and needs no `git fetch`. Fails while a pointer is left.
# deploy.sh's rsync leaves art-runs/ alone, and brings the script and
# .lfsconfig, so run it after a deploy.
seed-yard-art:
	@echo ">> Seeding $(YARD_ART_DIR) on ${SSH_HOST}:${REMOTE_DIR} via Git LFS..."
	GIT_LFS_SKIP_SMUDGE=1 git archive $(YARD_ART_REF) -- $(YARD_ART_DIR) \
	  | ssh ${SSH_HOST} "cd ${REMOTE_DIR} && git lfs install --local && sh scripts/roguelike/seed-yard-art.sh $(YARD_ART_FOLDER)"
	@echo ">> YARD art seed complete."

seed-yard-art-local:
	git lfs install --local
	GIT_LFS_SKIP_SMUDGE=1 git archive $(YARD_ART_REF) -- $(YARD_ART_DIR) | sh scripts/roguelike/seed-yard-art.sh $(YARD_ART_FOLDER)

docker-build:
	docker compose -f docker-compose.prod.yml -p hyperdraft build

docker-up:
	docker compose -f docker-compose.prod.yml -p hyperdraft up -d --build

docker-down:
	docker compose -f docker-compose.prod.yml -p hyperdraft down

docker-logs:
	docker compose -f docker-compose.prod.yml -p hyperdraft logs --tail=200 -f hyperdraft
