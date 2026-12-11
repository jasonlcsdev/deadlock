#!/usr/bin/env bash
# Mise a jour automatique de Deadlock Companion sur le serveur (cron, voir README.md « Mise a jour automatique »).
#
#   deploy/auto-maj.sh            nouveau build Steam -> telecharge, extrait, reconstruit, controle, publie ;
#                                 nouveau commit sur origin/main -> reconstruit et publie (sans Steam) ; sinon rien
#   deploy/auto-maj.sh --check    etat (build Steam, build publie, commit publie), sans rien changer
#   deploy/auto-maj.sh --rebuild  reconstruit et publie le code de origin/main avec les donnees du jeu deja extraites
#   deploy/auto-maj.sh --init     premiere installation : extraction complete du jeu deja telecharge, construction et
#                                 comparaison avec data/ du depot ; NE PUBLIE PAS (puis --publish apres verification)
#   deploy/auto-maj.sh --publish  publie le dossier de travail tel qu'il est
#   deploy/auto-maj.sh --force    retraite le build Steam meme s'il est deja publie ou en echec
#
# Dossiers (deploy/auto-maj.env, hors git) : LIVE_DIR (ce depot, site/ servi par le conteneur deadlock), WORK_DIR
# (clone de travail : extract/, media/, construction), GAME_DIR (jeu installe par SteamCMD), STATE_DIR, ARCHIVE_DIR.
# Le site en ligne n'est touche qu'a la publication, apres tous les controles ; un echec previent et ne change rien.
set -uo pipefail

