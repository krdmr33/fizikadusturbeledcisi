# PhysAtlas — Cloudflare Workers migration

The existing GitHub Pages deployment and custom domain are unchanged. This branch adds only hosting configuration, not application code. Keep the Cloudflare account on the free plan.

## Preview deployment

An eligible adult account administrator should connect **only this repository** to Cloudflare Workers Builds (GitHub). Before production cutover, select the migration branch or merge it into the production branch. Configure:

- Worker name: `physatlas`
- Root directory: repository root
- Build command: `node build-cloudflare.mjs`
- Deploy command: `npx wrangler deploy`
- Production branch after merging: `main`

The build copies tracked public files to `dist/` and emits exact directory index proxy rules. Explicit `.html` links still work, canonical trailing-slash paths still work, and unknown paths use the existing custom 404 page. No Worker script is required for serving these assets.

Verify the preview on its workers.dev hostname before making DNS changes. Exercise home navigation, assistant, language selector, topic pages, videos, sitemap, robots, query strings and a nonexistent route. Confirm all existing DNS records (including mail/TXT records) are retained and record the current values for rollback.

## Production cutover

Only after the preview passes, the adult administrator can connect the existing custom domain using Cloudflare's custom-domain migration guide. If changing nameservers, verify the imported DNS records before switching. Keep GitHub Pages available until the migration is ready and retain the existing repository and site content. Recheck HTTPS, both apex/www behavior, canonical URLs and all verification records after cutover.

Official guide: https://developers.cloudflare.com/workers/static-assets/migration-guides/github-pages-to-workers/
