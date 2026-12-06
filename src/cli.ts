import { createInterface, type Interface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { calculateTermDeposit } from "./calculator.js";
import {
  formatCurrency,
  parseDepositAmount,
  parseFrequency,
  parseInterestRatePercent,
  parseTermMonths,
} from "./parser.js";
import {
  MaxRetriesExceededError,
  VALID_FREQUENCIES,
  ValidationError,
} from "./types.js";

const MAX_ATTEMPTS = 3;

async function promptUntilValid<T>(
  rl: Interface,
  question: string,
  parser: (raw: string) => T,
  maxRetries = MAX_ATTEMPTS,
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const answer = await rl.question(question);
    try {
      return parser(answer);
    } catch (err) {
      if (err instanceof ValidationError) {
        if (attempt === maxRetries) {
          throw new MaxRetriesExceededError(
            `${err.message} Maximum retries (${maxRetries}) exceeded.`,
          );
        }
        console.log(`  Error: ${err.message}`);
        continue;
      }
      throw err;
    }
  }

  throw new Error("Unreachable");
}

export async function runCli(rl: Interface): Promise<void> {
  try {
    console.log("Term Deposit Calculator");
    console.log("=======================");

    const principal = await promptUntilValid(
      rl,
      "Enter start deposit amount (e.g. 10,000): $",
      parseDepositAmount,
    );
    const annualRatePercent = await promptUntilValid(
      rl,
      "Enter interest rate p.a. (e.g. 1.10 for 1.10%): ",
      parseInterestRatePercent,
    );
    const termMonths = await promptUntilValid(
      rl,
      "Enter investment term in months (e.g. 3): ",
      parseTermMonths,
    );
    const frequency = await promptUntilValid(
      rl,
      `Interest paid (${VALID_FREQUENCIES.join(" / ")}): `,
      parseFrequency,
    );

    const finalBalance = calculateTermDeposit({
      principal,
      annualRatePercent,
      termMonths,
      frequency,
    });

    console.log(`\nFinal balance: ${formatCurrency(finalBalance)}`);
  } catch (err) {
    console.error("Error:", err instanceof Error ? err.message : err);
  } finally {
    rl.close();
  }
}

const entryName = process.argv[1]?.split(/[/\\]/).pop();

if (entryName === "cli.ts" || entryName === "cli.js") {
  const rl = createInterface({ input, output });
  runCli(rl).catch((err: unknown) => {
    console.error("Error:", err instanceof Error ? err.message : err);
  });
}
