#!/usr/bin/env bash
# Humai Studio Internal · setup git locale + cleanup file temp
# Eseguilo una volta dopo aver clonato/scaricato la cartella, prima di push su GitHub.

set -e

cd "$(dirname "$0")"

echo "Cleanup file temporanei (sed/perl artifacts)..."
find . -name "*.bak" -type f -delete 2>/dev/null || true
find . -name ".fuse_hidden*" -type f -delete 2>/dev/null || true
find . -name ".DS_Store" -type f -delete 2>/dev/null || true

if [ -d .git ]; then
  echo "Cartella .git esistente · rimuovo per ripartire pulito"
  rm -rf .git
fi

echo "Init git..."
git init -b main
git add .
git commit -m "Initial commit · Humai Studio Internal review site"

echo ""
echo "Fatto. Ora puoi pushare su GitHub:"
echo ""
echo "  git remote add origin https://github.com/<tuo-username>/humai-studio-internal.git"
echo "  git push -u origin main"
echo ""
