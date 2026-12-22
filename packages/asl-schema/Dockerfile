# syntax=docker/dockerfile:1.2

FROM quay.io/ukhomeofficedigital/asl-base:v22.23.5 as builder

ARG MODULE_PATHS

WORKDIR /build

COPY packages /build/packages

WORKDIR /app

COPY .npmrc /app/.npmrc
COPY package-lock.json /app/package-lock.json
COPY package.json /app/package.json

RUN for path in $MODULE_PATHS; do \
        mkdir -p /app/$path; \
        cp -r /build/$path/* /app/$path; \
    done

RUN ls /app/packages

RUN --mount=type=secret,id=token \
    --mount=type=secret,id=github_token \
    export ART_AUTH_TOKEN=`cat /run/secrets/token` GITHUB_AUTH_TOKEN=`cat /run/secrets/github_token` && \
    npm install -g npm@11.21.3 && \
    npm ci --omit=optional --omit=dev --ignore-scripts --loglevel=verbose

FROM quay.io/ukhomeofficedigital/asl-base:v22.23.5

# npm is only used to run scripts; its bundled tar (vulnerable, no npm release fixes it) is only needed for pack/install
RUN apk upgrade --no-cache && \
    npm install -g npm@11.21.3 && \
    rm -rf /usr/local/lib/node_modules/npm/node_modules/tar

COPY --from=builder /app /app

USER 999

WORKDIR /app

# Not `npm run -w`: workspace resolution loads npm's tar, which is removed above
CMD ["node", "node_modules/knex/bin/cli.js", "--knexfile", "packages/asl-schema/knexfile.js", "migrate:latest"]
