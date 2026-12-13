# family36 portfolio

[View the portfolio](https://family36.github.io/portfolio/) · [Try Ledgerline](https://family36.github.io/portfolio/sales/)

Ledgerline is a sales reporting demo using 48 synthetic monthly records across four regions. Filter the report, export matching rows or print to PDF. All imported data stays in browser memory. Refresh the page to clear it.

Use the sample CSV as a template. Enter one record per region and month, positive targets, nonnegative actuals and up to two decimal places. Use consistent region names without commas or quotes. Maximum size 1 MB or 5,000 rows. Values are in USD. Attainment uses the ratio of sums.

Serve this directory with a static HTTP server. No build required. Run the calculation tests with `node --test sales/data.test.mjs`.

Independent portfolio projects made with AI assistance. The sales example demonstrates functionality using invented data. It makes no claims about client results.