main() {
  cd "$(dirname "$0")/.."
  local CONF="${AUTO_MAJ_ENV:-deploy/auto-maj.env}"
  [ -f "$CONF" ] || { echo "reglages absents : copier deploy/auto-maj.env.example en $CONF" >&2; exit 1; }
  set -a
  # shellcheck disable=SC1090
  . "$CONF"
  set +a
  LIVE_DIR="${LIVE_DIR:-$PWD}"
  : "${WORK_DIR:?}" "${GAME_DIR:?}" "${STATE_DIR:?}" "${ARCHIVE_DIR:?}" "${STEAM_USER:?}"
  APPID=1422450
  STEAM_VOLUME="${STEAM_VOLUME:-steam-cfg}"
  STEAMCMD_IMAGE="${STEAMCMD_IMAGE:-steamcmd/steamcmd:latest}"
  UPDATER_IMAGE="${UPDATER_IMAGE:-deadlock-updater}"
  # verrou partage avec toute utilisation de la session Steam (meme compte et meme volume que le wiki D&D)
  STEAM_LOCK="${STEAM_LOCK:-/opt/docker/appdata/.steam.lock}"
  REPO="${REPO:-git@github.com:jasonlcsdev/deadlock.git}"
  mkdir -p "$STATE_DIR" "$ARCHIVE_DIR"

  local MODE=auto FORCE=0
  while [ $# -gt 0 ]; do
    case "$1" in
      --check) MODE=check ;;
      --rebuild) MODE=rebuild ;;
      --init) MODE=init ;;
      --publish) MODE=publish ;;
      --force) FORCE=1 ;;
      -h|--help) sed -n '2,16p' "$0"; exit 0 ;;
      *) echo "option inconnue : $1" >&2; exit 1 ;;
    esac
    shift
  done

  # une seule execution a la fois (une extraction dure plus longtemps que l'intervalle du cron)
  exec 8> "$STATE_DIR/lock"
  if ! flock -n 8; then echo "une mise a jour est deja en cours"; exit 0; fi

  local PUBLISHED_BUILD PUBLISHED_COMMIT FAILED
  PUBLISHED_BUILD="$(cat "$STATE_DIR/published-build" 2> /dev/null || true)"
  PUBLISHED_COMMIT="$(cat "$STATE_DIR/published-commit" 2> /dev/null || true)"
  FAILED="$(cat "$STATE_DIR/failed-build" 2> /dev/null || true)"

  case "$MODE" in
    check)
      echo "build Steam        : $(steam_buildid || echo '?')"
      echo "build publie       : ${PUBLISHED_BUILD:-aucun}"
      echo "build en echec     : ${FAILED:-aucun}"
      echo "commit publie      : ${PUBLISHED_COMMIT:-aucun}"
      echo "origin/main        : $(git ls-remote "$REPO" refs/heads/main | cut -c1-40)"
      exit 0 ;;
    publish) publish_work && log "publie a la main"; exit $? ;;
    init)
      prepare_work || exit 1
      pipeline extract || fail "init : la chaine a echoue (voir $STATE_DIR/pipeline.log)"
      echo "== differences avec data/ du depot (seul data/meta.json devrait changer) :"
      git -C "$WORK_DIR" status --porcelain -- data
      git -C "$WORK_DIR" diff --stat -- data | tail -3
      echo "== medias : $(find "$WORK_DIR/media" -type f | wc -l) fichiers dans le travail, $(find "$LIVE_DIR/site/media" -type f 2> /dev/null | wc -l) en ligne"
      echo "Si tout est bon : deploy/auto-maj.sh --publish"
      exit 0 ;;
    rebuild)
      prepare_work || exit 1
      pipeline data || fail "reconstruction en echec (voir $STATE_DIR/pipeline.log)"
      publish_work || fail "publication en echec"
      notify "Deadlock Companion rebuilt" "Code $(cut -c1-7 < "$STATE_DIR/published-commit") is live."
      exit 0 ;;
  esac

  # --- automatique : un nouveau build du jeu ? ------------------------------------------------------------------------
  local CURRENT="" CHANGE
  # filtre anonyme : le numero de changement de l'appli bouge a chaque build ; la session Steam n'est ouverte que s'il a bouge
  CHANGE="$(anon_change_number)"
  if [ -n "$CHANGE" ] && { [ "$CHANGE" != "$(cat "$STATE_DIR/change-number" 2> /dev/null)" ] || [ "$FORCE" = 1 ]; }; then
    CURRENT="$(steam_buildid)"
    case "$CURRENT" in
      '' | *[!0-9]*) log "build Steam illisible (session Steam occupee ou expiree ?) : nouvel essai au prochain passage"; CURRENT="" ;;
      *) echo "$CHANGE" > "$STATE_DIR/change-number" ;;
    esac
  fi
  if [ -n "$CURRENT" ] && [ "$CURRENT" != "$PUBLISHED_BUILD" ] && { [ "$CURRENT" != "$FAILED" ] || [ "$FORCE" = 1 ]; }; then
    log "nouveau build Steam $CURRENT (publie : ${PUBLISHED_BUILD:-aucun})"
    notify "Deadlock update started" "Build $CURRENT detected: downloading and extracting."
    steam_update || { echo "$CURRENT" > "$STATE_DIR/failed-build"; fail "build $CURRENT : telechargement Steam en echec ($STEAM_ERROR)"; }
    prepare_work || { echo "$CURRENT" > "$STATE_DIR/failed-build"; exit 1; }
    pipeline extract || { echo "$CURRENT" > "$STATE_DIR/failed-build"; fail "build $CURRENT : extraction ou construction en echec (voir $STATE_DIR/pipeline.log)"; }
    publish_work || { echo "$CURRENT" > "$STATE_DIR/failed-build"; fail "build $CURRENT : publication en echec"; }
    rm -f "$STATE_DIR/failed-build"
    local pushed=""
    push_data "patch du jeu, build $CURRENT ($(gate_summary))" && pushed=" Data pushed to GitHub ($(git -C "$WORK_DIR" rev-parse --short HEAD))."
    notify "Deadlock update live" "Build $CURRENT is live on https://${SITE_HOST:-deadlock.jlcs.dev} ($(gate_summary)).$pushed"
    exit 0
  fi

  # --- automatique : du nouveau code, ou une nouvelle annonce Steam ? -------------------------------------------------------
  local HEAD NEWS TODAY reason=""
  HEAD="$(git ls-remote "$REPO" refs/heads/main 2> /dev/null | cut -c1-40)"
  NEWS="$(news_gid)"
  TODAY="$(date +%F)"
  [ -n "$HEAD" ] && [ "$HEAD" != "$PUBLISHED_COMMIT" ] && reason="code ${HEAD:0:7}"
  [ -n "$NEWS" ] && [ "$NEWS" != "$(cat "$STATE_DIR/news-gid" 2> /dev/null)" ] && reason="${reason:+$reason + }annonce $NEWS"
  # statistiques de parties (deadlock-api.com) : une fois par jour
  [ "$TODAY" != "$(cat "$STATE_DIR/stats-day" 2> /dev/null)" ] && reason="${reason:+$reason + }statistiques du jour"
  if [ -n "$reason" ] && [ -n "$PUBLISHED_BUILD" ]; then
    log "reconstruction : $reason"
    prepare_work || exit 1
    pipeline data || fail "$reason : reconstruction en echec (voir $STATE_DIR/pipeline.log)"
    publish_work || fail "$reason : publication en echec"
    log "$reason publie"
    if [ -n "$NEWS" ] && [ "$NEWS" != "$(cat "$STATE_DIR/news-gid" 2> /dev/null)" ]; then
      echo "$NEWS" > "$STATE_DIR/news-gid"
      push_data "annonces Steam" data/news.json data/history.json data/home.json
      notify "Deadlock announcement live" "$(grep -m1 '"title"' "$WORK_DIR/data/news.json" | cut -d'"' -f4) : https://${SITE_HOST:-deadlock.jlcs.dev}/en/news/$NEWS"
    fi
    if [ "$TODAY" != "$(cat "$STATE_DIR/stats-day" 2> /dev/null)" ]; then
      echo "$TODAY" > "$STATE_DIR/stats-day"
      push_data "statistiques de parties" data/stats.json data/stats-items.json data/stats-heroes.json data/stats-game.json data/stats-trends.json data/stats-counters.json data/map.json data/map || true
    fi
  fi
}

