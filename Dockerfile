FROM node:22-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=4180 \
    TARGETED_RESUME_WORKSPACE=/app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY assets ./assets
COPY examples ./examples
COPY scripts ./scripts
COPY skills ./skills
COPY src ./src
COPY third-party ./third-party
COPY AGENTS.md CLAUDE.md INSTALL_PROMPT.md LICENSE NOTICE PROJECT_BRIEF.md README.md THIRD_PARTY.md VERIFICATION.md llms.txt ./

RUN mkdir -p /app/private && chown -R node:node /app/private
USER node

VOLUME ["/app/private"]
EXPOSE 4180

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 4180) + '/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "scripts/agent-server.mjs"]
