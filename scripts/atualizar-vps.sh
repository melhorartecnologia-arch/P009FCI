#!/usr/bin/env bash
# ============================================================================
# Atualização do Simulador FCI na VPS (Lightsail / Ubuntu).
#
# Uso, a partir da pasta do repositório clonado e JÁ atualizado (git pull):
#   sudo bash scripts/atualizar-vps.sh
#
# Faz, nesta ordem:
#   1. backup do banco (pg_dump) e do .env em /var/backups/fci-simulador
#   2. registra a versão anterior e a nova (para reverter, se preciso)
#   3. reexecuta o instalador idempotente (cópia, dependências, migrações,
#      seed, reinício do serviço)
#   4. confere a saúde da aplicação
# ============================================================================
set -euo pipefail

APP_DIR=/opt/simulador-fci
DB_NAME=fci_simulador
SERVICO=fci-simulador
BACKUP_DIR=/var/backups/fci-simulador
REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
CARIMBO="$(date +%Y%m%d-%H%M%S)"
cd /   # evita o aviso do pg_dump sobre o diretório atual

[ "$(id -u)" -eq 0 ] || { echo "Rode com sudo: sudo bash scripts/atualizar-vps.sh"; exit 1; }
[ -f "$APP_DIR/.env" ] || { echo "Instalação não encontrada em $APP_DIR. Para a 1ª instalação use scripts/install-vps.sh."; exit 1; }

echo "== Simulador FCI · atualização =="

# 1. Backup -------------------------------------------------------------------
mkdir -p "$BACKUP_DIR" && chmod 700 "$BACKUP_DIR"
DUMP="$BACKUP_DIR/${DB_NAME}_${CARIMBO}.dump"
sudo -u postgres pg_dump -Fc "$DB_NAME" > "$DUMP"
cp -p "$APP_DIR/.env" "$BACKUP_DIR/env_${CARIMBO}"
chmod 600 "$DUMP" "$BACKUP_DIR/env_${CARIMBO}"
echo "Backup do banco: $DUMP ($(du -h "$DUMP" | cut -f1))"

# 2. Versões ------------------------------------------------------------------
ANTERIOR="$(cat "$APP_DIR/VERSAO" 2>/dev/null || echo desconhecida)"
NOVA="$(git -C "$REPO_DIR" rev-parse --short HEAD 2>/dev/null || echo sem-git)"
echo "Versão instalada: $ANTERIOR  →  nova: $NOVA"
echo "$CARIMBO  $ANTERIOR -> $NOVA  backup=$DUMP" >> "$BACKUP_DIR/historico.log"

# 3. Instalador idempotente ---------------------------------------------------
bash "$REPO_DIR/scripts/install-vps.sh"
echo "$NOVA" > "$APP_DIR/VERSAO"

# 4. Saúde --------------------------------------------------------------------
PORTA="$(grep -E '^PORT=' "$APP_DIR/.env" | cut -d= -f2)"; PORTA="${PORTA:-3000}"
for i in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:$PORTA/api/saude" >/dev/null; then
    echo; echo "== Atualização concluída: aplicação respondendo na porta $PORTA (versão $NOVA) =="
    curl -s "http://127.0.0.1:$PORTA/api/saude"; echo
    exit 0
  fi
  sleep 1
done
echo "!! A aplicação não respondeu em 30 s. Veja: journalctl -u $SERVICO -n 80 --no-pager"
echo "!! Para reverter: veja a seção H-1 de docs/DEPLOY_LIGHTSAIL.md (backup em $DUMP)"
exit 1
