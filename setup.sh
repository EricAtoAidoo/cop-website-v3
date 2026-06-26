#!/bin/bash
# ================================================================
#  The Church of Pentecost – Mankessim Area, Estate District
#  Full-Stack Setup Script
#  Run: bash setup.sh
# ================================================================

set -e

RED='\033[0;31m'
GOLD='\033[0;33m'
GREEN='\033[0;32m'
NC='\033[0m'

echo -e "${RED}🔥 The Church of Pentecost – Mankessim Area, Estate District${NC}"
echo -e "${GOLD}   Full-Stack Website Setup${NC}"
echo ""

# ── 1. Check prerequisites ─────────────────────────────────
echo -e "${GOLD}[1/6] Checking prerequisites…${NC}"
command -v node >/dev/null 2>&1 || { echo "❌ Node.js not found. Install from https://nodejs.org"; exit 1; }
command -v npm  >/dev/null 2>&1 || { echo "❌ npm not found."; exit 1; }
command -v psql >/dev/null 2>&1 || { echo "❌ PostgreSQL not found. Install from https://postgresql.org"; exit 1; }
echo "✅ Node $(node -v) | npm $(npm -v)"

# ── 2. PostgreSQL setup ────────────────────────────────────
echo -e "${GOLD}[2/6] Setting up PostgreSQL database…${NC}"
read -p "  PostgreSQL username [postgres]: " DB_USER
DB_USER=${DB_USER:-postgres}
read -s -p "  PostgreSQL password: " DB_PASS
echo ""
read -p "  Database name [cop_estate]: " DB_NAME
DB_NAME=${DB_NAME:-cop_estate}
read -p "  DB host [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}
read -p "  DB port [5432]: " DB_PORT
DB_PORT=${DB_PORT:-5432}

# Create database
PGPASSWORD="$DB_PASS" createdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME" 2>/dev/null && echo "✅ Database '$DB_NAME' created" || echo "⚠️  Database may already exist, continuing…"

# Run schema
PGPASSWORD="$DB_PASS" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f cop-backend/schema.sql
echo "✅ Schema applied"

# ── 3. Backend .env ────────────────────────────────────────
echo -e "${GOLD}[3/6] Configuring backend environment…${NC}"
read -p "  JWT secret (leave blank to auto-generate): " JWT_SECRET
if [ -z "$JWT_SECRET" ]; then
  JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
fi
read -p "  Frontend URL [http://localhost:3000]: " CLIENT_URL
CLIENT_URL=${CLIENT_URL:-http://localhost:3000}

cat > cop-backend/.env << EOF
PORT=5000
NODE_ENV=development
DB_HOST=${DB_HOST}
DB_PORT=${DB_PORT}
DB_NAME=${DB_NAME}
DB_USER=${DB_USER}
DB_PASSWORD=${DB_PASS}
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRES=7d
UPLOADS_DIR=./uploads
CLIENT_URL=${CLIENT_URL}
EOF
echo "✅ Backend .env created"

# ── 4. Backend dependencies ────────────────────────────────
echo -e "${GOLD}[4/6] Installing backend dependencies…${NC}"
cd cop-backend
npm install
cd ..
echo "✅ Backend dependencies installed"

# ── 5. Create initial superadmin ──────────────────────────
echo -e "${GOLD}[5/6] Creating superadmin account…${NC}"
read -p "  Admin full name: " ADMIN_NAME
read -p "  Admin email: " ADMIN_EMAIL
read -s -p "  Admin password: " ADMIN_PASS
echo ""

HASH=$(node -e "const b=require('bcryptjs');console.log(b.hashSync('${ADMIN_PASS}',12))")
PGPASSWORD="$DB_PASS" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
  -c "INSERT INTO users (full_name, email, password, role) VALUES ('${ADMIN_NAME}', '${ADMIN_EMAIL}', '${HASH}', 'superadmin') ON CONFLICT (email) DO UPDATE SET role='superadmin';"
echo "✅ Superadmin created: $ADMIN_EMAIL"

# ── 6. Frontend setup ──────────────────────────────────────
echo -e "${GOLD}[6/6] Setting up frontend…${NC}"
read -p "  API URL [http://localhost:5000/api]: " API_URL
API_URL=${API_URL:-http://localhost:5000/api}
echo "REACT_APP_API_URL=${API_URL}" > cop-frontend/.env
cd cop-frontend
npm install
cd ..
echo "✅ Frontend configured"

# ── Done ───────────────────────────────────────────────────
echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   🔥 Setup Complete! Here's how to start:            ║${NC}"
echo -e "${GREEN}╠══════════════════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║                                                       ║${NC}"
echo -e "${GREEN}║  Terminal 1 — Backend:                               ║${NC}"
echo -e "${GREEN}║    cd cop-backend && npm start                        ║${NC}"
echo -e "${GREEN}║    → http://localhost:5000                            ║${NC}"
echo -e "${GREEN}║                                                       ║${NC}"
echo -e "${GREEN}║  Terminal 2 — Frontend:                              ║${NC}"
echo -e "${GREEN}║    cd cop-frontend && npm start                       ║${NC}"
echo -e "${GREEN}║    → http://localhost:3000                            ║${NC}"
echo -e "${GREEN}║                                                       ║${NC}"
echo -e "${GREEN}║  Admin login:  $ADMIN_EMAIL                          ║${NC}"
echo -e "${GREEN}║                                                       ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════╝${NC}"
