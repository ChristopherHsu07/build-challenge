# Rental ranking spec

Dec 26, 2026 · @chris

## Summary

Rentals are ranked by **cap rate**: the yearly income left after running costs, as a percent of price plus repairs. Monthly cash flow appears beside it, so Maya can see whether the rent also covers a loan.

- **User:** Maya, an investor choosing 3 of about 40 weekly listings in 10 minutes.
- **Current rental top 3:** P021, P004 and P023, from the 25 seed listings that are not pending. The flip ranking picks the same three in a different order.
- **Scope:** long-term rentals only. Flips are covered in the separate Flip ranking spec.

## Inputs and assumptions

Five values come from each listing: `list_price`, `repair_estimate`, `rent_estimate_monthly`, `state` and `days_listed`. Rent and repairs are estimates, and the site must label them that way. ARV is not used, because a rental earns from rent rather than resale.

The listings contain no mortgage, tax or insurance data. The defaults below fill those gaps, and Maya can edit all of them.

| Assumption | Default | Applied to |
| --- | --- | --- |
| Management | 10% | Rent collected after vacancy |
| Maintenance and replacements | 15% | Full yearly rent |
| Down payment | 25% | List price |
| Loan rate | 7.75%, fixed | Loan amount |
| Loan length | 30 years | Loan amount |
| Closing costs | 3% | List price |

Three more defaults depend on the state:

| State | Vacancy (% of rent) | Property tax (% of list price per year) | Insurance (per year) |
| --- | --- | --- | --- |
| Texas | 9.2% | 2.04% | $4,582 |
| Georgia | 9.2% | 1.61% | $2,301 |
| Tennessee | 9.2% | 1.11% | $3,198 |
| Indiana | 7.1% | 2.19% | $2,869 |
| Missouri | 7.1% | 1.52% | $3,783 |

The model assumes Maya borrows 75% of the list price and pays for repairs in cash. The flip spec assumes all cash, so its returns should not be compared directly with cash-on-cash here.

## Formulas

Each example uses P021 in Texas: list price $189,000, repairs $27,000, rent $3,840 a month.

### 1. Total cost

What it takes to buy the house and make it rentable. Closing costs are counted in cash invested (step 6), not here.

```latex
\text{Total cost} = \text{List price} + \text{Repairs}
```

P021: $189,000 + $27,000 = **$216,000**

### 2. Net operating income (NOI)

Yearly rent left after running the house, before any loan payment.

```latex
\begin{aligned} \text{NOI} = {} & \text{Yearly rent} - \text{Vacancy} - \text{Management} \\ & - \text{Maintenance} - \text{Property tax} - \text{Insurance} \end{aligned}
```

P021: $46,080 − $4,239 − $4,184 − $6,912 − $3,856 − $4,582 = **$22,307**

### 3. Cap rate (the ranking number)

The yearly return if Maya paid all cash. Higher is better. The loan does not affect it.

```latex
\text{Cap rate} = \frac{\text{NOI}}{\text{Total cost}} \times 100
```

P021: $22,307 ÷ $216,000 = **10.3%**

### 4. Monthly loan payment

Principal and interest only. Tax and insurance are already in NOI. Here r is the yearly rate ÷ 12, and n is the number of monthly payments (360).

```latex
\text{Payment} = \text{Loan} \times \frac{r}{1 - (1 + r)^{-n}} \qquad \text{Loan} = 0.75 \times \text{List price}
```

P021: a $141,750 loan at 7.75% = **$1,016 a month**

If the rate is 0%, use loan ÷ n, because the formula would divide by zero.

### 5. Monthly cash flow

What Maya keeps each month, before income tax. Negative means she pays in.

```latex
\text{Cash flow} = \frac{\text{NOI}}{12} - \text{Payment}
```

P021: $1,859 − $1,016 = **$843**

### 6. Cash-on-cash return

Yearly cash flow per dollar of Maya’s own money. It does not affect the ranking.

```latex
\text{Cash-on-cash} = \frac{\text{Cash flow} \times 12}{\text{Down payment} + \text{Repairs} + \text{Closing costs}} \times 100
```

P021: $10,121 ÷ ($47,250 + $27,000 + $5,670) = **12.7%**

### 7. Debt service coverage ratio (DSCR)

How many times the income covers the loan payment. It sets the label but does not affect the ranking.

```latex
\text{DSCR} = \frac{\text{NOI}}{\text{Payment} \times 12}
```

P021: $22,307 ÷ $12,186 = **1.83**

## Ranking rules

