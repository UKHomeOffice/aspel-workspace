# syntax=docker/dockerfile:1.2

FROM quay.io/ukhomeofficedigital/asl-base:v22.23.5 as builder

ARG MODULE_PATHS

WORKDIR /app

COPY . /app

RUN --mount=type=secret,id=token \
    --mount=type=secret,id=github_token \
    export ART_AUTH_TOKEN=`cat /run/secrets/token` GITHUB_AUTH_TOKEN=`cat /run/secrets/github_token` && \
    npm install -g npm@11.21.2 && \
    npm ci --omit=optional --omit=dev --ignore-scripts --loglevel=verbose

FROM quay.io/ukhomeofficedigital/asl-base:v22.23.5

RUN apk upgrade --no-cache && \
    rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

COPY --from=builder /app /app

USER 999

CMD ["node", "packages/asl-data-exports/index.js"]
