# Payload 4 release plan

## 2.0.0-beta.1

Target Payload 4.0.0-beta.15 with Next.js 16.5.3 and React 19.3.1. Keep the existing plugin options and public entry points. Keep Payload 3 fixes on the 1.x line. Publish prereleases only under the npm beta tag.

### Candidate checks

Use an isolated checkout with Node 26.15.1, pnpm 10.34.3 and Playwright Chromium installed. The browser fixture uses in-memory MongoDB on a dedicated Next.js server at port 3167.

```sh
pnpm install --frozen-lockfile
pnpm generate:types
pnpm generate:importmap
pnpm clean && pnpm build
pnpm exec tsc -p dev --noEmit
pnpm lint
pnpm test:int run
pnpm test:e2e --reporter=list
mkdir -p build
pnpm pack --pack-destination build
npm publish ./build/payload-advanced-sidebar-2.0.0-beta.1.tgz --tag beta --dry-run
```

Before publishing, review the tarball and install it in a separate v4 application. Check a restricted account, tenant switching, a custom tab after reload, logout and narrow-screen navigation. Verify custom links and icons under a non-default admin route. The automated browser test covers the default route and grouped navigation. Slot and tab tests use mocked UI components.

### Publication

After review, commit the candidate and tag the reviewed commit as `v2.0.0-beta.1`. Publish the reviewed tarball with the command above after removing `--dry-run`. Verify the beta tag resolves to the candidate and latest still resolves to 1.x. Mark the GitHub release as a prerelease and include the README migration steps.

If a regression appears, deprecate the affected beta and ship a corrected beta. Consumers reverting to Payload 3 should restore their previous application lockfile and 1.x plugin together.

## Stable 2.0.0

Wait for stable Payload 4. Recheck the public navigation APIs, align runtime dependencies, replace exact beta peers with tested stable ranges, and rerun the checks against the minimum and latest supported versions. Remove the beta publish tag from package metadata before packaging stable. Promote only after checking the migration in a separate app.
