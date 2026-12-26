# Blast Calculator (repo: Blast-Tool)

Static web app (`index.html` calculator, `verification.html` live checks, `login.html`, `admin.html`) plus a small sign-in API (`api/`, `lib/`).
Build step `scripts/build-version.js` (Vercel) writes `version.json`.

## Access control (our own sign-in since 1.6.0; no Supabase, no emails sent)
- Shared with the VDA Tool. These are the same files in both repos, so change both together: everything in `lib/` except
  `lib/app.mjs` (which tool this is), `signin.js`, `admin.js`, `api/session.js`, `api/access.js`, `api/google.js`,
  `test/access.test.mjs`, `test/store.test.mjs`, `test/helpers/`.
- One list of people for both tools. It is in one private file, `access/people.json`, in the Vercel Blob store
  `tools-access` (private), connected to both projects. The file also holds the signing key. This repo is public: never
  put anyone's address in it.
- Ways in: Google (any listed address that has a Google account), or a one-time link the administrator makes on
  `/admin.html` and sends themselves (7 days, one use, newest only, one tool each).
- Each browser holds a signed cookie (`bt_in` here, `vda_in` there; 90 days from the last visit). `middleware.js`
  (`lib/guard.mjs`) checks it before any page is served; every 15 minutes it asks `/api/session`, which reads the list, so
  a removed person is out within about 15 minutes. `/admin*` is checked against the list every time.
- Only `login.html`, `signin.js`, `auth.js`, `api/` and the install files are open to anyone (`config.matcher`).
- Vercel Blob's free plan has 10,000 reads a month, shared with James's other apps. Nothing without a cookie may cause a
  read, and made-up cookies are rationed: keep it that way (there are tests).
- Settings in Vercel, both optional: `ACCESS_PUBLIC_KEY` (the `key` that `/api/session` returns, as JSON; not secret) lets
  signed-in people carry on if the store cannot be read; `ACCESS_OWNER` (an email) is always an administrator. Do not set
  it until the old list has come across (see Changeover), or a new, empty list could start instead.
- If the list is ever lost: set `ACCESS_OWNER`, redeploy, and that person signs in with Google. A new list starts with them.
- A live build stops if the store is not connected (`scripts/build-version.js`), so nobody can be locked out by accident.
- Google sign-in uses the client id in `lib/app.mjs`; `https://<live domain>/login.html` must be on its list of redirect
  addresses in Google Cloud. It does not work on preview addresses.
- **Changeover, temporary.** Someone still signed in through Supabase (project `rabgawsevqkcdpbxzgak`) is moved across on
  their next visit, and the first administrator to come brings the old list with them (`lib/old.mjs`). When everyone has
  moved, delete `lib/old.mjs`, its line in `lib/live.mjs`, everything marked "old way" in `signin.js`, `login.html` and
  `auth.js`, the changeover tests, and `blast-tool` in `api/keepalive.js`. Task-Bubbles still needs the keep-alive.
- Tests: `npm test` (no network; stand-ins in `test/helpers/`).

## Deployment (always)
- Vercel project: `blast-tool` (team `jamesenorman2s-projects`), linked to this GitHub repo.
- Live domain: https://blast-tool-one.vercel.app
- Production branch: `claude/pensive-goodall-co78kg`. Every push to this branch deploys to the domain automatically.
- Bump the version in BOTH `VERSION` and `APP_VERSION` in index.html on every push (the build fails if they differ), and add a line to CHANGELOG in verification.html.
- If formulas, coefficients or the explosive library change, update the matching live checks in verification.html.
- **Always commit and push finished changes to the production branch so the domain is updated.** Then confirm the Vercel deployment reached READY.

## Offline
- `sw.js` keeps one complete copy of the tool on a signed-in person's device, used only when the network fails (`FILES` lists every file: add new ones there, a test checks). Online, every request still goes through `middleware.js`. The copy is removed on sign-out and when the sign-in page turns someone away (`forgetCopy` in `install.js`), and stops opening after 30 days without a signed-in visit. `login.html` and `admin.html` are never in it.