Sort by cap rate, highest first. If two listings tie, the one with the higher monthly cash flow goes first. DSCR then sets the label:

| DSCR | Label | Seed listings (not pending) |
| --- | --- | --- |
| 1.25 or higher | Covers the loan comfortably | 6 |
| 1.00 to just below 1.25 | Barely covers the loan | 5 |
| Below 1.00 | Loses money each month | 14 |

- **Pending listings** are hidden by default, with a filter to show them.
- **Missing data:** if price, repairs or rent is missing, zero or negative, show “Can’t score” and the missing field. Do the same if the state has no defaults. Put these listings at the bottom.
- **Rounding:** calculate with full precision and round only for display.

**High-rent warning:** if yearly rent is more than 14.5% of total cost, the listing page shows “Rent looks high for the price. Check local rents first.” P021, P004, P023, P001, P029 and P024 trigger it today. It never moves a listing up or down.

Days listed also adds a label without changing the order. The cutoffs match the flip spec:

| Days listed | Label | Message |
| --- | --- | --- |
| 0–14 | New | Move quickly if the numbers work |
| 15–59 | Normal | Some room to negotiate |
| 60 or more | Stale | More room to negotiate, but ask why it hasn’t sold |

On the listing page, a stale listing that also covers the loan comfortably gets a stronger warning: “Looks great on paper, but hasn’t sold. Check the rent and repairs first.” P004, P023 and P029 trigger it today. If both warnings apply, show only this one. The main list shows only the days listed label and message.

## What the website shows

The main list answers “where do I look first?” and the listing page answers “why?”

| Figure | Main list | Listing page |
| --- | --- | --- |
| Address, city, list price | Yes | Yes |
| Cap rate | Yes | Yes |
| Monthly cash flow | Yes | Yes, line by line |
| Loan label | Yes | Yes, with the DSCR |
| Days listed label and message | Yes | Yes |
| High-rent warning | No | Yes |
| Stale but covers the loan warning | No | Yes |
| One-line reason | No | Yes |
| Total cost and NOI | No | Yes |
| Monthly loan payment | No | Yes, marked “estimate” |
| Cash-on-cash return | No | Yes, marked “assumes a loan” |
| Rent | Yes | Yes, editable |
| Repairs and assumptions | No | Yes, editable |

**On screen, call cap rate “Yearly return before loan.”** The name explains itself. On the main list it sits beside monthly cash flow at the same size, with list price and rent below. Main list cards do not open anything until the rental listing page is built. That page also gives a one-line reason, such as: “P021: earns 10.3% a year before the loan. Estimated cash flow $843 a month.”

**How edits behave**

- Rent and repairs are edited per listing. They update every figure, including the ranking.
- Repair edits are shared with the flip ranking, because it is the same house. The Rent tab can reset them without clearing other flip edits.
- Vacancy, management, maintenance, tax and insurance apply to all listings, or to all in that state. They update the ranking.
- Down payment, loan rate and loan length update the payment, cash flow, cash-on-cash, DSCR and label. The page should say that the order will not change.
- Closing costs update cash-on-cash only.
- The repairs slider changes only the cost, not the rent. Its note reads: “Planning a bigger renovation? Change the rent too.”

## Sources and reasoning

The formulas and most cost defaults come from published sources. Choices marked “Our choice” have no direct source and should be described as assumptions.

