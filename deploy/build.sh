#!/bin/sh
# Construit le site sur le serveur, dans un conteneur Node (rien a installer sur l'hote).
# media/ (hors git) doit deja etre la : le pre-rendu lit media/models/manifest.json.
#   deploy/build.sh
set -eu
cd "$(dirname "$0")/.."
test -f media/models/manifest.json || { echo "media/ manquant : le copier depuis le PC avant de construire" >&2; exit 1; }
docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/app -w /app node:22-slim \
  sh -c "npm ci --no-audit --no-fund && npm run build"
