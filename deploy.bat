@echo off
setlocal enabledelayedexpansion

REM Tarlac Tourism Deployment Script for Windows
REM This script automates the deployment process

set PROJECT_NAME=tarlac-tourism
set BACKEND_DIR=backend
set FRONTEND_DIR=frontend

:print_header
echo.
echo ==========================================
echo   Tarlac Tourism Deployment Script
echo ==========================================
echo.
goto :eof

:print_success
echo [SUCCESS] %~1
goto :eof

:print_error
echo [ERROR] %~1
goto :eof

:print_warning
echo [WARNING] %~1
goto :eof

:print_info
echo [INFO] %~1
goto :eof

:check_dependencies
call :print_info "Checking dependencies..."

REM Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    call :print_error "Node.js is not installed"
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
call :print_success "Node.js %NODE_VERSION%"

REM Check npm
where npm >nul 2>&1
if %errorlevel% neq 0 (
    call :print_error "npm is not installed"
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
call :print_success "npm %NPM_VERSION%"

REM Check MongoDB (optional)
where mongod >nul 2>&1
if %errorlevel% equ 0 (
    call :print_success "MongoDB is installed"
) else (
    call :print_warning "MongoDB is not installed locally (using cloud DB is OK)"
)
goto :eof

:setup_backend
call :print_info "Setting up backend..."

cd %BACKEND_DIR%

REM Create .env if it doesn't exist
if not exist .env (
    copy .env.example .env
    call :print_warning "Created .env from .env.example - please update with your settings"
)

REM Install dependencies
call :print_info "Installing backend dependencies..."
call npm install
if %errorlevel% neq 0 (
    call :print_error "Failed to install backend dependencies"
    exit /b 1
)

call :print_success "Backend setup complete"
cd ..
goto :eof

:setup_frontend
call :print_info "Setting up frontend..."

cd %FRONTEND_DIR%

REM Install dependencies
call :print_info "Installing frontend dependencies..."
call npm install
if %errorlevel% neq 0 (
    call :print_error "Failed to install frontend dependencies"
    exit /b 1
)

call :print_success "Frontend setup complete"
cd ..
goto :eof

:build_frontend
call :print_info "Building frontend for production..."

cd %FRONTEND_DIR%
call npm run build
if %errorlevel% neq 0 (
    call :print_error "Frontend build failed"
    exit /b 1
)

if exist dist (
    call :print_success "Frontend built successfully in %FRONTEND_DIR%\dist"
) else (
    call :print_error "Frontend build failed - dist folder not found"
    exit /b 1
)

cd ..
goto :eof

:start_backend
call :print_info "Starting backend server..."

cd %BACKEND_DIR%

REM Check if PM2 is installed
where pm2 >nul 2>&1
if %errorlevel% equ 0 (
    call :print_info "Using PM2 to start backend..."
    call pm2 start ecosystem.config.js --env production
    call pm2 save
    call :print_success "Backend started with PM2"
) else (
    call :print_warning "PM2 not installed - starting with npm"
    call :print_info "Install PM2 for production: npm install -g pm2"
    start "Tarlac Tourism Backend" npm start
)

cd ..
goto :eof

:deploy_docker
call :print_info "Deploying with Docker..."

REM Check if Docker is installed
where docker >nul 2>&1
if %errorlevel% neq 0 (
    call :print_error "Docker is not installed"
    exit /b 1
)

REM Check if docker-compose is installed
where docker-compose >nul 2>&1
if %errorlevel% neq 0 (
    call :print_error "docker-compose is not installed"
    exit /b 1
)

REM Create .env if it doesn't exist
if not exist .env (
    copy .env.docker .env
    call :print_warning "Created .env from .env.docker - please update with your settings"
)

REM Build and start containers
call :print_info "Building and starting Docker containers..."
call docker-compose up -d --build
if %errorlevel% neq 0 (
    call :print_error "Docker deployment failed"
    exit /b 1
)

call :print_success "Docker deployment complete"
call :print_info "Services:"
call :print_info "  - Frontend: http://localhost"
call :print_info "  - Backend: http://localhost:5000"
call :print_info "  - MongoDB: localhost:27017"
goto :eof

:create_admin
call :print_info "Creating admin account..."

REM Wait for backend to be ready
timeout /t 5 /nobreak >nul

REM Try to create admin account
curl -X POST http://localhost:5000/api/auth/seed >nul 2>&1
if %errorlevel% equ 0 (
    call :print_success "Admin account created"
    call :print_info "Email: admin@tarlac.gov.ph"
    call :print_info "Password: Admin@2026"
) else (
    call :print_warning "Could not create admin account - backend may not be ready"
    call :print_info "Try manually: curl -X POST http://localhost:5000/api/auth/seed"
)
goto :eof

:show_help
echo Usage: %~nx0 [OPTION]
echo.
echo Options:
echo   setup       Setup project (install dependencies)
echo   build       Build frontend for production
echo   start       Start backend server
echo   docker      Deploy using Docker
echo   full        Full deployment (setup + build + start)
echo   help        Show this help message
echo.
echo Examples:
echo   %~nx0 setup      # Install all dependencies
echo   %~nx0 build      # Build frontend
echo   %~nx0 docker     # Deploy with Docker
echo   %~nx0 full       # Full deployment
goto :eof

REM Main script
call :print_header

if "%~1"=="" goto :show_help
if "%~1"=="setup" goto :main_setup
if "%~1"=="build" goto :main_build
if "%~1"=="start" goto :main_start
if "%~1"=="docker" goto :main_docker
if "%~1"=="full" goto :main_full
if "%~1"=="help" goto :show_help
if "%~1"=="--help" goto :show_help
if "%~1"=="-h" goto :show_help

call :print_error "Unknown option: %~1"
echo.
goto :show_help

:main_setup
call :check_dependencies
call :setup_backend
call :setup_frontend
call :print_success "Setup complete!"
goto :eof

:main_build
call :build_frontend
goto :eof

:main_start
call :start_backend
call :create_admin
goto :eof

:main_docker
call :deploy_docker
call :create_admin
goto :eof

:main_full
call :check_dependencies
call :setup_backend
call :setup_frontend
call :build_frontend
call :start_backend
call :create_admin
call :print_success "Full deployment complete!"
call :print_info "Frontend: http://localhost:3000 (dev) or http://localhost (production)"
call :print_info "Backend: http://localhost:5000"
goto :eof
