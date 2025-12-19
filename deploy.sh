#!/bin/bash
# Deployment script for Plastic and Tactics to Google Cloud Run

set -e

# Configuration
PROJECT_ID="your-gcp-project-id"
REGION="europe-west2"
SERVICE_NAME="plastic-and-tactics"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

echo "🚀 Deploying Plastic and Tactics to Google Cloud Run"
echo "=================================================="

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Error: gcloud CLI is not installed"
    echo "Please install it from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Set the project
echo "📋 Setting GCP project to: ${PROJECT_ID}"
gcloud config set project ${PROJECT_ID}

# Enable required APIs
echo "🔧 Enabling required Google Cloud APIs..."
gcloud services enable \
    cloudbuild.googleapis.com \
    run.googleapis.com \
    containerregistry.googleapis.com \
    secretmanager.googleapis.com

# Build the Docker image using Cloud Build
echo "🏗️  Building Docker image..."
gcloud builds submit --tag ${IMAGE_NAME}:latest --timeout=20m

# Update the cloud-run.yaml with the correct image
sed -i "s|gcr.io/PROJECT_ID/plastic-and-tactics:latest|${IMAGE_NAME}:latest|g" cloud-run.yaml

# Deploy to Cloud Run
echo "☁️  Deploying to Cloud Run..."
gcloud run services replace cloud-run.yaml --region=${REGION}

# Get the service URL
SERVICE_URL=$(gcloud run services describe ${SERVICE_NAME} --region=${REGION} --format='value(status.url)')

echo ""
echo "✅ Deployment completed successfully!"
echo "=================================================="
echo "🌐 Service URL: ${SERVICE_URL}"
echo ""
echo "📝 Next steps:"
echo "1. Set up environment secrets in Google Secret Manager"
echo "2. Configure custom domain (if needed)"
echo "3. Set up monitoring and logging"
echo "4. Configure Cloud CDN (optional)"
echo ""
echo "To view logs:"
echo "  gcloud run services logs read ${SERVICE_NAME} --region=${REGION}"
echo ""
echo "To update service:"
echo "  ./deploy.sh"
