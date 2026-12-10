FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY bin/ ./bin/

RUN chmod 0755 /app/bin/zentinel-mcp.mjs

USER node

ENTRYPOINT ["node", "/app/bin/zentinel-mcp.mjs"]
