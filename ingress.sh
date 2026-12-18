#!/bin/sh
# ingress.sh <compose project> [seed]: load tests/schema.sql into the local composer Postgres,
# and tests/seed.sql when asked. The seed replaces every row.
# The compose project name: services_status, stack.compose_project.
set -eu
cd "$(dirname "$0")"
P="${1:?compose project name: services_status, stack.compose_project}"
Q() { docker compose -p "$P" -f composer.yaml exec -T postgres psql -U postgres -d scratches -q -v ON_ERROR_STOP=1; }
Q < tests/schema.sql
if [ "${2:-}" = seed ]; then
  Q < tests/seed.sql
fi
