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

/**
 * Calculates the final balance of a term deposit given valid and sanitised inputs
 */
export function calculateTermDeposit(input: TermDepositInput): number {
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
