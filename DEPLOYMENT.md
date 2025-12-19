# Plastic and Tactics - Deployment Guide

This guide covers deploying the Plastic and Tactics application to Google Cloud Run.

## Prerequisites

- Google Cloud Platform account
- Google Cloud SDK (`gcloud`) installed
- Docker installed (for local testing)
- GitHub repository set up
- Supabase project configured

## Environment Variables

The following environment variables need to be configured in Google Cloud Secret Manager:

### Database (Supabase)
- `DATABASE_URL` - PostgreSQL connection string
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (admin)

### Authentication (NextAuth.js)
- `NEXTAUTH_URL` - Production URL (e.g., https://plasticandtactics.com)
- `NEXTAUTH_SECRET` - Random secret string for JWT signing

### Email (SendGrid)
- `SENDGRID_API_KEY` - SendGrid API key
- `SENDGRID_FROM_EMAIL` - Sender email address

## Local Development with Docker

1. Build the Docker image:
```bash
docker build -t plastic-and-tactics .
```

2. Run the container:
```bash
docker run -p 3000:3000 \
  -e DATABASE_URL="your-database-url" \
  -e NEXT_PUBLIC_SUPABASE_URL="your-supabase-url" \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key" \
  -e SUPABASE_SERVICE_ROLE_KEY="your-service-key" \
  -e NEXTAUTH_URL="http://localhost:3000" \
  -e NEXTAUTH_SECRET="your-secret" \
  plastic-and-tactics
```

3. Access the application at http://localhost:3000

## Google Cloud Setup

### 1. Create a GCP Project

```bash
gcloud projects create plastic-and-tactics --name="Plastic and Tactics"
gcloud config set project plastic-and-tactics
```

### 2. Enable Required APIs

```bash
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  containerregistry.googleapis.com \
  secretmanager.googleapis.com
```

### 3. Create Secrets

Create all required secrets in Secret Manager:

```bash
# Database secrets
echo -n "your-database-url" | gcloud secrets create database-url --data-file=-
echo -n "your-supabase-url" | gcloud secrets create supabase-url --data-file=-
echo -n "your-anon-key" | gcloud secrets create supabase-anon-key --data-file=-
echo -n "your-service-key" | gcloud secrets create supabase-service-role-key --data-file=-

# Auth secrets
echo -n "https://your-domain.com" | gcloud secrets create nextauth-url --data-file=-
echo -n "your-nextauth-secret" | gcloud secrets create nextauth-secret --data-file=-

# Email secrets
echo -n "your-sendgrid-api-key" | gcloud secrets create sendgrid-api-key --data-file=-
```

### 4. Grant Secret Access

```bash
PROJECT_ID=$(gcloud config get-value project)
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')

gcloud secrets add-iam-policy-binding database-url \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Repeat for all secrets...
```

## Deployment Options

### Option 1: Manual Deployment

1. Update `deploy.sh` with your GCP project ID
2. Make the script executable:
```bash
chmod +x deploy.sh
```
3. Run the deployment:
```bash
./deploy.sh
```

### Option 2: GitHub Actions (Recommended)

1. Add GitHub Secrets:
   - Go to your GitHub repository → Settings → Secrets and variables → Actions
   - Add the following secrets:
     - `GCP_PROJECT_ID` - Your GCP project ID
     - `GCP_SA_KEY` - Service account JSON key
     - `NEXT_PUBLIC_SUPABASE_URL` - For build
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - For build

2. Create a service account with deployment permissions:
```bash
gcloud iam service-accounts create github-actions \
  --display-name="GitHub Actions"

gcloud projects add-iam-policy-binding plastic-and-tactics \
  --member="serviceAccount:github-actions@plastic-and-tactics.iam.gserviceaccount.com" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding plastic-and-tactics \
  --member="serviceAccount:github-actions@plastic-and-tactics.iam.gserviceaccount.com" \
  --role="roles/storage.admin"

gcloud projects add-iam-policy-binding plastic-and-tactics \
  --member="serviceAccount:github-actions@plastic-and-tactics.iam.gserviceaccount.com" \
  --role="roles/cloudbuild.builds.builder"

# Generate and download the key
gcloud iam service-accounts keys create github-sa-key.json \
  --iam-account=github-actions@plastic-and-tactics.iam.gserviceaccount.com
```

3. Add the service account key to GitHub Secrets:
   - Copy the contents of `github-sa-key.json`
   - Add as `GCP_SA_KEY` in GitHub Secrets

4. Push to main branch to trigger deployment:
```bash
git push origin main
```

## Post-Deployment

### 1. Custom Domain Setup

```bash
gcloud run services update plastic-and-tactics \
  --region=europe-west2 \
  --platform=managed

gcloud beta run domain-mappings create \
  --service=plastic-and-tactics \
  --domain=plasticandtactics.com \
  --region=europe-west2
```

Follow the instructions to update DNS records.

### 2. Set Up Cloud CDN (Optional)

For better performance, set up Cloud CDN:

```bash
gcloud compute backend-services create plastic-and-tactics-backend \
  --global \
  --enable-cdn
```

### 3. Configure Monitoring

Enable Cloud Monitoring and Logging:

```bash
gcloud logging write plastic-and-tactics "Deployment completed" \
  --severity=NOTICE
```

## Monitoring and Logs

### View Logs
```bash
gcloud run services logs read plastic-and-tactics \
  --region=europe-west2 \
  --limit=50
```

### View Metrics
Access Cloud Console → Cloud Run → plastic-and-tactics → Metrics

## Rollback

If you need to rollback to a previous revision:

```bash
# List revisions
gcloud run revisions list --service=plastic-and-tactics --region=europe-west2

# Rollback to specific revision
gcloud run services update-traffic plastic-and-tactics \
  --to-revisions=REVISION_NAME=100 \
  --region=europe-west2
```

## Troubleshooting

### Container won't start
- Check logs: `gcloud run services logs read plastic-and-tactics --region=europe-west2`
- Verify all secrets are accessible
- Check health endpoint: `curl https://your-service-url/api/health`

### Database connection issues
- Verify `DATABASE_URL` is correct
- Check Supabase allows connections from Cloud Run IPs
- Verify service account has secret access

### Email not sending
- Verify `SENDGRID_API_KEY` is valid
- Check SendGrid sender verification
- Review logs for SendGrid API errors

## Cost Optimization

- Set minimum instances to 0 for development: `--min-instances=0`
- Use smaller CPU/memory for lower costs
- Enable request timeout to prevent runaway costs
- Set up budget alerts in GCP Console

## Security Checklist

- [ ] All secrets stored in Secret Manager (never in code)
- [ ] Service account has minimal required permissions
- [ ] HTTPS enforced (Cloud Run does this automatically)
- [ ] Environment variables don't contain sensitive data
- [ ] Database uses SSL connections
- [ ] CORS properly configured
- [ ] Rate limiting implemented for APIs
- [ ] Regular security updates applied

## Support

For issues or questions:
- Check the logs first
- Review Cloud Run documentation: https://cloud.google.com/run/docs
- Contact support: support@plasticandtactics.com
