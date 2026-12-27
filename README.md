# Maya's Picks

Helps a busy real estate investor narrow a week of listings down to the 3 worth a closer look, for flipping or renting.

**Live URL:** https://build-challenge-khaki.vercel.app/ (no login needed)
**Track:** 1, Investor Marketplace
**Video walkthrough:** https://drive.google.com/file/d/108wOTzplEqjtORNd106AMZYzZF82s6FN/view?usp=sharing 

## The problem

Maya buys houses to renovate and resell, and some to rent out. About 40 listings arrive each week, and she has 10 minutes to choose 3. Her spreadsheet buries the numbers, so she misses good deals.

## What I built

Try it in this order:

1. **See the top 3.** Switch between **Flip** and **Rent** to rank the same houses for each strategy.
2. **Narrow the list.** Filter by deal quality, days listed, city or max price. Other matches appear below the top 3.
3. **Open a house.** See why it ranks where it does, with the math line by line and any warnings.
4. **Change a number.** Edit resale value, repairs, rent or any assumption, and the figures and ranking update.
5. **Save it.** The **Shortlist** page compares saved houses side by side. It survives a refresh and a redeploy.

## Key decisions

The full list is in the [decision log](DECISION_LOG.md). The top three:

- **Flips and rentals are ranked separately,** because they make money in different ways.
- **Cards stay short.** The full explanation is one click away.
- **The shortlist needs no sign-in.** It's stored in the database and tied to a cookie.

## How the ranking works

ARV is the after-repair value: what a house should sell for once the work is done. ARV, repairs and rent are estimates.

| Measure | Formula | Used for |
| --- | --- | --- |
| Room under max offer | (70% of ARV − repairs − list price) ÷ list price | **Ranks flips** |
| Flip profit | ARV − selling costs − (price + repairs + buying + holding costs) | Shown, breaks ties |
| Return on cost | Flip profit ÷ total cost | Shown |
| Yearly return before loan (cap rate) | Yearly rent after running costs ÷ (price + repairs) | **Ranks rentals** |
| Monthly cash flow | Monthly income after running costs − loan payment | Shown, breaks ties |
| Cash-on-cash return | Yearly cash flow ÷ (down payment + repairs + closing costs) | Shown |
| Loan coverage (DSCR) | Yearly income after running costs ÷ yearly loan payments | Sets the loan label |

Default assumptions, all editable on the listing pages:

- **Flips:** all cash, 2% buying costs, 1% of price per month to hold for 6 months, 8% selling costs.
- **Rentals:** 10% management, 15% maintenance, and a 30-year loan at 7.75% with 25% down and 3% closing costs. Vacancy, property tax and insurance depend on the state.

Sources and worked examples are in the [flip spec](specs/flip-ranking-spec.md) and [rental spec](specs/rental-ranking-spec.md).

## Architecture

- **App:** Next.js 16, React, TypeScript and Tailwind CSS, hosted on Vercel. One codebase covers the pages and the server code.
- **Database:** Neon Postgres, using Drizzle for queries and migrations. It's separate from Vercel, so data survives redeploys.
- **Environments:** the live site uses Neon's `production` branch. Local work uses `dev`.
- **Deploys:** pushing to `main` applies migrations, builds and goes live.
- **Cost:** about $0 a month at this scale, on free plans.

```text
Browser  -- ranks and filters, keeps number edits in local storage
   |
Next.js on Vercel  -- loads listings, saves the shortlist
   |
Neon Postgres  -- properties, shortlist_items
```

The ranking code is in [lib/flip-ranking.ts](lib/flip-ranking.ts) and [lib/rental-ranking.ts](lib/rental-ranking.ts).

## Running locally

You need Node 24 and a Postgres database on [Neon](https://neon.com).

```bash
git clone https://github.com/ChristopherHsu07/build-challenge.git
cd build-challenge
npm install
cp .env.example .env.local
```

Fill in both variables in `.env.local`:

- `DATABASE_URL`: the pooled connection string, with `-pooler` in the host. The app uses it.
- `DATABASE_URL_UNPOOLED`: the direct connection string. Migrations and the seed script use it.

Then create the tables, load the 30 listings and start the app:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3000.

## Tests

```bash
npm test
npm run lint
npm run typecheck
```

The 165 tests cover both rankings against the specs' worked numbers, missing data, ties, label cutoffs, edits, filters, and what the cards, listing pages and shortlist show. They don't cover real database saves or a full browser run. Those were checked by hand and with one-off browser scripts.

## AI usage

- [AI log](AI_LOG.md)
- [Claude Code chat history](docs/ai-history/claude-code.md)

## Known limitations

- **The rankings are only as good as the estimates.** A wrong ARV or rent can change the top 3.
- **Shortlists and edits stay in one browser.** Clearing cookies or switching devices starts a new shortlist. Number edits are in browser storage, not the database.
- **Listings only come from the seed script.** There's no way to add or import them on the site.
- **$0 repairs shows "Can't score."** A move-in-ready house would drop to the bottom. No seed listing has this today.
- **Tax, insurance and vacancy are state or regional averages,** not local figures.
- **Duplex rent is assumed to cover the whole building,** because the data doesn't say.
- **"Back to picks" loses your filters** if you opened the house from the shortlist.

The original challenge is in [docs/challenge-brief.md](docs/challenge-brief.md), and the listings are synthetic.
