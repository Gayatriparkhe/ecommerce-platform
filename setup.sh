#!/bin/bash

# Install dependencies for both backend and frontend
echo "Installing backend dependencies..."
cd backend && npm install

echo "Installing frontend dependencies..."
cd ../frontend && npm install

echo "Setup complete! Please configure your .env files before running the application."
