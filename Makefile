# Hyperdraft top-level Makefile.
#
# Most day-to-day work happens via deploy.sh and pytest directly; targets
# here capture the rarely-used one-shots that benefit from being a named
# command rather than tribal knowledge.

SSH_HOST ?= hetzner-gpu
REMOTE_DIR ?= /opt/hyperdraft

.PHONY: help seed-art seed-art-local seed-yard-art seed-yard-art-local docker-build docker-up docker-down docker-logs

# YARD's art for the roguelike shelf: the finals folder each release pin names
# (yard/games/<id>/release.json "art", in Git LFS), at the ref that deploys
# (scripts/roguelike/pinned-art.sh). docker-compose.prod.yml mounts the host's
# art-runs read-only and the server reads each game's folder from it, so a pin
# that names a new folder needs only this seed, no compose change.
YARD_ART_REF ?= origin/main
YARD_ART_DIRS = $(shell scripts/roguelike/pinned-art.sh $(YARD_ART_REF))

help:
	@echo "Hyperdraft targets:"
	@echo "  seed-art        Pull card art + scp-art onto the production host via Git LFS."
	@echo "                  Idempotent. Run after first deploy or when art changes."
	@echo "  seed-art-local  Same as seed-art but for the local checkout."
	@echo "  seed-yard-art   Pull the art every roguelike's release pin names onto the production host via Git LFS."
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
# Run it BEFORE the deploy that moves a pin to a new folder: deploy.sh's step 4
# stops, with the old site still up, while a pinned folder is not whole on the
# host. The script goes up with the seed (the host's copy may be an older
# deploy's), and .lfsconfig is the host's from any earlier deploy.
seed-yard-art:
	@for dir in $(YARD_ART_DIRS); do \
	  echo ">> Seeding $$dir on ${SSH_HOST}:${REMOTE_DIR} via Git LFS..."; \
	  ssh ${SSH_HOST} "mkdir -p ${REMOTE_DIR}/scripts/roguelike" && \
	  scp -q scripts/roguelike/seed-yard-art.sh ${SSH_HOST}:${REMOTE_DIR}/scripts/roguelike/seed-yard-art.sh && \
	  GIT_LFS_SKIP_SMUDGE=1 git archive $(YARD_ART_REF) -- $$dir \
	    | ssh ${SSH_HOST} "cd ${REMOTE_DIR} && git lfs install --local && sh scripts/roguelike/seed-yard-art.sh $$dir" || exit 1; \
	done
	@echo ">> YARD art seed complete."

seed-yard-art-local:
	git lfs install --local
	@for dir in $(YARD_ART_DIRS); do \
	  GIT_LFS_SKIP_SMUDGE=1 git archive $(YARD_ART_REF) -- $$dir | sh scripts/roguelike/seed-yard-art.sh $$dir || exit 1; \
	done

docker-build:
	docker compose -f docker-compose.prod.yml -p hyperdraft build

docker-up:
	docker compose -f docker-compose.prod.yml -p hyperdraft up -d --build

docker-down:
	docker compose -f docker-compose.prod.yml -p hyperdraft down

docker-logs:
	docker compose -f docker-compose.prod.yml -p hyperdraft logs --tail=200 -f hyperdraft
