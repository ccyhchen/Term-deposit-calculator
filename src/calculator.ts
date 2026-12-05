import {
  COMPOUNDING_PERIODS,
  InterestFrequency,
  VALID_FREQUENCIES,
  TermDepositInput,
  ValidationError,
} from "./types.js";

export function roundToCents(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function validateTermDepositInput(input: TermDepositInput): void {
  const { principal, annualRatePercent, termMonths, frequency } = input;

  if (!Number.isFinite(principal) || principal <= 0) {
    throw new ValidationError(
      "Start deposit amount must be a positive number.",
    );
  }

  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0) {
    throw new ValidationError("Interest rate must be a non-negative number.");
  }

  if (!Number.isFinite(termMonths) || termMonths <= 0) {
    throw new ValidationError(
      "Investment term must be a positive number of months.",
    );
  }

  if (!VALID_FREQUENCIES.includes(frequency)) {
    throw new ValidationError(
      `Invalid interest frequency "${String(frequency)}". Expected one of: ${VALID_FREQUENCIES.join(", ")}.`,
    );
  }
}

/**
 * Calculates the final balance of a term deposit assuming all interest
 * proceeds are reinvested for the full duration.
 */
export function calculateTermDeposit(input: TermDepositInput): number {
  validateTermDepositInput(input);

  const { principal, annualRatePercent, termMonths, frequency } = input;
  const termYears = termMonths / 12;
  const annualRate = annualRatePercent / 100;

  let exactFinalBalance: number;

  if (frequency === InterestFrequency.AtMaturity) {
    exactFinalBalance = principal * (1 + annualRate * termYears);
  } else {
    const periodsPerYear = COMPOUNDING_PERIODS[frequency];
    exactFinalBalance =
      principal *
      (1 + annualRate / periodsPerYear) ** (periodsPerYear * termYears);
  }

  return roundToCents(exactFinalBalance);
}
