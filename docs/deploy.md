# Deploying to Cloudflare

The site is fully static: `astro build` writes `dist/`, and `wrangler.jsonc` serves it as Worker static assets, through a small Worker (`worker/index.mjs`) that redirects the old domain.

## Manual deploy
```
npx wrangler login
npm run deploy
```

This gives you a `*.workers.dev` URL.

## Deploy on push
In the Cloudflare dashboard, connect the GitHub repo to the `supergood-recipes` Worker (Workers Builds) with build command `npm run build` and deploy command `npx wrangler deploy`.

## Custom domain (`supergood.site`)
Set by `routes` in `wrangler.jsonc`. `recipes.supergood.site`, the old address, stays listed there so its links keep redirecting.

`supergood.site` must be on Cloudflare's nameservers for custom domains to work.

## Adding recipes
- Write `src/content/recipes/<slug>.md` by hand (copy an existing one), or
- `npm run import -- <url>` to scrape a recipe page into a new file tagged `Needs Review`.

Set `draft: true` in a recipe's frontmatter to hide it.
