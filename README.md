# Bandmaker

Text a musician who knows the room. Bandmaker puts together small bands for songwriting nights over iMessage/SMS.

See [SPEC.md](SPEC.md) for the full brief.

## Stack

- Next.js 16 app hosting an [eve](https://eve.dev) agent via `withEve()` (`/eve/v1/*`)
- Photon iMessage channel through Vercel Connect (`agent/channels/photon.ts`)
- Model via Vercel AI Gateway (`BANDMAKER_MODEL`, default `google/gemini-3.5-flash`)

## Develop

```bash
nvm use            # Node 24
corepack enable    # pnpm 10
pnpm install
npx eve dev        # agent in the eve TUI
pnpm dev           # Next.js app
```

Pushing to `main` deploys production on Vercel; other branches get preview deployments.
