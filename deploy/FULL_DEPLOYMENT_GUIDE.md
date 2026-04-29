# Cyber Arena — Complete A-to-Z Deployment Guide

This guide takes you from zero (nothing on GCP, no repos) to a fully deployed,
SSL-secured, auto-deploying Cyber Arena CTF platform.

**Time estimate:** ~90 minutes end-to-end

---

## What You'll End Up With

```
GitHub
  └─ cyber-arena (your Next.js repo)   ← you push here
         │
         │ triggers
         ▼
  Cloud Build (GCP)
    ├─ builds Docker image
    ├─ pushes to Artifact Registry
    └─ deploys to your VM
         │
         ▼
  GCE Virtual Machine  ←  yourdomain.com
    ├─ Nginx (80/443, SSL)
    ├─ Next.js (your frontend)
    ├─ rCTF backend
    ├─ PostgreSQL
    └─ Redis
```

---

## PART 1 — Prerequisites (Your Local Machine)

### 1.1 — Install the Google Cloud CLI

```bash
# macOS (Homebrew)
brew install google-cloud-sdk

# Verify
gcloud --version
```

### 1.2 — Log in to Google Cloud

```bash
gcloud auth login
# A browser window opens — sign in with your Google account
```

### 1.3 — Make sure you have a domain name

You'll need a domain to get HTTPS. You can buy one from:
- Namecheap (~$10/year)
- Google Domains (now Squarespace Domains)
- Cloudflare Registrar (cheapest)

You'll point its **A record** to your VM's IP address in Part 5.

---

## PART 2 — GitHub Repositories

### 2.1 — What repos to create

Create **two repositories** on GitHub:

| Repo | What it contains | Visibility |
|------|-----------------|------------|
| `cyber-arena` | Your Next.js frontend (the code in your cyber-arena folder) | Private or Public |
| `rctf-config` | ONLY your rCTF config files from `/rctf/conf.d/` | **Private** (contains secrets) |

> The rCTF Docker image itself comes from Docker Hub (`redpwn/rctf`).
> You don't need to host the rCTF source code — only your config.

### 2.2 — Create `cyber-arena` repo on GitHub

1. Go to https://github.com/new
2. Name: `cyber-arena`
3. Visibility: Private (recommended)
4. **Do NOT** initialize with README (your local folder already has files)
5. Click **Create repository**

Then push your local code:

```bash
cd ~/Documents/CodingProjects/cyber-arena  # your local folder

git init                          # if not already a git repo
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cyber-arena.git
git push -u origin main
```

### 2.3 — Create `rctf-config` repo on GitHub

1. Go to https://github.com/new
2. Name: `rctf-config`
3. Visibility: **Private** (your rctf.yaml has your SendGrid key!)
4. Click **Create repository**

```bash
cd ~/rctf/conf.d   # your rCTF config folder

git init
git add .
git commit -m "Initial rCTF config"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/rctf-config.git
git push -u origin main
```

> Note: The rCTF config is NOT deployed via CI/CD pipeline.
> You copy it to the VM once (Step 7.4) and update it manually when needed.

---

## PART 3 — GCP Project Setup

### 3.1 — Create a GCP project

```bash
gcloud projects create cyber-arena-ctf --name="Cyber Arena CTF"
```

> Project IDs must be globally unique. If `cyber-arena-ctf` is taken,
> try `cyber-arena-ctf-2026` or add your initials.

### 3.2 — Set it as your active project

```bash
gcloud config set project cyber-arena-ctf
```

### 3.3 — Link a billing account

You need billing enabled to create VMs.

```bash
# List your billing accounts
gcloud billing accounts list

# Link your project (replace BILLING_ID with the ID from above, e.g. 01AB34-CD56EF-GH78IJ)
gcloud billing projects link cyber-arena-ctf \
  --billing-account=YOUR_BILLING_ID
```

> A VM + Artifact Registry + Cloud Build for a CTF will cost roughly **$30–50/month**.
> The VM (e2-standard-2) is ~$50/month. You can stop it when the CTF is not running.

