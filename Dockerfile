FROM golang:1.27.4 AS web-build
ARG NODE_VERSION=26.5.1
ARG TARGETARCH
WORKDIR /workspace/web
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl xz-utils \
    && rm -rf /var/lib/apt/lists/* \
    && case "${TARGETARCH}" in \
        amd64) node_arch="linux-x64" ;; \
        arm64) node_arch="linux-arm64" ;; \
        *) echo "Unsupported TARGETARCH: ${TARGETARCH}" >&2; exit 1 ;; \
    esac \
    && curl -fsSL --http1.1 --connect-timeout 20 --max-time 120 --retry 2 --retry-all-errors "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-${node_arch}.tar.xz" -o /tmp/node.tar.xz \
    && tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1 \
    && rm -f /tmp/node.tar.xz \
    && node -v \
    && npm -v
COPY web/package.json web/pnpm-lock.yaml web/pnpm-workspace.yaml ./
RUN npm install -g $(node -p "require('./package.json').packageManager")
RUN pnpm install --frozen-lockfile --config.dangerously-allow-all-builds=true
COPY web/ ./
COPY testdata/ /workspace/testdata/
COPY internal/user/time_zone_catalog_v0600.json /workspace/internal/user/time_zone_catalog_v0600.json
ARG MOEURL_BUILD_COMMIT
ARG MOEURL_BUILD_TAG=
ARG MOEURL_PUBLIC_BASE_URL
ARG MOEURL_DISCOVERY_BASE_URL
ENV MOEURL_BUILD_COMMIT=${MOEURL_BUILD_COMMIT}
ENV MOEURL_BUILD_TAG=${MOEURL_BUILD_TAG}
ENV MOEURL_PUBLIC_BASE_URL=${MOEURL_PUBLIC_BASE_URL}
ENV MOEURL_DISCOVERY_BASE_URL=${MOEURL_DISCOVERY_BASE_URL}
RUN pnpm build

FROM golang:1.27.4 AS go-build
WORKDIR /workspace
COPY go.mod go.sum ./
RUN go mod download
COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/moeurl ./cmd/server
RUN mkdir -p /tmp/goose-build \
    && cd /tmp/goose-build \
    && go mod init moeurl/goose-build \
    && go get github.com/pressly/goose/v3/cmd/goose@v3.28.0 \
    && go get golang.org/x/net@v0.62.0 \
    && go get github.com/klauspost/compress@v1.20.2 github.com/andybalholm/brotli@v1.2.7 \
    && CGO_ENABLED=0 go install github.com/pressly/goose/v3/cmd/goose \
    && rm -rf /tmp/goose-build

FROM alpine:3.25
WORKDIR /app
RUN apk upgrade --no-cache \
    && apk add --no-cache ca-certificates \
    && addgroup -S -g 10001 moeurl \
    && adduser -S -D -H -u 10001 -G moeurl moeurl
COPY --from=go-build /out/moeurl /app/moeurl
COPY --from=go-build /go/bin/goose /app/goose
COPY --from=web-build /workspace/web/dist /app/web
COPY migrations /app/migrations
COPY docker/entrypoint.sh /app/entrypoint.sh
RUN sed -i 's/\r$//' /app/entrypoint.sh && chmod +x /app/entrypoint.sh && chown -R moeurl:moeurl /app
ENV MOEURL_ENV=production
ENV MOEURL_HTTP_ADDR=:8080
ENV MOEURL_STATIC_DIR=/app/web
EXPOSE 8080
USER moeurl
ENTRYPOINT ["/app/entrypoint.sh"]