| Choice | Basis | What supports it |
| --- | --- | --- |
| Cap rate, cash-on-cash and DSCR formulas | Standard measures | [Kiavi](https://www.kiavi.com/blog/10-key-real-estate-investor-metrics-to-track-for-success) defines all three. It divides NOI by purchase price for cap rate. |
| Repairs added to the cap rate cost | Our choice | A house that needs $27,000 of work costs more than its list price. |
| Ranking by cap rate | Our choice | It compares the houses themselves, whatever loan Maya gets. |
| Vacancy, 9.2% South and 7.1% Midwest | Regional data | Census Bureau figures for Q3 2026, [reported by Skybriz](https://www.skybriz.com/?p=9054). They are regional, not city, rates. |
| Property tax by state | Modeled rates | [Steadily](https://www.steadily.com/blog/rental-property-tax-rates-by-state) lists 2025 rental rates for each state’s largest city, modeled on a $600,000 apartment building. |
| Insurance by state | State averages | [Insurance.com](https://www.insurance.com/home-and-renters-insurance/states-where-home-insurance-got-cheaper/) gives 2026 averages for homeowner policies with $300,000 of dwelling coverage. Landlord policies may differ. |
| Management, 10% | Middle of a sourced range | [iPropertyManagement](https://ipropertymanagement.com/research/property-management-fees) gives 8–12% and says about 10% is most common. |
| Maintenance and replacements, 15% | Partly sourced | Landlords on [BiggerPockets](https://www.biggerpockets.com/posts/7277383) mostly suggest 5–10% for routine work. The extra 5% for big items such as a roof is our choice. |
| Down payment, 25% | Within a sourced range | [Nav](https://nav.com/business-financing-options/dscr-loans/) gives 20–25% for most rental purchases. |
| Loan rate, 7.75% | Our estimate from data | [Freddie Mac](https://www.freddiemac.com/pmms) reports 7.21% for owner-occupied homes on December 24, 2026. [The Mortgage Reports](https://themortgagereports.com/136050/dscr-loan-rates-requirements) says rental loans run higher. |
| Closing costs, 3% | Within a sourced range | [Zillow](https://zillow.com/learn/closing-costs) gives 2–5% of the purchase price. |
| DSCR cutoffs, 1.00 and 1.25 | Sourced cutoffs | [Kiavi](https://www.kiavi.com/blog/10-key-real-estate-investor-metrics-to-track-for-success) says many lenders want at least 1.25, and below 1.0 the property can’t cover its mortgage. |
| High-rent warning, 14.5% | Our choice, from data | It is the highest county yield in [ATTOM’s 2026 report](https://www.attomdata.com/news/most-recent/2026-single-family-rental-market-report/). |
| Days listed cutoffs | Same as the flip spec | See the sources there. |

**Conflicting DSCR definitions:** many rental lenders divide gross rent by the loan payment plus tax and insurance, as [Nav](https://nav.com/business-financing-options/dscr-loans/) does. That version leaves out vacancy and maintenance, so P021 scores 2.23 instead of 1.83. This spec uses the stricter version.

**Why the 1% rule and gross rent multiplier are left out:** both compare rent with price and ignore costs. P024 ranks 3rd of the 25 listings on rent alone but only breaks even after costs.

**Why cash-on-cash is included:** the challenge brief requires at least two return measures. Cap rate is the first and cash-on-cash is the second.

## Test values

The code must reproduce these figures with the default assumptions. They cover all five states, a near tie, a break-even listing and a heavy loss. Rows are in ranking order, with other listings left out.

| Listing | Total cost | NOI | Cap rate | Loan payment | Cash flow | Cash-on-cash | DSCR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P021 (TX) | $216,000 | $22,307 | 10.33% | $1,016 | $843 | 12.7% | 1.83 |
| P004 (TX) | $168,000 | $13,476 | 8.02% | $790 | $333 | 6.4% | 1.42 |
| P023 (GA) | $150,000 | $11,234 | 7.49% | $720 | $216 | 4.8% | 1.30 |
| P001 (TX) | $181,000 | $13,533 | 7.48% | $838 | $290 | 5.1% | 1.35 |
| P024 (TX) | $107,000 | $6,130 | 5.73% | $510 | $0 | 0.0% | 1.00 |
| P008 (TN) | $281,000 | $15,915 | 5.66% | $1,290 | $37 | 0.4% | 1.03 |
| P017 (MO) | $186,000 | $10,160 | 5.46% | $892 | −$45 | −0.8% | 0.95 |
| P011 (IN) | $208,000 | $11,313 | 5.44% | $1,005 | −$62 | −1.0% | 0.94 |
| P020 (TX) | $123,000 | $1,502 | 1.22% | $570 | −$444 | −11.4% | 0.22 |

Also test the rules: a pending listing is hidden, a missing rent or unknown state shows “Can’t score,” and changing the loan rate leaves the order unchanged. P024 must be labeled “Barely covers the loan,” because its unrounded DSCR is just above 1.

## Known limits

- **Rent drives everything.** With the defaults, 11 of 25 listings cover the loan. If rents are 15% lower, only 5 do. If they are 30% lower, only P021 does.
- **Third place is nearly a tie.** P023 beats P001 by about 0.01 points. If Maya manages the houses herself (0% management), P001 moves into the top 3.
- **State averages hide local differences.** Tax and insurance vary by county and house, so replace them with real quotes before an offer.
- **Duplex rents are unclear.** The data does not say whether rent is per unit or for the whole building. This affects P014, P017, P024, P026 and P029.
- **Some costs and risks are missing.** The listings have no HOA fees, flood risk, neighborhood quality or tenant demand. The model also leaves out rent growth, price growth and income tax.
- **The simple ranking holds up at the top.** Cap rate and cash-on-cash pick the same top 6. Only P023 and P001 swap places within it.
