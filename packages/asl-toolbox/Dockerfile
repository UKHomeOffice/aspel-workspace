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
        cp -r /build/$path/. /app/$path; \
    done

RUN ls /app/packages

RUN --mount=type=secret,id=token \
    --mount=type=secret,id=github_token \
    export ART_AUTH_TOKEN=`cat /run/secrets/token` GITHUB_AUTH_TOKEN=`cat /run/secrets/github_token` && \
    npm install -g npm@11.21.2 && \
    npm ci --omit=optional --ignore-scripts --loglevel=verbose && \
    npm run build -w asl-toolbox && \
    npm prune --omit=dev

FROM quay.io/ukhomeofficedigital/asl-base:v22.23.5

RUN apk upgrade --no-cache && \
    apk add aws-cli ca-certificates postgresql16-client jq bash --no-cache && \
    rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

WORKDIR /app

COPY --from=builder --chown=app:app /app/node_modules /app/node_modules
COPY --from=builder --chown=app:app /app/packages/asl-toolbox/node_modules /app/node_modules
COPY --from=builder --chown=app:app /app/packages/asl-toolbox/dist/scripts /app/
COPY --from=builder --chown=app:app /app/packages/asl-schema /app/packages/asl-schema
COPY --from=builder --chown=app:app /app/packages/asl-constants /app/packages/asl-constants
COPY --from=builder --chown=app:app /app/packages/asl-toolbox/scripts/db /app/db

RUN chmod +x /app/*.js

USER 999

ENTRYPOINT ["tail", "-f", "/dev/null"]
