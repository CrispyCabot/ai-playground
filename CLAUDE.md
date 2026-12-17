# ai-playground

Read `CrispyCabot/agent-rules/CLAUDE.md` for the global coding rules: minimal
comments (3 lines max), no emojis in files, one TypeScript interface per file,
docs written as standalone documentation, and update this file and README.md
at the end of a task. See README.md for setup and the one-time deploy steps.

## Playground rules

This site is a playground. Pull requests are merged as soon as checks pass,
with no approval asked and no need to report the merge first; things breaking
or being buggy is fine here.

Experiments that work out may later move to a repo of their own, so each one
must stay completely self-contained in `app/src/experiments/<slug>/`: its
components, game code, styles (its own CSS file with its own `--<prefix>-`
variables, not `theme.css` tokens or `styles.css` classes), preview image and
assets all live in that folder. The only link outward is its entry in
`registry.ts`. Nothing outside the folder may import from inside it, and it
imports nothing from the rest of the app except `react-router`'s `Link` home.

## Shape

npm workspaces: `app` (`@aip/app`, React 19, react-router v8, Vite)
and `infrastructure` (`@aip/infrastructure`, CDK). There is no API, no storage,
no sign-in, no Android app and no MCP server: every experiment is code in the
SPA, and the site is static.

- `app/src/experiments/registry.ts` lists the experiments. Each entry has a
  `slug` (its route, `/<slug>`), name, summary, tags, a preview image and a
  `React.lazy` component, so an experiment's code loads only when opened, or
  `movedTo` once it has moved out (see Moved experiments).
- `app/src/main.tsx` builds one route per registry entry, plus `/` (the card
  grid in `routes/Home.tsx`) and a catch-all not-found page.
- Styling: the site shell's colours, fonts and radii are tokens in
  `app/src/theme.css` (the dark palette shared with chrisbridewell.dev), and
  `styles.css` names no colours. Each experiment styles itself from its own CSS
  file (see Playground rules).

## Moved experiments

An experiment that has moved to a repo of its own keeps its registry entry and
its folder with only `preview.svg`. The entry has `movedTo` (the new site's URL)
in place of `component`: its card's Open button links there and its old route
(`routes/MovedTo.tsx`) sends visitors on with `location.replace`.

- City Walk (`/city-walk`) moved to `CrispyCabot/open-world-baseball-sim`,
  served at `open-world-baseball-sim.chrisbridewell.dev`.

## Infrastructure

- `AiPlayground`: a Route 53 public hosted zone for
  `ai-playground.chrisbridewell.dev`, a private S3 bucket behind CloudFront
  (OAC) with 403/404 rewritten to `index.html` for client routing. Deployed by CI.
- `useCustomDomain` in `infrastructure/bin/app.ts` is a two-phase switch: the
  zone always exists; the ACM certificate (DNS-validated in the zone) and the
  A/AAAA aliases are added only once the zone's NS records are delegated at
  Namecheap, or the certificate could never validate.
- `AiPlaygroundBootstrap`: the `AiPlaygroundGithubDeploy` role, deployed once by
  hand. It references the account's existing GitHub OIDC provider and trusts
  both the plain and immutable-ID subject forms for this repo.
- The deploy job is skipped while the `AWS_REGION` variable is unset.
- Tags: `project=ai-playground`, `environment=prd`, plus `component`.
- No reserved Lambda concurrency anywhere: the account's concurrency limit is
  10, and reserving any breaks deploys. The only Lambda is CDK's bucket
  auto-delete custom resource.

## Checks

- `npm run typecheck`
- `npm run build`
- `cd infrastructure && npx cdk synth --quiet`

## Analytics

Google Analytics runs behind an opt-in consent banner from `@chrisbridewell/analytics`
(chrisbridewell-infrastructure `packages/analytics`), wired in
`app/src/components/Analytics.tsx`. Nothing loads and no cookie is set until the
visitor presses Accept. It is off unless the `GA_MEASUREMENT_ID` Actions variable is
set; the deploy passes it as `VITE_GA_MEASUREMENT_ID`. Home and each registry slug are
logged as screens, so a new experiment is tracked with no extra step and experiments
never import analytics themselves. Cookie settings in the footer reopens the banner.
The shared privacy policy's "Analytics and cookies" section covers this site.
