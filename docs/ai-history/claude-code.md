# Claude Code history

This is my Claude Code history for the project, exported from the session files on my laptop. All times are Pacific, on Dec 26, 2026.

- **Word for word:** my prompts, Claude's replies, its questions with my answers, and its plans.
- **Shortened:** each command or file edit is one line. Command output, Claude's hidden reasoning and automatic system messages are left out.
- **Redacted:** a Neon sign-in link, my Neon project and organization IDs, and folder paths on my laptop. File links were adjusted to work from this folder.
- **Not included:** the later session that wrote these docs and this export.

I started in a folder on my Desktop, then moved the project. The first session covers both folders.

## Planning, skeleton, Neon and first deploy

Dec 26, 2026, 12:12 PM to 1:14 PM Pacific. Session `654c2311`.

### Me, 12:12 PM

> Explore @README.md  to see the specifications for this project. I plan to do track 1, which is detailed in @01-investor-marketplace.md . Your job is to plan out the stack for the website itself first, before we do any of the ranking logic. I'm planning on hosting the frontend on Vercel with next.js, and neon to store the database so it stays on redeploys.
>
> For the design, start with just the main screen. the most important components are showing the top 3 deals, based on either flipping value or leasing value, and have a switch to switch between the two.
>
> Do not build any of the logic for the ranking itself. Keep the website static for now, and just build the frontend and database, as well as architecture for deploying them to their respective hosts that I said before. Continue asking clarifying questions in this chat, and once we agree, create a new folder ./specs and create a spec and save to ./specs/skeleton.md

**Claude, 12:12 PM**

I'll look at what's actually in the repo, especially the seed data, before asking questions.

Steps Claude ran:

- Bash: List repo files and check available tooling
- Bash: Inspect seed listing data
- Read: ~/Desktop/build-challenge/data/README.md
- Read: ~/Desktop/build-challenge/data/properties.csv
- Read: ~/Desktop/build-challenge/data/properties.json
- Read: ~/Desktop/build-challenge/templates/DECISION_LOG.md
- Read: ~/Desktop/build-challenge/templates/README_TEMPLATE.md

**Claude asked, 12:13 PM**

- With no ranking logic yet, where should the placeholder top 3 for Flip and Rent come from?
  - Fixed IDs, data from Neon (Recommended): A small function returns 3 hand-picked property IDs per mode, and the card details load from Neon. This proves the database works end to end, and the ranking later replaces just that one function.
  - Picks stored in Neon: A picks table holds mode, position and property ID. You can change picks without a deploy, but the table probably gets dropped once ranking is computed.
  - Fully static mock data: Cards are hardcoded in the frontend. Neon is set up and seeded, but the page doesn't read from it yet. Fastest, but the connection stays untested.
- What should the main screen show besides the top 3 and the Flip/Rent switch?
  - Top 3 only (Recommended): Keeps this phase to exactly what you described. The full list and filters, which the track requires, come in a later spec.
  - Top 3 plus all listings: Adds a plain, unfiltered list of all 30 listings below the top 3. Gets closer to the track's floor, with more to design now.
- The track requires a shortlist that persists. How much of it belongs in this skeleton?
  - Database table only (Recommended): Create the shortlist table in the first migration, but show no save button yet. Keeps the screen static and avoids a schema change later.
  - Working save button: Each card gets a save button that writes to Neon and survives a refresh. Proves writes early, but adds interactivity to a phase you called static.
  - Leave it out: No table and no button. The shortlist gets its own spec and migration later.
- What visual direction do you want for the main screen?
  - Clean and numbers-first (Recommended): Light background, one accent color, large key figures, no photos. Easy to read on a phone in a parking lot, and the seed data has no images anyway.
  - Dense analyst dashboard: Compact, dark, many figures per card. Shows more at once, but is harder to scan on a phone.
  - Marketplace style: Large image cards like Zillow. Familiar, but needs placeholder photos that don't show the actual synthetic properties.

### My answers, 12:14 PM

- With no ranking logic yet, where should the placeholder top 3 for Flip and Rent come from?
  - **Fixed IDs, data from Neon (Recommended)**
- What should the main screen show besides the top 3 and the Flip/Rent switch?
  - **Top 3 only (Recommended)**
- The track requires a shortlist that persists. How much of it belongs in this skeleton?
  - **Database table only (Recommended)**
- What visual direction do you want for the main screen?
  - **Clean and numbers-first (Recommended)**

**Claude, 12:14 PM**

Those answers settle the page. A few choices still affect the schema, the cards and the deployment.

**Claude asked, 12:14 PM**

- Whose shortlist is it? There is no login planned, and reviewers will open the public URL. This decides the shortlist table's columns.
  - One per browser (Recommended): Each row carries an anonymous visitor ID, later set by a cookie. Reviewers can't change each other's lists, but a list doesn't follow Maya from laptop to phone.
  - One shared list for Maya: No owner column. Simplest, and the same on every device, but anyone with the URL can change it.
  - Real accounts: Rows belong to a logged-in user. Works across devices, but adds auth and you must give reviewers a demo login.
- What should each card show while there are no calculations? Return figures such as profit or cap rate count as logic, so they would come later.
  - Seed fields per mode (Recommended): Only stored values, with a different emphasis per mode. Estimates are labeled as estimates. No made-up numbers.
  - Add empty return slots: Same fields, plus a visible slot for the future return figure and explanation. Fixes the final layout now, but the deployed page looks unfinished.
- How should the Vercel and Neon environments be set up?
  - Production + dev branch (Recommended): One Neon project with a production branch for the live site and a dev branch for local work and Vercel previews. Local experiments can't touch live data.
  - One shared database: Local, preview and live all use the same database. Least setup, but a bad local migration or seed breaks the live site.
  - Branch per preview: The Neon-Vercel integration creates a database branch for every preview deploy. Best isolation, but more moving parts for a solo 24-hour build.
- Do you already have Vercel and Neon accounts? This decides which setup steps the spec spells out.
  - Both: The spec starts from creating the projects and linking the GitHub repo.
  - Vercel only: The spec includes creating a Neon account.
  - Neon only: The spec includes creating a Vercel account and connecting GitHub.
  - Neither: The spec covers both signups.

### My answers, 12:18 PM

- Whose shortlist is it? There is no login planned, and reviewers will open the public URL. This decides the shortlist table's columns.
  - **Real accounts**
- What should each card show while there are no calculations? Return figures such as profit or cap rate count as logic, so they would come later.
  - **Seed fields per mode, but make sure the format is flexible so we can later add other text detailing the "scores" for the top 3 that the logic made, among others**
- How should the Vercel and Neon environments be set up?
  - **Production + dev branch (Recommended)**
- Do you already have Vercel and Neon accounts? This decides which setup steps the spec spells out.
  - **Both**

**Claude, 12:18 PM**

Choosing real accounts adds an auth decision, so I'll check the current options for Next.js and Neon before asking.

Steps Claude ran:

- ToolSearch: select:WebSearch,ExitPlanMode
- WebSearch: Neon Auth Better Auth Next.js App Router setup neon_auth schema users table branching production status
- WebSearch: Drizzle ORM Neon serverless driver Next.js Vercel pooled vs direct connection migrations neon-http
- WebSearch: Next.js latest stable version 2026 release create-next-app cacheComponents dynamic rendering

**Claude, 12:18 PM**

The remaining unknowns are whether Neon Auth is production-ready and how it behaves across database branches.

Steps Claude ran:

- Agent: Check Neon Auth docs details

**Claude, 12:18 PM**

Neon Auth fits your setup: it's included in the free plan, and each database branch gets its own separate users. That leaves two decisions.

**Claude asked, 12:18 PM**

- How much of the account system should this skeleton build? The top 3 page stays public either way, since the brief bars a login wall without a demo account.
  - Prepare only (Recommended): The shortlist table gets a user ID column, but there are no login pages yet. Sign-in ships with the save button in the next spec, when there is something to log in for.
  - Build sign-in now: Adds sign-up, sign-in and sign-out pages plus a demo account. Tests the riskiest deploy step early, but expands a phase you called static, with nothing behind the login yet.
- Which auth system should the spec commit to?
  - Neon Auth (Recommended): Managed, and stores users in your Neon database. No extra vendor, and dev and production users stay separate. Each Vercel preview URL must be added as a trusted domain before login works there.
  - Better Auth, self-hosted: Open-source library running inside your Next.js app with its own tables in Neon. Full control and easy foreign keys, but more code and settings to maintain.
  - Clerk: Polished prebuilt login screens and the quickest UI. Adds a third vendor, and users live outside your database.

### My answers, 12:19 PM

- How much of the account system should this skeleton build? The top 3 page stays public either way, since the brief bars a login wall without a demo account.
  - **Prepare only (Recommended)**
- Which auth system should the spec commit to?
  - **Neon Auth (Recommended)**

Steps Claude ran:

- Write: ~/.claude/plans/explore-readme-md-to-see-eager-hummingbird-of-654c2311-fb6c-4b42-b815-546f81b6f858.md

**Claude proposed a plan, 12:20 PM**

<details>
<summary>Read the plan</summary>

````markdown
# Plan: write `specs/skeleton.md`

## Context

Track 1 asks for a tool that helps Maya, a real estate investor, pick 3 of about 40 weekly listings. The repo has only the brief, templates and seed data. Before any ranking work, we need an agreed spec for the frontend, the database and the deployment.

**On approval:** create `specs/` and save everything below the line as `specs/skeleton.md`. No app code is written and nothing is deployed in that step. Building the skeleton is the next task.

**Check:** the saved file matches the text below, and `git status` shows only `specs/skeleton.md` as new.

---

# Skeleton spec: frontend, database, deployment

## Goal

A deployed page that shows three properties for flipping or three for renting, with a switch between them. Property details come from Neon. The picks are placeholders until the ranking spec.

## Scope

| In | Out (later specs) |
| --- | --- |
| Main screen with top 3 and Flip/Rent switch | Ranking, return calculations, explanations |
| Neon schema, migrations, seed | Sign-in pages, save button |
| Vercel production and preview deploys | Full listing list, filters, detail page |
| Tests for card building and formatting | Comparison, sensitivity, AI summaries |

The brief still requires narrowing listings, opening one listing, a working shortlist and tested return math. This phase does not meet those.

## Stack

| Part | Choice | Why |
| --- | --- | --- |
| App | Next.js 16 (App Router), TypeScript | One codebase for UI and server reads. Pin the latest stable 16.x patch. |
| Styling | Tailwind CSS | Fast responsive layout, no component library needed for one screen. |
| Database | Neon Postgres | Lives outside Vercel, so data survives redeploys. |
| Schema and queries | Drizzle ORM and drizzle-kit | Typed schema, SQL migrations kept in git. |
| Runtime driver | `@neondatabase/serverless` over HTTP | Suits short Vercel functions. |
| Migration driver | `pg` (dev dependency) | drizzle-kit uses it over the direct connection. |
| Auth (next spec) | Neon Auth | Accounts stay in Neon. Not installed in this phase. |
| Tests | Vitest | Light, TypeScript-friendly. |
| Hosting | Vercel | Deploys from the existing GitHub repo. |

Use npm and Node 24.

## Main screen

```
+--------------------------+
| Maya's picks             |
| [ Flip | Rent ]          |
| Sample picks. Ranking    |
| isn't live yet.          |
|                          |
| #1  1525 Hickory Ln      |
|     Fort Worth, TX       |
|  ARV (est.)     $254,000 |
|  List price     $156,000 |
|  Repairs (est.)  $25,000 |
|  2 bd  3 ba  1,976 sqft  |
|                          |
| #2 ...                   |
| #3 ...                   |
+--------------------------+
```

- **Switch:** Flip is the default. The server loads both sets, so switching is instant and makes no request. Use two real buttons with `aria-pressed`, at least 44px tall.
- **Card, Flip:** ARV is the large figure, then list price and repairs.
- **Card, Rent:** monthly rent is the large figure, then list price and repairs.
- **Both:** address, city and state, beds, baths, sqft, status, days listed.
- **Labels:** ARV, repairs and rent are always marked "(est.)". Spell out ARV as "after-repair value" once on the page.
- **Look:** light background, one accent color, large aligned numerals, no photos.
- **Layout:** one column on phones, three from 1024px. No sideways scrolling at 360px.
- **Missing value:** show "Not provided", never $0.
- **Database failure:** show a short error message with a retry button, not an empty page.

## Placeholder picks

`getTopPicks(mode)` returns three property IDs in order. The ranking spec replaces only the inside of this function.

| Mode | IDs |
| --- | --- |
| Flip | P001, P003, P004 |
| Rent | P005, P006, P007 |

These are arbitrary, not recommendations. The sets differ so the switch visibly works, and none are Pending. The "Sample picks" note stays until real ranking ships.

