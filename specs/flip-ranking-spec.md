# Flip ranking spec

Dec 26, 2026 · Chris

## Summary

Flips are ranked by **gap %**: how far the list price sits below the most Maya should pay. Estimated profit appears beside it, so she can see what each deal would make.

- **User:** Maya, an investor choosing 3 of about 40 weekly listings in 10 minutes.
- **Current flip top 3:** P023, P021 and P004, from the 25 seed listings that are not pending.
- **Scope:** flips only. Rental ranking is not covered here.

## Inputs and assumptions

Four values come from each listing: `list_price`, `arv_estimate`, `repair_estimate` and `days_listed`. ARV is the after-repair value, meaning the expected resale price once the work is done. ARV and repairs are estimates, and the site must label them that way.

The defaults below apply to every listing, and Maya can edit all of them.

| Assumption | Default | Applied to |
| --- | --- | --- |
| Max offer percentage | 70% | ARV |
| Buying costs | 2% | List price |
| Holding costs | 1% per month | List price |
| Holding time | 6 months | Holding costs |
| Selling costs | 8% | ARV |
| Expected discount | 1% per 30 days listed | List price |
| Discount cap | 6% | Expected discount |

The model assumes Maya pays all cash, so loan interest and fees are not included.

## Formulas

Each example uses P021: list price $189,000, ARV $360,000, repairs $27,000, 46 days listed.

### 1. Max offer

The most Maya should pay. Repairs are subtracted because the ARV already includes the value they add.

```latex
\text{Max offer} = (\text{ARV} \times 0.70) - \text{Repairs}
```

P021: $252,000 − $27,000 = **$225,000**

### 2. Gap % (the ranking number)

Positive means the house is listed below her limit. Zero means the deal is about on target, not that it makes no profit.

```latex
\text{Gap \%} = \frac{\text{Max offer} - \text{List price}}{\text{List price}} \times 100
```

P021: $36,000 ÷ $189,000 = **19.0%**

### 3. Total cost

```latex
\text{Total cost} = \text{Price} + \text{Repairs} + (0.02 \times \text{Price}) + (0.01 \times \text{Price} \times 6)
```

P021: $189,000 + $27,000 + $3,780 + $11,340 = **$231,120**

### 4. Profit

```latex
\text{Profit} = \text{ARV} - (0.08 \times \text{ARV}) - \text{Total cost}
```

P021: $360,000 − $28,800 − $231,120 = **$100,080**

### 5. Return on cost

Profit earned per dollar spent. It does not affect the ranking.

```latex
\text{Return on cost} = \frac{\text{Profit}}{\text{Total cost}} \times 100
```

P021: $100,080 ÷ $231,120 = **43.3%**

### 6. Likely price

A negotiating hint based on how long the house has been listed. It does not affect the ranking.

```latex
\text{Likely price} = \text{List price} \times \left(1 - \min\left(0.06,\ 0.01 \times \frac{\text{Days listed}}{30}\right)\right)
```

P021: $189,000 less 1.53% = **$186,102**

## Ranking rules

Sort by gap %, highest first, using the list price and not the likely price. If two listings tie, the one with the higher profit goes first.

| Gap % | Label | Seed listings (not pending) |
| --- | --- | --- |
| 0% or higher | Under her limit | 7 |
| −5% to just below 0% | Worth negotiating | 2 |
| Below −5% | Too expensive | 16 |

- **Pending listings** are hidden by default, with a filter to show them.
- **Missing data:** if price, ARV or repairs is missing, zero or negative, show “Can’t score” and the missing field. Put these listings at the bottom.
- **Rounding:** calculate with full precision and round only for display.

Days listed adds a label but never moves a listing up or down.

| Days listed | Label | Message |
| --- | --- | --- |
| 0–14 | New | Move quickly if the numbers work |
| 15–59 | Normal | Some room to negotiate |
| 60 or more | Stale | More room to negotiate, but ask why it hasn’t sold |

On the listing page, a stale listing that is also under her limit gets a stronger warning: “Looks great on paper, but hasn’t sold. Check the ARV and repairs first.” P023, P004 and P029 trigger it today. The main list shows only the days listed label and message.

## What the website shows

The main list answers “where do I look first?” and the listing page answers “why?”

| Figure | Main list | Listing page |
| --- | --- | --- |
| Address, city, list price | Yes | Yes |
| Gap % and its label | Yes | Yes |
| Estimated profit | Yes | Yes, line by line |
| Total cost | Yes | Yes, line by line |
| Days listed label and message | Yes | Yes |
| Stale but under her limit warning | No | Yes |
| Max offer and gap in dollars | No | Yes |
| Return on cost | No | Yes, marked “assumes all cash” |
| Likely price | No | Yes, marked “estimate” |
| ARV, repairs and assumptions | No | Yes, editable |

**On screen, call gap % “Room under max offer.”** The name explains itself. On the main list it sits beside estimated profit at the same size, with list price and total cost below. The listing page also gives a one-line reason, such as: “P021: listed 19.0% under your max offer. Estimated profit $100,080.”

