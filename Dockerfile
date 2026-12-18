# syntax=docker/dockerfile:1
# The `volunteers` API with its website on vantage-server:
#   docker build --build-arg API=volunteers -t scratches .
# Run it with VANTAGE_PROFILE=prod and SECRET_POSTGRES_URL as an environment variable; no .env
# file goes into the image. Health: GET /v1/ready.
ARG WEB_DEV=romaninsh/vantage-web-dev:1.20.2
ARG SERVER=romaninsh/vantage-server:1.20.2

# The built site is plain files, so this stage runs natively even when the image is for another platform.
FROM --platform=$BUILDPLATFORM ${WEB_DEV} AS web
ARG API=volunteers
COPY --chown=node:node web/${API} /app
RUN node /opt/vantage/entrypoint/main.mjs build --out /app/out

FROM ${SERVER}
ARG API=volunteers
COPY application.yaml /app/project/application.yaml
COPY datasource /app/project/datasource
COPY table /app/project/table
COPY api /app/project/api
COPY action /app/project/action
# The cat simulation behind the live room map (datasource/live.yaml includes it).
COPY sims /app/project/sims
COPY --from=web /app/out /app/web
# This image is the hosted demo, so its sign-in page shows one button per demo account
# (docs/demo-accounts.md). An installation of your own leaves this line out.
COPY deploy/hosted-demo/settings.json /app/web/config/settings.json
ENV VANTAGE_API=${API}
CMD ["--static", "/app/web"]
