# QCL Hacking Academy — commercial access branch

Server-side access control and a dark QCL landing page. This branch is a **deployment candidate**, not a live service or a public copy of the academy's newest teaching content. The original private Floot academy is unchanged. The original repository's earlier public history remains public; never assume this branch can retract it.

## Access design

- Owner: a high-entropy private code whose SHA-256 hash is set as a deployment secret (the code itself is never committed); signed HttpOnly, Secure, SameSite=Lax session.
- Members: password-hashed individual accounts in D1; Stripe-hosted subscription checkout. The server validates price, account ownership, paid checkout, and current active subscription before serving the academy. It also allows billing management. No fake checkout, no bypass by editing browser HTML, no academy body in public assets.
- Private Academy: the exact assembled current Floot desktop is provided from the separately preserved source checkpoint. Place it only in `private/academy.html` during trusted build. The file is excluded from Git. Worker serves it only through authenticated `GET /academy` (no-store).
- Local browser progress is not cloud synchronization. Course review and testing are needed before customers are accepted. Customer email verification, password recovery, abuse and cost monitoring should be implemented before a commercial launch.
- Proposed founding price: USD $4.99 per month. The server checks the configured Stripe Price against that amount and monthly recurrence. Change both only with owner approval.

## Deployment prerequisites

Do not embed secrets or protected course content in GitHub Pages. GitHub Pages is static and is not a free commercial SaaS host. Cloudflare Workers + D1 is the candidate backend; the account owner needs to connect it and confirm applicable limits. Stripe must be connected privately by its owner (identity, payout, business/tax obligations are completed only on Stripe's official interface). Do not deploy live payments before verified test checkout and security review.

1. Use the existing verified private academy checkpoint to supply the assembled `private/academy.html`, not a public static directory.
2. Create a D1 database and bind it as `DB` in `wrangler.toml`; apply `schema.sql` on local/test first.
3. Use an owner secret generated with at least 128 bits of randomness and set its SHA-256 hex digest as `OWNER_CODE_HASH`. Generate an independent high-entropy `SESSION_SECRET`. Enter both in Cloudflare deployment secrets; never in chat, a public repo, or a frontend bundle.
4. Set `APP_ORIGIN` to the exact deployed HTTPS origin. Add Stripe test-mode credentials as `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` (USD 499 cents monthly); complete provider and cancellation tests. Enable live credentials only after approval of the published product and payment policies.
5. Run `npm test`, then `npx wrangler deploy --dry-run`. With account authorization and production prerequisites, deploy the Worker. Verify all access paths and the real owner code through HTTPS.
6. Periodically expire old throttle records and review platform quotas; configure recovery, email verification, privacy/refund terms and accessibility review before commercial use.

No payments have been made. No live deployment has been performed. Unit tests use synthetic accounts and a mock Stripe response; they are not a production audit.