### 3.4 — Enable required APIs

```bash
gcloud services enable \
  compute.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com
```

This takes about 2 minutes.

---

## PART 4 — Create GCP Resources

### 4.1 — Create Artifact Registry (Docker image storage)

```bash
gcloud artifacts repositories create cyber-arena \
  --repository-format=docker \
  --location=us-central1 \
  --description="Cyber Arena Docker images"
```

Verify it was created:

```bash
gcloud artifacts repositories list --location=us-central1
```

### 4.2 — Create the GCE Virtual Machine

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
```

**Machine type breakdown:**
- `e2-standard-2` = 2 vCPUs, 8 GB RAM — enough for the CTF
- If you expect 200+ concurrent players, use `e2-standard-4`

### 4.3 — Open firewall ports

```bash
gcloud compute firewall-rules create allow-http \
  --allow=tcp:80 \
  --target-tags=http-server \
  --description="Allow HTTP"

gcloud compute firewall-rules create allow-https \
  --allow=tcp:443 \
  --target-tags=https-server \
  --description="Allow HTTPS"
```

### 4.4 — Get your VM's external IP (you'll need it later)

```bash
gcloud compute instances describe cyber-arena-vm \
  --zone=us-central1-a \
  --format='value(networkInterfaces[0].accessConfigs[0].natIP)'
```

Write down this IP — you'll point your domain to it in Part 6.

---

## PART 5 — Grant Cloud Build Permissions

Cloud Build needs permission to push images AND SSH into your VM.

```bash
# Get your project number
PROJECT_NUMBER=$(gcloud projects describe cyber-arena-ctf \
  --format='value(projectNumber)')

echo "Project number: $PROJECT_NUMBER"

# 1. Allow Cloud Build to SSH into and manage the VM
gcloud projects add-iam-policy-binding cyber-arena-ctf \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/compute.instanceAdmin.v1"

# 2. Allow Cloud Build to act as the VM's service account
gcloud projects add-iam-policy-binding cyber-arena-ctf \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"

# 3. Allow Cloud Build to push images to Artifact Registry
gcloud projects add-iam-policy-binding cyber-arena-ctf \
  --member="serviceAccount:${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --role="roles/artifactregistry.writer"
```

---

## PART 6 — Initialize the VM

### 6.1 — Copy the setup script to the VM

From your local machine:

```bash
gcloud compute scp \
  ~/Documents/CodingProjects/cyber-arena/deploy/setup-vm.sh \
  cyber-arena-vm:~/setup-vm.sh \
  --zone=us-central1-a
```

### 6.2 — SSH into the VM and run setup

```bash
gcloud compute ssh cyber-arena-vm --zone=us-central1-a
```

You're now inside the VM. Run:

```bash
bash ~/setup-vm.sh
```

This installs Docker, Docker Compose, and creates the `/opt/cyber-arena` directory.

> After it finishes, **log out and back in** so Docker group membership takes effect:
> ```bash
> exit
> gcloud compute ssh cyber-arena-vm --zone=us-central1-a
> ```

### 6.3 — Create the secrets file on the VM

Still inside the VM:

```bash
nano /opt/cyber-arena/.env
```

Paste this — replace every value in `< >`:

```env
# Database
POSTGRES_PASSWORD=<make_up_a_strong_password_like_Xk9mP2qR7vL4nW>

# Your domain
DOMAIN=<yourdomain.com>
RCTF_ORIGIN=https://<yourdomain.com>

# GCP (must match what you created above)
PROJECT_ID=cyber-arena-ctf
REGISTRY=us-central1-docker.pkg.dev

# Set by Cloud Build automatically on each deploy — leave as 'latest' for now
IMAGE_TAG=latest
```

Save: `Ctrl+O` → Enter → `Ctrl+X`

### 6.4 — Copy rCTF config to the VM

From your **local machine** (new terminal, not the VM):

```bash
gcloud compute scp \
  --recurse ~/rctf/conf.d \
  cyber-arena-vm:/opt/cyber-arena/rctf-conf.d \
  --zone=us-central1-a
