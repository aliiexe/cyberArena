# GCP Deployment Guide — Cyber Arena

## Architecture

```
GitHub (main branch)
    │
    ▼ push
Cloud Build
    ├─ 1. Build Next.js Docker image
    ├─ 2. Push → Artifact Registry
    ├─ 3. SCP deploy files → GCE VM
    └─ 4. SSH → run deploy.sh on VM
                     │
                     ▼
              GCE VM (e2-standard-2)
              ┌─────────────────────┐
              │  Nginx :80/:443     │
              │  Next.js :3000      │
              │  rCTF    :6000      │
              │  Postgres :5432     │
              │  Redis   :6379      │
              └─────────────────────┘
```

---

## Step 1 — Create GCP Project

```bash
# Install gcloud if needed: https://cloud.google.com/sdk/docs/install
gcloud auth login
gcloud projects create cyber-arena-ctf --name="Cyber Arena CTF"
gcloud config set project cyber-arena-ctf

# Link a billing account (required for VM + Artifact Registry)
gcloud billing projects link cyber-arena-ctf \
  --billing-account=YOUR_BILLING_ACCOUNT_ID
# Find your billing ID: gcloud billing accounts list
```

---

## Step 2 — Enable Required APIs

```bash
gcloud services enable \
  compute.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com
```

---

## Step 3 — Create Artifact Registry

```bash
gcloud artifacts repositories create cyber-arena \
  --repository-format=docker \
  --location=us-central1 \
  --description="Cyber Arena Docker images"
```

---

## Step 4 — Create the GCE VM

```bash
gcloud compute instances create cyber-arena-vm \
  --zone=us-central1-a \
  --machine-type=e2-standard-2 \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --boot-disk-size=30GB \
  --boot-disk-type=pd-ssd \
  --tags=http-server,https-server \
  --scopes=cloud-platform

# Open HTTP/HTTPS ports
gcloud compute firewall-rules create allow-http \
  --allow=tcp:80 --target-tags=http-server
gcloud compute firewall-rules create allow-https \
  --allow=tcp:443 --target-tags=https-server
```

---

## Step 5 — Grant Cloud Build Access to the VM

```bash
PROJECT_NUMBER=$(gcloud projects describe cyber-arena-ctf --format='value(projectNumber)')

# Allow Cloud Build to SSH into the VM
gcloud projects add-iam-policy-binding cyber-arena-ctf \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/compute.instanceAdmin.v1"

gcloud projects add-iam-policy-binding cyber-arena-ctf \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"

# Allow Cloud Build to push to Artifact Registry
gcloud projects add-iam-policy-binding cyber-arena-ctf \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/artifactregistry.writer"
```

---

## Step 6 — Initialize the VM

```bash
# SSH into the VM
gcloud compute ssh cyber-arena-vm --zone=us-central1-a

# Upload and run the setup script
# (run this from your local machine first to copy the script)
# gcloud compute scp deploy/setup-vm.sh cyber-arena-vm:~ --zone=us-central1-a
# gcloud compute ssh cyber-arena-vm --zone=us-central1-a --command="bash ~/setup-vm.sh"
```

Then on the VM, create the secrets file:

```bash
nano /opt/cyber-arena/.env
```

Paste the following (fill in your values):

```env
POSTGRES_PASSWORD=CHANGE_THIS_STRONG_PASSWORD
DOMAIN=yourdomain.com
RCTF_ORIGIN=https://yourdomain.com
IMAGE_TAG=latest
PROJECT_ID=cyber-arena-ctf
REGISTRY=us-central1-docker.pkg.dev
```

---

## Step 7 — Copy rCTF Config to VM

```bash
# From your local machine:
gcloud compute scp --recurse ~/rctf/conf.d \
  cyber-arena-vm:/opt/cyber-arena/rctf-conf.d \
  --zone=us-central1-a
```

---

## Step 8 — Connect Cloud Build to GitHub

1. Go to https://console.cloud.google.com/cloud-build/triggers
2. Click **Connect Repository** → GitHub → authenticate
3. Select your `cyber-arena` repo
4. Click **Create Trigger** with these settings:
   - **Event**: Push to branch
   - **Branch**: `^main$`
   - **Build config**: `cloudbuild.yaml`
   - **Substitutions**:
     - `_REGION` = `us-central1`
     - `_ZONE` = `us-central1-a`
     - `_VM_NAME` = `cyber-arena-vm`
     - `_DOMAIN` = `yourdomain.com`

---

## Step 9 — First Deploy

Push to `main` or manually trigger:

```bash
gcloud builds submit --config=cloudbuild.yaml \
  --substitutions=_REGION=us-central1,_ZONE=us-central1-a,_VM_NAME=cyber-arena-vm,_DOMAIN=yourdomain.com
```

---

## Step 10 — Set Up SSL (after first deploy)

Point your domain's A record to the VM's external IP:

```bash
gcloud compute instances describe cyber-arena-vm \
  --zone=us-central1-a \
  --format='value(networkInterfaces[0].accessConfigs[0].natIP)'
```

Then SSH into the VM and run Certbot:

```bash
sudo certbot certonly --webroot \
  -w /var/www/certbot \
  -d yourdomain.com \
  --email your@email.com \
  --agree-tos --non-interactive

# Copy certs to nginx ssl folder
sudo mkdir -p /opt/cyber-arena/nginx/ssl
sudo cp -rL /etc/letsencrypt/live/yourdomain.com \
  /opt/cyber-arena/nginx/ssl/live/
```

Then in `nginx/nginx.conf`:
- Uncomment the HTTPS server block
- Replace the `include` in the HTTP block with `return 301 https://$host$request_uri;`

Redeploy by pushing to main. Add a cron for cert renewal:

```bash
echo "0 3 * * * root certbot renew --quiet && docker compose -f /opt/cyber-arena/docker-compose.yml -f /opt/cyber-arena/docker-compose.prod.yml restart nginx" \
  | sudo tee /etc/cron.d/certbot-renew
```
