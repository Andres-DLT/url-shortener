# URL Shortener

[Open the live site](https://url-shortener-ya5t.onrender.com) · [Documentación en español](README.md) · [Portfolio](https://andres-dlt.github.io/?lang=en)

Explore how a short link can redirect quickly while a separate process records traffic.

## Try it

The public dashboard is read-only. Allow time for the hosted service to wake up, then compare clicks and traffic sources across the sample links. Check whether the time range is the same.

## How it works

The server resolves the destination and queues an event in Redis Streams. A worker updates the statistics independently. Redirects avoid waiting for aggregation, at the cost of a possible lag between a click and the dashboard.

## Verify production

A push to `main` triggers Render through its GitHub integration. The [deployment check](.github/workflows/verify-render.yml) waits for the [health endpoint](https://url-shortener-ya5t.onrender.com/health) to report healthy PostgreSQL and Redis connections and a matching `X-Deploy-Commit` response header. A newer push supersedes an unfinished check. Tests run independently of deployment.

## Verify locally

With Node 22 or later, run `npm run setup`. Provide isolated PostgreSQL and Redis services through `TEST_DATABASE_URL` and `TEST_REDIS_URL` before running `npm test`. The integration suite covers redirects and the stream-to-worker path.

## Read the source

- [`server/src/routes/`](server/src/routes/)
- [`server/src/redis.js`](server/src/redis.js)
- [`server/src/worker.js`](server/src/worker.js)
- [`client/`](client/)
