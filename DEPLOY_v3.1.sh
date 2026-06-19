#!/bin/bash
# Humai Studio Internal · Deploy v3.1 · 18 giugno 2026
#
# I file sono già modificati e stagiati. Manca solo il commit + push.
# Il commit non è riuscito dal sandbox perché il filesystem fuse macOS
# blocca il rm di .git/index.lock. Da terminal Mac funziona.
#
# USO: bash DEPLOY_v3.1.sh
#      (da terminal Mac, dentro la cartella humai-studio-internal)

set -e

cd "$(dirname "$0")"

echo "→ Repository: $(pwd)"
echo ""

# 1. Cleanup eventuale lock orfano
if [ -f .git/index.lock ]; then
  echo "→ Rimozione index.lock orfano..."
  rm -f .git/index.lock
fi

# 2. Cleanup tmp objects orfani
TMPCOUNT=$(find .git/objects -name "tmp_obj_*" 2>/dev/null | wc -l | tr -d ' ')
if [ "$TMPCOUNT" -gt 0 ]; then
  echo "→ Rimozione $TMPCOUNT tmp objects orfani..."
  find .git/objects -name "tmp_obj_*" -delete 2>/dev/null
fi

# 3. Cleanup .DS_Store
find public/docs -name ".DS_Store" -delete 2>/dev/null

# 4. Aggiungo .DS_Store al gitignore
if ! grep -q "^\.DS_Store" .gitignore 2>/dev/null; then
  echo ".DS_Store" >> .gitignore
  echo "**/.DS_Store" >> .gitignore
fi

# 5. Verifica stato
echo ""
echo "→ Stato pre-commit:"
git status --short | head -10
echo "  ... ($(git status --short | wc -l | tr -d ' ') file totali)"
echo ""

# 6. Add + commit
git add -A
git commit -m "Sito interno v3.1 hub + CRUD commenti completo · LOCKED 18/06/2026

Hub minimal che linka ai 4 documenti consolidati post-LOCK
(Brand Book, Foundation v1, Foundation Prodotto v1.0, Offering v2.3).

Backend:
- PUT /api/comments/:id (edit con ownership check)
- DELETE /api/comments/:id (delete con ownership check)
- DB schema: aggiunto updated_at + migration idempotente

Frontend:
- Widget UI edit/delete sui propri commenti
- Detection sezione attiva su sito v3.x (div.section + scroll listener)
- Form footer con submit + cancel-edit

Struttura:
- public/site/HUMAI_STUDIO_SITO_INTERNO.html: v3.1 hub 3 sezioni (A Brand & Foundation, B Sistema prodotto v2.3, C Stato) + D documenti accessori legacy
- public/index.html: riscritto con cards consolidati + lista catalogo legacy
- public/docs/: 4 documenti consolidati + assets/fonts/ICONS/COLOR_SPECS/TEMPLATES
- Tutti i HTML in public/docs/ equipaggiati con widget commenti

Catalogo LOCKED 18 giugno 2026 con tutte le decisioni residue accettate."

echo ""
echo "→ Commit fatto. Push su origin/main..."
git push origin main

echo ""
echo "✓ DONE. Railway dovrebbe rilevare il push e fare auto-redeploy."
echo "  Auth: humai / studio2026"
echo "  Health endpoint: https://<railway-domain>/health"
