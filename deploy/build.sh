#!/bin/sh
# Reconstruit et publie le site a la main : meme chaine que la mise a jour automatique (code de origin/main, donnees
# du jeu deja extraites dans le dossier de travail). Voir deploy/auto-maj.sh.
exec bash "$(dirname "$0")/auto-maj.sh" --rebuild
