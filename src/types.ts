export enum InterestFrequency {
  Monthly = "monthly",
  Quarterly = "quarterly",
  Annually = "annually",
  AtMaturity = "at maturity",
}

export type CompoundingFrequency = Exclude<
  InterestFrequency,
  InterestFrequency.AtMaturity
>;

export const COMPOUNDING_PERIODS: Record<CompoundingFrequency, number> = {
  [InterestFrequency.Monthly]: 12,
  [InterestFrequency.Quarterly]: 4,
  [InterestFrequency.Annually]: 1,
};

export const VALID_FREQUENCIES: InterestFrequency[] =
  Object.values(InterestFrequency);

export interface TermDepositInput {
  principal: number;
  annualRatePercent: number; // unit: %
  termMonths: number;
  frequency: InterestFrequency;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class MaxRetriesExceededError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MaxRetriesExceededError";
  }
}
