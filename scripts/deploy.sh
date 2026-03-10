#!/bin/bash

# CyberRakshak Deployment Script

set -e

echo "🚀 Starting CyberRakshak deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."

    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi

    print_status "Prerequisites check passed."
}

# Build and start services
deploy_services() {
    print_status "Building and starting services..."

    # Build AI service
    print_status "Building AI service..."
    cd ai-service
    docker build -t cyberrakshak/ai-service:latest .
    cd ..

    # Build backend
    print_status "Building backend..."
    docker build -f docker/backend.Dockerfile -t cyberrakshak/backend:latest ./backend

    # Build frontend
    print_status "Building frontend..."
    docker build -f docker/frontend.Dockerfile -t cyberrakshak/frontend:latest ./frontend

    # Start all services
    print_status "Starting all services with Docker Compose..."
    docker-compose -f docker-compose.yml up -d

    print_status "Waiting for services to be healthy..."
    sleep 30

    # Check service health
    check_services_health
}

# Check if services are healthy
check_services_health() {
    print_status "Checking service health..."

    # Check MongoDB
    if docker-compose -f docker-compose.yml exec -T mongodb mongo --eval "db.adminCommand('ping')" &> /dev/null; then
        print_status "MongoDB is healthy"
    else
        print_error "MongoDB is not healthy"
    fi

    # Check Redis
    if docker-compose -f docker-compose.yml exec -T redis redis-cli ping | grep -q PONG; then
        print_status "Redis is healthy"
    else
        print_error "Redis is not healthy"
    fi

    # Check AI service
    if curl -f http://localhost:8000/health &> /dev/null; then
        print_status "AI service is healthy"
    else
        print_error "AI service is not healthy"
    fi

    # Check backend
    if curl -f http://localhost:5003/health &> /dev/null; then
        print_status "Backend is healthy"
    else
        print_error "Backend is not healthy"
    fi

    # Check frontend
    if curl -f http://localhost:3000 &> /dev/null; then
        print_status "Frontend is healthy"
    else
        print_error "Frontend is not healthy"
    fi
}

# Initialize database
init_database() {
    print_status "Initializing database..."

    # Wait for MongoDB to be ready
    sleep 10

    # Create indexes and initial data
    docker-compose -f docker-compose.yml exec -T mongodb mongo cyberrakshak --eval "
        db.createCollection('reports');
        db.createCollection('threats');
        db.createCollection('alerts');
        db.createCollection('users');

        // Create indexes
        db.reports.createIndex({ 'location.coordinates': '2dsphere' });
        db.reports.createIndex({ type: 1, status: 1 });
        db.reports.createIndex({ createdAt: -1 });
        db.threats.createIndex({ 'location.coordinates': '2dsphere' });
        db.threats.createIndex({ type: 1, status: 1 });
        db.alerts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

        print('Database initialized successfully');
    "
}

# Main deployment function
main() {
    echo "🛡️  CyberRakshak - India's Community-Powered Cyber Defense Network"
    echo "================================================================"

    check_prerequisites
    deploy_services
    init_database

    echo ""
    print_status "🎉 Deployment completed successfully!"
    echo ""
    echo "Services available at:"
    echo "  • Frontend: http://localhost:3000"
    echo "  • Backend API: http://localhost:5003"
    echo "  • AI Service: http://localhost:8000"
    echo "  • MongoDB: localhost:27017"
    echo "  • Redis: localhost:6379"
    echo ""
    echo "To view logs: docker-compose -f docker-compose.yml logs -f"
    echo "To stop services: docker-compose -f docker-compose.yml down"
}

# Run main function
main "$@"