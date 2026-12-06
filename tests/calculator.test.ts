import { describe, expect, it } from "@jest/globals";
import { calculateTermDeposit, roundToCents } from "../src/calculator.js";
import { InterestFrequency, ValidationError } from "../src/types.js";
describe("calculator", () => {
  describe("calculateTermDeposit", () => {
    describe("successful scenarios", () => {
      const baseInput = {
        principal: 10000,
        annualRatePercent: 1.1,
        termMonths: 36,
      };

      it("calculates interest paid at maturity", () => {
        const result = calculateTermDeposit({
          ...baseInput,
          frequency: InterestFrequency.AtMaturity,
        });
        expect(result).toBe(10330);
      });

      it("calculates interest paid annually (multi-year compounding)", () => {
        const result = calculateTermDeposit({
          ...baseInput,
          frequency: InterestFrequency.Annually,
        });
        expect(result).toBe(10333.64);
      });

      it("calculates interest paid quarterly", () => {
        const result = calculateTermDeposit({
          ...baseInput,
          frequency: InterestFrequency.Quarterly,
        });
        expect(result).toBe(10335.04);
      });

      it("calculates interest paid monthly", () => {
        const result = calculateTermDeposit({
          ...baseInput,
          frequency: InterestFrequency.Monthly,
        });
        expect(result).toBe(10335.35);
      });
    });

    describe("edge cases", () => {
      it("handles 0% interest rate across all frequencies", () => {
        const frequencies = Object.values(InterestFrequency);

        for (const frequency of frequencies) {
          const result = calculateTermDeposit({
            principal: 10000,
            annualRatePercent: 0,
            termMonths: 36,
            frequency,
          });
          expect(result).toBe(10000);
        }
      });

      it("supports fractional investment terms (e.g. 1.5 years)", () => {
        const result = calculateTermDeposit({
          principal: 10000,
          annualRatePercent: 5,
          termMonths: 18,
          frequency: InterestFrequency.Monthly,
        });
        expect(result).toBe(10777.16);
      });
    });
  });

  describe("roundtoCents", () => {
    it("rounds to the nearest cent", () => {
      expect(roundToCents(10000.123)).toBe(10000.12);
      expect(roundToCents(10000.125)).toBe(10000.13);
      expect(roundToCents(10000.127)).toBe(10000.13);
      expect(roundToCents(10000.0)).toBe(10000);
    });
  });
});
