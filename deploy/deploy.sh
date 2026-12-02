#!/bin/bash

##############################################################################
# DEPLOY www.santamena.cl (React raíz + FastAPI)
# Servidor Ubuntu con Nginx y múltiples aplicaciones coexistiendo
##############################################################################

set -e
set -o pipefail

START_TIME=$(date +%s)

RED="\033[0;31m"
GREEN="\033[0;32m"
YELLOW="\033[1;33m"
BLUE="\033[0;34m"
CYAN="\033[0;36m"
NC="\033[0m"

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT_NAME="www.santamena.cl"
BACKEND_DIR="$PROJECT_DIR/backend"
ROOT_DIST_DIR="$PROJECT_DIR/dist"
DEPLOY_DIR="$PROJECT_DIR/deploy"
LOG_DIR="$PROJECT_DIR/logs"
BACKUP_DIR="$PROJECT_DIR/backup"

SERVICE_NAME="www-santamena"
NGINX_ROOT="/var/www/html/$PROJECT_NAME"
NGINX_SITE="/etc/nginx/sites-available/$PROJECT_NAME"
NGINX_ENABLED="/etc/nginx/sites-enabled/$PROJECT_NAME"

mkdir -p "$DEPLOY_DIR" "$LOG_DIR" "$BACKUP_DIR"

DATE=$(date +"%Y-%m-%d_%H-%M-%S")
LOG_FILE="$LOG_DIR/deploy-$DATE.log"
exec > >(tee -a "$LOG_FILE") 2>&1

echo ""
echo -e "${CYAN}====================================================${NC}"
echo -e "${GREEN}          DEPLOY $PROJECT_NAME${NC}"
echo -e "${CYAN}====================================================${NC}"
echo -e "${BLUE}Repositorio:${NC} $PROJECT_DIR"
echo -e "${BLUE}Usuario:${NC} $(whoami)"
echo -e "${BLUE}Fecha:${NC} $(date)"

############################################
# 1. BACKEND (FastAPI + venv)
############################################

echo ""
echo -e "${YELLOW}>> Configurando Backend FastAPI...${NC}"
cd "$BACKEND_DIR"

ACTIVE_VENV="$BACKEND_DIR/venv"
if ! "$ACTIVE_VENV/bin/python" -c "import sys; sys.exit(0)" 2>/dev/null || [ ! -x "$ACTIVE_VENV/bin/uvicorn" ]; then
    echo "Creando entorno virtual en $ACTIVE_VENV..."
    rm -rf "$ACTIVE_VENV" "$BACKEND_DIR/.venv" 2>/dev/null || true
    python3 -m venv "$ACTIVE_VENV"
fi

rm -rf "$BACKEND_DIR/.venv" 2>/dev/null || true
ln -sfn "$ACTIVE_VENV" "$BACKEND_DIR/.venv" || true

source "$ACTIVE_VENV/bin/activate"
pip install --upgrade pip
pip install -r requirements.txt
pip install "uvicorn[standard]"

echo "Validando importación de FastAPI main:app..."
PYTHONPATH="$BACKEND_DIR" "$ACTIVE_VENV/bin/python" -c "import main; print('main:app importado exitosamente')"
deactivate

chmod -R a+rX "$ACTIVE_VENV" 2>/dev/null || true
chmod +x "$ACTIVE_VENV/bin/"* 2>/dev/null || true
sudo chown -R www-data:www-data "$BACKEND_DIR" 2>/dev/null || true

############################################
# 2. PUERTO Y SERVICIO SYSTEMD
############################################

echo ""
echo -e "${YELLOW}>> Configurando servicio systemd ($SERVICE_NAME)...${NC}"

SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"
BACKEND_PORT=""

if [ -f "$SERVICE_FILE" ]; then
    BACKEND_PORT=$(grep -oE -- "--port[[:space:]]+[0-9]+" "$SERVICE_FILE" | awk '{print $2}' | head -n1 || true)
fi

if [ -z "$BACKEND_PORT" ]; then
    for CANDIDATE_PORT in 8010 8011 8012 8013 8014 8015; do
        if ! sudo ss -tln | grep -qE ":${CANDIDATE_PORT}\b"; then
            BACKEND_PORT="$CANDIDATE_PORT"
            break
        fi
    done
    BACKEND_PORT="${BACKEND_PORT:-8010}"
