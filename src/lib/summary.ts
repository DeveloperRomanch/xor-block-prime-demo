import { widthFor } from './bits.ts';
import type { ResolvedBlock, ResolvedDataset, ResolvedSeed } from './dataset.ts';
import { isPrime, primesBelow } from './primes.ts';

export type RangeSummary = {
  id: string;
  title: string;
  low: number;
  high: number;
  primesInRange: number[];
  reached: number[];
  missed: number[];
  notPrime: number[];
  outside: number[];
};

export type OverallSummary = {
  below: number;
  primes: number[];
  reachedBelow: number[];
  missed: number[];
  notPrime: number[];
  extraAtOrAbove: number[];
};

function uniqueSorted(values: readonly number[]): number[] {
  return [...new Set(values)].sort((a, b) => a - b);
}

function summarizeRange(
  id: string,
  title: string,
  low: number,
  high: number,
  primes: readonly number[],
  produced: readonly number[],
): RangeSummary {
  const primesInRange = primes.filter((prime) => prime >= low && prime <= high);
  const reached = uniqueSorted(produced.filter((n) => n >= low && n <= high && isPrime(BigInt(n))));
  const reachedSet = new Set(reached);
  const missed = primesInRange.filter((prime) => !reachedSet.has(prime));
  const notPrime = uniqueSorted(produced.filter((n) => !isPrime(BigInt(n))));
  const outside = uniqueSorted(produced.filter((n) => n < low || n > high));
  return { id, title, low, high, primesInRange, reached, missed, notPrime, outside };
}

export function diagramWidth(block: ResolvedBlock): number {
  const values = [BigInt(block.high), BigInt(block.base)];
  for (const step of block.steps) {
    values.push(step.result);
    if (step.left !== null) values.push(BigInt(step.left));
    if (step.partner !== null) values.push(BigInt(step.partner));
  }
  return widthFor(values);
}

export function blockTitle(block: ResolvedBlock): string {
  if (!block.power) return `Block ${block.base}`;
  return `Block ${block.base} (${block.power.base}**${block.power.exp})`;
}

export function summarizeDataset(dataset: ResolvedDataset): {
  start: RangeSummary;
  blocks: RangeSummary[];
  overall: OverallSummary;
} {
  const primes = primesBelow(dataset.below);
  const start = summarizeRange(
    dataset.start.id,
    'Start',
    dataset.start.low,
    dataset.start.high,
    primes,
    dataset.start.seeds.map((seed) => seed.decimal),
  );
  const blocks = dataset.blocks.map((block) =>
    summarizeRange(
      block.id,
      blockTitle(block),
      block.low,
      block.high,
      primes,
      block.steps.map((step) => Number(step.result)),
    ),
  );

  const produced = [
    ...dataset.start.seeds.map((seed: ResolvedSeed) => seed.decimal),
    ...dataset.steps.map((step) => Number(step.result)),
  ];
  const reachedBelow = uniqueSorted(produced.filter((n) => n < dataset.below && isPrime(BigInt(n))));
  const reachedSet = new Set(reachedBelow);
  const missed = primes.filter((prime) => !reachedSet.has(prime));
  const notPrime = uniqueSorted(produced.filter((n) => !isPrime(BigInt(n))));
  const extraAtOrAbove = uniqueSorted(produced.filter((n) => n >= dataset.below));

  return {
    start,
    blocks,
    overall: { below: dataset.below, primes, reachedBelow, missed, notPrime, extraAtOrAbove },
  };
}
