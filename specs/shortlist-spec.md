# Narrowing and shortlist spec

Dec 26, 2026 · Chris

## Summary

Maya narrows the ranked listings with a few **filters**, saves the promising ones to a **shortlist**, and compares them side by side before choosing 3.

- **User:** Maya, an investor choosing 3 of about 40 weekly listings in 10 minutes.
- **Flow:** filter the list, save candidates, compare, cut down to 3.
- **Scope:** filters, saving and comparison. Formulas, labels and ranking rules stay in the Flip and Rental ranking specs.

## Narrowing

Filters combine, so a listing must pass all of them. They hide listings but never change the ranking formulas.

| Filter | Options | Default |
| --- | --- | --- |
| Deal, on Flip | Under your limit; Worth negotiating or better | Any |
| Deal, on Rent | Covers the loan comfortably; Covers the loan, even barely | Any |
| Days listed | New; Normal; Stale | Any |
| City | One city from the listings | Any |
| Max list price | A dollar amount. A house at exactly that price passes. | No limit |
| Show pending | On or off | Off |

The deal labels and days listed cutoffs come from the ranking specs. There is no filter for only “Too expensive” or “Loses money each month,” because it would not help Maya pick.

### Rules

- **Rank does not change.** It is worked out before filtering, so a filtered list may start at #4. The listing page shows the same number.
- **Pending listings** show “Pending” instead of a rank. They do not affect other ranks.
- **Listings that can’t be scored** show “Not ranked” and stay at the bottom. A deal filter hides them.
- **Edits count.** Filters use Maya’s ARV, repairs, rent and assumptions, as the ranking does.
- **Filters are kept in the URL.** Refresh, browser back and “Back to picks” keep them. Unknown values in the URL are ignored.
- **Switching Flip and Rent** clears only the deal filter, because its options differ.
- **Invalid price text** shows an error, and the last valid limit stays in use.

## Shortlist

### Rules

- **One list for both strategies.** Maya saves a house, not a strategy.
- **No limit.** The page says how many are saved and, unless it is exactly 3, “Aim for 3.”
- **Saving is instant on screen.** If it fails, the button changes back and shows “Couldn’t save. Try again.”
- **Order:** oldest save first, so columns do not move when numbers are edited.
- **Pending later:** a saved house stays on the list, marked “Pending.”
- **Missing data:** the affected strategy shows “Can’t score” and the missing field. The other strategy still shows its figures.
- **Deleted listings** leave the shortlist automatically.

### How it is saved

Saves go to the `shortlist_items` table in Neon, so they survive a refresh and a redeploy. There is no sign-in. The first save creates a random ID in a cookie, and that ID owns the list.

- The cookie can’t be read by scripts on the page and is sent only over HTTPS on the live site.
- It lasts 400 days and renews on each save.
- The server takes the ID only from the cookie, never from the page’s request data.

## What the website shows

| Place | Shows |
| --- | --- |
| Main list, top | Flip/Rent switch, shortlist link with count, filters, “7 of 25 listings” |
| Main list, large cards | The best 3 ranked matches |
| Main list, “More matches” rows | Every other match: rank, address, list price, both headline figures, days listed label |
| Listing pages | Save button and shortlist link |
| Shortlist | Comparison table, or stacked cards on phones |

If nothing matches, the main list says so. “Clear filters” shows whenever a filter is on.

### Comparison rows

| Group | Rows |
| --- | --- |
| House | List price, repairs, days listed |
| Flip | Room under max offer, profit, deal label |
| Rent | Yearly return before loan, cash flow, loan label |

Repairs, profit and cash flow are marked “(est.)”. Edited houses are marked “Edited.” Each house links to its flip and rental pages and has a Remove button.

The flip figures assume all cash and the rental cash flow assumes a loan, so the page tells Maya not to compare profit with cash flow directly.

## Reasoning

These are all our choices. The challenge brief requires narrowing and a shortlist that persists, but leaves the design open.

| Choice | Why |
| --- | --- |
| No sign-in | The brief discourages a login wall, and Maya has 10 minutes. |
| Database, not browser storage | The brief asks for data that survives a redeploy. The user column can hold an account ID if sign-in is added. |
| Price and city filters | Budget and location rule out houses quickly. The ranking specs do not cover them. |
| Large cards for the best 3 matches | They keep the answer to “where do I look first?” |
| No limit of 3 | Blocking a fourth save would interrupt her while she is still looking. |
| Flip and rental figures together | P021, P004 and P023 are the top 3 in both rankings, so how to use each house is a real question. |

## Test values

With the default assumptions and the seed listings:

| Filter | Matches |
| --- | --- |
| None | 25 |
| Flip, under your limit | 7 |
| Flip, worth negotiating or better | 9 |
| Rent, covers the loan comfortably | 6 |
| Rent, covers the loan, even barely | 11 |
| New / Normal / Stale | 6 / 10 / 9 |
| Max list price $200,000 | 16 |
| Flip, under your limit, in Dallas | P021, P004 and P024, ranked #2, #3 and #6 |
| Show pending | 30, of which 5 have no rank |

Also test the rules: a price exactly at the limit, invalid URL values, an edit that moves a listing across a cutoff, a listing that can’t be scored, and the shortlist when empty, over 3 or holding a pending house.

## Known limits

- **One browser, one list.** Clearing cookies or switching from laptop to phone starts a new shortlist. Sign-in would fix this.
- **Edits are not in the database.** ARV, repairs, rent and assumption edits stay in the browser that made them.
- **Old lists are not cleaned up.** Rows from lost cookies stay in the table.
- **Single choices only.** Maya can pick one city and one days listed label at a time.
