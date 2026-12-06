import { ValidationError } from "./types.js";
import { InterestFrequency, VALID_FREQUENCIES } from "./types.js";

const STRICT_NUMBER_REGEX = /^\d+(\.\d+)?$/;

export function parseDepositAmount(raw: string): number {
  const cleaned = raw.trim().replace(/^\$/, "").replace(/,/g, "");
  if (
    !STRICT_NUMBER_REGEX.test(cleaned) ||
    Number(cleaned) <= 0 ||
    !Number.isFinite(Number(cleaned))
  ) {
    throw new ValidationError(
      "Please enter a valid positive deposit amount (e.g. 10000 or 10,000).",
    );
  }

  return Number(cleaned);
}

export function parseInterestRatePercent(raw: string): number {
  const cleaned = raw.trim().replace(/%$/, "");
  if (
    !STRICT_NUMBER_REGEX.test(cleaned) ||
    Number(cleaned) < 0 ||
    !Number.isFinite(Number(cleaned))
  ) {
    throw new ValidationError(
      "Please enter a valid non-negative interest rate (e.g. 1.10 or 1.10%).",
    );
  }

  return Number(cleaned);
}

export function parseTermMonths(raw: string): number {
  const cleaned = raw.trim();
  if (
    !STRICT_NUMBER_REGEX.test(cleaned) ||
    Number(cleaned) <= 0 ||
    !Number.isFinite(Number(cleaned))
  ) {
    throw new ValidationError(
      "Please enter a valid positive investment term in months (e.g. 3 or 1.5).",
    );
  }

  return Number(cleaned);
}

export function parseFrequency(raw: string): InterestFrequency {
  const normalized = raw.trim().toLowerCase().replace(/\s+/g, " ");
  const match = Object.values(InterestFrequency).find(
    (freq) => freq === normalized,
  );

  if (!match) {
    throw new ValidationError(
      `Please enter one of: ${VALID_FREQUENCIES.join(", ")}.`,
    );
  }

  return match;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(amount);
}
