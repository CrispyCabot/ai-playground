# ai-playground

A collection of small browser experiments in one web app, served at
`ai-playground.chrisbridewell.dev`. The home page lists every experiment, and
each one opens at `/<slug>`.

| Path              | What it is                                  |
| ----------------- | ------------------------------------------- |
| `app/`            | React + Vite SPA holding every experiment   |
| `infrastructure/` | AWS CDK: Route 53 zone, S3, CloudFront, deploy role |

## Experiments

- **City Walk** (`/city-walk`): a third-person walk around a small city, built
  with Three.js. Walk, sprint, jump and crouch, get into any parked car, SUV,
  pickup, box truck, bus or semi (with or without a trailer) and drive it,
  with traffic that stops for you, handbrake drifting, a minimap with a
  compass and a day and night toggle. Just south of the park is a dirt
  ballpark filling a city lot: pick up the bat, start batting practice from
  the board and time your swings for a home run.

## Developing

Needs Node 24+.

```sh
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run build
```

## Adding an experiment

1. Put everything it needs under `app/src/experiments/<slug>/`: a
   default-exported React component, its own CSS file, its preview image and
   any assets. Keep it self-contained so it can move to its own repo later.
2. Add an entry to `app/src/experiments/registry.ts` pointing at that folder.

This is a playground: changes merge straight to `main` once checks pass.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`. It is skipped until this
one-time setup is done:

1. From a local admin AWS identity, deploy the bootstrap stack:
   ```sh
   cd infrastructure
   npx cdk deploy AiPlaygroundBootstrap
   ```
2. In the repo's **Settings > Secrets and variables > Actions**, add the secret
   `AWS_DEPLOY_ROLE_ARN` (the stack's `DeployRoleArn` output) and the variable
   `AWS_REGION` set to `us-east-1`.
3. Re-run the latest Deploy workflow. Its summary shows the CloudFront URL and
   the hosted zone's name servers.
4. At Namecheap, add those four name servers as NS records for host
   `ai-playground` on `chrisbridewell.dev`.
5. Once the delegation resolves (`dig NS ai-playground.chrisbridewell.dev`), set
   `useCustomDomain: true` in `infrastructure/bin/app.ts` and merge. That adds
   the ACM certificate (validated through the zone) and the alias records.
