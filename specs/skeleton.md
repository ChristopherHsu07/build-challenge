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
