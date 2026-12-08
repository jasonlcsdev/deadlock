# Image de mise a jour : Node (scripts, construction du site) + Source2Viewer-CLI Linux (extraction du VPK).
# Version de VRF epinglee sur celle du PC (21.2) : une autre version change le KV3 decompile et les .glb.
#   docker build -t deadlock-updater deploy/updater
FROM node:22-slim

ARG VRF_VERSION=21.2
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl unzip libfontconfig1 \
 && rm -rf /var/lib/apt/lists/* \
 && mkdir -p /opt/vrf \
 && curl -fsSL -o /tmp/vrf.zip "https://github.com/ValveResourceFormat/ValveResourceFormat/releases/download/${VRF_VERSION}/cli-linux-x64.zip" \
 && unzip -q /tmp/vrf.zip -d /opt/vrf \
 && rm /tmp/vrf.zip \
 && chmod +x /opt/vrf/Source2Viewer-CLI \
 && /opt/vrf/Source2Viewer-CLI --version

# pas de dependance a ICU (aucune comparaison de texte localisee dans l'extraction)
ENV DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1 \
    VRF_CLI=/opt/vrf/Source2Viewer-CLI \
    DEADLOCK_DIR=/game \
    HOME=/tmp
WORKDIR /app
