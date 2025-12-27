#!/bin/bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export NODE_ENV=production
export PORT=5000

echo "🚀 Starting LeaseEngageAI in production mode..."
echo "Backend will serve built frontend on port ${PORT}"

cd "$SCRIPT_DIR/backend" && node index.js
