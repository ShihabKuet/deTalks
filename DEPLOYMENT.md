# 🚀 Deployment Guide

## Recommended Stack (Production)

| Service    | Provider | Notes |
|------------|----------|-------|
| Hosting    | [Vercel](https://vercel.com) | Best for Next.js |
| PostgreSQL | [Neon](https://neon.tech) | Serverless Postgres |
| Redis      | [Upstash](https://upstash.com) | Serverless Redis |
| Media      | [Cloudinary](https://cloudinary.com) | Images & uploads |
| Email      | [Resend](https://resend.com) | Transactional email |
| Search     | [Meilisearch Cloud](https://cloud.meilisearch.com) | Optional |

---

## Step-by-step: Vercel + Neon + Upstash

### 1. Database — Neon

```bash
# Create a Neon project at https://neon.tech
# Copy the connection string, e.g.:
DATABASE_URL="postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/blogsite?sslmode=require"
```

### 2. Redis — Upstash

```bash
# Create a Redis database at https://upstash.com
# Copy the REST URL as the Redis URL:
REDIS_URL="rediss://default:xxxxx@happy-cheetah-12345.upstash.io:6379"
```

### 3. OAuth credentials

**Google:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project → APIs & Services → Credentials → OAuth 2.0
3. Authorized redirect URIs: `https://yourdomain.com/api/auth/callback/google`

**GitHub:**
1. Go to GitHub → Settings → Developer settings → OAuth Apps
2. Authorization callback URL: `https://yourdomain.com/api/auth/callback/github`

### 4. Cloudinary

1. Create account at [cloudinary.com](https://cloudinary.com)
2. Copy Cloud Name, API Key, API Secret from dashboard

### 5. Deploy to Vercel

```bash
# Install CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set environment variables in Vercel dashboard (Project → Settings → Environment Variables):

```
NEXT_PUBLIC_APP_URL         = https://yourdomain.com
DATABASE_URL                = postgresql://...
REDIS_URL                   = rediss://...
NEXTAUTH_URL                = https://yourdomain.com
NEXTAUTH_SECRET             = [generate: openssl rand -base64 32]
GOOGLE_CLIENT_ID            = ...
GOOGLE_CLIENT_SECRET        = ...
GITHUB_CLIENT_ID            = ...
GITHUB_CLIENT_SECRET        = ...
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME = ...
CLOUDINARY_API_KEY          = ...
CLOUDINARY_API_SECRET       = ...
RESEND_API_KEY              = ...
EMAIL_FROM                  = Blog <noreply@yourdomain.com>
MEILISEARCH_HOST            = https://...  (optional)
MEILISEARCH_API_KEY         = ...          (optional)
```

### 6. Run migrations

```bash
# After setting DATABASE_URL locally or in Vercel build command:
npx prisma migrate deploy
npx prisma db seed
```

Or add to Vercel build command:
```
prisma generate && prisma migrate deploy && next build
```

---

## Custom Domain

1. Vercel → Project → Settings → Domains → Add domain
2. Update `NEXT_PUBLIC_APP_URL` and `NEXTAUTH_URL` to your domain
3. Update OAuth redirect URIs to your new domain

---

## Performance Tips

- Enable [Vercel Edge Network](https://vercel.com/docs/edge-network) for static assets
- Neon auto-scales — no need to provision
- Redis is used for rate limiting + session caching (Upstash free tier is generous)
- Images are served via Cloudinary CDN automatically

---

## Health check

After deployment, verify:
- `https://yourdomain.com` — homepage loads
- `https://yourdomain.com/feed.xml` — RSS feed works
- `https://yourdomain.com/sitemap.xml` — sitemap generates
- `https://yourdomain.com/api/og?title=Test` — OG image generates
- `https://yourdomain.com/admin/dashboard` — admin panel loads (after signing in)
