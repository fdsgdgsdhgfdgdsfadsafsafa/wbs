# Stage 1: build Electron installer (Windows target via Wine)
FROM harbor.mtxxzx.com/docker-hub/electronuserland/builder:wine AS build
WORKDIR /app

ENV npm_config_registry=https://registry.npmmirror.com \
    ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ \
    ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/

COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run pack

# Stage 2: serve installer files via Nginx
FROM harbor.mtxxzx.com/docker-hub/library/nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html/weigh-barcode
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
