# October 2026 maintenance candidate

This section is historical: the candidate merged into `main` as PR #1 on
2026-10-09, and later passes below supersede its versions. The draft started
from live release `1b42c6e2d2f7b310ec991e30ffbd354a0b2fe917`.
It updates the frontend framework, backend client and verification action in a
separate branch. It does not deploy production, change database contracts,
enable new framework caching flags, or update POS/Kawave projects.

## Version and compatibility decisions

| Component | Baseline | Candidate | Decision |
|---|---|---|---|
| Next.js and eslint-config-next | 16.3.8 | 16.4.0 | Update as a matched pair; registry stable tag and official release verified |
| Supabase JS | 2.117.2 | 2.117.3 | Patch fixes for function payload content types, retry cancellation and multipart storage ordering |
| actions/setup-node | 7.0.0 | 7.1.0 | Update and pin full release SHA `949feb2413d6458794dcd2491c4babbbce0c15c1` |
| actions/checkout | 7.0.1 | 7.0.1 | Retain version and replace tag with release SHA `3d3c42e5aac5ba805825da76410c181273ba90b1` |
| Node | local 22.23.3; CI 22.23.3/24.21.0 | Same | Both satisfy the selected framework/client engine requirements |
| React / React DOM | 19.3.0 | Same | Already satisfies Next 16.4 peer range |
| TypeScript | 6.0.3 | Same | Preserve compiler API and typescript-eslint compatibility; no blind major migration |

The npm registry inventory also reported newer Base UI, Lucide, Motion and
jsdom versions. They are deferred from this focused framework/client PR: no
security finding requires their upgrade, and the current UI/animation behavior
has an approved baseline. `@types/node` remains on the minimum supported Node
22 major instead of adopting Node 26 declarations for a Node 22 runtime.

Next 16.4 documents new opt-in caching capabilities and defaults for newly
generated apps. This existing application's caching/configuration is retained.
The production build continues to pass `--webpack` explicitly because of the
recorded Hostinger Turbopack CSS-worker failure. The existing lint adapter,
legacy peer overrides and `fast-glob` replacement remain subject to clean
dependency-tree, lint and build verification against the new Next lint plugin.

TypeScript 7 lacks the existing JavaScript compiler API. Microsoft's documented
transition uses a TypeScript 6 compatibility package/alias for tools such as
typescript-eslint, alongside a separate native compiler. That broader compiler
migration is deferred; this draft keeps `typescript` 6.0.3 and its API available.

## Official sources checked

