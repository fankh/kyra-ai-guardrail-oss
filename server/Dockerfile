# The management server. Build from the folder above, because the server shares files with the extension:
#   docker build -f server/Dockerfile -t kyra-guardrail-free-server .
FROM node:24-alpine
WORKDIR /app
COPY package.json ./
COPY extension/lib ./extension/lib
COPY extension/icons/icon32.png ./extension/icons/
COPY server/server.js server/admin* ./server/
RUN mkdir /data && chown node:node /data
ENV HOST=0.0.0.0 PORT=8787 KYRA_DATA_DIR=/data
USER node
VOLUME /data
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
ENTRYPOINT ["node", "server/server.js"]
