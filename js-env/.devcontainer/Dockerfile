FROM ghcr.io/jdx/mise:2026.12.11 AS mise

FROM mcr.microsoft.com/devcontainers/base:ubuntu26.04

# Fail a RUN when any command in a pipe fails, such as curl in `curl | bash`.
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ARG CLAUDE_CODE_VERSION=latest

# The packages follow the Ubuntu release, so version pins would break on every security update.
# hadolint ignore=DL3008
RUN apt-get update && apt-get install -y --no-install-recommends \
  iptables \
  ipset \
  iproute2 \
  dnsutils \
  aggregate \
  curl \
  jq \
  nano \
  vim \
  dnsmasq \
  && apt-get clean && rm -rf /var/lib/apt/lists/*

COPY --from=mise /usr/local/bin/mise /usr/local/bin/mise

# renovate: datasource=npm depName=playwright
ARG PLAYWRIGHT_VERSION=1.65.2
RUN mise exec node@lts -- npx -y playwright@${PLAYWRIGHT_VERSION} install-deps chromium \
  && rm -rf /root/.local/share/mise /root/.local/state/mise /root/.cache/mise /root/.npm \
  && apt-get clean && rm -rf /var/lib/apt/lists/*

ENV DEVCONTAINER=true

USER vscode

RUN if [ "$CLAUDE_CODE_VERSION" = "latest" ]; then \
  curl -fsSL https://claude.ai/install.sh | bash; \
  else \
  curl -fsSL https://claude.ai/install.sh | bash -s "$CLAUDE_CODE_VERSION" ; \
  fi
ENV PNPM_HOME="/home/vscode/.local/share/pnpm"
ENV MISE_DATA_DIR="/home/vscode/.local/share/mise"
ENV PATH="/home/vscode/.local/bin:/home/vscode/.claude/bin:${PNPM_HOME}/bin:${MISE_DATA_DIR}/shims:${PATH}"

USER root
COPY init-firewall.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/init-firewall.sh && \
  echo "vscode ALL=(root) NOPASSWD: /usr/local/bin/init-firewall.sh" > /etc/sudoers.d/vscode-firewall && \
  chmod 0440 /etc/sudoers.d/vscode-firewall && \
  mkdir -p /home/vscode/.claude /commandhistory /home/vscode/.cache/xdg-state /home/vscode/.local/share/pnpm /home/vscode/.local/share/mise && \
  chown -R vscode:vscode /home/vscode/.claude /commandhistory /home/vscode/.cache/xdg-state /home/vscode/.local/share/pnpm /home/vscode/.local/share/mise

# The devcontainers base image creates vscode, and devcontainer.json refers to it by name.
# hadolint ignore=DL3066
USER vscode
