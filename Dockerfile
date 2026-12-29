# The game server. The page itself is on GitHub Pages.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY server ./server
COPY src ./src
COPY tsconfig.json ./
RUN npm run build:server

FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/dist-server ./
ENV NODE_ENV=production PAGES=https://ayush-1789.github.io
USER node
CMD ["node", "--max-old-space-size=320", "index.mjs"]