news_gid() { # identifiant de la derniere annonce officielle (sans compte) ; vide si le fil est injoignable
  curl -fsS -m 20 "https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=1422450&count=1&maxlength=1&feeds=steam_community_announcements" 2> /dev/null \
    | grep -oE '"gid": *"[0-9]+"' | head -1 | grep -oE '[0-9]+'
}

log() { printf '[auto-maj %s] %s\n' "$(date '+%F %T')" "$*" | tee -a "$STATE_DIR/auto-maj.log"; }

json_escape() { printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' | awk 'BEGIN{ORS=""} {printf "%s\\n", $0}'; }
notify() { # <titre> <texte>
  [ -n "${DISCORD_WEBHOOK_URL:-}" ] || return 0
  curl -fsS -m 15 -H 'content-type: application/json' \
    -d "{\"content\":\"$(json_escape "**$1**"$'\n'"${2:0:1700}")\"}" "$DISCORD_WEBHOOK_URL" > /dev/null || log "Discord : envoi impossible"
}

fail() { log "ECHEC : $1"; notify "Deadlock update failed" "$1"; exit 1; }

# --- Steam -----------------------------------------------------------------------------------------------------------
steam_busy() { docker ps --format '{{.Image}}' | grep -q steamcmd; }

anon_change_number() { # lisible sans compte, change a chaque build
  docker run --rm "$STEAMCMD_IMAGE" +login anonymous +app_info_update 1 +app_info_print "$APPID" +quit < /dev/null 2> /dev/null \
    | grep -oE 'change number : [0-9]+' | grep -oE '[0-9]+' | head -1
}

steam_buildid() { # build public : demande la session (l'appli est en prerelease, invisible anonymement)
  steam_busy && return 1
  flock -w 600 "$STEAM_LOCK" docker run --rm -v "$STEAM_VOLUME:/root/.local/share/Steam" "$STEAMCMD_IMAGE" \
    +@sSteamCmdForcePlatformType windows +login "$STEAM_USER" +app_info_update 1 +app_info_print "$APPID" +quit < /dev/null 2> /dev/null \
    | awk '/"branches"/{b=1} b && /"public"/{p=1} p && /"buildid"/{match($0,/[0-9]+/); print substr($0,RSTART,RLENGTH); exit}'
}

STEAM_ERROR=""
steam_update() { # ne demande jamais de mot de passe (stdin ferme) ; la session est celle du volume Steam
  mkdir -p "$GAME_DIR"
  flock -w 3600 "$STEAM_LOCK" timeout "${STEAM_TIMEOUT:-6h}" docker run --rm --name deadlock-steam \
    -v "$STEAM_VOLUME:/root/.local/share/Steam" -v "$GAME_DIR:/game" "$STEAMCMD_IMAGE" \
    +@sSteamCmdForcePlatformType windows +force_install_dir /game +login "$STEAM_USER" +app_update "$APPID" +quit \
    < /dev/null > "$STATE_DIR/steam.log" 2>&1
  local code=$?
  if grep -qiE "password:|Cached credentials not found|Two.?factor|Invalid Password" "$STATE_DIR/steam.log"; then
    STEAM_ERROR="session Steam expiree : se reconnecter une fois (comme pour le wiki D&D)"; return 1
  fi
  if [ "$code" -ne 0 ] || ! grep -q '"buildid"' "$GAME_DIR/steamapps/appmanifest_$APPID.acf" 2> /dev/null; then
    STEAM_ERROR="code $code : $(grep -iE 'ERROR|failed' "$STATE_DIR/steam.log" | tail -2 | tr '\n' ' ')"; return 1
  fi
}

# --- dossier de travail ------------------------------------------------------------------------------------------------
prepare_work() { # code de origin/main ; extract/, media/, node_modules/ (hors git) sont gardes
  if [ ! -d "$WORK_DIR/.git" ]; then
    git clone -q "$REPO" "$WORK_DIR" || { log "clone impossible"; return 1; }
  fi
  git -C "$WORK_DIR" fetch -q origin main || { log "git fetch impossible dans $WORK_DIR"; return 1; }
  # commit de donnees pas encore pousse (echec precedent) : nouvel essai avant de repartir de origin/main
  if ! git -C "$WORK_DIR" merge-base --is-ancestor HEAD origin/main; then
    if git -C "$WORK_DIR" rebase -q origin/main 2>> "$STATE_DIR/auto-maj.log" && git -C "$WORK_DIR" push -q origin HEAD:main 2>> "$STATE_DIR/auto-maj.log"; then
      log "donnees en attente poussees ($(git -C "$WORK_DIR" rev-parse --short HEAD))"
      git -C "$WORK_DIR" fetch -q origin main
    else
      git -C "$WORK_DIR" rebase --abort 2> /dev/null
      log "donnees en attente toujours impossibles a pousser : abandonnees (le site garde les donnees du serveur)"
    fi
  fi
  git -C "$WORK_DIR" reset -q --hard origin/main && git -C "$WORK_DIR" clean -qfd -- data \
    || { log "git fetch/reset impossible dans $WORK_DIR"; return 1; }
  # premiers medias : ceux deja en ligne (ils sont refaits a chaque extraction)
  if [ ! -f "$WORK_DIR/media/models/manifest.json" ] && [ -d "$LIVE_DIR/site/media" ]; then cp -a "$LIVE_DIR/site/media" "$WORK_DIR/media"; fi
}

in_updater() { # <commande> : dans l'image de mise a jour, jeu et donnees en ligne en lecture seule
  local live=()
  [ -d "$LIVE_DIR/site/data" ] && live=(-v "$LIVE_DIR/site/data:/live/data:ro")
  docker run --rm -u "$(id -u):$(id -g)" -e SITE_URL="https://${SITE_HOST:-deadlock.jlcs.dev}" \
    -v "$WORK_DIR:/app" -v "$GAME_DIR:/game:ro" "${live[@]}" "$UPDATER_IMAGE" sh -c "$1"
}

pipeline() { # extract | data
  local chain
  if [ "$1" = extract ]; then chain="node scripts/build-all.mjs --models"; else chain="node scripts/build-all.mjs --no-extract"; fi
  [ -f "$GAME_DIR/game/citadel/pak01_dir.vpk" ] || { log "jeu absent de $GAME_DIR"; return 1; }
  [ "$1" = extract ] || [ -d "$WORK_DIR/extract/scripts" ] || { log "rien d'extrait encore : lancer --init"; return 1; }
  log "chaine ($1)"
  in_updater "npm ci --no-audit --no-fund --loglevel=error && $chain && node scripts/build-news.mjs && node scripts/build-history.mjs && node scripts/build-search.mjs && node scripts/build-stats.mjs --force && node scripts/build-stats-more.mjs --force && node scripts/build-map.mjs && node deploy/gate.mjs /live/data && npm run build" \
    > "$STATE_DIR/pipeline.log" 2>&1 || { tail -20 "$STATE_DIR/pipeline.log"; return 1; }
}

gate_summary() { # « 44 heroes, 173 items »
  local m="$WORK_DIR/data/meta.json"
  printf '%s heroes, %s items' "$(grep -oE '"heroes": *[0-9]+' "$m" | grep -oE '[0-9]+$')" "$(grep -oE '"items": *[0-9]+' "$m" | grep -oE '[0-9]+$')"
}

# --- donnees du patch dans git -------------------------------------------------------------------------------------------
# Apres publication d'un nouveau build : commit de data/ sur main (historique des patchs dans git). Si main a bouge entre
# temps, le commit est rejoue dessus ; en cas de conflit, rien n'est pousse et une notification le dit (le site, lui, est a jour).
push_data() { # <message> [chemins, par defaut data]
  local w="$WORK_DIR" msg="$1"; shift
  local paths=("$@"); [ ${#paths[@]} -gt 0 ] || paths=(data)
  [ -n "$(git -C "$w" status --porcelain -- "${paths[@]}")" ] || { log "donnees inchangees : rien a pousser"; return 1; }
  git -C "$w" config user.name "${GIT_NAME:-Jason Lcs}" && git -C "$w" config user.email "${GIT_EMAIL:-jasonlcsdev@pm.me}"
  git -C "$w" add -A -- "${paths[@]}" && git -C "$w" commit -q -m "data: $msg" || { log "commit des donnees impossible"; return 1; }
  local try
  for try in 1 2 3; do
    if git -C "$w" push -q origin HEAD:main 2>> "$STATE_DIR/auto-maj.log"; then
      git -C "$w" rev-parse HEAD > "$STATE_DIR/published-commit" # pas de reconstruction pour ce commit-la
      log "donnees poussees : $msg ($(git -C "$w" rev-parse --short HEAD))"
      return 0
    fi
    git -C "$w" pull -q --rebase origin main 2>> "$STATE_DIR/auto-maj.log" || { git -C "$w" rebase --abort 2> /dev/null; break; }
  done
  log "envoi des donnees impossible : $msg"
  notify "Deadlock data not pushed" "Live, but pushing data/ to GitHub failed (see $STATE_DIR/auto-maj.log). It is retried at the next run; the site keeps the server data either way (it is rebuilt from the server's extraction)."
  return 1
}

# --- publication ---------------------------------------------------------------------------------------------------------
# Le conteneur deadlock monte site/ : chaque dossier est prepare a cote puis echange par renommage (pas de site vide).
publish_work() {
  local site="$LIVE_DIR/site" build
  [ -f "$WORK_DIR/dist/index.html" ] && [ -f "$WORK_DIR/dist/sitemap.xml" ] || { log "rien a publier (dist/ incomplet)"; return 1; }
  mkdir -p "$site"
  rm -rf "$site/.new" && mkdir "$site/.new" || return 1
  cp -a "$WORK_DIR/dist" "$site/.new/dist" && cp -a "$WORK_DIR/media" "$site/.new/media" \
    && mkdir "$site/.new/data" && (cd "$WORK_DIR/data" && tar --exclude=./raw -cf - .) | tar -xf - -C "$site/.new/data" || return 1
  for d in data media dist; do
    rm -rf "$site/.old-$d"
    [ -e "$site/$d" ] && mv "$site/$d" "$site/.old-$d"
    mv "$site/.new/$d" "$site/$d"
  done
  rm -rf "$site/.new" "$site"/.old-*
  build="$(grep -oE '"buildId": *"[0-9]+"' "$WORK_DIR/data/meta.json" | grep -oE '[0-9]+')"
  [ -n "$build" ] && echo "$build" > "$STATE_DIR/published-build"
  git -C "$WORK_DIR" rev-parse HEAD > "$STATE_DIR/published-commit"
  # donnees de chaque build, pour l'historique des patchs
  [ -n "$build" ] && [ ! -f "$ARCHIVE_DIR/$build.tar.gz" ] && tar -czf "$ARCHIVE_DIR/$build.tar.gz" -C "$WORK_DIR" data
  log "publie : build ${build:-?}, code $(git -C "$WORK_DIR" rev-parse --short HEAD)"
  # ce depot (scripts du cron, deploy/) suit main ; un changement de deploy/Caddyfile ou compose.yml demande encore
  # « docker compose up -d --force-recreate » a la main
  git -C "$LIVE_DIR" pull -q --ff-only origin main 2>> "$STATE_DIR/auto-maj.log" || log "mise a jour de $LIVE_DIR impossible (git pull)"
}

main "$@"
exit $?
