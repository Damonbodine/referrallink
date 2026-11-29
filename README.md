# ReferralLink

Referral tracking for social service agencies: clients, provider network, referrals, follow-ups and outcomes.

Built with Next.js 16 (App Router), Clerk for sign-in, and Convex for the database and backend functions.

## Roles

- **Admin:** manages the team, roles and provider network.
- **CaseManager:** creates and manages clients and referrals.
- **ProviderContact:** sees and updates referrals sent to their provider.
- **Viewer:** read-only access.

Anyone can create a sign-in, but new accounts start as inactive Viewers. An Admin activates them and sets their role on the Admin page.

## Local development

```bash
npm ci
cp .env.example .env.local   # fill in your dev Convex and Clerk values
npx convex dev               # pushes functions and keeps them in sync
npm run dev
```

## Production setup

1. **Clerk:** create a production instance on your own domain, add a JWT template named `convex`, and copy its issuer URL.
2. **Convex:** create a production deployment, then:
   ```bash
   npx convex env set CLERK_JWT_ISSUER_DOMAIN https://clerk.<your-domain> --prod
   npx convex deploy
   ```
3. **Vercel:** set the variables in `.env.example` for Production, pointing at the production Convex URL and the `pk_live_`/`sk_live_` Clerk keys.
4. **First admin:** sign in once on the live site, then activate yourself from the CLI:
   ```bash
   npx convex run users:activateAdmin '{"email":"you@yourorg.org"}' --prod
   ```
   After that, manage everyone else from the app.

npx convex run seed:seedAll
