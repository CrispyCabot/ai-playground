# ai-playground

Read `CrispyCabot/agent-rules/CLAUDE.md` for the global coding rules: minimal
comments (3 lines max), no emojis in files, one TypeScript interface per file,
docs written as standalone documentation, and update this file and README.md
at the end of a task. See README.md for setup and the one-time deploy steps.

## Shape

npm workspaces: `app` (`@aip/app`, React 19, react-router v8, Vite, Three.js)
and `infrastructure` (`@aip/infrastructure`, CDK). There is no API, no storage,
no sign-in, no Android app and no MCP server: every experiment is code in the
SPA, and the site is static.

- `app/src/experiments/registry.ts` lists the experiments. Each entry has a
  `slug` (its route, `/<slug>`), name, summary, tags, a preview image and a
  `React.lazy` component, so an experiment's code loads only when opened.
- `app/src/main.tsx` builds one route per registry entry, plus `/` (the card
  grid in `routes/Home.tsx`) and a catch-all not-found page.
- Styling: every colour, font and radius is a token in `app/src/theme.css`
  (the dark palette shared with chrisbridewell.dev). `styles.css` names no
  colours. Game overlays use the `.game*` and `.touch-*` classes.

## City Walk (`app/src/experiments/city-walk/`)

Plain Three.js driven from `CityWalk.tsx`, which mounts a `Game`, shows the
start and pause card, and swaps in `TouchControls` on coarse-pointer devices.

- `game/layout.ts`: the grid. 5x5 blocks of 40 m with 14 m roads; the centre
  block is the park and the block east of it is the plaza (crate climb, plank
  bridge with a gap, a 1.3 m tunnel that needs a crouch).
- `game/City.ts`: builds everything static and the list of `Box3` colliders.
  Buildings use canvas-generated facade textures (`textures.ts`) whose UVs are
  scaled so windows stay one bay per 3.2 m by 3.4 m; the emissive map lights a
  random set of windows at night. `bake.ts` then merges every plain mesh into
  one mesh per material (about 40 draw calls); trees, lamps and road paint are
  instanced. A seeded RNG (`random.ts`) keeps the city the same on every load.
- `game/Player.ts`: an axis-aligned box resolved one axis at a time against
  the colliders. Steps up to 0.45 m (curbs, benches), coyote time and a jump
  buffer, crouch shrinks the box and stays on while something is overhead.
- `game/Avatar.ts`: a jointed box figure posed procedurally for walk, sprint,
  crouch and air.
- `game/CameraRig.ts`: orbit camera that ray-casts against the colliders and
  pulls in when a wall is between it and the player.
- `game/Traffic.ts`: cars on three rectangular loops in both directions,
  driving on the right. Each car stops for the player or a car ahead in its
  lane; their colliders are added to the player's each frame.
- Controls: WASD or arrows, mouse with pointer lock, Shift sprint, Space jump,
  C crouch (hold), wheel zoom, N day or night, Esc pause.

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
