# Deploying to Cloudflare

## First deploy

### 1. Log in
```
npx wrangler login
```

### 2. Create the D1 database
```
npx wrangler d1 create supergood-recipes-db
```

Copy the `database_id` from the output.

### 3. Update `wrangler.jsonc`

Replace `"local-placeholder"` with the real database ID:

```jsonc
"database_id": "paste-your-id-here"
```

### 4. Deploy (runs migrations + build + deploy in one step)
```
npm run deploy
```

This gives you a `*.workers.dev` URL.

### 6. Custom domain (`recipes.supergood.site`)

Add to `wrangler.jsonc`:

```jsonc
"routes": [{ "pattern": "recipes.supergood.site", "custom_domain": true }]
```

`supergood.site` must be on Cloudflare's nameservers for custom domains to work. If it's not, transfer DNS to Cloudflare first, or use a `workers.dev` subdomain instead.

---

## Subsequent deploys
```
npm run deploy
```

Migrations always run first. Safe to run even if there's nothing new to migrate.

## Re-import initial recipes (after a DB reset)
```
node scripts/import-initial-recipes.mjs
```
