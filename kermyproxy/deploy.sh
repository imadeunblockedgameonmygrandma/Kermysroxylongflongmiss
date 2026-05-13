#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
#  🐸 KermyProxy - One-Click Deploy Script
#  "It's not easy being anonymous. But deployment should be."
# ═══════════════════════════════════════════════════════════════

set -e

GREEN='\033[0;32m'
BRIGHT_GREEN='\033[1;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

FROG="🐸"

echo ""
echo -e "${BRIGHT_GREEN}${FROG}  KermyProxy - Setup${NC}"
echo -e "${GREEN}   Hop through the web anonymously${NC}"
echo "═══════════════════════════════════════"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo -e "${RED}✗ Node.js not found. Please install Node.js 18+ from https://nodejs.org${NC}"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo -e "${RED}✗ Node.js 18+ required. Found: $(node -v)${NC}"
  exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v) found${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
  echo -e "${RED}✗ npm not found.${NC}"
  exit 1
fi
echo -e "${GREEN}✓ npm $(npm -v) found${NC}"

echo ""
echo -e "${CYAN}${FROG} Installing backend dependencies...${NC}"
cd backend
npm install --silent
echo -e "${GREEN}✓ Backend dependencies installed${NC}"
cd ..

echo ""
echo -e "${CYAN}${FROG} Installing frontend dependencies...${NC}"
cd frontend
npm install --silent
echo -e "${GREEN}✓ Frontend dependencies installed${NC}"
cd ..

# Generate favicon (SVG → base64 embedded)
echo ""
echo -e "${CYAN}${FROG} Generating frog favicon...${NC}"
cat > frontend/public/kermy.ico << 'FAVICON_EOF'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="20" fill="#0a1a0a"/>
  <text y=".9em" font-size="85">🐸</text>
</svg>
FAVICON_EOF
echo -e "${GREEN}✓ Favicon created${NC}"

# Create .env files
echo ""
echo -e "${CYAN}${FROG} Creating environment config...${NC}"

cat > backend/.env << 'ENV_EOF'
PORT=3001
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
ENV_EOF

cat > frontend/.env << 'ENV_EOF'
REACT_APP_BACKEND_URL=http://localhost:3001
PORT=3000
ENV_EOF
echo -e "${GREEN}✓ Environment files created${NC}"

echo ""
echo "═══════════════════════════════════════"
echo -e "${BRIGHT_GREEN}${FROG}  KermyProxy is ready to hop!${NC}"
echo "═══════════════════════════════════════"
echo ""
echo -e "  Start backend:  ${CYAN}cd backend && npm start${NC}"
echo -e "  Start frontend: ${CYAN}cd frontend && npm start${NC}"
echo ""
echo -e "  Or run both at once:"
echo -e "  ${CYAN}npm run dev${NC}  (from this directory)"
echo ""
echo -e "  ${YELLOW}Frontend:  http://localhost:3000${NC}"
echo -e "  ${YELLOW}Backend:   http://localhost:3001${NC}"
echo -e "  ${YELLOW}Health:    http://localhost:3001/api/health${NC}"
echo ""
echo -e "  ${GREEN}Ribbit. You're anonymous now. 🐸${NC}"
echo ""

# Create root package.json for concurrent dev
cat > package.json << 'PKG_EOF'
{
  "name": "kermyproxy",
  "version": "1.0.0",
  "description": "🐸 Hop through the web anonymously",
  "scripts": {
    "dev": "npx concurrently \"cd backend && npm start\" \"cd frontend && npm start\"",
    "build": "cd frontend && npm run build",
    "start:backend": "cd backend && npm start",
    "start:frontend": "cd frontend && npm start",
    "install:all": "cd backend && npm install && cd ../frontend && npm install"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
PKG_EOF

npm install --silent 2>/dev/null || true
echo -e "${GREEN}✓ Root package.json created (run 'npm run dev' to start both servers)${NC}"
echo ""
