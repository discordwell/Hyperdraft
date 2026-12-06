# syntax=docker/dockerfile:1.7
#
# Hyperdraft production image.
#
# Stage 1 builds the React frontend (vite -> /build/frontend/dist).
# Stage 2 builds the roguelike shelf's games: the YARD workspace's browser
# client (Four Dollars), with its wiki, sounds and music, served at
# /roguelike/four-dollars/ (src/server/roguelike.py).
# Stage 3 is the python runtime that serves the API, the built SPA and the
# roguelikes, plus the `claude` CLI used by the in-container ultra-agent /
# auto-repair / training features (Phase 2-4 of the Hosted Claude Code rollout).
#
# Card art, SCP art and YARD's art are intentionally NOT baked into the image;
# they are bind-mounted at runtime from the host (see docker-compose.prod.yml).

# === Stage 1: build the React frontend ===
FROM node:20-slim AS frontend-builder
WORKDIR /build/frontend

# Copy package files first for better layer caching across source-only edits.
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci

COPY frontend/ ./
RUN npm run build


# === Stage 2: build the roguelikes (YARD) ===
# The workspace's own toolchain: Node 25 runs its .ts sources directly, and
# pnpm is the version in yard/package.json's packageManager. ffmpeg and unzip
# are for the music beds (tools/audio/music.ts), which `--ensure` downloads,
# checks against pinned hashes and encodes; their download cache is a BuildKit
# cache mount, so a rebuild reads it instead of the network. To reclaim disk
# without emptying it: docker builder prune -f --filter 'type!=exec.cachemount'. Debian 13
# (trixie) for ffmpeg 7: bookworm's 5.1 refuses music.ts's raw-PCM loudness
# pass ("Error reinitializing filters!") and every bed comes out silent.
#
# Layers are ordered so a change to YARD's sources reuses everything up to its
# own build: the toolchain, the package store (keyed on the lockfile) and the
# installed node_modules (keyed on the package.json files, which the
# yard-manifests stage picks out). Each such deploy then adds only the sources
# and the built site to the host's build cache, not another ~250 MB install.
FROM node:25.8.1-trixie-slim AS yard-manifests
WORKDIR /src
COPY yard/ ./
RUN find . -type f ! -name package.json ! -name pnpm-lock.yaml ! -name pnpm-workspace.yaml -delete \
    && find . -type d -empty -delete

FROM node:25.8.1-trixie-slim AS yard-builder
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates ffmpeg unzip \
    && rm -rf /var/lib/apt/lists/* \
    && npm install -g pnpm@10.28.2
WORKDIR /build/yard

# The lockfile alone fetches every package.
COPY yard/pnpm-lock.yaml yard/pnpm-workspace.yaml ./
RUN pnpm fetch

COPY --from=yard-manifests /src/ ./
RUN pnpm install --offline --frozen-lockfile

COPY yard/ ./
# The wiki reads its rules from the design bible beside the workspace.
COPY docs/yard /build/docs/yard
COPY scripts/roguelike/yard-beds-built.mjs /build/

# VITE_YARD_HOME turns the title's "HYPERDRAFT YARD" kicker into the link back
# to the shelf, and VITE_YARD_HOME_LABEL is what that link says
# (yard/packages/client/src/run/Title.tsx). The client's own builds leave
# both unset.
ENV VITE_YARD_HOME=/roguelike/ \
    VITE_YARD_HOME_LABEL="HYPERDRAFT / ROGUELIKE"
# A bed music.ts could not download or encode is left silent by the tool, which
# only warns. Here a missing bed fails the build, so the running container keeps
# its music and deploy.sh stops; YARD_MUSIC=optional (a build arg; deploy.sh
# passes it through) ships without the missing beds while OpenGameArt or
# Freesound is down and the download cache is empty.
ARG YARD_MUSIC=required
RUN --mount=type=cache,target=/build/yard/packages/client/node_modules/.cache/yard-audio \
    pnpm wiki:build \
    && pnpm client:build \
    && test -f packages/client/dist/index.html \
    && test -f packages/client/dist/wiki/index.html \
    && test -f packages/client/dist/save-format.json \
    && node /build/yard-beds-built.mjs packages/client "${YARD_MUSIC}"


# === Stage 3: python runtime ===
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# System deps:
#   - curl, ca-certificates, gnupg, git: utilities, plus git for the auto-repair baseline snapshot
#   - nodejs (Node 20 via NodeSource): host for the npm-installed claude CLI
#   - @anthropic-ai/claude-code: the CLI invoked by scripts/launch_ultra_agent.sh,
#     auto_repair.py (Phase 3), and the /api/admin/train endpoint (Phase 4)
# Pinned for reproducible builds AND to defeat Docker layer-caching: editing
# this version (or passing --build-arg CLAUDE_CODE_VERSION=...) busts the cache
# so `npm install` actually re-runs and the in-container claude CLI updates.
# An unpinned install stays frozen at whatever version was first cached.
# Must be >= 2.1.154 for Opus 4.8 support.
ARG CLAUDE_CODE_VERSION=2.1.154
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        git \
        gnupg \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && npm install -g @anthropic-ai/claude-code@${CLAUDE_CODE_VERSION} \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Python deps — copy requirements first for layer caching across source-only edits.
COPY requirements-server.txt ./
RUN pip install --no-cache-dir -r requirements-server.txt

# Copy source. .dockerignore filters out card art, scp-art, .git, .claude,
# node_modules, art-runs, data/raw, etc. — see that file for the full list.
COPY . .

# Replace any host-built frontend/dist with the stage-1 fresh build.
COPY --from=frontend-builder /build/frontend/dist ./frontend/dist

# The roguelikes, one folder per game (src/server/roguelike.py serves each
# at /roguelike/<folder>/). Its art/B/ is where the host's frozen finals
# folder is bind-mounted.
COPY --from=yard-builder /build/yard/packages/client/dist ./roguelike/four-dollars

# Storage subdirs used by the in-container claude features (Phase 2-4).
RUN mkdir -p storage/ultra-agent storage/repair storage/training storage/logs

# Baseline git snapshot. Phase 3's auto_repair diffs Claude's in-container
# edits against this commit to extract a patch for human review. .dockerignore
# already excluded the host's .git, so this is a clean snapshot of the image.
RUN git init -q \
    && git config user.email "auto-repair@hyperdraft.local" \
    && git config user.name "auto-repair baseline" \
    && git add -A \
    && git commit -q -m "image baseline"

EXPOSE 8030

# Shell form so Phase 3 can prepend a patch-apply step. ``exec`` lets SIGTERM
# reach uvicorn instead of being trapped by the shell.
CMD ["sh", "-c", "exec uvicorn src.server.main:socket_app --host 0.0.0.0 --port 8030"]