**How edits behave**

- ARV and repairs are edited per listing. They update every figure, including the ranking.
- The max offer percentage applies to all listings and updates the ranking.
- Buying, holding and selling costs update profit and return on cost only. The page should say so, because the order will not change.
- The repairs slider changes only the cost, not the ARV. Its note reads: “Planning a bigger renovation? Change the ARV too.”

## Sources and reasoning

The 70% rule and most cost defaults come from published flipping guides. The holding rate, the discount cap and the cutoffs marked “Our choice” have no direct source and should be described as assumptions.

| Choice | Basis | What supports it |
| --- | --- | --- |
| Max offer = 70% of ARV − repairs | Industry rule of thumb | [FlipperForce](https://www.flipperforce.com/70-percent-rule-formula.html) gives this formula. It splits the other 30% into about 15% costs and 15% profit. |
| Gap as a percent, not dollars | Our choice | A $10,000 cushion matters more on a $100,000 house than on a $400,000 one. |
| Buying costs, 2% | Middle of a sourced range | [FlipperForce](https://www.flipperforce.com/house-flipping-blog/what-costs-are-involved-in-flipping-houses) gives 1–3% of the purchase price. |
| Selling costs, 8% | Within sourced ranges | FlipperForce gives [6–8%](https://www.flipperforce.com/70-percent-rule-formula.html) on one page and [7–10%](https://www.flipperforce.com/house-flipping-blog/what-costs-are-involved-in-flipping-houses) on another. [Kiavi](https://kiavi.com/blog/what-costs-are-involved-in-flipping-houses) gives 5–10%. |
| Holding costs, 1% of price per month | Our choice, cautious | FlipperForce gives [$500–$1,000 a month](https://www.flipperforce.com/70-percent-rule-formula.html). For P021 this default is $1,890, so profit may be understated. |
| Holding time, 6 months | Rounded up from data | [ATTOM](https://www.attomdata.com/news/market-trends/flipping/q3-2026-home-flipping-report/) reports an average of 151 days from purchase to resale in Q3 2026. |
| Expected discount, 1% per 30 days | Our estimate from data | Realtor.com data, [reported by Inman](https://www.inman.com/2026/06/11/realtor-report-sellers-four-week-window-best-price/), shows a 3.1-point difference between homes sold by week 4 and those listed 18 weeks or more. That is about 1 point per 30 days. |
| Discount cap, 6% | Our choice | No source. The longest seed listing is 87 days, so the cap never applies to this data. |
| Stale at 60 days | Close to a sourced cutoff | [Redfin](https://www.redfin.com/blog/days-on-market-real-estate/) calls listings over 60 days stale. |
| −5% “Worth negotiating” and 14-day “New” cutoffs | Our choice | No source. |

**Cross-check on costs:** FlipperForce says buying, holding, selling and financing should total [10–15% of ARV](https://www.flipperforce.com/house-flipping-blog/what-costs-are-involved-in-flipping-houses). These defaults come to 12.2% for P021, before any financing.

**Conflicting evidence on the discount:** [Zillow](https://www.zillow.com/research/overpricing-impacts-time-market-12476) found homes sold about 1% under list right away and about 5% under after two months, or roughly 2% per 30 days. Its page shows no date and says it did not test for cause. The model uses the lower figure, so it is less likely to make a deal look better than it is.

**Why return on cost is included:** the challenge brief requires at least two return measures, and gap % compares prices without measuring a return.

## Test values

The code must reproduce these figures with the default assumptions. They cover a top pick, a near miss, a stale listing over the limit and a loss.

| Listing | Max offer | Gap % | Total cost | Profit | Return on cost | Likely price |
| --- | --- | --- | --- | --- | --- | --- |
| P023 | $163,200 | 21.8% | $160,720 | $74,800 | 46.5% | $130,114 |
| P021 | $225,000 | 19.0% | $231,120 | $100,080 | 43.3% | $186,102 |
| P004 | $160,300 | 9.0% | $179,760 | $58,520 | 32.6% | $143,178 |
| P007 | $285,700 | −0.5% | $346,960 | $77,160 | 22.2% | $286,809 |
| P008 | $219,400 | −8.6% | $300,200 | $42,040 | 14.0% | $233,440 |
| P010 | $151,500 | −40.8% | $317,480 | −$64,480 | −20.3% | $251,563 |

Also test the rules: a pending listing is hidden, a missing ARV shows “Can’t score,” and the discount stops at 6% for a listing over 180 days old.

## Known limits

- **ARV drives everything.** If ARV is 10% lower, only P021 and P023 stay under her limit.
- **Gap % ignores her actual costs.** A longer renovation lowers profit but does not change the ranking. If the site later needs cost edits to re-rank deals, rank by return on cost.
- **The simple ranking holds up on this data.** Gap % and return on cost put the 25 listings in the same order, except that P030 and P005 swap places near the bottom.