- [Next.js 16.4 release](https://nextjs.org/blog/next-16-4) and installed version-matched upgrade/TypeScript docs under `node_modules/next/dist/docs/`.
- [Supabase JS 2.117.3 release](https://github.com/supabase/supabase-js/releases/tag/v2.117.3). Its example-only Next security fix is not evidence of a new Mobitron vulnerability.
- [setup-node 7.1.0 release](https://github.com/actions/setup-node/releases/tag/v7.1.0), including manifest retry and Node version validation changes.
- [checkout 7.0.1 release](https://github.com/actions/checkout/releases/tag/v7.0.1); both action SHAs were resolved through their upstream GitHub tag refs.
- [TypeScript 7 compiler API and compatibility guidance](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/#running-side-by-side-with-typescript-6-0).

Package versions and engine/peer ranges were independently checked against npm
registry metadata. Prerelease/canary tags are not used.

## Verification and release boundary

Require a clean `npm ci`, `npm ls --all`, `npm run check`, explicit Webpack
production build, unchanged generated illustrations and clean diff whitespace.
Against the local production server, run both `scripts/smoke-check.mjs` and
`scripts/search-check.mjs`; the latter checks 73 information pages and 612
noindex booking presets. Review core responsive routes and browser errors.
The draft's GitHub Verify checks must pass on both matrix runtimes at the exact
PR head. Record the terminal run and SHA in the PR handoff.

The scroll-burst regression test now advances a controlled animation frame and
settle timer instead of relying on wall-clock scheduling. It retains the bounded
read assertion and also checks the final reconciliation read. Production motion
code and global test timeouts are unchanged. Local tests may use
`npm test -- --maxWorkers=2 --testTimeout=30000` to avoid contention with other
workspace tasks and allow slow local DOM assertions to finish. This runs the
same complete suite without weakening assertions; CI retains `npm run check`
and its existing test timeouts.

Backend tests validate mocked persistence, upload and access-control contracts.
No live Supabase session/database migration or production customer mutation is
part of this draft. Account evidence and deployed release checks remain separate
from candidate build/CI results. Google has subsequently processed the canonical
73-page sitemap and Bing reports Success, as supplied by parent/console owner;
the earlier fetch investigation is closed.

## 28 October dependency upgrade

This follow-up branch moves every direct dependency to its latest registry
release. The lockfile was regenerated from scratch, so transitive packages
also resolve to the newest version in range.

| Component | Before | After |
|---|---|---|
| Next.js and eslint-config-next | 16.4.0 | 16.4.3 |
| React / React DOM | 19.3.0 | 19.3.1 |
| **@hookform/resolvers** | 5.9.1 | **6.0.2 (major)** |
| **TypeScript (`tsc`)** | 6.0.3 | **7.0.2 (major)** |
| TypeScript API for lint tools | 6.0.3 | 6.0.3 (`@typescript/typescript6` 6.0.2) |
| @base-ui/react | 1.8.0 | 1.9.0 |
| @supabase/supabase-js | 2.117.3 | 2.118.0 |
| lucide-react | 1.51.0 | 1.63.0 |
| motion | 14.0.0 | 14.7.1 |
| react-hook-form | 7.89.0 | 7.91.0 |
| zod | 4.6.5 | 4.6.7 |
| eslint | 10.12.0 | 10.13.0 |
| jsdom | 30.1.1 | 30.1.3 |
| vitest | 5.0.3 | 5.0.5 |
| Node (`.nvmrc`) | 22.23.3 | 22.23.4 |
| Node (CI matrix) | 22.23.3 / 24.21.0 | 22.23.4 / 24.22.1 |

The `@hookform/resolvers` 6 release changes only the Effect resolver, which
now requires Effect v4. The zod resolver used by the repair wizard is
unchanged.

TypeScript 7 is installed as `@typescript/native` and provides `tsc` for
`npm run typecheck`. The `typescript` name points at Microsoft's TypeScript 6
compatibility package. typescript-eslint 8.72 still requires TypeScript below
6.1 and loads the compiler API from `typescript`. An npm override cannot give
eslint-config-next's peers a different `typescript` from the root one. Next
16.4 type-checks through the CLI. It resolves the `typescript` package and uses
its `tsc6` bin, so builds check with TypeScript 6 and the typecheck script
checks with TypeScript 7. Remove the alias when typescript-eslint supports
TypeScript 7.

`@types/node` stays at 22.20.5, the latest 22.x release, rather than 26.x. The
supported runtime floor is Node 22, and newer declarations would accept APIs
that Node 22 lacks. Node 26 was not an LTS release yet on 28 October (it
became LTS with 26.13.0 that day; see the 29 October section). The `fast-glob` and
legacy ESLint peer overrides are still required: `@next/eslint-plugin-next`
16.4.3 pins `fast-glob` 3.3.1, and the three plugins' ESLint peers stop at 9.
`actions/checkout` 7.0.1, `actions/setup-node` 7.1.0, and `tinyglobby` 0.2.17
are already the latest releases.

## 29 October dependency pass

`npm outdated` reported one in-range release and one held major. The lockfile
was then refreshed with `npm update`, which moves transitive packages to the
newest version in their existing ranges (Babel 7.29.12, `@babel/runtime`
8.0.10 and similar patches). The repository has no release-age quarantine
setting, so the newest registry releases were eligible.

| Component | Before | After |
|---|---|---|
| lucide-react | 1.63.0 | 1.64.0 |
| Node (CI matrix) | 22.23.4 / 24.22.1 | 22.23.4 / 24.22.2 |
| Node (`.nvmrc`) | 22.23.4 | 22.23.4 (newest Node 22 patch) |
| @types/node | 22.20.5 | 22.20.5 (held; latest is 26.x) |

`@types/node` stays on 22.20.5, the newest 22.x declarations. Node 26 became
an LTS line (Lithium) with 26.13.0 on 28 October, but `engines` still accepts
Node 22.22.2 and later. Declarations must not exceed the lowest supported
runtime, or type checking would accept APIs that Node 22 lacks. Revisit this
when the Node 22 floor is dropped.

`.nvmrc` already selects 22.23.4, the newest Node 22 release. It is the local
and CI floor only: Hostinger takes its Node version from the Web App settings
(Node 24.x), not from `.nvmrc`, so this file does not change production.
The Node 24 CI pin moves to 24.22.2, the newest Krypton patch and the line
Hostinger runs.

`actions/checkout` 7.0.1 and `actions/setup-node` 7.1.0 remain the latest
releases and keep their full commit SHA pins. `tinyglobby` 0.2.17 is current,
and the override rationale above is unchanged: `@next/eslint-plugin-next`
16.4.3 still pins `fast-glob` 3.3.1, the three legacy plugins' ESLint peers
still stop at 9, and typescript-eslint 8.72.1 still requires TypeScript below
6.1.

GitHub Actions cannot run for this repository while the account billing block
is in place. The Verify job sequence was replayed locally on Node 22.23.4 and
24.22.2; the PR records the results.

## Next dependency pass

Recorded 30 Oct 2026. Run `npm outdated` and take what it reports. `motion`
14.8.0 was released after the 29 October pass. Keep `@types/node` on 22.x and
`typescript` on the TypeScript 6 compatibility package until the conditions
above change (the minimum supported Node moves, and typescript-eslint supports
TypeScript 7). Remove what lands.
