# Suggested learning path

Ordered roughly by difficulty. Each step is a real improvement to the project.

1. **Read it.** Start with `walk()` in `02-engine.js`. Add a `console.log` and watch one protocol run.
2. **Add a test.** Pick any protocol and write a test for its red flags and one decision point.
3. **ES modules.** Replace the fixed file order in `build.js` with `import`/`export` and a bundler (esbuild is small).
4. **Types.** Describe the protocol and drug shapes in TypeScript or JSON Schema, and validate the data at build time.
5. **CI.** GitHub Actions: build and test on every push.
6. **Deploy.** Static hosting with automatic deploys from `main` (GitHub Pages or Cloudflare Pages).
7. **Offline.** Add a web app manifest and a service worker so it installs and works without signal.
8. **Shared leaderboard.** A small serverless API plus a database: callsign, score, week. Add input
   validation, rate limiting, and a way to clear entries. Think about who is allowed to post.
9. **K and L series.** Load the remaining protocols, reviewing each against the pamphlet.
