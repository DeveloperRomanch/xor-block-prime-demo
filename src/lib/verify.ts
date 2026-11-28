import { xorAll } from './bits.ts';
import { getDataset, type ResolvedDataset, type ResolvedStep } from './dataset.ts';
import { isPrime } from './primes.ts';
import { rulesFor } from '../patterns/registry.ts';
import { decimalLabel } from './bits.ts';
import { summarizeDataset } from './summary.ts';

export type VerifyReport = {
  ok: boolean;
  issues: string[];
  below: number;
  primeCount: number;
  reachedCount: number;
  missed: number[];
  everyResultPrime: boolean;
  everyXorMatches: boolean;
  everyStepHasRule: boolean;
};

function checkStep(step: ResolvedStep, issues: string[]) {
  if (step.kind === 'mersenne') {
    if (step.result !== BigInt(step.expected)) {
      issues.push(
        `${step.expression}: the value is ${decimalLabel(step.result)}, but the file says ${decimalLabel(step.expected)}.`,
      );
    }
    return;
  }

  const got = xorAll(step.fold);
  if (got !== step.result || got !== BigInt(step.expected)) {
    issues.push(
      `${step.expression}: the XOR is ${decimalLabel(got)}, but the file says ${decimalLabel(step.expected)}.`,
    );
  }
  const partner = xorAll(step.partnerFold);
  const rest = xorAll(step.fold.slice(1));
  if (step.partner === null || partner !== BigInt(step.partner) || partner !== rest) {
    issues.push(`${step.expression}: the partner does not match the rest of the XOR.`);
  }
}

export function verifyDataset(dataset: ResolvedDataset = getDataset()): VerifyReport {
  const issues: string[] = [];
  let everyXorMatches = true;
  let everyResultPrime = true;

  for (const seed of dataset.start.seeds) {
    if (!isPrime(seed.result)) {
      everyResultPrime = false;
      issues.push(`Starting ${decimalLabel(seed.decimal)} is not prime.`);
    }
    if (rulesFor(seed.ruleInput).length === 0) {
      issues.push(`No pattern rule matched starting ${decimalLabel(seed.decimal)}.`);
    }
  }

  for (const step of dataset.steps) {
    const before = issues.length;
    checkStep(step, issues);
    if (issues.length !== before) everyXorMatches = false;
    if (!isPrime(step.result)) {
      everyResultPrime = false;
      issues.push(`${step.expression}: ${decimalLabel(step.result)} is not prime.`);
    }
    if (rulesFor(step.ruleInput).length === 0) {
      issues.push(`No pattern rule matched ${step.expression}.`);
    }
  }

  const summary = summarizeDataset(dataset);
  for (const missed of summary.overall.missed) {
    issues.push(`Missed prime ${decimalLabel(missed)}.`);
  }
  for (const extra of summary.overall.notPrime) {
    if (!issues.some((issue) => issue.includes(decimalLabel(extra)) && issue.includes('not prime'))) {
      issues.push(`${decimalLabel(extra)} was reached and is not prime.`);
    }
  }

  const everyStepHasRule = dataset.steps.every((step) => rulesFor(step.ruleInput).length > 0)
    && dataset.start.seeds.every((seed) => rulesFor(seed.ruleInput).length > 0);

  return {
    ok: issues.length === 0,
    issues,
    below: dataset.below,
    primeCount: summary.overall.primes.length,
    reachedCount: summary.overall.reachedBelow.length,
    missed: summary.overall.missed,
    everyResultPrime,
    everyXorMatches,
    everyStepHasRule,
  };
}
