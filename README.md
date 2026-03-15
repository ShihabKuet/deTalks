# BlogSite — Full-Stack Bilingual Blog Platform

Production-ready blog built with Next.js 14, TypeScript, Prisma, PostgreSQL, and TipTap.
Supports both English and Bengali (বাংলা) content.

## Quick Start

```bash
cp .env.example .env.local   # Configure env vars
docker-compose up -d          # Start Postgres + Redis + Meilisearch
npm install
npm run db:generate && npm run db:push && npm run db:seed
npm run dev
# Blog:  http://localhost:3000
# Admin: http://localhost:3000/admin/dashboard
```

## Testing
```bash
npm test           # Unit tests
npm run test:e2e   # E2E tests
```

## Docker
```bash
docker-compose up -d                              # Dev services
docker-compose -f docker-compose.prod.yml up -d  # Full prod stack
docker build -t blogsite .                        # Build image
```

See DEPLOYMENT.md for Vercel + Neon + Upstash production setup.

---
185+ files · Next.js 14 · TypeScript · Prisma · PostgreSQL · Redis · TipTap · Cloudinary · Resend
