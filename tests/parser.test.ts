import { describe, expect, it } from "@jest/globals";
import {
  formatCurrency,
  parseDepositAmount,
  parseFrequency,
  parseInterestRatePercent,
  parseTermMonths,
} from "../src/parser.js";
import { InterestFrequency, ValidationError } from "../src/types.js";

describe("input parsers", () => {
  describe("parseDepositAmount", () => {
    it("parses plain, comma-separated, and dollar-prefixed values", () => {
      expect(parseDepositAmount("10000")).toBe(10000);
      expect(parseDepositAmount("10,000")).toBe(10000);
      expect(parseDepositAmount(" $10,000.50 ")).toBe(10000.5);
    });

    it("rejects non-numeric, partially numeric, zero, and negative inputs", () => {
      const invalidDepositAmounts = [
        "",
        "abc",
        "10,000abc",
        "-500",
        "0",
        "Infinity",
      ];
      for (const invalid of invalidDepositAmounts) {
        expect(() => parseDepositAmount(invalid)).toThrow(
          new ValidationError(
            "Please enter a valid positive deposit amount (e.g. 10000 or 10,000).",
          ),
        );
      }
    });
  });

  describe("parseInterestRatePercent", () => {
    it("parses rates with or without trailing % sign", () => {
      expect(parseInterestRatePercent("1.10")).toBe(1.1);
      expect(parseInterestRatePercent(" 1.10% ")).toBe(1.1);
      expect(parseInterestRatePercent("0")).toBe(0);
    });

    it("rejects invalid or negative rates", () => {
      for (const invalidRate of ["", "abc", "-1.5", "1.1%extra", "Infinity"]) {
        expect(() => parseInterestRatePercent(invalidRate)).toThrow(
          new ValidationError(
            "Please enter a valid non-negative interest rate (e.g. 1.10 or 1.10%).",
          ),
        );
      }
    });
  });

  describe("parseTermMonths", () => {
    it("parses integer and fractional years", () => {
      expect(parseTermMonths("3")).toBe(3);
      expect(parseTermMonths(" 1.5 ")).toBe(1.5);
    });

    it("rejects zero, negative, and non-numeric terms", () => {
      for (const bad of ["", "0", "-3", "3 years", "Infinity"]) {
        expect(() => parseTermMonths(bad)).toThrow(
          new ValidationError(
            "Please enter a valid positive investment term in months (e.g. 3 or 1.5).",
          ),
        );
      }
    });
  });

  describe("parseFrequency", () => {
    it("normalizes casing and whitespace to InterestFrequency enum values", () => {
      expect(parseFrequency("Monthly")).toBe(InterestFrequency.Monthly);
      expect(parseFrequency("qUaRtErLy")).toBe(InterestFrequency.Quarterly);
      expect(parseFrequency("annually")).toBe(InterestFrequency.Annually);
      expect(parseFrequency("  AT   MATURITY  ")).toBe(
        InterestFrequency.AtMaturity,
      );
    });

    it("rejects unsupported frequencies", () => {
      for (const bad of ["", "yearly", "weekly", "maturty", "wrong answer"]) {
        expect(() => parseFrequency(bad)).toThrow(
          new ValidationError(
            `Please enter one of: monthly, quarterly, annually, at maturity.`,
          ),
        );
      }
    });
  });

  describe("formatCurrency", () => {
    it("formats AUD currency cleanly", () => {
      expect(formatCurrency(10335.356)).toBe("$10,335.36");
      expect(formatCurrency(10335.35)).toBe("$10,335.35");
      expect(formatCurrency(10335)).toBe("$10,335.00");
    });
  });
});
