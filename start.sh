#!/bin/bash

# Development startup script for LeaseEngageAI
# Runs both backend (port 3000) and frontend (port 5000) concurrently

# Install root dependencies if needed
if [ -f package.json ]; then
  echo "Installing root dependencies..."
  npm install
fi

# Install backend dependencies
echo "Installing backend dependencies..."
npm --prefix backend install

# Install frontend dependencies
echo "Installing frontend dependencies..."
npm --prefix frontend install

# Run both servers using concurrently
# Backend will run on port 3000 (or PORT env var in production)
# Frontend will run on port 5000 (proxying API requests to backend)
npm run dev
