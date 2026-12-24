# Metric Finance

**41 free financial calculators for the US, UK, Canada and Australia — with the formula shown on every tool.**
Live site: **https://metricfinance.pages.dev/** · No sign-up · Free PDF reports · Runs in your browser

Most calculators give you a number and ask for blind trust. Metric Finance shows its maths:
every tool prints the exact formula it uses, a hand-checked worked example, and the official
source behind its rates — so you can verify the result line by line.

## What's inside

- **United States** — [mortgage (PITI)](https://metricfinance.pages.dev/us/mortgage-calculator/),
  income tax, salary, 401(k), compound interest, Social Security and more
- **United Kingdom** — [stamp duty (SDLT)](https://metricfinance.pages.dev/uk/stamp-duty-calculator/),
  Scotland LBTT, Wales LTT, second-home, first-time-buyer and non-resident rates, plus a
  [three-nation stamp duty comparison](https://metricfinance.pages.dev/blog/stamp-duty-england-scotland-wales-compared/)
  pricing the same home in England, Scotland and Wales
- **Canada** — [CMHC insurance](https://metricfinance.pages.dev/ca/cmhc-insurance-calculator/),
  Ontario & Toronto land transfer tax, B-20 stress test, biweekly payments
- **Australia** — home loan and offset calculators

Rates are sourced from primary authorities (IRS/SSA, HMRC, Revenue Scotland, Welsh Revenue
Authority, CMHC/OSFI, ATO) and dated on each page. How formulas are derived and checked:
[Methodology & Sources](https://metricfinance.pages.dev/methodology/).

## Tech

React + TypeScript + Vite, prerendered static HTML per route (title/meta/schema/FAQ in the
served page), deployed on Cloudflare Pages. Formula accuracy is covered by a 145-case
hand-verified test harness (band boundaries, zero/min/max inputs, no NaN/Infinity).

## Disclaimer

Estimates for education only — not financial, tax or legal advice. Always confirm figures
with the relevant authority or a qualified adviser before making decisions.
