#!/bin/bash

# Tarlac Tourism Deployment Script
# This script automates the deployment process

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="tarlac-tourism"
BACKEND_DIR="backend"
FRONTEND_DIR="frontend"

# Functions
print_header() {
    echo -e "${BLUE}"
    echo "=========================================="
    echo "  Tarlac Tourism Deployment Script"
    echo "=========================================="
    echo -e "${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

check_dependencies() {
    print_info "Checking dependencies..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed"
        exit 1
    fi
    print_success "Node.js $(node --version)"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed"
        exit 1
    fi
    print_success "npm $(npm --version)"
    
    # Check MongoDB (optional)
    if command -v mongod &> /dev/null; then
        print_success "MongoDB is installed"
    else
        print_warning "MongoDB is not installed locally (using cloud DB is OK)"
    fi
}

setup_backend() {
    print_info "Setting up backend..."
    
    cd $BACKEND_DIR
    
    # Create .env if it doesn't exist
    if [ ! -f .env ]; then
        cp .env.example .env
        print_warning "Created .env from .env.example - please update with your settings"
    fi
    
    # Install dependencies
    print_info "Installing backend dependencies..."
    npm install
    
    print_success "Backend setup complete"
    cd ..
}

setup_frontend() {
    print_info "Setting up frontend..."
    
    cd $FRONTEND_DIR
    
    # Install dependencies
    print_info "Installing frontend dependencies..."
    npm install
    
    print_success "Frontend setup complete"
    cd ..
}

build_frontend() {
    print_info "Building frontend for production..."
    
    cd $FRONTEND_DIR
    npm run build
    
    if [ -d "dist" ]; then
        print_success "Frontend built successfully in $FRONTEND_DIR/dist"
    else
        print_error "Frontend build failed"
        exit 1
    fi
    
    cd ..
}

start_backend() {
    print_info "Starting backend server..."
    
    cd $BACKEND_DIR
    
    # Check if PM2 is installed
    if command -v pm2 &> /dev/null; then
        print_info "Using PM2 to start backend..."
        pm2 start ecosystem.config.js --env production
        pm2 save
        print_success "Backend started with PM2"
    else
        print_warning "PM2 not installed - starting with npm"
        print_info "Install PM2 for production: npm install -g pm2"
        npm start &
    fi
    
    cd ..
}

deploy_docker() {
    print_info "Deploying with Docker..."
    
    # Check if Docker is installed
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed"
        exit 1
    fi
    
    # Check if docker-compose is installed
    if ! command -v docker-compose &> /dev/null; then
        print_error "docker-compose is not installed"
        exit 1
    fi
    
    # Create .env if it doesn't exist
    if [ ! -f .env ]; then
        cp .env.docker .env
        print_warning "Created .env from .env.docker - please update with your settings"
    fi
    
    # Build and start containers
    print_info "Building and starting Docker containers..."
    docker-compose up -d --build
    
    print_success "Docker deployment complete"
    print_info "Services:"
    print_info "  - Frontend: http://localhost"
    print_info "  - Backend: http://localhost:5000"
    print_info "  - MongoDB: localhost:27017"
}

create_admin() {
    print_info "Creating admin account..."
    
    # Wait for backend to be ready
    sleep 5
    
    # Try to create admin account
    if curl -X POST http://localhost:5000/api/auth/seed &> /dev/null; then
        print_success "Admin account created"
        print_info "Email: admin@tarlac.gov.ph"
        print_info "Password: Admin@2026"
    else
        print_warning "Could not create admin account - backend may not be ready"
        print_info "Try manually: curl -X POST http://localhost:5000/api/auth/seed"
    fi
}

show_help() {
    echo "Usage: $0 [OPTION]"
    echo ""
    echo "Options:"
    echo "  setup       Setup project (install dependencies)"
    echo "  build       Build frontend for production"
    echo "  start       Start backend server"
    echo "  docker      Deploy using Docker"
    echo "  full        Full deployment (setup + build + start)"
    echo "  help        Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 setup      # Install all dependencies"
    echo "  $0 build      # Build frontend"
    echo "  $0 docker     # Deploy with Docker"
    echo "  $0 full       # Full deployment"
}

# Main script
print_header

case "$1" in
    setup)
        check_dependencies
        setup_backend
        setup_frontend
        print_success "Setup complete!"
        ;;
    build)
        build_frontend
        ;;
    start)
        start_backend
        create_admin
        ;;
    docker)
        deploy_docker
        create_admin
        ;;
    full)
        check_dependencies
        setup_backend
        setup_frontend
        build_frontend
        start_backend
        create_admin
        print_success "Full deployment complete!"
        print_info "Frontend: http://localhost:3000 (dev) or http://localhost (production)"
        print_info "Backend: http://localhost:5000"
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        print_error "Unknown option: $1"
        echo ""
        show_help
        exit 1
        ;;
esac
