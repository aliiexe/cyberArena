#!/bin/bash
# ===========================
# Cyber Arena — Deploy Script
# Runs on the GCE VM during each Cloud Build deployment.
# Also safe to run manually for a hot-fix deploy.
#
# Required env vars (set by Cloud Build or sourced from .env):
#   IMAGE_TAG   — Docker image tag to deploy (git commit SHA)
#   PROJECT_ID  — GCP project ID
#   REGISTRY    — Artifact Registry host, e.g. us-central1-docker.pkg.dev
# ===========================
set -euo pipefail

APP_DIR=/opt/cyber-arena

echo "==> Loading environment..."
if [[ -f "${APP_DIR}/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "${APP_DIR}/.env"
  set +a
fi

# Validate required vars
: "${IMAGE_TAG:?IMAGE_TAG is required}"
: "${PROJECT_ID:?PROJECT_ID is required}"
: "${REGISTRY:?REGISTRY is required}"
: "${POSTGRES_PASSWORD:?POSTGRES_PASSWORD must be set in .env}"
: "${DOMAIN:?DOMAIN must be set in .env}"

cd "${APP_DIR}"

echo "==> Authenticating Docker with Artifact Registry..."
gcloud auth configure-docker "${REGISTRY%%/*}" --quiet

echo "==> Pulling new image (tag: ${IMAGE_TAG})..."
IMAGE_TAG="${IMAGE_TAG}" PROJECT_ID="${PROJECT_ID}" REGISTRY="${REGISTRY}" \
  docker compose -f docker-compose.yml -f docker-compose.prod.yml pull nextjs

echo "==> Starting services..."
IMAGE_TAG="${IMAGE_TAG}" PROJECT_ID="${PROJECT_ID}" REGISTRY="${REGISTRY}" \
  docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --remove-orphans

echo "==> Waiting for services to become healthy..."
sleep 10

echo "==> Pruning old images..."
docker image prune -f

echo ""
echo "  Deploy complete! Image: ${IMAGE_TAG}"
echo "  Running containers:"
docker compose -f docker-compose.yml -f docker-compose.prod.yml ps
