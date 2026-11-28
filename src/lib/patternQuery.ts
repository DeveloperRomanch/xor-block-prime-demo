import {
  describeRuns,
  runsContain,
  runsEqual,
  runsFromBinaryString,
  runsOf,
  runsToBinary,
  type Run,
} from './bits.ts';
import { checkPrime, type PrimeCheck } from './primes.ts';

export type ParsedPattern = {
  runs: Run[];
  reading: string;
  binary: string;
  source: 'binary' | 'words';
};

export type ParseResult = { ok: true; pattern: ParsedPattern } | { ok: false; error: string };

const COUNT_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
};

const COUNT_PATTERN =
  String.raw`(?:\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty)`;
const BIT_PATTERN = String.raw`(?:ones|one|zeros|zeroes|zero|1s|0s|1|0)`;

function wordPattern(): RegExp {
  return new RegExp(`(${COUNT_PATTERN})\\s*(${BIT_PATTERN})`, 'gi');
}

function parseCount(token: string): number | null {
  if (/^\d+$/.test(token)) {
    if (token.length > 6) return null;
    const value = Number(token);
    return Number.isSafeInteger(value) ? value : null;
  }
  const value = COUNT_WORDS[token.toLowerCase()];
  return value === undefined ? null : value;
}

function bitOf(token: string): 0 | 1 {
  const lower = token.toLowerCase();
  if (lower === '0' || lower === '0s' || lower.startsWith('z')) return 0;
  return 1;
}

function mergeAdjacent(runs: readonly Run[]): Run[] {
  const merged: Run[] = [];
  for (const run of runs) {
    const last = merged.at(-1);
    if (last && last.bit === run.bit) last.length += run.length;
    else merged.push({ bit: run.bit, length: run.length });
  }
  return merged;
}

function finish(runs: readonly Run[], source: ParsedPattern['source']): ParseResult {
  if (runs.length === 0 || runs.some((run) => run.length < 1)) {
    return { ok: false, error: 'A run needs a count of 1 or more.' };
  }
  const binary = runsToBinary(runs);
  return {
    ok: true,
    pattern: {
      runs: runs.map((run) => ({ ...run })),
      reading: describeRuns(runs),
      binary,
      source,
    },
  };
}

export function parsePattern(input: string): ParseResult {
  const trimmed = input.trim().replace(/^binary\s+/i, '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a pattern. Try 5 ones, 2 zeros or 1111100.' };
  }

  const compact = trimmed.replace(/\s+/g, '');
  if (/^[01]+$/.test(compact) && !/[a-z]/i.test(trimmed)) {
    return finish(runsFromBinaryString(compact), 'binary');
  }

  const runs: Run[] = [];
  const consumed: Array<[number, number]> = [];
  for (const match of trimmed.matchAll(wordPattern())) {
    const countToken = match[1];
    const bitToken = match[2];
    if (!countToken || !bitToken || match.index === undefined) continue;
    const count = parseCount(countToken);
    if (count === null || count < 1) {
      return { ok: false, error: 'A run needs a count of 1 or more.' };
    }
    runs.push({ bit: bitOf(bitToken), length: count });
    consumed.push([match.index, match.index + match[0].length]);
  }

  if (runs.length === 0) {
    return { ok: false, error: 'This pattern was not understood. Try 5 ones, 2 zeros or 1111100.' };
  }

  let rest = trimmed;
  for (const [start, end] of consumed.reverse()) {
    rest = `${rest.slice(0, start)} ${rest.slice(end)}`;
  }
  const leftover = rest.replace(/[,.;:/]|then|and/gi, ' ').replace(/[()\s]/g, '');
  if (/[a-z0-9]/i.test(leftover)) {
    return { ok: false, error: 'Some of this text was not understood. Try 5 ones, 2 zeros or 1111100.' };
  }

  return finish(mergeAdjacent(runs), 'words');
}

/** The whole-binary number for this run, or null when the run starts with 0 (except a single 0). */
export function exactValue(runs: readonly Run[]): bigint | null {
  const binary = runsToBinary(runs);
  if (binary.length === 0) return null;
  if (binary[0] === '0') return binary.length === 1 ? 0n : null;
  return BigInt(`0b${binary}`);
}

export type PatternHit = {
  n: bigint;
  exact: boolean;
  contains: boolean;
  prime: PrimeCheck;
};

export type PatternTally = {
  total: number;
  prime: number;
  notPrime: number;
  unchecked: number;
};

export function tallyHits(hits: readonly PatternHit[]): PatternTally {
  let prime = 0;
  let notPrime = 0;
  let unchecked = 0;
  for (const hit of hits) {
    if (hit.prime === 'prime') prime += 1;
    else if (hit.prime === 'not-prime') notPrime += 1;
    else unchecked += 1;
  }
  return { total: hits.length, prime, notPrime, unchecked };
}

/** Numbers from decimal 0 through maxInclusive whose runs match. */
export function matchPattern(runs: readonly Run[], maxInclusive: number): PatternHit[] {
  if (!Number.isSafeInteger(maxInclusive) || maxInclusive < 0) {
    throw new Error('The search range must be a whole number, 0 or more.');
  }
  if (maxInclusive > 20_000) {
    throw new Error('The search range stops at decimal 20000.');
  }
  const hits: PatternHit[] = [];
  const limit = BigInt(maxInclusive);
  for (let n = 0n; n <= limit; n += 1n) {
    const mine = runsOf(n);
    const exact = runsEqual(mine, runs);
    const contains = runsContain(mine, runs);
    if (!exact && !contains) continue;
    hits.push({ n, exact, contains, prime: checkPrime(n) });
  }
  return hits;
}
