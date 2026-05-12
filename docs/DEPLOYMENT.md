# FlowSight Deployment Guide

This guide covers various deployment scenarios for FlowSight.

## Table of Contents

1. [Local Development](#local-development)
2. [Docker Compose](#docker-compose)
3. [Kubernetes](#kubernetes)
4. [Cloud Providers](#cloud-providers)
5. [Production Checklist](#production-checklist)

## Local Development

### Prerequisites

- Python 3.11+
- Node.js 20+
- Redis (optional)
- Kafka (optional)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
export REDIS_HOST=localhost
export KAFKA_BOOTSTRAP_SERVERS=localhost:9092

# Run development server
uvicorn main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Set environment variables
echo "VITE_API_URL=http://localhost:8000" > .env.local

# Run development server
npm run dev
```

### Using Make

```bash
# Install all dependencies
make install

# Run both backend and frontend
make dev
```

## Docker Compose

### Quick Start

```bash
# Clone repository
git clone <repo-url>
cd FlowSight

# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### Service URLs

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001 (admin/admin)

### Customization

Create `docker-compose.override.yml`:

```yaml
version: '3.8'

services:
  backend:
    environment:
      - DEBUG=true
      - LOG_LEVEL=DEBUG
    ports:
      - "8001:8000"  # Use different port

  frontend:
    environment:
      - VITE_API_URL=http://localhost:8001
```

### Stopping Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Stop and remove images
docker-compose down --rmi all
```

## Kubernetes

### Prerequisites

- Kubernetes cluster (1.20+)
- kubectl configured
- Container registry access

### Building Images

```bash
# Build backend image
docker build -t flowsight/backend:v1.0.0 ./backend

# Build frontend image
docker build -t flowsight/frontend:v1.0.0 ./frontend

# Push to registry
docker push flowsight/backend:v1.0.0
docker push flowsight/frontend:v1.0.0
```

### Deploy with kubectl

```bash
# Create namespace
kubectl create namespace flowsight

# Apply base configuration
kubectl apply -k k8s/base

# Check deployment
kubectl get all -n flowsight

# View logs
kubectl logs -f deployment/flowsight-backend -n flowsight
```

### Deploy with Kustomize

```bash
# Development environment
kubectl apply -k k8s/overlays/dev

# Production environment
kubectl apply -k k8s/overlays/prod
```

### Ingress Configuration

If using NGINX Ingress Controller:

```bash
# Install NGINX Ingress Controller
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/cloud/deploy.yaml

# Apply FlowSight ingress
kubectl apply -f k8s/base/ingress.yaml

# Get ingress IP
kubectl get ingress -n flowsight
```

### Scaling

```bash
# Scale backend
kubectl scale deployment/flowsight-backend --replicas=5 -n flowsight

# Scale frontend
kubectl scale deployment/flowsight-frontend --replicas=3 -n flowsight

# Autoscaling
kubectl autoscale deployment/flowsight-backend \
  --cpu-percent=70 \
  --min=3 \
  --max=10 \
  -n flowsight
```

### Monitoring

```bash
# Check pod status
kubectl get pods -n flowsight -w

# View logs
kubectl logs -f deployment/flowsight-backend -n flowsight

# Execute commands in pod
kubectl exec -it deployment/flowsight-backend -n flowsight -- bash

# Port forward for local access
kubectl port-forward svc/flowsight-frontend 3000:80 -n flowsight
```

### Updating Deployment

```bash
# Update backend image
kubectl set image deployment/flowsight-backend \
  backend=flowsight/backend:v1.1.0 \
  -n flowsight

# Rollback if needed
kubectl rollout undo deployment/flowsight-backend -n flowsight

# Check rollout status
kubectl rollout status deployment/flowsight-backend -n flowsight
```

## Cloud Providers

### AWS EKS

```bash
# Create EKS cluster
eksctl create cluster \
  --name flowsight \
  --region us-west-2 \
  --nodegroup-name standard-workers \
  --node-type t3.medium \
  --nodes 3 \
  --nodes-min 1 \
  --nodes-max 4

# Configure kubectl
aws eks update-kubeconfig --region us-west-2 --name flowsight

# Deploy application
kubectl apply -k k8s/overlays/prod
```

### Google GKE

```bash
# Create GKE cluster
gcloud container clusters create flowsight \
  --zone us-central1-a \
  --num-nodes 3 \
  --machine-type n1-standard-2 \
  --enable-autoscaling \
  --min-nodes 1 \
  --max-nodes 5

# Get credentials
gcloud container clusters get-credentials flowsight --zone us-central1-a

# Deploy application
kubectl apply -k k8s/overlays/prod
```

### Azure AKS

```bash
# Create resource group
az group create --name flowsight-rg --location eastus

# Create AKS cluster
az aks create \
  --resource-group flowsight-rg \
  --name flowsight \
  --node-count 3 \
  --enable-addons monitoring \
  --generate-ssh-keys

# Get credentials
az aks get-credentials --resource-group flowsight-rg --name flowsight

# Deploy application
kubectl apply -k k8s/overlays/prod
```

## Production Checklist

### Security

- [ ] Enable HTTPS/TLS
- [ ] Configure authentication/authorization
- [ ] Set up secrets management (Vault, AWS Secrets Manager)
- [ ] Enable network policies
- [ ] Configure RBAC in Kubernetes
- [ ] Set up firewall rules
- [ ] Enable security scanning in CI/CD
- [ ] Configure CORS properly
- [ ] Implement rate limiting
- [ ] Enable audit logging

### High Availability

- [ ] Run multiple replicas (3+ for backend)
- [ ] Configure health checks
- [ ] Set up pod disruption budgets
- [ ] Configure horizontal pod autoscaling
- [ ] Use persistent volumes for stateful services
- [ ] Configure Redis in cluster mode
- [ ] Set Kafka replication factor > 1
- [ ] Configure multi-zone deployment

### Monitoring & Observability

- [ ] Configure Prometheus
- [ ] Set up Grafana dashboards
- [ ] Configure alerting rules
- [ ] Set up log aggregation (ELK, Loki)
- [ ] Configure distributed tracing (Jaeger, Zipkin)
- [ ] Set up uptime monitoring
- [ ] Configure error tracking (Sentry)
- [ ] Enable APM (Application Performance Monitoring)

### Performance

- [ ] Configure resource requests and limits
- [ ] Enable horizontal pod autoscaling
- [ ] Configure caching strategy
- [ ] Set up CDN for frontend
- [ ] Enable compression
- [ ] Optimize database queries
- [ ] Configure connection pooling
- [ ] Enable GPU for inference (if available)

### Backup & Recovery

- [ ] Configure database backups
- [ ] Set up disaster recovery plan
- [ ] Document recovery procedures
- [ ] Test backup restoration
- [ ] Configure volume snapshots
- [ ] Set up cross-region replication

### CI/CD

- [ ] Configure GitHub Actions (or other CI/CD)
- [ ] Set up automated testing
- [ ] Configure image scanning
- [ ] Set up staging environment
- [ ] Configure blue-green or canary deployments
- [ ] Set up rollback procedures
- [ ] Document deployment process

### Documentation

- [ ] Update README with production URLs
- [ ] Document architecture decisions
- [ ] Create runbooks for common issues
- [ ] Document API endpoints
- [ ] Create user guides
- [ ] Document monitoring and alerting

## Troubleshooting

### Common Issues

#### Backend Not Starting

```bash
# Check logs
kubectl logs deployment/flowsight-backend -n flowsight

# Check environment variables
kubectl describe pod <pod-name> -n flowsight

# Check connectivity to dependencies
kubectl exec -it <pod-name> -n flowsight -- curl redis:6379
```

#### Frontend Not Loading

```bash
# Check nginx configuration
kubectl exec -it <frontend-pod> -n flowsight -- cat /etc/nginx/conf.d/default.conf

# Check API connectivity
kubectl exec -it <frontend-pod> -n flowsight -- curl backend:8000/health
```

#### Kafka Connection Issues

```bash
# Check Kafka status
kubectl exec -it <kafka-pod> -n flowsight -- kafka-topics --list --bootstrap-server localhost:9092

# Check Zookeeper
kubectl exec -it <zookeeper-pod> -n flowsight -- zkCli.sh ls /brokers/ids
```

### Performance Issues

```bash
# Check resource usage
kubectl top pods -n flowsight
kubectl top nodes

# Check HPA status
kubectl get hpa -n flowsight

# Check for throttling
kubectl describe pod <pod-name> -n flowsight | grep -i throttl
```

## Support

For issues and questions:
- Check the [troubleshooting guide](TROUBLESHOOTING.md)
- Open an issue on GitHub
- Check existing documentation
