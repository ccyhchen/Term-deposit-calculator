import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import type { Interface } from "node:readline/promises";
import { runCli } from "../src/cli.js";

const PROMPTS = {
  deposit: "Enter start deposit amount (e.g. 10,000): $",
  rate: "Enter interest rate p.a. (e.g. 1.10 for 1.10%): ",
  term: "Enter investment term in months (e.g. 3): ",
  frequency: "Interest paid (monthly / quarterly / annually / at maturity): ",
} as const;

const DEPOSIT_ERROR =
  "Please enter a valid positive deposit amount (e.g. 10000 or 10,000).";

function createPrompt() {
  const question = jest.fn<(prompt: string) => Promise<string>>();
  const close = jest.fn();
  const rl = { question, close } as unknown as Interface;
  return { question, close, rl };
}

function answerWith(
  question: ReturnType<typeof createPrompt>["question"],
  ...answers: string[]
): void {
  for (const answer of answers) {
    question.mockResolvedValueOnce(answer);
  }
}

describe("runCli", () => {
  let logSpy: jest.SpiedFunction<typeof console.log>;
  let errorSpy: jest.SpiedFunction<typeof console.error>;

  beforeEach(() => {
    logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it("prints the final balance for a valid monthly term deposit", async () => {
    const { question, close, rl } = createPrompt();
    answerWith(question, "10,000", "1.10", "36", "monthly");

    await runCli(rl);

    expect(question.mock.calls.map((call) => call[0])).toEqual([
      PROMPTS.deposit,
      PROMPTS.rate,
      PROMPTS.term,
      PROMPTS.frequency,
    ]);
    expect(logSpy.mock.calls.map((call) => call[0])).toEqual([
      "Term Deposit Calculator",
      "=======================",
      "\nFinal balance: $10,335.35",
    ]);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("passes the chosen frequency through to the balance", async () => {
    const { question, close, rl } = createPrompt();
    answerWith(question, "10000", "1.10%", "36", "at maturity");

    await runCli(rl);

    expect(logSpy.mock.calls.map((call) => call[0])).toContain(
      "\nFinal balance: $10,330.00",
    );
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("re-prompts after invalid input and then completes", async () => {
    const { question, close, rl } = createPrompt();
    answerWith(question, "abc", "0", "10000", "1.10", "36", "quarterly");

    await runCli(rl);

    expect(question.mock.calls.map((call) => call[0])).toEqual([
      PROMPTS.deposit,
      PROMPTS.deposit,
      PROMPTS.deposit,
      PROMPTS.rate,
      PROMPTS.term,
      PROMPTS.frequency,
    ]);
    expect(logSpy.mock.calls.map((call) => call[0])).toEqual([
      "Term Deposit Calculator",
      "=======================",
      `  Error: ${DEPOSIT_ERROR}`,
      `  Error: ${DEPOSIT_ERROR}`,
      "\nFinal balance: $10,335.04",
    ]);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("stops after three invalid answers and still closes the prompt", async () => {
    const { question, close, rl } = createPrompt();
    question.mockResolvedValue("nope");

    await runCli(rl);

    expect(question).toHaveBeenCalledTimes(3);
    expect(
      question.mock.calls.every((call) => call[0] === PROMPTS.deposit),
    ).toBe(true);
    expect(logSpy.mock.calls.map((call) => call[0])).toEqual([
      "Term Deposit Calculator",
      "=======================",
      `  Error: ${DEPOSIT_ERROR}`,
      `  Error: ${DEPOSIT_ERROR}`,
    ]);
    expect(errorSpy).toHaveBeenCalledWith(
      "Error:",
      `${DEPOSIT_ERROR} Maximum retries (3) exceeded.`,
    );
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("reports a failed prompt and still closes the prompt", async () => {
    const { question, close, rl } = createPrompt();
    question.mockRejectedValueOnce(new Error("stdin closed"));

    await runCli(rl);

    expect(errorSpy).toHaveBeenCalledWith("Error:", "stdin closed");
    expect(logSpy.mock.calls.map((call) => call[0])).not.toContainEqual(
      expect.stringContaining("Final balance"),
    );
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("reports a non-Error failure and still closes the prompt", async () => {
    const { question, close, rl } = createPrompt();
    question.mockRejectedValueOnce("disconnected");

    await runCli(rl);

    expect(errorSpy).toHaveBeenCalledWith("Error:", "disconnected");
    expect(close).toHaveBeenCalledTimes(1);
  });
});
