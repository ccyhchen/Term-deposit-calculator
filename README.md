# Term Deposit Calculator

A TypeScript command-line calculator for the final balance of a term deposit. Interest is assumed to be reinvested for the full term.

## Requirements

- Node.js 18 or later

## Setup

```bash
npm install
```

## Usage

Start the interactive prompt:

```bash
npm start
```

You will be asked for:

1. **Start deposit** — a positive amount.
2. **Interest rate** — annual rate as a percentage.
3. **Investment term** — total number of months for the term deposit.
4. **Interest paid** — one of `monthly`, `quarterly`, `annually`, or `at maturity`.

Example session (`$10,000` at `1.10%` for `36` months, paid monthly):

```text
Term Deposit Calculator
=======================
Enter start deposit amount (e.g. 10,000): $10000
Enter interest rate p.a. (e.g. 1.10 for 1.10%): 1.10
Enter investment term in months (e.g. 3): 36
Interest paid (monthly / quarterly / annually / at maturity): monthly

Final balance: $10,335.35
```

## How the balance is calculated

Let `P` be the deposit, `r` the annual rate as a decimal (`1.10%` → `0.011`), and `t` the term in years (`months / 12`).

**At maturity** uses simple interest. Interest is paid once at the end and is not compounded:

```text
final = P × (1 + r × t)
```

**Monthly, quarterly, and annually** compound, with all interest reinvested. `n` is the number of compounding periods per year (`12`, `4`, or `1`):

```text
final = P × (1 + r / n) ^ (n × t)
```

## Scripts

| Command         | What it does                   |
| --------------- | ------------------------------ |
| `npm start`     | Run the interactive calculator |
| `npm test`      | Run the Jest test suite        |
| `npm run build` | Compile TypeScript to `dist/`  |
