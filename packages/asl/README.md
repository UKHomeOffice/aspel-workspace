# asl

## About

Web server serving the establishment facing UI for managing licences

## Usage

To run a local instance:

```
npm run dev
```

To rebuild js and css assets:

```
npm run build
```

## Dependencies

* `@asl/service/ui` provides the common ui boilerplate - auth, sessions, static asset serving, CSP etc.
* `@asl/pages` provides the React components for the pages and layouts

## Configuration

The service can be configured for local development by setting environment variables in a `.env` file.

Set `NODE_ENV=development` for local development. If `NODE_ENV` is unset, builds default to production, while `--watch` defaults to development for faster local rebuilds.
Client webpack scripts (`build:js` / `watch:client`) load `.env` via `dotenv/config`, so this value is picked up consistently without hardcoding it in npm scripts.

The following environment variables are required:

* `API_URL` - the hostname of the downstream API service
* `SESSION_SECRET` - an arbitrary string used to sign session data
* `JWT_SECRET` - secret used to sign invitation tokens. Needs to match the same variable in `asl-resolver`.
* `JWT_EXPIRY` - lifetime of confirm-email tokens (default `7 days`); also bounds legacy tokens that have no `exp` claim, using their `iat`. Should match the same variable in `asl-resolver`.
* `KEYCLOAK_REALM` - the keycloak realm used for authentication
* `KEYCLOAK_URL` - the url of the keycloak server
* `KEYCLOAK_CLIENT` - the client name used to authenticate with keycloak
* `KEYCLOAK_SECRET` - the secret used to authenticate with the keycloak client
* `PERMISSIONS_SERVICE` - the hostname of the downstream permissions service
* `PDF_SERVICE` = the hostname of the html to pdf service
* `ATTACHMENTS_SERVICE` = the hostname of the attachments S3 proxy service
* `BODY_SIZE_LIMIT` = the size limit for body parser (PPL updates only)

The following environment variables can be optionally defined:

* `KEYCLOAK_REQUIRE_ISSUER_IN_CALLBACK` - set to `TRUE` to reject callbacks missing `iss`; recommended when Keycloak sends an issuer. By default, missing issuers are allowed for Keycloak 22 compatibility, weakening issuer identification.
* `PORT` - port that the service will listen on - default `8080`
* `REDIS_HOST` - host of the redis server used for session storage - default `localhost`
* `REDIS_PORT` - port of the redis server used for session storage - default `6379`
* `REDIS_PASSWORD` - password of the redis server used for session storage - default `undefined`
* `REDIS_USERNAME` - optional redis username (for ACL-authenticated redis instances) - default `undefined`
* `REDIS_URL` - optional full redis connection URL; when set it can be used instead of discrete host/port settings
* `REDIS_TLS` - optional redis TLS toggle (`TRUE`/`FALSE`)
* `SESSION_BACKEND` - optional redis backend mode (`lennym` default, `elasticache` or `builtin`)
* `SESSION_COOKIE_SECURE` - set to `FALSE` for local HTTP runs; defaults to secure cookies in all environments
* `VERBOSE_ERRORS` - show verbose errors in client. Default `undefined`
* `INTERNAL_URL` - the hostname of the internal facing ui - default `undefined`
* `ENABLE_API_FORWARDING` - if true, then the `/api` endpoint will proxy requests to `asl-public-api`. This should only
  be enabled in development environments.


## Connected services

### Upstream

None

### Downstream

The following services must be available in order to run:

* `asl-public-api` - to access licence data
* `redis` - to store serialised session data
* `asl-permissions` - to authenticate user tasks

## Development

Very little code actually resides in this repo, so development is most likely to occur on one of the dependent modules.

### Using linked modules

To link a local development version of a dependency - in this example `@asl/pages`:

```bash
# in the module's directory - e.g. ~/dev/asl-pages
npm link

# in this project's directory
npm link @asl/pages
```

This will then use your local version of `@asl/pages` when you `require('@asl/pages')`.

_Note: if you run `npm install [pkg]` then this will undo the linking and revert to the npm registry version, so you will need to re-execute the second command above._

### Watching dependencies

If you are working in a linked version of `@asl/pages` you will likely need to recompile js assets when you make changes. To do this run:

```
npm run build:js -- --watch
```

To force the server to restart on changes watch your linked directory:

```
npm run dev -- -w ../path/to/asl-pages
```

### Testing

To run basic tests including eslint and unit tests:

```
npm test
```

To run the full functional test suite in an automated browser:

```
npm run test:functional:local
```
