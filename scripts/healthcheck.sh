#!/usr/bin/env bash
# Waits until the dashboard answers 200 on /login.
#
#   scripts/healthcheck.sh https://dashboard.mientreno.app [timeout_seconds]
#
# When VERCEL_AUTOMATION_BYPASS_SECRET is set it is sent to get past Vercel's
# Deployment Protection (previews are protected by default).
set -euo pipefail

BASE_URL="${1:?Uso: healthcheck.sh <base_url> [timeout_segundos]}"
TIMEOUT="${2:-180}"
URL="${BASE_URL%/}/login"
DEADLINE=$(( $(date +%s) + TIMEOUT ))

HEADERS=()
if [[ -n "${VERCEL_AUTOMATION_BYPASS_SECRET:-}" ]]; then
  HEADERS=(-H "x-vercel-protection-bypass: $VERCEL_AUTOMATION_BYPASS_SECRET")
fi

echo "Esperando 200 en $URL (timeout ${TIMEOUT}s)"
until status=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 ${HEADERS[@]+"${HEADERS[@]}"} "$URL") && [[ "$status" == "200" ]]; do
  if (( $(date +%s) >= DEADLINE )); then
    echo "::error::Health check fallo despues de ${TIMEOUT}s. Ultimo status: ${status:-000}"
    exit 1
  fi
  sleep 10
done
echo "OK: $URL -> 200"
