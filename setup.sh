#!/bin/bash
echo "======================================================"
echo "  Tarlac Tourism - Inventory Supply Data System"
echo "  Setup Script for Linux/Mac"
echo "======================================================"
echo ""

echo "[1/4] Installing backend dependencies..."
cd backend
npm install || { echo "ERROR: Backend install failed"; exit 1; }

echo ""
echo "[2/4] Copying .env file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo ".env created from example."
else
    echo ".env already exists, skipping."
fi

echo ""
echo "[3/4] Installing frontend dependencies..."
cd ../frontend
npm install || { echo "ERROR: Frontend install failed"; exit 1; }

echo ""
echo "======================================================"
echo "  SETUP COMPLETE!"
echo "======================================================"
echo ""
echo "NEXT STEPS:"
echo "  1. Ensure MongoDB is running (mongod)"
echo "  2. Edit backend/.env if needed"
echo "  3. Terminal 1: cd backend && npm start"
echo "  4. Terminal 2: cd frontend && npm run dev"
echo "  5. Open: http://localhost:3000"
echo "  6. Seed admin: curl -X POST http://localhost:5000/api/auth/seed"
echo ""