## Card format

Cards render from data, not from fixed fields, so later scores and explanations need no card redesign.

```ts
type Mode = "flip" | "rent";

type Figure = {
  id: string;
  label: string;
  value: number | null;
  format: "usd" | "usdPerMonth" | "percent" | "number";
  kind: "listed" | "estimate" | "calculated";
};

type CardSection = {
  id: string;          // e.g. "score", "why", "risks"
  title: string;
  text?: string;
  figures?: Figure[];
};

type DealCardData = {
  propertyId: string;
  rank: number;
  address: string;
  location: string;
  status: string;
  daysListed: number;
  facts: string[];     // "2 bd", "3 ba", "1,976 sqft"
  headline: Figure;
  figures: Figure[];
  sections: CardSection[];   // empty in this phase
};
```

The card renders any sections it receives, in order, below the figures. With no sections it shows nothing extra. The ranking spec can add a score breakdown, reasons or warnings by filling `sections`, and can change the headline figure.

## Database

**`properties`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | text, primary key | `P001` etc. |
| `address`, `city`, `state`, `zip` | text, required | ZIP stays text to keep leading zeros. |
| `property_type`, `status`, `source` | text, required | |
| `beds`, `sqft`, `year_built`, `lot_sqft` | integer, nullable | |
| `baths` | numeric(3,1), nullable | Read as a number. |
| `list_price` | integer, required | Whole dollars. |
| `arv_estimate`, `repair_estimate`, `rent_estimate_monthly` | integer, nullable | Whole dollars. |
| `days_listed` | integer, required | |
| `created_at`, `updated_at` | timestamptz, required | Default now. |

The seed has no gaps. Nullable columns let later listings be incomplete without a schema change.

**`shortlist_items`** (created now, unused until sign-in ships)

| Column | Type | Notes |
| --- | --- | --- |
| `user_id` | text, required | The Neon Auth user ID. |
| `property_id` | text, required | References `properties.id`, cascades on delete. |
| `created_at` | timestamptz, required | Default now. |

The primary key is (`user_id`, `property_id`), so a property can't be saved twice. `user_id` has no foreign key because Neon manages the `neon_auth` tables, and we haven't confirmed their ID type. Revisit this in the auth spec.

**Seed:** `scripts/seed.ts` reads `data/properties.json`, validates each row, and upserts by `id`. It is safe to run again and never touches the shortlist.

## Files

```
app/
  layout.tsx, globals.css
  page.tsx               loads both modes from Neon
  loading.tsx, error.tsx
components/
  picks-view.tsx         client component, holds the selected mode
  mode-switch.tsx
  deal-card.tsx          renders DealCardData
db/
  schema.ts, index.ts, queries.ts
  migrations/            generated SQL, committed
lib/
  picks.ts               getTopPicks, the ranking replacement point
  deal-card.ts           property + mode -> DealCardData
  format.ts
scripts/seed.ts
tests/                   format, deal-card, picks
drizzle.config.ts
.env.example             names only
```

`page.tsx` calls `await connection()` before querying, so data is read per request, not frozen at build time. Only server code imports `db/`.

The app lives in the repo root. `create-next-app` won't scaffold over existing files, so generate it in a temporary folder and move it in without overwriting `README.md`, `data/` or `templates/`.

## Environments

| Where | Neon branch | Set in |
| --- | --- | --- |
| Live site | `production` | Vercel, Production scope |
| Vercel previews | `dev` | Vercel, Preview scope |
| Local | `dev` | `.env.local` |

| Variable | Used for |
| --- | --- |
| `DATABASE_URL` | Pooled connection (`-pooler` in the host), used by the app |
| `DATABASE_URL_UNPOOLED` | Direct connection, used by migrations and seed |

The auth spec adds `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET`. No variable uses the `NEXT_PUBLIC_` prefix, and all `.env*` files except `.env.example` are gitignored.

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Runs the app locally |
| `npm test` | Runs Vitest once |
| `npm run db:generate` | Creates a migration from schema changes |
| `npm run db:migrate` | Applies migrations |
| `npm run db:seed` | Upserts the 30 listings |
| `npm run vercel-build` | Applies migrations, then builds. Vercel uses this automatically. |

Database scripts read `.env.local` by default. Set `ENV_FILE` to use another file.

## Deployment steps

1. **Neon:** create a project in AWS US East 1, close to Vercel's default region (`iad1`). Keep `production` as the main branch and create a `dev` branch from it.
2. **Local:** put both `dev` connection strings in `.env.local`. Generate the migration, migrate, seed, and check the page.
3. **Vercel:** import the GitHub repo. Add both variables twice: `production` strings under Production, `dev` strings under Preview. Set them by hand; the Neon integration can create a branch per preview, which we don't want.
4. **Deploy:** push to `main`. The build applies migrations to `production`.
5. **Seed production once:** put the `production` strings in `.env.neon-production`, then run `ENV_FILE=.env.neon-production npm run db:seed`. Until this runs, the live page has no listings. Don't name the file `.env.production.local`, because Next.js would load it in local production builds.

After that, pushes to `main` go live and other branches get previews. Since migrations run before the new code is live, they must also work with the previous version: add columns first, remove them in a later deploy.

## Done when

- [ ] The public URL opens without a login and shows three cards from Neon.
- [ ] The switch changes both the properties and the headline figure.
- [ ] Editing a listing in the `production` branch shows up after a refresh, and is still there after a redeploy.
- [ ] A local or preview data change does not affect the live site.
- [ ] Running the seed twice leaves 30 properties.
- [ ] The page works at 360px wide and by keyboard.
- [ ] A test card with a filled `sections` list renders without changes to `deal-card.tsx`.
- [ ] Tests cover currency formatting, missing values, both card modes and the placeholder picks. Tests, type check and build pass.

## Next specs

1. Return calculations and ranking.
2. Full list, filters and listing detail.
3. Neon Auth, shortlist and a reviewer demo account. The live URL must be added as a trusted domain on the `production` branch, or sign-in fails. Previews need their own exact URLs added on `dev`.
````

</details>

*Me, 12:21 PM: approved the plan*

Steps Claude ran:

- Bash: Save the approved spec and verify it matches the plan

**Claude, 12:21 PM**

Written for: whoever builds the skeleton, whether that's you or a coding agent.

The agreed spec is saved in [specs/skeleton.md](../../specs/skeleton.md). I haven't written any app code, deployed anything or committed the file.

**What we settled**
- **Stack:** Next.js 16, TypeScript and Tailwind on Vercel, with Neon Postgres accessed through Drizzle.
- **Main screen:** three cards with an instant Flip/Rent switch. They show only seed data, and estimates are labeled.
- **Placeholder picks:** the property IDs are fixed but their details load from Neon. The page says "Sample picks", and the ranking later replaces one function, `getTopPicks`.
- **Flexible cards:** each card accepts a list of extra sections, so scores, reasons or warnings can be added without redesigning it.
- **Accounts:** the shortlist table is ready for user IDs. Sign-in through Neon Auth and the save button come in a later spec.
- **Environments:** the live site uses Neon's `production` branch. Local work and Vercel previews use `dev`.

**Worth knowing before you build**
- **Migrations:** they run automatically on every Vercel deploy. You load the 30 listings into production once by hand, and the live page has no listings until then.
- **Neon Auth:** its docs pages I checked don't say whether it's out of beta or what type its user IDs are. The shortlist therefore has no database link to the users table yet, and the auth spec should settle both.

**Next step:** I can build this now. While I do, create the Neon project with its `dev` branch and put both `dev` connection strings in `.env.local`, not in this chat, since you have to submit your AI history. Shall I start?

