# Decision Log

## The user and the problem, in my own words

Maya gets about 40 listings a week and has 10 minutes to pick 3 worth a closer look. Her spreadsheet has the numbers, but they're buried, so she misses good deals. Success is opening the site, knowing where to look first, and being able to see why.

## Five decisions I made

1. **Decision (product):** Rank flips by how far the price sits under her max offer, and rentals by yearly return before the loan (cap rate).
   **Options:** one combined score, profit in dollars, or a separate measure for each strategy.
   **Why:** Flipping and renting make money in different ways, so one score would hide that. Both of these can be explained in one sentence. I used percentages because a $10,000 cushion means more on a $100,000 house than on a $400,000 one.

2. **Decision (product):** Keep the cards short and put the full math one click away.
   **Options:** everything on the card, or a few numbers with a detail page.
   **Why:** I tried the fuller version first. The warnings and "why" text made the cards slow to scan. The card now answers "where do I look first?" and the listing page answers "why?"

3. **Decision (technical):** Save the shortlist in the database, tied to a random ID in a cookie.
   **Options:** real accounts, browser storage, or a database with no sign-in.
   **Why:** I first planned on real accounts. When I got to building it, making Maya sign in just to save a house didn't seem worth it. This still survives a refresh and a redeploy. The catch is that the list stays with one browser.

4. **Decision (technical):** Let Maya change the estimates and assumptions, and keep those edits in her browser.
   **Options:** no editing, edits that vanish on refresh, or edits that stick.
   **Why:** The rankings lean on guesses like resale value and rent. If she knows better, the list should re-rank for her. Browser storage was enough to do that without more database work.

5. **Decision (hosting):** Vercel for the site and Neon for the database, with separate `production` and `dev` copies of the data.
   **Options:** one shared database, a new database copy for every preview, or two fixed copies.
   **Why:** Pushing to `main` deploys the site, and the data lives outside Vercel, so a redeploy can't wipe it. Two copies keep my experiments away from the live site without much setup.

## Assumptions

- **Flips are all cash, rentals use a loan** (25% down, 7.75%, 30 years). If Maya borrows for flips, her real profits are lower than shown.
- **The estimates are close.** They might not be. If resale values are 10% lower, only 2 houses stay under her max offer instead of 7. If rents are 15% lower, 5 rentals cover their loan instead of 11.
- **State averages are good enough for a first look** at tax and insurance. She'd need real quotes before making an offer.
- **Duplex rent covers the whole building.** The data doesn't say. If it's per unit, those five listings are better than they look.
- **She won't want pending listings,** so they're hidden unless she turns them on.

I used the 30 seed listings unchanged.

## What I cut

- **Sign-in:** the brief discourages a login wall, and the shortlist works without it.
- **Adding or importing listings:** Maya would need this for real, but it doesn't help show whether the ranking is any good.
- **Alerts and AI summaries:** I'd rather she trust the numbers first. The one-line reasons come straight from the math.

That left the 24 hours for the ranking, the explanation behind it, and the shortlist.

## What broke

- **iCloud was messing with my project.** The folder was on my Desktop, which syncs, and my disk was nearly full. iCloud kept moving files out from under the tools. Lint crashed, and tests took 21 seconds. A clean copy outside iCloud ran them in 0.2 seconds, which showed the code was fine, so I moved the project.
- **The live site launched empty.** The first deploy created the tables but no listings. Checking the live URL showed it, and loading the seed data into `production` fixed it.
- **The database setup would have deleted my dev copy.** Neon's generated config expires new branches after 7 days, which would have broken local work and previews. Claude spotted it during setup, and we exempted `dev`.

## Hosting and cost

The site is on Vercel, and the database is Neon Postgres in US East. At this scale it should cost **$0 a month** on the two free plans.

If 1,000 people showed up tomorrow, I'd expect the database allowance to go first. Every page view reads all the listings fresh from Neon. [Neon's free plan](https://neon.com/faqs/free-plan-limits-and-quotas) includes 100 compute hours and 5 GB of transfer a month, and it shuts the database off when either runs out. Steady traffic would never let the database sleep, so even its smallest size would use up the compute in about 17 days. Visitors would then see the "couldn't load the listings" message. The first fix is caching the listings, since they rarely change. After that, I'd move to a paid plan. I haven't load tested any of this.

## If I had one more week

1. **A what-if stress test.** Show how each pick holds up if resale value or rent is lower, or repairs run over. It's first because those guesses drive everything, and it's what would make me trust a pick.
2. **Sign-in, with edits saved to the account.** Maya could start on her laptop and finish on her phone in a parking lot.
3. **A way to add her own listings.** She gets 40 new ones a week, and today they only come from a script. It's third because the picks need to be trustworthy and easy to get back to first.