```

Verify it arrived on the VM:

```bash
gcloud compute ssh cyber-arena-vm --zone=us-central1-a \
  --command="ls /opt/cyber-arena/rctf-conf.d"
# Should show: rctf.yaml (and any other config files)
```

### 6.5 — Update rctf.yaml origin on the VM

SSH in and edit the config to use your real domain:

```bash
gcloud compute ssh cyber-arena-vm --zone=us-central1-a
nano /opt/cyber-arena/rctf-conf.d/rctf.yaml
```

Make sure `origin` is set to your domain:
```yaml
origin: "https://yourdomain.com"
```

---

## PART 7 — Connect Cloud Build to GitHub

### 7.1 — Go to Cloud Build in the console

Open: https://console.cloud.google.com/cloud-build/triggers

Make sure your project (`cyber-arena-ctf`) is selected in the top bar.

### 7.2 — Connect your GitHub repository

1. Click **Connect Repository**
2. Select **GitHub (Cloud Build GitHub App)**
3. Click **Continue**
4. A GitHub authorization page opens — click **Authorize Google Cloud Build**
5. Select your `cyber-arena` repository
6. Click **Connect**

### 7.3 — Create the build trigger

1. Click **Create Trigger**
2. Fill in:
   - **Name**: `deploy-on-push-to-main`
   - **Event**: Push to a branch
   - **Repository**: your `cyber-arena` repo
   - **Branch**: `^main$`
   - **Build configuration**: Cloud Build configuration file
   - **File location**: `cloudbuild.yaml`
3. Scroll down to **Substitution variables** and add:

   | Variable | Value |
   |----------|-------|
   | `_REGION` | `us-central1` |
   | `_ZONE` | `us-central1-a` |
   | `_VM_NAME` | `cyber-arena-vm` |
   | `_DOMAIN` | `yourdomain.com` |

4. Click **Create**

---

## PART 8 — First Deploy

### 8.1 — Trigger the first build

Push any change to `main` in your `cyber-arena` repo:

```bash
cd ~/Documents/CodingProjects/cyber-arena
git add .
git commit -m "Add CI/CD pipeline"
git push origin main
```

Or trigger manually from the console:
1. Go to https://console.cloud.google.com/cloud-build/triggers
2. Click the **Run** button next to your trigger

### 8.2 — Watch the build

Go to https://console.cloud.google.com/cloud-build/builds

You'll see 4 steps running:
- **build** (~3-4 min) — building your Next.js Docker image
- **push** (~1 min) — pushing to Artifact Registry
- **copy-files** (~30s) — sending files to the VM
- **deploy** (~1 min) — pulling and restarting containers on the VM

Total: ~6 minutes per deploy.

### 8.3 — Verify the site is running

```bash
# Get your VM IP
VM_IP=$(gcloud compute instances describe cyber-arena-vm \
  --zone=us-central1-a \
  --format='value(networkInterfaces[0].accessConfigs[0].natIP)')

curl http://$VM_IP
```

You should get an HTML response. Open `http://<VM_IP>` in your browser —
the site should be live (HTTP, no SSL yet).

---

## PART 9 — Point Your Domain to the VM

### 9.1 — Add an A record

Log in to wherever your domain is registered and add:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | `@` | `<your VM IP>` | 300 |
| A | `www` | `<your VM IP>` | 300 |

DNS propagation takes 5–30 minutes. Test:

```bash
dig yourdomain.com +short
# Should return your VM IP
```

---

## PART 10 — Set Up SSL (HTTPS)

### 10.1 — SSH into the VM

```bash
gcloud compute ssh cyber-arena-vm --zone=us-central1-a
```

### 10.2 — Make sure the site is reachable on HTTP first

```bash
curl http://yourdomain.com
# Must work before Certbot will issue a certificate
```

### 10.3 — Run Certbot

