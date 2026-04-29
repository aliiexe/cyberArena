#!/bin/bash
# ===========================
# Cyber Arena — VM Initial Setup
# Run ONCE on a fresh GCE VM (Ubuntu 22.04 LTS)
#
# Usage:
#   gcloud compute ssh cyber-arena-vm --zone=us-central1-a
#   bash setup-vm.sh
# ===========================
set -euo pipefail

PROJECT_ID="${1:-$(gcloud config get-value project)}"
REGION="${2:-us-central1}"

echo "==> [1/6] Installing Docker..."
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"

echo "==> [2/6] Installing Docker Compose plugin..."
sudo apt-get update -qq
sudo apt-get install -y docker-compose-plugin

echo "==> [3/6] Creating app directory structure..."
sudo mkdir -p /opt/cyber-arena/{nginx/ssl,rctf-conf.d,deploy}
sudo chown -R "$USER":"$USER" /opt/cyber-arena

echo "==> [4/6] Authenticating Docker with Artifact Registry..."
gcloud auth configure-docker "${REGION}-docker.pkg.dev" --quiet

echo "==> [5/6] Enabling Docker to start on boot..."
sudo systemctl enable docker
sudo systemctl start docker

echo "==> [6/6] Installing Certbot (for SSL)..."
sudo snap install --classic certbot 2>/dev/null || sudo apt-get install -y certbot python3-certbot-nginx

echo ""
echo "======================================================"
echo "  VM setup complete!"
echo "======================================================"
echo ""
echo "  Next steps:"
echo ""
echo "  1. Copy your rCTF config files to the VM:"
echo "     gcloud compute scp --recurse /path/to/rctf/conf.d \\"
echo "       ${USER}@cyber-arena-vm:/opt/cyber-arena/rctf-conf.d"
echo ""
echo "  2. Create the secrets file on the VM:"
echo "     nano /opt/cyber-arena/.env"
echo "     (see .env.example in the repo for required variables)"
echo ""
echo "  3. Run your first deploy by pushing to main,"
echo "     or manually: cd /opt/cyber-arena && bash deploy.sh"
echo ""