Sources: [Neon Auth for Next.js](https://neon.com/docs/auth/quick-start/nextjs), [Neon Auth branching](https://neon.com/docs/auth/branching-authentication.md), [Neon Auth domains](https://neon.com/docs/auth/guides/configure-domains.md), [Neon and Drizzle migrations](https://neon.com/docs/guides/drizzle-migrations), [Neon connection methods](https://neon.com/docs/connect/choose-connection), [Next.js support policy](https://nextjs.org/support-policy)

*Me, 12:21 PM: ran `/autocompact auto all`*

### Me, 12:25 PM

> Yes, start building it. set up the repo, a bare app, environment variables, and hosting that deploys on push.

**Claude, 12:25 PM**

I'll start by checking the repo state, available tools and any env files (names only).

Steps Claude ran:

- Bash: Check repo state, env variable names, package versions and CLIs

**Claude, 12:25 PM**

No database or Vercel credentials yet, but I can build everything else without them. I'm scaffolding outside the repo so none of your files get overwritten.

Steps Claude ran:

- Bash: Scaffold a Next.js app in the scratchpad and show its files

**Claude, 12:25 PM**

The new default scaffold enables Cache Components, which changes how per-request rendering works. I'll move the app in, install, and read the bundled docs before writing the page.

Steps Claude ran:

- Bash: Copy scaffold into the repo and install dependencies

**Claude, 12:29 PM**

Understood. I'll run independent checks side by side from here on. Next, the framework docs that affect this page.

Steps Claude ran:

- Bash: Read connection and Cache Components docs
- Bash: Read error and loading file docs
- Bash: Review audit warnings and check for local Postgres and a browser
- Bash: Write the app, database, seed and test files, then generate the first migration
- Bash: Start a throwaway Postgres in the scratchpad on its own port

**Claude, 12:31 PM**

Migration generated. The scratch Postgres didn't start, so I'll read its log while the static checks run together.

Steps Claude ran:

- Bash: Read scratch Postgres log
- Bash: Run tests, lint and type check in parallel
- Bash: Migrate and seed a scratch database twice while building the app
- Bash: Check the built app in headless Chrome, healthy and with a broken database

**Claude, 12:33 PM**

The error page works. The healthy server failed too, so I'll see whether that's the app or my shim.

Steps Claude ran:

- Bash: Diagnose the query failure and test the shim directly

**Claude, 12:34 PM**

The shim was at fault: Neon's driver swaps the first part of the hostname for `api.`, so my match never fired. The app is fine. I'll correct the match and rerun.

Steps Claude ran:

- Bash: Rerun the browser check with the corrected shim

**Claude, 12:35 PM**

Everything behaves as specified. Checking the visuals, and rerunning the tests after the config rename alongside.

Steps Claude ran:

- Read: [scratchpad]/flip-360.png
- Read: [scratchpad]/flip-1280.png
- Bash: Rerun tests and lint, stop scratch Postgres, review the working tree

**Claude, 12:37 PM**

The tests passed but something after them stalled. The app's timings have been climbing too, so I'll see what's running before starting anything else.

Steps Claude ran:

- Bash: Check the stalled command, system load and leftover processes
- Bash: Exclude generated folders from iCloud sync, stop scratch Postgres, recheck load
- Bash: Final type check and lint, list new files, scan for connection strings

**Claude, 12:39 PM**

Lint now crashes, though it passed earlier. I need the actual error, not just its tail.

Steps Claude ran:

- Bash: Show the full lint error and check dependency integrity

**Claude, 12:40 PM**

Error -70 is a stale file handle: iCloud is replacing files in `node_modules` while they're in use. I'll check whether that has touched your source files or git data too.

Steps Claude ran:

- Bash: Count files evicted by iCloud and verify git integrity
- Bash: Clean-install a copy outside iCloud and run tests, lint and type check together

**Claude, 12:41 PM**

Confirmed: the code is fine, and iCloud was the whole problem. Outside it, tests take 0.2s instead of 21s and lint passes. Last checks: a clean production build and the git integrity result.

Steps Claude ran:

- Bash: Build the clean copy and confirm it matches the repo

**Claude, 12:42 PM**

The app from the spec is built and works locally, but **it isn't hosted yet**. Nothing is committed or pushed, and Vercel and Neon need your logins.

## What works
- **Page:** three cards with the Flip/Rent switch. In headless Chrome it fit a 360px screen, switched by keyboard, picked up a database edit on refresh, and showed a retry message when the database was unavailable.
- **Database:** the migration and the 30-listing seed ran against a temporary local Postgres. Re-seeding didn't duplicate listings or touch the shortlist. I haven't tested against real Neon.
- **Checks:** all 14 tests, lint, type check and the production build pass on a clean install outside your Desktop.
- **Deploys:** once Vercel is connected, each push to `main` will apply migrations, then build and go live.

## Fix first: iCloud is interfering with this folder
Your Desktop syncs to iCloud, and your disk is 96% full. iCloud has moved some project files off your Mac, including the spec and parts of git's data. Git's integrity check found no damage, but lint now crashes in this folder. Tests took 21 seconds here and 0.2 seconds outside it.

I marked `node_modules` and `.next` to be skipped by iCloud, but that didn't fix it. The project should live outside Desktop.

## Your steps for hosting
1. **Neon:** create a project in AWS US East 1, then add a `dev` branch from `production`.
2. **Local:** copy `.env.example` to `.env.local` and paste in the two `dev` connection strings. Then run `npm run db:migrate`, `npm run db:seed` and `npm run dev`.
3. **Vercel:** once the code is on GitHub, import the repo. Before the first deploy, add `DATABASE_URL` and `DATABASE_URL_UNPOOLED` with `production` values for Production and `dev` values for Preview. Without them the build fails.
4. **Live data:** put the `production` strings in `.env.neon-production` and run `ENV_FILE=.env.neon-production npm run db:seed` once.

Keep the connection strings out of this chat, since you'll be submitting it.

Want me to copy the project to `~/build-challenge` (leaving the Desktop copy in place), commit everything there, and push it to `main` on your GitHub repo?

### Me, 12:43 PM

> yes

**Claude, 12:43 PM**

Copying everything except the generated folders, then verifying the copy before I commit.

Steps Claude ran:

- Bash: Copy the project to the home folder, verify it, install and run checks

**Claude, 12:45 PM**

The copy is identical and git is intact. Reading the evicted files back from iCloud probably used most of that time. Checking where it is now.

Steps Claude ran:

- Bash: Check results of the background checks

**Claude, 12:45 PM**

All checks pass in the new location. Committing and pushing to `main` as you approved.

Steps Claude ran:

- Bash: Commit the skeleton and push to main

**Claude, 12:45 PM**

The skeleton is on GitHub `main` (commit `e70dba9`), and the project now lives in `~/build-challenge`. The copy matched the original, and tests, lint and type check pass there. The site isn't live yet because Vercel and Neon still need connecting.

**Switch folders now:** open `~/build-challenge` in VS Code and start a new Claude session there. This session is still tied to the Desktop folder, which is now out of date, so don't edit files there. Keep it until you've exported this chat for your submission.

## To go live
1. **Neon:** create a project in AWS US East 1, then add a `dev` branch from `production`. Each branch has a pooled connection string (`-pooler` in the host) and a direct one.
2. **Local check:** run this in `~/build-challenge`:
   ```bash
   cp .env.example .env.local   # paste in the two dev strings
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```
3. **Vercel:** import `ChristopherHsu07/build-challenge`. Before clicking Deploy, add these variables:

   | Variable | Production | Preview |
   | --- | --- | --- |
   | `DATABASE_URL` | `production`, pooled | `dev`, pooled |
   | `DATABASE_URL_UNPOOLED` | `production`, direct | `dev`, direct |

4. **Live listings:** after the first deploy, put the two `production` strings in `.env.neon-production`, then run:
   ```bash
   ENV_FILE=.env.neon-production npm run db:seed
   ```
   Until then, the live page says "No listings have been loaded yet."

After that, every push to `main` deploys automatically, and other branches get preview sites using `dev` data.

Once it's deployed, send me the live URL (not the connection strings) and I'll check it against the spec's "Done when" list. If the build fails, paste the log with any connection strings removed.

### Me, 1:04 PM

> Set up Neon for this app by following https://neon.com/get-started/prompt.md
>
> Link it to my Neon project [neon-project-id] in organization [neon-org-id]. Use your own agent id.

**Claude, 1:04 PM**

I'll read the setup instructions first, before running anything they suggest.

Steps Claude ran:

- Bash: Fetch Neon's setup instructions and check the repo's current state

**Claude, 1:04 PM**

The instructions are what you'd expect: install the CLI, sign in, and link the project. Starting with the CLI.

Steps Claude ran:

- Bash: Install the Neon CLI and check sign-in status

**Claude, 1:04 PM**

You need to sign in through your browser once. I'm starting that in the background.

Steps Claude ran:

- Bash: Start Neon browser sign-in and wait for it to finish
- Bash: Read the sign-in URL

**Claude, 1:04 PM**

The Neon CLI (9.25.0) is installed and waiting for you to sign in. Your browser may have opened the page already. If not, open this link **on this Mac** within 10 minutes:

Sign in to Neon [link redacted]

The sign-in gives the CLI access to create, change and delete projects in your Neon account. I'll only use it on `[neon-project-id]`.

I'll continue automatically once you approve it: link the project, then set up the `dev` branch from our spec so local work stays off the live data.

**Claude, 1:05 PM**

Sign-in finished. Before linking, I'll look at the project and its branches.

Steps Claude ran:

- Bash: Inspect the Neon project and the init and checkout options

**Claude, 1:05 PM**

Right project, org and region (US East 1, as the spec asks). Running the documented command with my agent ID, `claude-code`.

Steps Claude ran:

- Bash: Link the Neon project and show what changed, with secrets hidden
- Bash: Create a permanent dev branch and point local env at it

**Claude, 1:05 PM**

`dev` exists with no expiry, and local settings now use it. Next is the first test against real Neon: migrate and seed `dev`, with the code checks and build alongside.

Steps Claude ran:

- Bash: Migrate and seed dev, run all checks, and load the page from real Neon

**Claude, 1:06 PM**

Neon is set up, and the app now runs against your real database.

```text
Neon Setup Complete
-------------------------------------------
✓ Project [neon-project-id] linked
✓ Branch dev checked out (no expiry)
✓ Env variables populated (.env.local)
✓ Neon plugin for Claude Code installed
✓ MCP configured

⚡ Restart your agent to load the MCP server
```

[Open the project in the Neon Console](https://console.neon.tech/)

**Tested on `dev`:** the migration applied, and seeding twice still left 30 listings. A local production build served the sample picks from Neon. Tests, lint and build pass.

**Changes beyond the standard setup**
- **`dev` branch:** our spec calls for it, so local work stays off the live data.
- **No expiry for `dev`:** the generated `neon.ts` would have deleted new branches after 7 days, which would have broken local work and Vercel previews. I exempted `dev`.
- **Plugin scope:** the Neon plugin is installed for your whole user account, so it will show up in other projects too.

**Production is still empty.** I didn't migrate or seed it. The first Vercel production build creates the tables, and then you load the listings once:

1. In the Neon Console, copy the `production` branch's pooled and direct connection strings.
2. Add them in Vercel under Production, and the `dev` strings (already in your `.env.local`) under Preview.
3. After the first deploy, put the `production` strings in `.env.neon-production` and run `ENV_FILE=.env.neon-production npm run db:seed`.

The setup changes (`neon.ts`, `package.json`, the lockfile and `.gitignore`) aren't committed yet. If Vercel is already connected, pushing them will also start a deploy.

Want me to commit those four files and push them to `main`?

*Me, 1:05 PM: ran `/model sonnet`*

*Me, 1:06 PM: ran `/model opus`*

### Me, 1:12 PM

> https://build-challenge-khaki.vercel.app/

**Claude, 1:12 PM**

That's the live URL, so I'll check it against the spec's "Done when" list.

Steps Claude ran:

- Bash: Check the live site and read the production database state

**Claude, 1:12 PM**

The site is live, opens without a login and is correctly connected to the `production` database. It just has no listings yet, so it says "No listings have been loaded yet."

| "Done when" check | Status |
| --- | --- |
| Public URL opens without a login | ✅ |
| First deploy created the production tables | ✅ `properties` and `shortlist_items` exist |
| Live site and `dev` data are separate | ✅ `dev` has 30 listings, `production` has 0 |
| Three cards showing on the live site | ❌ Needs the one-time seed |
| Switch, live edits and data surviving a redeploy | ⏳ Can be tested on the live site after seeding |
| Vercel previews use `dev` | ❓ I can't see your Vercel settings; pushing a test branch would confirm it |

Two things are left:
- **Seed production:** I can do this through the Neon CLI, without showing the connection string or saving it to a file. It adds the 30 synthetic listings and is safe to repeat.
- **Push the Neon setup files:** `neon.ts`, `package.json`, `package-lock.json` and `.gitignore` are still uncommitted. If Vercel deploys on push, this will also test that, and whether the listings survive a redeploy.

Want me to load the 30 listings into your live `production` database, then commit those four files and push them to `main`?

### Me, 1:13 PM

> yes

Steps Claude ran:

- Bash: Seed production, confirm the live page, then commit and push the Neon setup

**Claude, 1:13 PM**

The live site now shows the listings, and the push went through. Next: wait for that deploy to finish, then test the live page in a browser.

Steps Claude ran:

- Bash: Wait for the Vercel deploy, then test the live page at phone width

**Claude, 1:14 PM**

The skeleton is live at **https://build-challenge-khaki.vercel.app/**, showing real listings from your Neon `production` database.

- **Listings:** all 30 are loaded into `production`.
- **Deploy on push:** I pushed the Neon setup files to `main` (commit `a0d8cd4`), and Vercel deployed them automatically.
- **Data survives a redeploy:** the listings were still there afterwards.
- **Live page:** at phone width (360px), all three cards show, the Flip/Rent switch changes both the properties and the main figure, and nothing scrolls sideways.

**Not checked on the hosted site**
- **Edits showing on refresh:** this worked locally, but I didn't change live data to test it.
- **Previews using `dev`:** I can't see your Vercel settings. Check that the Preview values of `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are the `dev` strings. If they point at `production`, a preview build would run its migrations on your live database.

**Before you submit:** the repo's `README.md` is still the challenge brief. You'll need your own, along with the AI log and decision log. The iCloud problem, the 7-day branch expiry and the choice of placeholder picks are all good material for the decision log.

**Next step:** the return calculations and ranking spec, which is the heart of the project. To start it, tell me how Maya buys: cash or a loan, and the minimum profit or return that makes a deal worth her time. If you don't have a view, I'll propose standard assumptions for you to approve.

## Flip ranking and flip listing pages

Dec 26, 2026, 1:28 PM to 2:09 PM Pacific. Session `26ddc6c1`.

### Me, 1:28 PM

> Next, use @specs/flip-ranking-spec.md to create the logic for ranking the listings based on their flip score. Start by making the logic, and confirming it works. Don't touch the website until we're sure the logic works.

Steps Claude ran:

- Bash: List project files, config, and available test tooling
- Bash: Find where listing fields are used
- Bash: Read existing library, schema, tests, and docs
- Bash: Read the brief and check spec figures against seed data in memory

**Claude, 1:28 PM**

The spec's test values, bucket counts and stale warnings all match the seed data in an independent read-only calculation, so I have no open questions.

Steps Claude ran:

- Write: ~/.claude/plans/next-use-specs-flip-ranking-sp-logical-sloth-of-26ddc6c1-d52c-4276-910b-5344a902ebb2.md
- ToolSearch: select:ExitPlanMode

**Claude proposed a plan, 1:29 PM**

<details>
<summary>Read the plan</summary>

```markdown
# Flip ranking logic (no website changes)

## Context

The site shows hard-coded sample picks (P001, P003, P004). `specs/flip-ranking-spec.md` defines the real flip ranking by gap %. This step builds and proves that logic on its own. Connecting it to the site is a separate step, after you've confirmed the results.

I already recalculated the spec's figures from `data/properties.json` with a throwaway script. The six test rows, the 7 / 2 / 16 label counts, the top 3, the stale warnings and the "Known limits" claims all match. The spec needs no corrections.

## Files

**New: `lib/flip-ranking.ts`**: pure functions with no database, React or display text.

- `FlipAssumptions` and `DEFAULT_FLIP_ASSUMPTIONS`: the seven spec defaults, stored as whole percentages (70, not 0.70). This matches `formatFigure` in `lib/format.ts`.
- `scoreFlip(listing, assumptions = defaults)`: accepts the needed fields of the existing `Property` type (`db/schema.ts`, type-only import) and returns one of:
  - **Scored:** max offer, gap in dollars, gap %, each cost line, total cost, profit, return on cost, likely price, gap label (`under-limit` / `negotiable` / `too-expensive`), days label (`new` / `normal` / `stale`), and a `verifyEstimates` flag for stale listings under her limit.
  - **Can't score:** the list of fields (price, ARV, repairs) that are missing, zero or negative.
- `rankFlips(listings, { assumptions, includePending = false })`: hides pending listings by default, then sorts by gap %, then profit, then ID so the order never varies. Listings that can't be scored go last. The input list is not changed.

Notes:
- Results stay at full precision. Multiplying before dividing by 100 keeps exact 0% and −5% cutoffs from being missed through decimal error.
- Edits need no special code: pass a listing with a changed ARV or repairs, or pass changed assumptions.
- Repairs of $0 count as "can't score", as the spec says.

**New: `tests/flip-ranking.test.ts`**: reuses `makeProperty` (`tests/fixtures.ts`) and `parseListings` (`lib/parse-listings.ts`) with the real seed data.

- All six rows of the spec's test table
- Top 3, 25 non-pending listings, 7 / 2 / 16 counts, and the P023 / P004 / P029 warnings
- Pending hidden by default and shown on request
- Missing, zero and negative inputs: correct field named, sorted last
- Tie broken by profit
- Exact cutoffs: gap of 0% and −5%; 14, 15, 59 and 60 days
- Discount stops at 6% past 180 days
- Edits: ARV, repairs and max offer % change the ranking; buying, holding and selling costs change profit but not gap %
- ARV 10% lower leaves only P021 and P023 under the limit

**Not touched:** `app/`, `components/`, `lib/picks.ts` (the page reads it), `lib/deal-card.ts`, the database, and the spec. The on-screen messages and one-line reasons belong to the website step.

## Verification

1. Run `npm test`, `npm run typecheck` and `npm run lint`.
2. Run a throwaway script outside the repo that uses the new code to rank the seed data, and compare it with the independent calculation.
3. Show you the full ranked table to check before any website work.
4. Confirm with `git status` that only the two new files were added. Nothing is committed unless you ask.
```

</details>

*Me, 1:29 PM: approved the plan*

Steps Claude ran:

- Bash: Add ranking logic and tests, then run all checks and an independent comparison
- Bash: Correct a test comment and rerun tests

**Claude, 1:30 PM**

The flip ranking logic works and matches your spec, and I haven't touched the website. All tests, the type check and lint pass. All 30 seed listings also match a separate calculation I wrote directly from the spec's formulas.

These are the listings at or near Maya's limit, with pending ones hidden:

| Rank | Listing | List price | Max offer | Gap % | Profit | Label |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | P023 | $134,000 | $163,200 | 21.8% | $74,800 | Under her limit, **check estimates** |
| 2 | P021 | $189,000 | $225,000 | 19.0% | $100,080 | Under her limit |
| 3 | P004 | $147,000 | $160,300 | 9.0% | $58,520 | Under her limit, **check estimates** |
| 4 | P029 | $194,000 | $207,900 | 7.2% | $76,920 | Under her limit, **check estimates** |
| 5 | P011 | $187,000 | $198,100 | 5.9% | $65,000 | Under her limit |
| 6 | P024 | $95,000 | $99,300 | 4.5% | $31,680 | Under her limit |
| 7 | P017 | $166,000 | $171,100 | 3.1% | $51,880 | Under her limit |
| 8 | P007 | $287,000 | $285,700 | −0.5% | $77,160 | Worth negotiating |
| 9 | P001 | $156,000 | $152,800 | −2.1% | $40,200 | Worth negotiating |

The other 16 are too expensive, from P008 (−8.6%) down to P014 (−48.0%).

The tests also cover pending and incomplete listings, ties, the exact label cutoffs, the 6% discount cap, and edits to the estimates and assumptions.

**Worth knowing before the website step**
- **Two of the top 3 carry the stale warning:** P023 has been listed 87 days and P004 78 days. The warning should be easy to see on those cards.
- **$0 repairs means "Can't score":** that follows your spec, but a move-in-ready house would drop to the bottom of the list. No seed listing has this today.

The logic is in [lib/flip-ranking.ts](../../lib/flip-ranking.ts) and the tests are in [tests/flip-ranking.test.ts](../../tests/flip-ranking.test.ts). I haven't committed anything. Your [spec file](../../specs/flip-ranking-spec.md) isn't in git yet either, so include it when you commit.

If the ranking looks right to you, the next step is replacing the website's sample flip picks with it.

### Me, 1:32 PM

> Now continue using the spec to update the info on the website: populate it with the top three and include the info requested on the spec

Steps Claude ran:

- Bash: Read UI components, pages, styles, and list Next.js docs
- Bash: Read installed Next.js docs for dynamic routes and not-found
- Bash: Read installed Next.js docs for dynamic routes and not-found
- Bash: Locate the bundled Next.js docs
- Read: ~/build-challenge/app/layout.tsx
- Read: ~/build-challenge/app/globals.css
- Bash: Check git state and read the Next.js route docs

**Claude asked, 1:32 PM**

- The flip spec describes a main list and a separate listing page (profit line by line, max offer, likely price, editable ARV, repairs and assumptions). Today the site has only the main screen with three cards. How much should this step cover?
  - Cards + editable page (Recommended): Real top 3 on the main screen, plus a page for each listing with the full breakdown and working edits. Covers the spec's whole display table except the filter for pending listings.
  - Cards + read-only page: Real top 3, plus a page for each listing showing the full breakdown and default assumptions. Editing comes later.
  - Cards only: Real top 3 with gap %, profit, labels, warnings and one-line reasons. The listing page comes later.
- If editing is included, how long should Maya's changes to ARV, repairs and assumptions last?
  - In this browser (Recommended): Edits survive a refresh and re-rank the main screen on the same device. A reset button restores the defaults. No sign-in or database change needed.
  - Until refresh: Edits work as a quick what-if and carry between pages, but refreshing clears them.
  - Not applicable: Choose this if editing is not part of this step.

### My answers, 1:34 PM

- The flip spec describes a main list and a separate listing page (profit line by line, max offer, likely price, editable ARV, repairs and assumptions). Today the site has only the main screen with three cards. How much should this step cover?
  - **Cards + editable page (Recommended)**
- If editing is included, how long should Maya's changes to ARV, repairs and assumptions last?
  - **In this browser (Recommended)**

Steps Claude ran:

- Write: ~/.claude/plans/next-use-specs-flip-ranking-sp-logical-sloth-of-26ddc6c1-d52c-4276-910b-5344a902ebb2.md

**Claude proposed a plan, 1:34 PM**

<details>
<summary>Read the plan</summary>

```markdown
# Flip ranking logic (no website changes)

## Context

The site shows hard-coded sample picks (P001, P003, P004). `specs/flip-ranking-spec.md` defines the real flip ranking by gap %. This step builds and proves that logic on its own. Connecting it to the site is a separate step, after you've confirmed the results.

I already recalculated the spec's figures from `data/properties.json` with a throwaway script. The six test rows, the 7 / 2 / 16 label counts, the top 3, the stale warnings and the "Known limits" claims all match. The spec needs no corrections.

## Files

**New: `lib/flip-ranking.ts`**: pure functions with no database, React or display text.

- `FlipAssumptions` and `DEFAULT_FLIP_ASSUMPTIONS`: the seven spec defaults, stored as whole percentages (70, not 0.70). This matches `formatFigure` in `lib/format.ts`.
- `scoreFlip(listing, assumptions = defaults)`: accepts the needed fields of the existing `Property` type (`db/schema.ts`, type-only import) and returns one of:
  - **Scored:** max offer, gap in dollars, gap %, each cost line, total cost, profit, return on cost, likely price, gap label (`under-limit` / `negotiable` / `too-expensive`), days label (`new` / `normal` / `stale`), and a `verifyEstimates` flag for stale listings under her limit.
  - **Can't score:** the list of fields (price, ARV, repairs) that are missing, zero or negative.
- `rankFlips(listings, { assumptions, includePending = false })`: hides pending listings by default, then sorts by gap %, then profit, then ID so the order never varies. Listings that can't be scored go last. The input list is not changed.

Notes:
- Results stay at full precision. Multiplying before dividing by 100 keeps exact 0% and −5% cutoffs from being missed through decimal error.
- Edits need no special code: pass a listing with a changed ARV or repairs, or pass changed assumptions.
- Repairs of $0 count as "can't score", as the spec says.

**New: `tests/flip-ranking.test.ts`**: reuses `makeProperty` (`tests/fixtures.ts`) and `parseListings` (`lib/parse-listings.ts`) with the real seed data.

- All six rows of the spec's test table
- Top 3, 25 non-pending listings, 7 / 2 / 16 counts, and the P023 / P004 / P029 warnings
- Pending hidden by default and shown on request
- Missing, zero and negative inputs: correct field named, sorted last
- Tie broken by profit
- Exact cutoffs: gap of 0% and −5%; 14, 15, 59 and 60 days
- Discount stops at 6% past 180 days
- Edits: ARV, repairs and max offer % change the ranking; buying, holding and selling costs change profit but not gap %
- ARV 10% lower leaves only P021 and P023 under the limit

**Not touched:** `app/`, `components/`, `lib/picks.ts` (the page reads it), `lib/deal-card.ts`, the database, and the spec. The on-screen messages and one-line reasons belong to the website step.

## Verification

1. Run `npm test`, `npm run typecheck` and `npm run lint`.
2. Run a throwaway script outside the repo that uses the new code to rank the seed data, and compare it with the independent calculation.
3. Show you the full ranked table to check before any website work.
4. Confirm with `git status` that only the two new files were added. Nothing is committed unless you ask.
```

</details>

*Me, 1:35 PM: rejected the plan*

*Me, 1:35 PM: interrupted Claude*

### Me, 1:35 PM

> hold off on the listings page. Just build the main screen for now.

Steps Claude ran:

- Write: ~/.claude/plans/next-use-specs-flip-ranking-sp-logical-sloth-of-26ddc6c1-d52c-4276-910b-5344a902ebb2.md

**Claude proposed a plan, 1:36 PM**

<details>
<summary>Read the plan</summary>

```markdown
# Show the real top 3 flips on the main screen

## Context

The ranking logic (`lib/flip-ranking.ts`) is built, tested and committed, but the Flip tab still shows hard-coded sample picks. This step replaces them with the real top 3 and the "Main list" information from `specs/flip-ranking-spec.md`. The listing page and all editing are on hold, at your request.

## What Maya will see

**Flip tab: the real top 3 (P023, P021, P004 with today's data)**
- Large figure: **Room under max offer** (gap %), with its label, such as "Under your limit"
- Address, city, list price and estimated profit
- One-line reason: "Listed 19.0% under your max offer. Estimated profit $100,080."
- Days-listed label and message. P023 and P004 instead get a clearly visible warning: "Looks great on paper, but hasn't sold. Check the ARV and repairs first."
- The existing beds, baths, size and status line stays

The line above the cards changes from "Sample picks" to a short explanation: max offer is 70% of ARV (after-repair value) minus repairs, ARV and repairs are estimates, and profit assumes an all-cash purchase held for 6 months.

ARV and repairs come off the flip cards, because the spec puts them on the listing page only. Until that page exists, they won't be visible for flips.

**Rent tab:** unchanged, and still labeled as sample picks because rental ranking isn't specified yet.

## Changes

| File | Change |
| --- | --- |
| `db/queries.ts` | Replace `getPropertiesByIds` with `getProperties()`, since ranking needs every listing |
| `app/page.tsx` | Rank on the server with `rankFlips`, take the first 3, and build the cards |
| `lib/picks.ts` | Remove the sample flip picks; keep the rent ones |
| `lib/flip-text.ts` (new) | Wording for labels, days messages, warning, reason and "Can't score" |
| `lib/deal-card.ts` | Build flip cards from ranking results, using the existing `figures` and `sections`; add optional badge and warning fields |
| `components/deal-card.tsx`, `components/picks-view.tsx` | Show the new fields and the new explanation line |
| `lib/format.ts` | Percentages always show one decimal (19.0%, not 19%), as in the spec |

All math comes from `rankFlips`; nothing is recalculated in the UI. The 70% and 6 months in the explanation are read from `DEFAULT_FLIP_ASSUMPTIONS`. If fewer than three listings can be scored, the card says "Can't score" and names the missing field.

## Not included

Listing pages, editing, the full list and pending filter, shortlist, rental ranking, and database changes.

## Verification

1. **Tests:** update the card, format and seed tests. Add tests for the top 3 cards against the spec's values, the warnings, reasons above and below the limit, and "Can't score".
2. Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`.
3. Run the site with the dev database. Check the three cards against the spec, switch to Rent and back, and check phone (360px) and desktop widths.
4. Nothing is committed or deployed unless you ask.
```

</details>

*Me, 1:36 PM: approved the plan*

Steps Claude ran:

- Bash: Build the main screen changes, then run tests, type check, lint and build

**Claude, 1:37 PM**

Tests, type check, lint and build all pass. Next I'll check the running page against the dev database.

Steps Claude ran:

- Bash: Run the site locally, check both tabs and capture desktop and phone screenshots
- Read: [scratchpad]/desktop.png
- Read: [scratchpad]/phone.png

**Claude, 1:37 PM**

The Flip tab now shows your real top 3, ranked live from the listings in the database. All tests, the type check, lint and the production build pass. I also ran the site against the dev database at desktop and phone (360px) widths, and the figures match your spec.

| Rank | Listing | Room under max offer | List price | Est. profit | Time-listed note |
| --- | --- | --- | --- | --- | --- |
| 1 | 1238 Ash Dr, Atlanta (P023) | 21.8% | $134,000 | $74,800 | Warning: hasn't sold, check the ARV and repairs |
| 2 | 754 Mesquite Dr, Dallas (P021) | 19.0% | $189,000 | $100,080 | Normal: some room to negotiate |
| 3 | 2765 Walnut Dr, Dallas (P004) | 9.0% | $147,000 | $58,520 | Warning: hasn't sold, check the ARV and repairs |

Each card also has the "Under your limit" label and the one-line reason. A line above the cards explains the 70% rule, says ARV and repairs are estimates, and gives the all-cash, 6-month assumption. The Rent tab still shows sample picks and says so.

**Two things you may notice**
- **ARV and repairs aren't visible for flips yet:** the spec puts them on the listing page, which is on hold. Two cards tell Maya to check numbers she can't see, so you may want them on the cards until that page exists.
- **"New, listed 87 days" looks contradictory:** "New" is the status stored in the listing data, not the spec's days-listed label. I'd drop the status from flip cards, since pending listings are already hidden.

Nothing is committed or deployed yet. The main changes are in [lib/deal-card.ts](../../lib/deal-card.ts), [lib/flip-text.ts](../../lib/flip-text.ts) and [app/page.tsx](../../app/page.tsx).

Do you want me to show ARV and repairs on the flip cards for now, and remove the "New"/"Active" status from them?

### Me, 1:38 PM

> include new/active, but don't include the ARV and repairs on the flip cards

**Claude, 1:38 PM**

That's how the flip cards already work, so I haven't changed anything: they show the New/Active status and leave out ARV and repairs.

The main screen is finished for this step, but it isn't committed or deployed yet. Pushing to `main` would update the live site.

Do you want me to commit the main screen changes and push them to `main`?

### Me, 1:38 PM

> yes commit and push

Steps Claude ran:

- Bash: Test, commit the main screen changes and push to main

**Claude, 1:38 PM**

The main screen changes are committed and pushed to `main` as `2396aad`, with all 61 tests passing.

If Vercel is connected to this repo as your skeleton spec describes, the push starts a deploy to the live site. I haven't checked that deploy or the live page. When it finishes, the Flip tab should show 1238 Ash Dr, 754 Mesquite Dr and 2765 Walnut Dr, as long as the production database has the same 30 listings as dev. If you see "No listings have been loaded yet" instead, the production database still needs to be seeded.

The listing page is the next part of the flip spec whenever you want to pick it up. The plan we set aside covers the full profit breakdown and editable ARV, repairs and assumptions.

### Me, 1:43 PM

> a few changes before moving to to the listings page. Get rid of the blurbs on the main page that say "looks great on paper..." and the "why". include next to the "room under max offer" in the same sized text the estimated profit, and replace the estimated profit text below with the total cost.

Steps Claude ran:

- Bash: Update the flip cards, run all checks and capture screenshots

**Claude, 1:44 PM**

Checks pass, so I'm looking at the screenshots at the narrowest desktop width (1024px) and on a phone (360px).

Steps Claude ran:

- Read: [scratchpad]/desktop.png
- Read: [scratchpad]/phone.png

**Claude, 1:44 PM**

The flip cards are updated the way you asked. All tests, the type check, lint and the build pass, and I checked the running page at desktop and phone widths.

- **Removed:** the "Looks great on paper…" warning and the "Why" section.
- **Side by side, same size:** Room under max offer and estimated profit. I made both numbers slightly smaller than before so they fit together on a phone. The rent figure uses the same size.
- **Total cost** replaces profit under the list price:

| Listing | Room under max offer | Est. profit | List price | Total cost (est.) |
| --- | --- | --- | --- | --- |
| 1238 Ash Dr | 21.8% | $74,800 | $134,000 | $160,720 |
| 754 Mesquite Dr | 19.0% | $100,080 | $189,000 | $231,120 |
| 2765 Walnut Dr | 9.0% | $58,520 | $147,000 | $179,760 |

- **Total cost and profit don't add up to ARV:** total cost follows your spec, so it leaves out the 8% selling costs. Those come off the resale price instead. The listing page can show that line by line.
- **Time-listed note on all three cards:** the warning used to take its place on Ash Dr and Walnut Dr. They now say "Time listed: Stale. More room to negotiate, but ask why it hasn't sold."
- **Your spec is now out of date:** it still lists the one-line reason and the stronger warning for the main list, and doesn't mention total cost there. I haven't edited it.

These changes aren't committed yet.

Do you want me to update the spec to match, then commit both and push to `main`, which would update the live site?

### Me, 1:45 PM

> yes, do all of that

Steps Claude ran:

- Bash: Update the spec, run checks in parallel, commit and push to main

**Claude, 1:45 PM**

Nothing ran, so I'm splitting this into simpler steps.

Steps Claude ran:

- Write: [scratchpad]/spec.py
- Bash: Run the test suite
- Bash: Run lint
- Bash: Run the type check
- Bash: Update the spec and review the pending changes
- Bash: Commit the changes and push to main

**Claude, 1:45 PM**

The spec now matches the main screen, and everything is committed and pushed to `main` as `5ab60a0`. Tests, lint and the type check all passed right before the commit.

**Spec changes** in [specs/flip-ranking-spec.md](../../specs/flip-ranking-spec.md):
- The main list now includes total cost, with estimated profit beside room under max offer at the same size.
- The one-line reason and the "Looks great on paper…" warning are now listed for the listing page only. That's my assumption about where you'd want them, so tell me if you'd rather drop them completely.

The push should start a Vercel deploy if the repo is connected. I haven't checked the deploy or the live page, so take a quick look once it finishes.

The listing page is next whenever you're ready.

### Me, 1:46 PM

> right align the profit text

Steps Claude ran:

- Bash: Right-align the profit label and value
- Bash: Run the test suite
- Bash: Run lint
- Bash: Build, run the site and capture screenshots
- Read: [scratchpad]/desktop.png
- Read: [scratchpad]/phone.png

**Claude, 1:47 PM**

The profit label and number are now right-aligned, in line with the list price and total cost below them. I checked it at desktop and phone widths, and the tests, lint and build pass.

It's a one-line change in [components/deal-card.tsx](../../components/deal-card.tsx#L21), and it isn't committed yet.

Do you want me to commit this and push it to `main`, which would update the live site?

### Me, 1:50 PM

> For each of the 3 top listings, I want you to be able to click on it to display more info about the details. This is where you include all the details in the spec

**Claude, 1:50 PM**

You already chose an editable page with edits saved in the browser, so I have no open questions. I'm updating the plan to fit the current cards.

Steps Claude ran:

- Write: ~/.claude/plans/next-use-specs-flip-ranking-sp-logical-sloth-of-26ddc6c1-d52c-4276-910b-5344a902ebb2.md

**Claude proposed a plan, 1:50 PM**

<details>
<summary>Read the plan</summary>

```markdown
# Show the real top 3 flips on the main screen

## Context

The ranking logic (`lib/flip-ranking.ts`) is built, tested and committed, but the Flip tab still shows hard-coded sample picks. This step replaces them with the real top 3 and the "Main list" information from `specs/flip-ranking-spec.md`. The listing page and all editing are on hold, at your request.

## What Maya will see

**Flip tab: the real top 3 (P023, P021, P004 with today's data)**
- Large figure: **Room under max offer** (gap %), with its label, such as "Under your limit"
- Address, city, list price and estimated profit
- One-line reason: "Listed 19.0% under your max offer. Estimated profit $100,080."
- Days-listed label and message. P023 and P004 instead get a clearly visible warning: "Looks great on paper, but hasn't sold. Check the ARV and repairs first."
- The existing beds, baths, size and status line stays

The line above the cards changes from "Sample picks" to a short explanation: max offer is 70% of ARV (after-repair value) minus repairs, ARV and repairs are estimates, and profit assumes an all-cash purchase held for 6 months.

ARV and repairs come off the flip cards, because the spec puts them on the listing page only. Until that page exists, they won't be visible for flips.

**Rent tab:** unchanged, and still labeled as sample picks because rental ranking isn't specified yet.

## Changes

| File | Change |
| --- | --- |
| `db/queries.ts` | Replace `getPropertiesByIds` with `getProperties()`, since ranking needs every listing |
| `app/page.tsx` | Rank on the server with `rankFlips`, take the first 3, and build the cards |
| `lib/picks.ts` | Remove the sample flip picks; keep the rent ones |
| `lib/flip-text.ts` (new) | Wording for labels, days messages, warning, reason and "Can't score" |
| `lib/deal-card.ts` | Build flip cards from ranking results, using the existing `figures` and `sections`; add optional badge and warning fields |
| `components/deal-card.tsx`, `components/picks-view.tsx` | Show the new fields and the new explanation line |
| `lib/format.ts` | Percentages always show one decimal (19.0%, not 19%), as in the spec |

All math comes from `rankFlips`; nothing is recalculated in the UI. The 70% and 6 months in the explanation are read from `DEFAULT_FLIP_ASSUMPTIONS`. If fewer than three listings can be scored, the card says "Can't score" and names the missing field.

## Not included

Listing pages, editing, the full list and pending filter, shortlist, rental ranking, and database changes.

## Verification

1. **Tests:** update the card, format and seed tests. Add tests for the top 3 cards against the spec's values, the warnings, reasons above and below the limit, and "Can't score".
2. Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`.
3. Run the site with the dev database. Check the three cards against the spec, switch to Rent and back, and check phone (360px) and desktop widths.
4. Nothing is committed or deployed unless you ask.
```

</details>

*Me, 1:51 PM: approved the plan*

Steps Claude ran:

- Bash: Read current card, text and page code
- Bash: Read Next.js guidance on params with cache components and prefetching

**Claude, 1:52 PM**

The page needs its own loading boundary because `cacheComponents` is on. Building it now.

Steps Claude ran:

- Bash: Add the listing page, edit storage, clickable cards and tests

**Claude, 1:53 PM**

The shell refused that script, so nothing was written. I'll create the files directly instead.

Steps Claude ran:

- Write: ~/build-challenge/lib/flip-edits.ts
- Write: ~/build-challenge/components/use-flip-edits.ts
- Write: ~/build-challenge/components/number-field.tsx
- Write: ~/build-challenge/components/listing-view.tsx
- Write: ~/build-challenge/app/listings/[id]/page.tsx
- Write: ~/build-challenge/app/listings/[id]/loading.tsx
- Write: ~/build-challenge/app/listings/[id]/not-found.tsx
- Write: [scratchpad]/edit.py
- Write: ~/build-challenge/tests/flip-edits.test.ts
- Write: ~/build-challenge/tests/listing-view.test.tsx
- Write: [scratchpad]/flow.mjs
- Bash: Apply the edits to existing files
- Bash: Run the test suite
- Bash: Run lint
- Bash: Run the type check

**Claude, 1:55 PM**

All 88 tests, lint and the type check pass. Next I'll build it and go through the whole flow in a real browser.

Steps Claude ran:

- Bash: Build, start the site and run the browser walkthrough

**Claude, 1:56 PM**

The whole-card click didn't register. I'll find out whether that's the page or my test script.

Steps Claude ran:

- Write: [scratchpad]/probe.mjs
- Bash: Probe what a click on a card actually hits

**Claude, 1:56 PM**

Cards open correctly. My script clicked before its page reload had finished, so I'm fixing it to wait for the new page.

Steps Claude ran:

- Bash: Fix the script's page wait and rerun the browser walkthrough
- Bash: Count only visible headings and rerun the walkthrough

**Claude, 1:57 PM**

The whole flow passes with no console errors. Now a look at the layout.

Steps Claude ran:

- Read: [scratchpad]/listing-desktop.png
- Read: [scratchpad]/listing-phone.png
- Read: [scratchpad]/main.png

**Claude, 1:57 PM**

You can now click anywhere on a top 3 flip card to open a page with all the listing details from your spec. All 88 tests, the type check, lint and the build pass. I also clicked through the whole flow in a real browser against the dev database, with no console errors, and checked the layout at phone and desktop widths.

**On each listing's page**
- **Summary:** rank out of 25, room under max offer, estimated profit, the one-line reason, and the time-listed note. The "Looks great on paper…" warning appears here for Ash Dr and Walnut Dr.
- **Max offer:** how it's worked out, and how far the list price sits under or over it in dollars.
- **Profit, line by line:** every cost, the total cost, and the selling costs that come off the resale price.
- **Other measures:** return on cost (assumes all cash) and likely price (an estimate).
- **Editing:** Maya can change ARV and repairs for that listing, plus all seven assumptions, which apply to every flip. Each assumption says whether it comes from a published source or is our own.

**How edits behave**
- Figures update as she types, and the top 3 re-rank to match.
- Edits are saved in that browser only, so they won't follow her from laptop to phone.
- When edits are in use, the main screen says so and offers "Reset all edits". That matters because an edit can push a listing out of the top 3.
- Blank, zero or out-of-range numbers show an error, and the last valid figures stay on screen.

Only the top 3 are linked for now, and Rent cards aren't clickable. The page itself is in [components/listing-view.tsx](../../components/listing-view.tsx), and the edit rules are in [lib/flip-edits.ts](../../lib/flip-edits.ts).

None of this is committed yet.

Do you want me to commit the listing page and push it to `main`, which would update the live site?

### Me, 2:09 PM

> yes

Steps Claude ran:

- Bash: Commit the listing page and push to main

**Claude, 2:09 PM**

The listing pages are committed and pushed to `main` as `ac44ce7`. If Vercel is connected to this repo, the push should start a deploy. I haven't checked the deploy or the live site.

Once it finishes, try this on the live page:
1. Click a flip card and confirm its details page opens.
2. Change the ARV, refresh, and check that your edit is still there.
3. Go back to the main screen and click "Reset all edits".

The flip spec is now covered except for the filter that shows pending listings. From the challenge brief, the main gaps in the product are:
- **Browsing and narrowing all the listings:** Maya can only reach the top 3 from the main screen. The pending filter would fit here.
- **A saved shortlist:** the database table exists, but nothing uses it yet.
- **Rental ranking:** the Rent tab still shows sample picks.

I'd do the full list with filters next, since the brief requires it and the listing pages it would link to already work.

## Rental ranking and rental listing pages

Dec 26, 2026, 3:01 PM to 4:24 PM Pacific. Session `587da7e0`.

### Me, 3:01 PM

> using @specs/rental-ranking-spec.md  create the rent page of the ranking. use the same format as the flip page. start with just the main page, don't do the individuals yet. ask clarifying questions to build a plan

**Claude, 3:01 PM**

I'll look at how the flip page is built first, so the questions are specific.

Steps Claude ran:

- Bash: List project files, sizes and package config
- Bash: Show recent commit contents and folder listing
- Bash: Read the main page, card and ranking code
- Bash: Read schema, tests, listing page and brief
- Bash: Read skeleton and flip specs and seed data

**Claude, 3:01 PM**

The main question is where the spec and the flip card you've since simplified disagree. I'll read the remaining tests and check the spec's numbers against the seed data before asking.

Steps Claude ran:

- Bash: Read tests, listing view and challenge brief
- Bash: Recompute the spec's rental figures from seed data

**Claude, 3:01 PM**

I've recomputed the spec's figures from the seed data. All 9 test rows, the label counts (6/5/14) and the top 3 (P021, P004, P023) match, so the open questions are all about the page itself.

**Claude asked, 3:01 PM**

- The rental spec puts warnings and a one-line reason on the main list, but you removed both from the flip cards. All three current rental picks trigger a warning. What should the rent cards show?
  - Warnings only (Recommended): Show the warning, skip the reason line because it repeats the large figures. All of today's top 3 rely on unusually high rents, so Maya should see that before clicking.
  - Neither, match flip: Exactly the flip layout. Warnings wait for the listing page, and I'd update the spec to say so.
  - Both, as in the spec: Follow the spec literally. These cards would be the tallest.
- Flip cards show list price and total cost under the large figures. What should sit under them on rent cards? (The rental spec leaves total cost and rent off the main list.)
  - List price + rent (Recommended): Keeps two rows like the flip card. Rent drives the whole ranking, and it is the number the high-rent warning asks Maya to check. I'd update the spec.
  - List price + total cost: Same rows as the flip card. Total cost here is price plus repairs only, so it differs from the flip figure ($216,000 vs $231,120 for P021). I'd update the spec.
  - List price only: Exactly what the spec's table says.
- Flip cards open a listing page, but that page only has flip numbers today. What should clicking a rent card do until the rental listing page exists?
  - Not clickable yet (Recommended): No link and no "View details". Avoids sending Maya from a rental pick to a flip analysis. Easy to turn on later.
  - Open the flip page: Uses the existing page, so she can see the property, but every number there is about flipping.
- Maya can already edit a listing's repair estimate on the flip page, and it's saved in her browser. Should that edit also change the rental ranking?
  - Yes, share repairs (Recommended): It's the same house, so one repair estimate applies to both tabs. Edited rent cards show "Edited", with a way to reset.
  - No, keep separate: Rent always uses the original listing figures until it has its own edit page. Useful if she'd renovate less for a rental.

### My answers, 3:02 PM

- The rental spec puts warnings and a one-line reason on the main list, but you removed both from the flip cards. All three current rental picks trigger a warning. What should the rent cards show?
  - **Neither, match flip**
- Flip cards show list price and total cost under the large figures. What should sit under them on rent cards? (The rental spec leaves total cost and rent off the main list.)
  - **List price + rent (Recommended)**
- Flip cards open a listing page, but that page only has flip numbers today. What should clicking a rent card do until the rental listing page exists?
  - **Not clickable yet (Recommended)**
- Maya can already edit a listing's repair estimate on the flip page, and it's saved in her browser. Should that edit also change the rental ranking?
  - **Yes, share repairs (Recommended)**

Steps Claude ran:

- Write: ~/.claude/plans/using-specs-rental-ranking-spe-crystalline-tarjan-of-587da7e0-5aed-4e36-a012-caa47a7b2434.md
- ToolSearch: select:ExitPlanMode

**Claude proposed a plan, 3:03 PM**

<details>
<summary>Read the plan</summary>

````markdown
# Real rental ranking on the Rent tab

## Context

The Rent tab shows three placeholder picks (`SAMPLE_RENT_PICKS`) with the note "Rental ranking isn't live yet." This replaces them with the real top 3 from `specs/rental-ranking-spec.md`, in the same format as the Flip tab. Main page only: the rental listing page and editable rental assumptions come later.

I recomputed the spec from the seed data. All 9 test rows, the 6/5/14 label counts and the top 3 (P021, P004, P023) match.

## Decisions

- **Layout matches the flip cards.** No warnings and no one-line reason on the main list. They wait for the listing page.
- **Figures under the headlines:** list price and rent (est.).
- **Rent cards are not clickable** until the rental listing page exists.
- **Repair edits are shared.** A repair estimate edited on the flip page also changes the rental ranking.

## What a rent card shows

```
#1  754 Mesquite Dr
    Dallas, TX · Edited (only if repairs were edited)

Yearly return        Cash flow
before loan             (est.)
10.3%                  $843/mo
Covers the loan comfortably

List price            $189,000
Rent (est.)          $3,840/mo
------------------------------
Time listed: Normal
Some room to negotiate.
------------------------------
beds, baths, sqft · status, days listed
```

Explanation above the cards: "Ranked by yearly return before loan: a year's rent minus running costs, as a percent of price plus repairs. Rent and repairs are estimates. Cash flow assumes you put 25% down on a 30-year loan at 7.75% and pay for repairs in cash." The loan numbers come from the assumptions object, not fixed text.

## Changes

1. **New `lib/rental-ranking.ts`**, mirroring `lib/flip-ranking.ts`
   - `DEFAULT_RENTAL_ASSUMPTIONS`, including the per-state vacancy, tax and insurance table.
   - `scoreRental` returns every spec figure, unrounded: cost lines, total cost, NOI, cap rate, loan payment, cash flow, cash-on-cash, DSCR and its label, days label. It also returns the high-rent and stale-warning flags, ready for the listing page but not shown yet. A 0% loan rate uses loan ÷ months.
   - It returns "unscored" when price, repairs or rent is missing or not above 0, or the state has no defaults.
   - `rankRentals` sorts by cap rate, then cash flow, then ID. Unscored listings go last and pending ones are hidden.
   - Reuse `isPending`, `isUsable`, `percentOf`, `getDaysLabel` and `DaysLabel` by exporting them from `lib/flip-ranking.ts`.
2. **New `lib/rental-text.ts`:** loan labels, the "Can't score" reason (names the field or state) and `rentalExplanation`. Reuses `DAYS_TEXT` from `lib/flip-text.ts`.
3. **`lib/deal-card.ts`:** rewrite `buildRentCards` to take ranked results, like `buildFlipCards`, with no `href`. `components/deal-card.tsx` needs no changes.
4. **`lib/flip-edits.ts`:** add helpers to check whether a listing's repairs were edited, and to clear repair edits only.
5. **`components/picks-view.tsx`:** rank rentals with `applyEstimates` and take the top 3. If any repairs are edited, show "Using your repair edits." with a "Reset repair edits" button. It leaves ARV and flip assumption edits alone, since they don't affect this tab.
6. **`lib/picks.ts`:** remove `SAMPLE_RENT_PICKS`, keep `Mode`.
7. **`specs/rental-ranking-spec.md`:** update the "What the website shows" table and nearby text to match the decisions: rent on the main list; warnings and reason on the listing page only; repair edits shared with flips. Update any README text that still calls rent picks samples.

## Tests

- **New `tests/rental-ranking.test.ts`:** all 9 spec rows; P021's cost lines; top 3; 25 ranked; label counts 6/5/14; both warning lists; P024 "Barely covers the loan"; pending hidden; missing rent and unknown state unscored and last; tie-break; 0% loan rate; changing the loan rate keeps the order.
- **`tests/deal-card.test.tsx`:** replace the sample rent tests with the top 3 cards' displayed figures, no link, negative cash flow, "Can't score" and the explanation text.
- **`tests/flip-edits.test.ts`:** clearing repair edits keeps ARV and assumption edits.
- **`tests/seed-data.test.ts`:** remove the sample picks test.

## Verification

1. Before coding, read the relevant guide in `node_modules/next/dist/docs/`, as `AGENTS.md` requires.
2. Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`.
3. Run `npm run dev` and check in a browser:
   - Rent shows P021 (10.3%, $843/mo), P004 (8.0%, $333/mo) and P023 (7.5%, $216/mo), and the cards don't link anywhere.
   - Raising P023's repairs by $1,000 on its flip page moves P001 to third on Rent. Resetting restores P023, and a separate ARV edit survives.
   - The Flip tab is unchanged, and the Rent tab fits at 360px and desktop widths.

I won't commit unless you ask.
````

</details>

*Me, 3:03 PM: approved the plan*

Steps Claude ran:

- Bash: Read Next.js guide, README mentions and existing tests
- Bash: Implement rental ranking, tests and spec update, then run all checks

**Claude, 3:04 PM**

The only failure is my test: `<a` also matches `<article`. I'll fix that, then check the page in a real browser.

Steps Claude ran:

- Bash: Fix test, rerun, and look for an available browser
- Bash: Serve the production build locally on port 3917
- Bash: Drive the page in headless Chrome and take screenshots
- Bash: Read the server failure output

**Claude, 3:05 PM**

`npx` mangled the port option, so I'll call Next directly.

Steps Claude ran:

- Bash: Serve the production build locally on port 3917
- Bash: Wait for the server, then run the browser check
- Read: [scratchpad]/pw/desk.png
- Read: [scratchpad]/pw/phone.png
- ToolSearch: select:TaskStop
- TaskStop
- Bash: Final type check, lint and status

**Claude, 3:05 PM**

The Rent tab now shows the real top 3 rentals, in the same card format as Flip:

| Rank | Listing | Yearly return before loan | Cash flow (est.) |
| --- | --- | --- | --- |
| 1 | P021, 754 Mesquite Dr | 10.3% | $843/mo |
| 2 | P004, 2765 Walnut Dr | 8.0% | $333/mo |
| 3 | P023, 1238 Ash Dr | 7.5% | $216/mo |

All 119 tests pass, including every row of the spec's test values, and so do the type check, lint and build. I also checked the page in Chrome at desktop and 360px phone widths, and the Flip tab's picks and figures are unchanged.

- **Cards:** list price and estimated rent sit under the two large figures. There are no warnings or one-line reason, and the cards don't link anywhere yet.
- **Repair edits:** a repair estimate changed on a flip page now also re-ranks rentals. The Rent tab then shows "Using your repair edits" with a reset button, which leaves ARV and other flip edits alone.
- **Third place is very close:** adding $1,000 to P023's repairs puts P001 in the top 3 instead.
- **Spec:** I updated [rental-ranking-spec.md](../../specs/rental-ranking-spec.md) to match your choices.

All three picks trigger one of the spec's "check the rent" warnings, and nothing on the Rent tab says so yet. The warnings are already calculated and tested in [rental-ranking.ts](../../lib/rental-ranking.ts), so the rental listing page only needs to display them. I'd build that page next.

Nothing is committed yet, and the spec file is still untracked in git, so include it when you commit.

### Me, 4:21 PM

> okay it's working, now do the same shift that was done for the flip ranking page, where specified parts are moved to individually clicking on each card. Move the "covers the loan comfortably" also to the individual cards

**Claude, 4:21 PM**

I'll build the rental listing page the way the flip one works, so I'm reading the rest of that page first.

Steps Claude ran:

- Bash: Read the flip listing page, its tests and Next.js URL-state docs
- Bash: Read the spec's current display rules

**Claude, 4:22 PM**

The URL is the tidiest place to keep the selected tab, so "Back to picks" and the browser's back button both return to Rent. Building it now.

Steps Claude ran:

- Bash: Build the rental listing page, edits, tests and spec update, then run all checks

**Claude, 4:23 PM**

All checks pass. Next, the full click-through in a real browser, including edits, resets and going back.

Steps Claude ran:

- Bash: Add a rounding test, then serve the build on port 3917
- Bash: Click through the rental pages in headless Chrome

**Claude, 4:24 PM**

The page behaves correctly so far. The stop was my script matching three "ARV" fields, so I'll narrow that and finish the run.

Steps Claude ran:

- Bash: Rerun the click-through and show the remaining steps
- Read: [scratchpad]/pw/detail.png
- Read: [scratchpad]/pw/list.png
- Read: [scratchpad]/pw/detail-phone.png

**Claude, 4:24 PM**

Everything works. One wording fix: the assumptions panel says its changes apply to every rental, but the state costs apply only to that state.

Steps Claude ran:

- TaskStop
- Bash: Fix the panel wording and rerun all checks

**Claude, 4:24 PM**

Each rent card now opens its own rental page, built like the flip one, and "Covers the loan comfortably" has moved there from the main list. All 138 tests, the type check, lint and build pass. I also clicked through both tabs in Chrome and checked the new page at phone width.

**On the rental page**
- **Summary:** the yearly return, cash flow, loan label, one-line reason and time listed.
- **Warnings:** the "Rent looks high" and "Looks great on paper, but hasn't sold" warnings now show here. All three current picks have one.
- **Line-by-line math:** how rent becomes yearly return, then monthly cash flow after the loan payment. Cash-on-cash return and loan coverage are below that.
- **Editing:** Maya can change rent, repairs and every assumption. Edits save in her browser and re-rank the list. Tax, insurance and vacancy edits apply only to that listing's state.

**How it behaves**
- **Repairs are shared with Flip:** changing or resetting them on either side affects both, and the rental page says so. Rent edits don't affect Flip.
- **The selected tab is now in the web address** (`/?mode=rent`), so going back from a rental returns to the Rent tab.
- **Down payment stops at 99%**, because the loan label needs a loan to compare against.

The flip cards still show their own label ("Under your limit"), since you only mentioned the loan one. I moved the layout pieces both listing pages use into [listing-parts.tsx](../../components/listing-parts.tsx), and updated the [rental spec](../../specs/rental-ranking-spec.md) to match. The new page itself is in [rental-listing-view.tsx](../../components/rental-listing-view.tsx).

Nothing from this round is committed yet.

## Filters and shortlist

Dec 26, 2026, 4:44 PM to 4:57 PM Pacific. Session `25bfe5fa`.

### Me, 4:44 PM

> Next, I want to build the shortlist for the listings and a way to narrow the listings. Using the narrowing criteria in @specs/flip-ranking-spec.md  and @specs/rental-ranking-spec.md , create a way to narrow, and build the shortlist as an additional feature to the site. Ask clarifying questions, and build a markdown file in the templates folder once satisfied

**Claude, 4:44 PM**

I'll look at how the site is built first, then ask questions.

Steps Claude ran:

- Bash: List project files, templates, and recent history
- Bash: Count lines in source files
- Bash: Read main list components and pages
- Bash: Read ranking and edit logic
- Bash: Read brief, skeleton spec, templates and data
- Bash: Read listing view and tests
- Bash: Read card building, flip ranking, and env variable names only
- Bash: Read rental ranking and edits logic
- Bash: Check bundled Next.js docs for cookies and mutations

**Claude asked, 4:45 PM**

- Where should the shortlist be saved? The site has no sign-in, and the brief says the shortlist must persist (survive a refresh and a redeploy) with no login wall. A Neon table, shortlist_items, exists but is unused.
  - Neon, no sign-in (Recommended): A random ID in a secure cookie identifies the browser, and saves go to the existing table. Real database persistence with no login. Clearing cookies or switching devices starts a new list.
  - Neon with sign-in: Add Neon Auth plus a reviewer demo account, as the skeleton spec planned. The list follows Maya from laptop to phone, but this is much more work and setup.
  - This browser only: Use localStorage, as your ARV and rent edits do now. Quickest, but it leaves the database table unused and is weaker against the brief's persistence requirement.
- Should Maya have one shortlist, or separate ones for Flip and Rent? P021, P004 and P023 are the top 3 in both rankings.
  - One shared list (Recommended): She saves a house, not a strategy. The shortlist shows each house's flip and rental figures together, so she can see which use suits it. Fits the existing table.
  - Separate Flip and Rent lists: Each save remembers the strategy, so a house can be on one list or both. Needs a database migration to add a strategy column.
- Which filters should narrow the listings? Both specs define deal labels (Under your limit / Covers the loan, etc.), days listed labels (New / Normal / Stale) and hidden pending listings.
  - Spec labels + price + city (Recommended): Deal label, days listed and show pending, plus a maximum list price and a city picker. Covers budget and location, which the specs don't mention.
  - Spec labels only: Deal label, days listed and show pending. Strictly what the two specs define, with the fewest controls on a phone.
  - Everything useful: The above plus property type, minimum beds and minimum profit or cash flow. Most flexible, but slower to use in 10 minutes.
- What should the markdown file in templates/ be? That folder now holds your submission templates (AI_LOG, DECISION_LOG, README_TEMPLATE, SUBMISSION), while feature specs live in specs/.
  - Feature spec in templates/ (Recommended): Create templates/shortlist-spec.md in the same style as your flip and rental specs: rules, screens, edge cases, reasoning and tests.
  - Decision log entries: Create a filled-in decision log covering the narrowing and shortlist choices, using the DECISION_LOG.md format.
  - Both: The feature spec, plus a separate file with decision log entries for this feature.

### My answers, 4:46 PM

- Where should the shortlist be saved? The site has no sign-in, and the brief says the shortlist must persist (survive a refresh and a redeploy) with no login wall. A Neon table, shortlist_items, exists but is unused.
  - **Neon, no sign-in (Recommended)**
- Should Maya have one shortlist, or separate ones for Flip and Rent? P021, P004 and P023 are the top 3 in both rankings.
  - **One shared list (Recommended)**
- Which filters should narrow the listings? Both specs define deal labels (Under your limit / Covers the loan, etc.), days listed labels (New / Normal / Stale) and hidden pending listings.
  - **Spec labels + price + city (Recommended)**
- What should the markdown file in templates/ be? That folder now holds your submission templates (AI_LOG, DECISION_LOG, README_TEMPLATE, SUBMISSION), while feature specs live in specs/.
  - **Feature spec in templates/ (Recommended)**

**Claude, 4:46 PM**

Those answers settle the foundations. Three more, about what Maya sees.

**Claude asked, 4:46 PM**

- How should the home page show the full list? Today it shows only the top 3 as large cards.
  - Top 3, then compact rows (Recommended): Filters apply to everything. The best 3 matches stay as large cards, and the rest follow as short rows. Keeps the 30-second answer.
  - All large cards: Every match uses the same card as today. Simplest to build, but about 25 cards is a lot of scrolling on a phone.
  - Top 3 fixed, list below: The overall top 3 never change. Filters affect only the list underneath, so the cards can show houses the filters exclude.
- Maya's goal is to pick 3. Should the shortlist have a limit?
  - No limit, aim for 3 (Recommended): She can save any number. The shortlist says "5 saved. Aim for 3." so she can gather candidates and then cut them down.
  - Hard limit of 3: A fourth save is blocked until she removes one. Forces the decision, but interrupts her while she is still looking.
  - No limit, no nudge: A plain saved list that shows only the count.
- How should the shortlist page present saved houses?
  - Side-by-side comparison (Recommended): One column per house with flip and rental figures in matching rows. On phones, it becomes stacked cards. Answers the brief's question about what to compare side by side.
  - Simple saved list: Compact rows showing both flip and rental figures, with links to each page. Less to build, but harder to compare.

Steps Claude ran:

- Bash: Find bundled Next.js guides on cookies and server functions
- Bash: Compute seed label counts without changing anything

### My answers, 4:47 PM

- How should the home page show the full list? Today it shows only the top 3 as large cards.
  - **Top 3, then compact rows (Recommended)**
- Maya's goal is to pick 3. Should the shortlist have a limit?
  - **No limit, aim for 3 (Recommended)**
- How should the shortlist page present saved houses?
  - **Side-by-side comparison (Recommended)**

Steps Claude ran:

- Bash: Find bundled Next.js guides on cookies and server functions
- Bash: Compute seed label counts without changing anything
- Bash: Read bundled guide on mutating data
- Bash: Read bundled guides on server actions and preserved UI state
- Bash: Read migration, config, and rental view
- Bash: Read migration, config, and rental view
- Bash: Read bundled guide on server actions
- Write: ~/.claude/plans/next-i-want-to-warm-diffie-of-25bfe5fa-42b5-4387-97b6-2dfda335cf28.md

**Claude proposed a plan, 4:48 PM**

<details>
<summary>Read the plan</summary>

```markdown
# Narrowing and shortlist

## Context

The site ranks flips and rentals but shows only the top 3. The challenge brief also requires that Maya can **narrow the listings fast** and **save a shortlist that persists**. Neither exists yet. The `shortlist_items` table was created for this but is unused.

Outcome: Maya filters the full ranked list, saves houses, and compares them side by side before choosing 3.

## Decisions you made

| Topic | Choice |
| --- | --- |
| Saving | Neon, no sign-in. A random ID in a cookie identifies the browser. |
| Lists | One shared shortlist for Flip and Rent |
| Filters | Spec labels, plus maximum list price and city |
| Home page | Best 3 matches as large cards, the rest as compact rows |
| Limit | None, with a nudge: "5 saved. Aim for 3." |
| Shortlist page | Side-by-side comparison, stacked cards on phones |
| Markdown file | `templates/shortlist-spec.md`, in the style of the two ranking specs |

## Behavior

### Narrowing (filters combine; ranking formulas do not change)

| Filter | Options |
| --- | --- |
| Deal, Flip | Any · Under your limit · Worth negotiating or better |
| Deal, Rent | Any · Covers the loan comfortably · Covers the loan, even barely |
| Days listed | Any · New · Normal · Stale (cutoffs from the specs) |
| City | Any, or one city taken from the listings |
| Max list price | Blank means no limit. Invalid text shows an error and is not applied. |
| Show pending | Off by default |

- **"Or better" deal options:** a filter for only "Too expensive" or "Loses money" would not help her pick.
- **Rank stays the overall rank**, so a filtered list may start at #4. This matches "#4 of 25" on the listing page.
- **Pending houses** show "Pending" instead of a rank and appear only in the rows, never in the 3 large cards.
- **"Can't score" listings** stay at the bottom, and are hidden when a deal filter is on.
- **Filters use Maya's edited numbers**, as the ranking does.
- **Filters live in the URL**, so refresh, browser back and "← Back to picks" keep them. Switching Flip/Rent clears only the deal filter.
- Show "7 of 25 listings", a "Clear filters" button, and a message when nothing matches.

### Shortlist

- Save/Saved button on cards, rows and both listing pages. "Shortlist (2)" link on each page.
- The button changes at once. If saving fails, it reverts and shows "Couldn't save. Try again."
- `/shortlist` compares houses in the order saved: list price, repairs; room under max offer, profit, deal label; yearly return, cash flow, loan label; days listed; links to both listing pages; Remove.
- Figures use Maya's edits and mark edited houses. Estimates are marked "(est.)".
- Saved houses that go pending stay, marked "Pending". Unscorable ones show "Can't score" and the reason.
- Known limit: clearing cookies or changing device starts a new list. ARV, rent and assumption edits still live only in the browser.

## Build steps

1. **Spec:** write `templates/shortlist-spec.md` first: summary, rules above, screens, edge cases, reasoning with "Our choice" marked, test values, known limits.
2. **Filter logic, `lib/filters.ts` (pure):** `readFilters` (ignores invalid URL values), `picksHref(mode, filters)`, `matchesFlip`, `matchesRent`. Reuse `gapLabel`, `loanLabel` and `daysLabel` from the scores, `isPending` from `lib/flip-ranking.ts`, and `parseInput` from `lib/flip-edits.ts`.
3. **Ranks and links, `lib/deal-card.ts`:** rank only available listings, before filtering; `rank` is null for pending. Card links carry the current filters.
4. **Database, `db/shortlist.ts` (server-only):** list saved IDs, add (ignore duplicates), remove. **No migration needed.** Update the outdated `userId` comment in `db/schema.ts`.
5. **Cookie, `lib/visitor.ts` (server-only):** random UUID, checked on read; `httpOnly`, `sameSite: lax`, `secure` in production, 400 days, renewed on each save. Created on the first save, not on viewing.
6. **Server action, `app/actions.ts`:** `setSaved(propertyId, saved)` validates its input, takes identity only from the cookie, calls `refresh()`, and returns success or failure.
7. **Client state, `components/use-shortlist.ts`:** `useOptimistic` over the saved IDs passed down from the page, plus the error message.
8. **UI:** new `filter-bar.tsx` (native selects, 44px targets), `listing-row.tsx`, `save-button.tsx`, `shortlist-view.tsx`, `app/shortlist/page.tsx` and its `loading.tsx`. Update `picks-view.tsx`, `deal-card.tsx` (the save button sits above the full-card link), `listing-parts.tsx`, both listing views, and the three existing pages, which load saved IDs alongside the listings.

I checked the cookie, server action and refresh behavior against the Next.js docs bundled with this project, as `AGENTS.md` requires.

## Verification

**Unit tests** (`tests/filters.test.ts`, `tests/shortlist-view.test.tsx`, additions to `deal-card.test.tsx`), using the seed data:

| Case | Expected |
| --- | --- |
| Flip: under limit / worth negotiating or better | 7 / 9 |
| Rent: comfortably / even barely | 6 / 11 |
| New / Normal / Stale | 6 / 10 / 9 |
| Max price $200,000 | 16 |
| Dallas and under limit | P021, P004, P024, keeping ranks 2, 3 and 6 |
| Show pending | 30 listings, 5 of them without a rank |

Also: exact price boundary, invalid URL values, filters surviving a round trip through the URL, an edit that moves a listing across a filter cutoff, unscorable listings, and the shortlist when empty, over 3, pending or unscorable.

**Checks:** `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

**In the running app**, against the Neon `dev` branch: save from a card, a row and a listing page; refresh and restart the server to confirm the list persists; confirm a second browser session has its own list; remove a house; force a failed save; check 360px width and keyboard use. I will delete the test rows I create.

I will not commit, push or deploy unless you ask.
```

</details>

*Me, 4:50 PM: rejected the plan*

*Me, 4:50 PM: interrupted Claude*

### Me, 4:50 PM

> build the markdown in the specs folder instead of the templates folder

**Claude, 4:50 PM**

I'll move the spec to `specs/shortlist-spec.md` in the plan, alongside your other two specs.

Steps Claude ran:

- Bash: Find templates folder mentions in the plan
- Edit: ~/.claude/plans/next-i-want-to-warm-diffie-of-25bfe5fa-42b5-4387-97b6-2dfda335cf28.md
- Edit: ~/.claude/plans/next-i-want-to-warm-diffie-of-25bfe5fa-42b5-4387-97b6-2dfda335cf28.md

**Claude proposed a plan, 4:50 PM**

<details>
<summary>Read the plan</summary>

```markdown
# Narrowing and shortlist

## Context

The site ranks flips and rentals but shows only the top 3. The challenge brief also requires that Maya can **narrow the listings fast** and **save a shortlist that persists**. Neither exists yet. The `shortlist_items` table was created for this but is unused.

Outcome: Maya filters the full ranked list, saves houses, and compares them side by side before choosing 3.

## Decisions you made

| Topic | Choice |
| --- | --- |
| Saving | Neon, no sign-in. A random ID in a cookie identifies the browser. |
| Lists | One shared shortlist for Flip and Rent |
| Filters | Spec labels, plus maximum list price and city |
| Home page | Best 3 matches as large cards, the rest as compact rows |
| Limit | None, with a nudge: "5 saved. Aim for 3." |
| Shortlist page | Side-by-side comparison, stacked cards on phones |
| Markdown file | `specs/shortlist-spec.md`, in the style of the two ranking specs |

## Behavior

### Narrowing (filters combine; ranking formulas do not change)

| Filter | Options |
| --- | --- |
| Deal, Flip | Any · Under your limit · Worth negotiating or better |
| Deal, Rent | Any · Covers the loan comfortably · Covers the loan, even barely |
| Days listed | Any · New · Normal · Stale (cutoffs from the specs) |
| City | Any, or one city taken from the listings |
| Max list price | Blank means no limit. Invalid text shows an error and is not applied. |
| Show pending | Off by default |

- **"Or better" deal options:** a filter for only "Too expensive" or "Loses money" would not help her pick.
- **Rank stays the overall rank**, so a filtered list may start at #4. This matches "#4 of 25" on the listing page.
- **Pending houses** show "Pending" instead of a rank and appear only in the rows, never in the 3 large cards.
- **"Can't score" listings** stay at the bottom, and are hidden when a deal filter is on.
- **Filters use Maya's edited numbers**, as the ranking does.
- **Filters live in the URL**, so refresh, browser back and "← Back to picks" keep them. Switching Flip/Rent clears only the deal filter.
- Show "7 of 25 listings", a "Clear filters" button, and a message when nothing matches.

### Shortlist

- Save/Saved button on cards, rows and both listing pages. "Shortlist (2)" link on each page.
- The button changes at once. If saving fails, it reverts and shows "Couldn't save. Try again."
- `/shortlist` compares houses in the order saved: list price, repairs; room under max offer, profit, deal label; yearly return, cash flow, loan label; days listed; links to both listing pages; Remove.
- Figures use Maya's edits and mark edited houses. Estimates are marked "(est.)".
- Saved houses that go pending stay, marked "Pending". Unscorable ones show "Can't score" and the reason.
- Known limit: clearing cookies or changing device starts a new list. ARV, rent and assumption edits still live only in the browser.

## Build steps

1. **Spec:** write `specs/shortlist-spec.md` first: summary, rules above, screens, edge cases, reasoning with "Our choice" marked, test values, known limits.
2. **Filter logic, `lib/filters.ts` (pure):** `readFilters` (ignores invalid URL values), `picksHref(mode, filters)`, `matchesFlip`, `matchesRent`. Reuse `gapLabel`, `loanLabel` and `daysLabel` from the scores, `isPending` from `lib/flip-ranking.ts`, and `parseInput` from `lib/flip-edits.ts`.
3. **Ranks and links, `lib/deal-card.ts`:** rank only available listings, before filtering; `rank` is null for pending. Card links carry the current filters.
4. **Database, `db/shortlist.ts` (server-only):** list saved IDs, add (ignore duplicates), remove. **No migration needed.** Update the outdated `userId` comment in `db/schema.ts`.
5. **Cookie, `lib/visitor.ts` (server-only):** random UUID, checked on read; `httpOnly`, `sameSite: lax`, `secure` in production, 400 days, renewed on each save. Created on the first save, not on viewing.
6. **Server action, `app/actions.ts`:** `setSaved(propertyId, saved)` validates its input, takes identity only from the cookie, calls `refresh()`, and returns success or failure.
7. **Client state, `components/use-shortlist.ts`:** `useOptimistic` over the saved IDs passed down from the page, plus the error message.
8. **UI:** new `filter-bar.tsx` (native selects, 44px targets), `listing-row.tsx`, `save-button.tsx`, `shortlist-view.tsx`, `app/shortlist/page.tsx` and its `loading.tsx`. Update `picks-view.tsx`, `deal-card.tsx` (the save button sits above the full-card link), `listing-parts.tsx`, both listing views, and the three existing pages, which load saved IDs alongside the listings.

I checked the cookie, server action and refresh behavior against the Next.js docs bundled with this project, as `AGENTS.md` requires.

## Verification

**Unit tests** (`tests/filters.test.ts`, `tests/shortlist-view.test.tsx`, additions to `deal-card.test.tsx`), using the seed data:

| Case | Expected |
| --- | --- |
| Flip: under limit / worth negotiating or better | 7 / 9 |
| Rent: comfortably / even barely | 6 / 11 |
| New / Normal / Stale | 6 / 10 / 9 |
| Max price $200,000 | 16 |
| Dallas and under limit | P021, P004, P024, keeping ranks 2, 3 and 6 |
| Show pending | 30 listings, 5 of them without a rank |

Also: exact price boundary, invalid URL values, filters surviving a round trip through the URL, an edit that moves a listing across a filter cutoff, unscorable listings, and the shortlist when empty, over 3, pending or unscorable.

**Checks:** `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

**In the running app**, against the Neon `dev` branch: save from a card, a row and a listing page; refresh and restart the server to confirm the list persists; confirm a second browser session has its own list; remove a house; force a failed save; check 360px width and keyboard use. I will delete the test rows I create.

I will not commit, push or deploy unless you ask.
```

</details>

*Me, 4:50 PM: approved the plan*

**Claude, 4:50 PM**

Plan approved. I'll write the spec first, then the logic.

Steps Claude ran:

- Bash: Write the spec, filter and shortlist code, and typecheck

**Claude, 4:53 PM**

The shell refused that combined command and nothing was written, so I'll create the files individually.

Steps Claude ran:

- Write: ~/build-challenge/specs/shortlist-spec.md
- Write: ~/build-challenge/lib/filters.ts
- Write: ~/build-challenge/lib/shortlist.ts
- Write: ~/build-challenge/db/shortlist.ts
- Write: ~/build-challenge/lib/visitor.ts
- Write: ~/build-challenge/lib/page-data.ts
- Write: ~/build-challenge/app/actions.ts
- Write: ~/build-challenge/components/use-shortlist.ts
- Write: ~/build-challenge/components/save-button.tsx
- Write: ~/build-challenge/components/listing-row.tsx
- Write: ~/build-challenge/components/filter-bar.tsx
- Write: ~/build-challenge/components/shortlist-view.tsx
- Write: ~/build-challenge/app/shortlist/page.tsx
- Write: ~/build-challenge/app/shortlist/loading.tsx
- Write: [scratchpad]/apply.py
- Write: ~/build-challenge/tests/filters.test.ts
- Write: ~/build-challenge/tests/shortlist-view.test.tsx
- Bash: Apply edits to existing files, then typecheck, lint and test

**Claude, 4:55 PM**

Only the two existing listing-page tests need the new props. I'll update them and cover the save button and rows.

Steps Claude ran:

- Bash: Update tests, run all checks and build, look for a browser

**Claude, 4:55 PM**

All checks pass. Next, the running app: I'll start a production build on port 3111, leaving your server on 3000 alone, and drive it in a browser against the dev database.

Steps Claude ran:

- Bash: Drive the real app in Chrome, restarting the server between phases

**Claude, 4:56 PM**

Most of phase 1 works. The checkbox failure looks like the test checking before the URL update lands, so I'll measure that. I'll also shorten the waits and load the mobile pages in parallel.

Steps Claude ran:

- Bash: Rerun browser checks faster, then list leftover shortlist rows in dev

**Claude, 4:57 PM**

Everything works end to end. The three rows left are from my first, interrupted run (same houses, 45 seconds old), so I'll delete those and check the screenshots.

Steps Claude ran:

- Bash: Delete my three test rows from the dev database
- Read: [scratchpad]/pw/home.png
- Read: [scratchpad]/pw/short.png
- Read: [scratchpad]/pw/filters.png
- Read: [scratchpad]/pw/m_.png
- Read: [scratchpad]/pw/m_listings_P021.png
- Read: [scratchpad]/pw/m_shortlist.png

**Claude, 4:57 PM**

Maya can now filter the full ranked list, save houses to a shortlist and compare them side by side. The spec is in [specs/shortlist-spec.md](../../specs/shortlist-spec.md). Nothing is committed or deployed.

**What's new on the site**
- **Filters:** deal label, days listed, city, max list price and show pending. They stay in the URL, so refresh and "Back to picks" keep them.
- **Home page:** the best 3 matches stay as large cards, and the rest follow as short rows. Houses keep their overall rank, so Dallas houses under your limit show as #2, #3 and #6.
- **Saving:** there is a Save button on every card, row and listing page. Saves go to the existing Neon table, so no migration was needed.
- **Shortlist page:** flip and rental figures sit side by side, or as stacked cards on phones. It nudges Maya to aim for 3.

**How I checked it**
- All 165 tests pass, along with the type check, lint and production build.
- In Chrome, against your dev database:
  - The shortlist survived a server restart.
  - A second browser got its own empty list.
  - A save made offline reverted and showed an error.
  - No page scrolled sideways at 360px wide.
- I deleted my test rows and left your server on port 3000 running.

**Limits to know about**
- Clearing cookies or switching devices starts a new shortlist, because there is no sign-in.
- Edits to ARV, repairs and rent are still saved only in the browser, not in the database.
- If Maya opens a house from the shortlist page, "Back to picks" on that house returns to the unfiltered list.

The main logic is in [lib/filters.ts](../../lib/filters.ts), [lib/shortlist.ts](../../lib/shortlist.ts) and [app/actions.ts](../../app/actions.ts).