```bash
sudo certbot certonly --webroot \
  -w /var/www/certbot \
  -d yourdomain.com \
  -d www.yourdomain.com \
  --email your@email.com \
  --agree-tos \
  --non-interactive
```

### 10.4 — Copy certs into your nginx ssl folder

```bash
sudo mkdir -p /opt/cyber-arena/nginx/ssl/live/yourdomain.com
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem \
        /opt/cyber-arena/nginx/ssl/live/yourdomain.com/
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem \
        /opt/cyber-arena/nginx/ssl/live/yourdomain.com/
sudo chown -R $USER:$USER /opt/cyber-arena/nginx/ssl
```

### 10.5 — Enable HTTPS in nginx config

Edit your local `nginx/nginx.conf`:

1. In the HTTP server block, replace the `include` line with:
   ```nginx
   return 301 https://$host$request_uri;
   ```

2. Uncomment the entire HTTPS server block and replace `YOUR_DOMAIN` with your actual domain.

Commit and push to `main` — Cloud Build will redeploy automatically.

### 10.6 — Set up automatic cert renewal

On the VM:

```bash
echo "0 3 * * * root certbot renew --quiet && \
  docker compose \
    -f /opt/cyber-arena/docker-compose.yml \
    -f /opt/cyber-arena/docker-compose.prod.yml \
    restart nginx" \
  | sudo tee /etc/cron.d/certbot-renew
```

---

## PART 11 — Post-Deploy: rCTF Admin Setup

### 11.1 — Register your admin account

Go to `https://yourdomain.com/register` and create your account normally.

### 11.2 — Promote yourself to admin via SQL

```bash
gcloud compute ssh cyber-arena-vm --zone=us-central1-a \
  --command="docker exec \$(docker ps -qf name=postgres) \
    psql -U rctf -d rctf -c \
    \"UPDATE users SET perms = 3 WHERE email = 'your@email.com';\""
```

### 11.3 — Add challenges

Log in to `https://yourdomain.com/` — you'll see an **Admin** link in the navbar.
You can also use the rCTF admin API directly or access the admin panel.

---

## PART 12 — Everyday Workflow

### Deploy a change

```bash
git add .
git commit -m "describe your change"
git push origin main
# Cloud Build automatically builds and deploys in ~6 minutes
```

### Update rCTF config (e.g. email settings)

```bash
gcloud compute scp ~/rctf/conf.d/rctf.yaml \
  cyber-arena-vm:/opt/cyber-arena/rctf-conf.d/rctf.yaml \
  --zone=us-central1-a

gcloud compute ssh cyber-arena-vm --zone=us-central1-a \
  --command="cd /opt/cyber-arena && \
    docker compose -f docker-compose.yml -f docker-compose.prod.yml restart rctf"
```

### Stop the VM (to save money between events)

```bash
gcloud compute instances stop cyber-arena-vm --zone=us-central1-a
# Restart:
gcloud compute instances start cyber-arena-vm --zone=us-central1-a
```

### View logs

```bash
gcloud compute ssh cyber-arena-vm --zone=us-central1-a \
  --command="docker compose \
    -f /opt/cyber-arena/docker-compose.yml \
    -f /opt/cyber-arena/docker-compose.prod.yml \
    logs --tail=100 -f"
```

---

## Quick Reference

| Resource | Value |
|----------|-------|
| GCP Project | `cyber-arena-ctf` |
| Region / Zone | `us-central1` / `us-central1-a` |
| VM name | `cyber-arena-vm` |
| Artifact Registry | `us-central1-docker.pkg.dev/cyber-arena-ctf/cyber-arena/app` |
| App directory on VM | `/opt/cyber-arena` |
| rCTF config on VM | `/opt/cyber-arena/rctf-conf.d/` |
| Secrets file on VM | `/opt/cyber-arena/.env` |
| Cloud Build triggers | https://console.cloud.google.com/cloud-build/triggers |
| Build history | https://console.cloud.google.com/cloud-build/builds |

