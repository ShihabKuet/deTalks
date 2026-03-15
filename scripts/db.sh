#!/bin/bash
# scripts/db.sh — Database management helpers

set -e

CMD=${1:-"help"}

case "$CMD" in
  setup)
    echo "🔧 Setting up database..."
    npx prisma generate
    npx prisma migrate dev --name init
    npx prisma db seed
    echo "✅ Database ready!"
    ;;

  migrate)
    echo "🔄 Running migrations..."
    npx prisma migrate deploy
    echo "✅ Migrations applied!"
    ;;

  seed)
    echo "🌱 Seeding database..."
    npx tsx prisma/seed.ts
    echo "✅ Seed complete!"
    ;;

  reset)
    read -p "⚠️  Reset will drop ALL data. Continue? [y/N] " confirm
    if [[ $confirm == "y" ]]; then
      npx prisma migrate reset --force
      echo "✅ Database reset!"
    else
      echo "Cancelled."
    fi
    ;;

  backup)
    TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
    FILENAME="backup_${TIMESTAMP}.sql"
    echo "💾 Creating backup: $FILENAME"
    pg_dump "$DATABASE_URL" > "backups/$FILENAME"
    echo "✅ Backup saved to backups/$FILENAME"
    ;;

  studio)
    echo "🎨 Opening Prisma Studio..."
    npx prisma studio
    ;;

  *)
    echo "Usage: ./scripts/db.sh [command]"
    echo ""
    echo "Commands:"
    echo "  setup    — Generate client, run migrations, seed"
    echo "  migrate  — Run pending migrations (production)"
    echo "  seed     — Seed categories, tags, settings"
    echo "  reset    — Drop and recreate database (CAUTION!)"
    echo "  backup   — Create SQL backup"
    echo "  studio   — Open Prisma Studio GUI"
    ;;
esac
