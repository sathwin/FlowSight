.PHONY: help build up down logs clean install dev test backend-dev frontend-dev k8s-deploy k8s-delete

# Colors for terminal output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[0;33m
NC := \033[0m # No Color

help: ## Show this help message
	@echo "$(BLUE)FlowSight - Available Commands$(NC)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}'

# Docker Compose Commands
build: ## Build all Docker images
	@echo "$(BLUE)Building Docker images...$(NC)"
	docker-compose build

up: ## Start all services
	@echo "$(BLUE)Starting FlowSight services...$(NC)"
	docker-compose up -d
	@echo "$(GREEN)✓ Services started$(NC)"
	@echo "Frontend: http://localhost:3000"
	@echo "Backend API: http://localhost:8000"
	@echo "API Docs: http://localhost:8000/docs"
	@echo "Prometheus: http://localhost:9090"
	@echo "Grafana: http://localhost:3001 (admin/admin)"

down: ## Stop all services
	@echo "$(YELLOW)Stopping FlowSight services...$(NC)"
	docker-compose down

logs: ## View logs from all services
	docker-compose logs -f

logs-backend: ## View backend logs
	docker-compose logs -f backend

logs-frontend: ## View frontend logs
	docker-compose logs -f frontend

clean: ## Remove all containers, volumes, and images
	@echo "$(YELLOW)Cleaning up Docker resources...$(NC)"
	docker-compose down -v --rmi all
	@echo "$(GREEN)✓ Cleanup complete$(NC)"

restart: down up ## Restart all services

# Development Commands
install: ## Install dependencies for local development
	@echo "$(BLUE)Installing backend dependencies...$(NC)"
	cd backend && pip install -r requirements.txt
	@echo "$(BLUE)Installing frontend dependencies...$(NC)"
	cd frontend && npm install
	@echo "$(GREEN)✓ Dependencies installed$(NC)"

backend-dev: ## Run backend in development mode
	@echo "$(BLUE)Starting backend development server...$(NC)"
	cd backend && uvicorn main:app --reload --host 0.0.0.0 --port 8000

frontend-dev: ## Run frontend in development mode
	@echo "$(BLUE)Starting frontend development server...$(NC)"
	cd frontend && npm run dev

dev: ## Run both backend and frontend in development mode
	@echo "$(BLUE)Starting development environment...$(NC)"
	@make -j2 backend-dev frontend-dev

# Testing Commands
test: ## Run all tests
	@echo "$(BLUE)Running tests...$(NC)"
	@make test-backend
	@make test-frontend

test-backend: ## Run backend tests
	@echo "$(BLUE)Running backend tests...$(NC)"
	cd backend && pytest --cov=. --cov-report=term --cov-report=html

test-frontend: ## Run frontend tests
	@echo "$(BLUE)Running frontend tests...$(NC)"
	cd frontend && npm test

lint: ## Run linters
	@echo "$(BLUE)Running linters...$(NC)"
	cd backend && flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
	cd frontend && npm run lint

# Kubernetes Commands
k8s-deploy: ## Deploy to Kubernetes
	@echo "$(BLUE)Deploying to Kubernetes...$(NC)"
	kubectl apply -k k8s/base
	@echo "$(GREEN)✓ Deployed to Kubernetes$(NC)"
	@echo "Check status with: kubectl get pods -n flowsight"

k8s-delete: ## Delete Kubernetes resources
	@echo "$(YELLOW)Deleting Kubernetes resources...$(NC)"
	kubectl delete -k k8s/base

k8s-status: ## Check Kubernetes deployment status
	@echo "$(BLUE)Checking deployment status...$(NC)"
	kubectl get all -n flowsight

k8s-logs: ## View Kubernetes pod logs
	@echo "$(BLUE)Viewing pod logs...$(NC)"
	kubectl logs -f deployment/flowsight-backend -n flowsight

# Data Commands
seed-data: ## Generate sample data
	@echo "$(BLUE)Generating sample data...$(NC)"
	cd ml && python generate_sample_data.py

# Monitoring Commands
metrics: ## Open Prometheus metrics
	@open http://localhost:9090 || xdg-open http://localhost:9090 || echo "Open http://localhost:9090"

grafana: ## Open Grafana dashboard
	@open http://localhost:3001 || xdg-open http://localhost:3001 || echo "Open http://localhost:3001 (admin/admin)"

dashboard: ## Open FlowSight dashboard
	@open http://localhost:3000 || xdg-open http://localhost:3000 || echo "Open http://localhost:3000"

# Kafka Commands
kafka-topics: ## List Kafka topics
	docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092

kafka-consume: ## Consume Kafka events
	docker-compose exec kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic flowsight.events --from-beginning

# Database Commands
redis-cli: ## Connect to Redis CLI
	docker-compose exec redis redis-cli

# Utility Commands
ps: ## Show running containers
	docker-compose ps

stats: ## Show container stats
	docker stats

shell-backend: ## Open shell in backend container
	docker-compose exec backend bash

shell-frontend: ## Open shell in frontend container
	docker-compose exec frontend sh

health: ## Check service health
	@echo "$(BLUE)Checking service health...$(NC)"
	@curl -s http://localhost:8000/health | jq . || echo "Backend not responding"

# Production Commands
build-prod: ## Build production images
	@echo "$(BLUE)Building production images...$(NC)"
	docker build -t flowsight/backend:latest ./backend
	docker build -t flowsight/frontend:latest ./frontend
	@echo "$(GREEN)✓ Production images built$(NC)"

push-images: ## Push images to registry
	@echo "$(BLUE)Pushing images to registry...$(NC)"
	docker push flowsight/backend:latest
	docker push flowsight/frontend:latest
	@echo "$(GREEN)✓ Images pushed$(NC)"

# Documentation
docs: ## Generate documentation
	@echo "$(BLUE)Generating documentation...$(NC)"
	cd backend && pdoc --html --output-dir docs .
	@echo "$(GREEN)✓ Documentation generated$(NC)"

# Default target
.DEFAULT_GOAL := help