fi

echo "Puerto asignado al backend $SERVICE_NAME: $BACKEND_PORT"

if [ ! -f "$SERVICE_FILE" ]; then
    echo "Creando unidad systemd $SERVICE_FILE..."
    sudo tee "$SERVICE_FILE" > /dev/null <<EOF
[Unit]
Description=Santamena Web API (FastAPI + PostgreSQL)
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=$BACKEND_DIR
Environment="PATH=$ACTIVE_VENV/bin"
Environment="PYTHONPATH=$BACKEND_DIR"
EnvironmentFile=$BACKEND_DIR/.env
ExecStart=$ACTIVE_VENV/bin/uvicorn main:app --host 127.0.0.1 --port $BACKEND_PORT
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
    sudo systemctl enable "$SERVICE_NAME" || true
fi

sudo systemctl daemon-reload
sudo systemctl restart "$SERVICE_NAME"
sleep 3

echo "Verificando salud del backend en http://127.0.0.1:$BACKEND_PORT/api/health..."
HEALTH_OK=false
for attempt in {1..8}; do
    HTTP_CODE=$(curl -s -o /tmp/santamena_health.json -w "%{http_code}" "http://127.0.0.1:$BACKEND_PORT/api/health" 2>/dev/null || echo "000")
    if [ "$HTTP_CODE" = "200" ]; then
        echo -e "${GREEN}Backend saludable en puerto $BACKEND_PORT: $(cat /tmp/santamena_health.json)${NC}"
        HEALTH_OK=true
        break
    fi
    sleep 1
done

if [ "$HEALTH_OK" = false ]; then
    echo -e "${RED}ADVERTENCIA: El backend no respondió 200 en /api/health.${NC}"
    sudo journalctl -u "$SERVICE_NAME" -n 30 --no-pager || true
fi

############################################
# 3. FRONTEND REACT (RAÍZ)
############################################

echo ""
echo -e "${YELLOW}>> Compilando Frontend React...${NC}"
cd "$PROJECT_DIR"

npm install --legacy-peer-deps
rm -rf dist || true
npm run build

if [ ! -d "$ROOT_DIST_DIR" ]; then
    echo -e "${RED}ERROR: No se generó la carpeta dist/${NC}"
    exit 1
fi

mkdir -p "$BACKUP_DIR/$DATE"
if [ -d "$NGINX_ROOT" ]; then
    sudo cp -R "$NGINX_ROOT"/. "$BACKUP_DIR/$DATE/" 2>/dev/null || true
fi

sudo mkdir -p "$NGINX_ROOT"
sudo rm -rf "$NGINX_ROOT"/*
sudo cp -R "$ROOT_DIST_DIR"/* "$NGINX_ROOT"/
sudo chown -R www-data:www-data "$NGINX_ROOT"

############################################
# 4. NGINX (SIN AFECTAR OTRAS APPS)
############################################

echo ""
echo -e "${YELLOW}>> Verificando configuración de Nginx...${NC}"

EXISTING_NGINX=$(grep -rlE "server_name.*(www\.)?santamena\.cl" /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ 2>/dev/null | head -n1 || true)

if [ -z "$EXISTING_NGINX" ] && [ ! -f "$NGINX_SITE" ]; then
    echo "Creando virtual host Nginx en $NGINX_SITE..."
    sudo tee "$NGINX_SITE" > /dev/null <<EOF
server {
    listen 80;
    server_name www.santamena.cl santamena.cl;

    root $NGINX_ROOT;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:$BACKEND_PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
EOF
    sudo ln -sfn "$NGINX_SITE" "$NGINX_ENABLED"
else
    echo "Configuración de Nginx existente detectada (${EXISTING_NGINX:-$NGINX_SITE}); no se sobreescribe."
fi

sudo nginx -t
sudo systemctl reload nginx

END_TIME=$(date +%s)
SECONDS_TOTAL=$((END_TIME - START_TIME))

echo ""
echo -e "${GREEN}====================================================${NC}"
echo -e "${GREEN}DEPLOY $PROJECT_NAME FINALIZADO (${SECONDS_TOTAL}s)${NC}"
echo -e "${GREEN}====================================================${NC}"
