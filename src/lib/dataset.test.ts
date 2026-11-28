import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bitCounts, describeRuns, runsOf, xorAll } from './bits.ts';
import { getDataset } from './dataset.ts';
import { exactValue, matchPattern, parsePattern, tallyHits } from './patternQuery.ts';
import { isPrime, primesBelow } from './primes.ts';
import { blocksThatSkipFive } from '../patterns/rules/skipFive.ts';
import { threeSevenPartners, threeSevenSkips } from '../patterns/rules/threeSevenFamily.ts';
import { patternRules, rulesFor } from '../patterns/registry.ts';
import { verifyDataset } from './verify.ts';

const spec: Array<[string, number]> = [
  ['4^1', 5],
  ['4^3', 7],
  ['8^3', 11],
  ['8^5', 13],
  ['16^1', 17],
  ['16^3', 19],
  ['16^7', 23],
  ['17^12', 29],
  ['17^14', 31],
  ['32^5', 37],
  ['37^12', 41],
  ['37^14', 43],
  ['37^10', 47],
  ['37^16', 53],
  ['37^(22^8)', 59],
  ['37^24', 61],
  ['64^3', 67],
  ['64^7', 71],
  ['64^9', 73],
  ['64^15', 79],
  ['64^19', 83],
  ['64^25', 89],
  ['64^32^1', 97],
  ['64^32^5', 101],
  ['64^32^7', 103],
  ['64^32^11', 107],
  ['64^32^13', 109],
  ['64^32^17', 113],
  ['2**7 - 1', 127],
];

describe('recorded XOR steps', () => {
  const dataset = getDataset();

  it('computes every listed step, and every result is prime', () => {
    expect(dataset.steps.map((step) => step.expression)).toEqual(spec.map(([expression]) => expression));
    for (const [expression, expected] of spec) {
      const step = dataset.steps.find((item) => item.expression === expression);
      expect(step, expression).toBeDefined();
      if (!step) continue;
      expect(step.expected).toBe(expected);
      if (step.kind === 'xor') {
        expect(xorAll(step.fold)).toBe(BigInt(expected));
      } else {
        expect(step.result).toBe(BigInt(expected));
        expect(step.expression.includes('^')).toBe(false);
      }
      expect(isPrime(BigInt(expected))).toBe(true);
    }
  });

  it('reaches all 31 primes below 128, and no others', () => {
    const primes = primesBelow(128);
    expect(primes).toHaveLength(31);
    const reached = new Set<number>([
      ...dataset.start.seeds.map((seed) => seed.decimal),
      ...dataset.steps.map((step) => Number(step.result)),
    ]);
    expect([...reached].sort((a, b) => a - b)).toEqual(primes);
    expect(verifyDataset(dataset).ok).toBe(true);
    expect(verifyDataset(dataset).missed).toEqual([]);
    expect(verifyDataset(dataset).primeCount).toBe(31);
  });

  it('agrees with a sieve for every number below 128', () => {
    const primes = new Set(primesBelow(128));
    for (let n = 0; n < 128; n += 1) {
      expect(isPrime(BigInt(n))).toBe(primes.has(n));
    }
  });

  it('folds the nested partner 22^8 to decimal 30', () => {
    const step = dataset.steps.find((item) => item.expression === '37^(22^8)');
    expect(step?.partner).toBe(30);
    expect(xorAll([22, 8])).toBe(30n);
  });

  it('does not use JavaScript 32-bit XOR', () => {
    expect(xorAll([2147483648, 1])).toBe(2147483649n);
  });
});

describe('pattern rules', () => {
  const dataset = getDataset();

  it('gives every rule a name, a description, an author, and a test', () => {
    expect(patternRules.length).toBeGreaterThan(0);
    for (const rule of patternRules) {
      expect(rule.id.length).toBeGreaterThan(0);
      expect(rule.name.length).toBeGreaterThan(0);
      expect(rule.description.length).toBeGreaterThan(0);
      expect(rule.author).toBe('Romansh Sharma');
      expect(typeof rule.test).toBe('function');
    }
  });

  it('matches every demo step with at least one rule', () => {
    for (const seed of dataset.start.seeds) {
      expect(rulesFor(seed.ruleInput).length).toBeGreaterThan(0);
    }
    for (const step of dataset.steps) {
      expect(rulesFor(step.ruleInput).map((rule) => rule.id).length, step.expression).toBeGreaterThan(0);
    }
  });

  it('places the recorded shapes on the right rules', () => {
    const ids = (expression: string) => {
      const step = dataset.steps.find((item) => item.expression === expression);
      if (!step) throw new Error(expression);
      return rulesFor(step.ruleInput).map((rule) => rule.id);
    };
    expect(ids('4^1')).toContain('opening-block-xor');
    expect(ids('4^1')).not.toContain('continue-from-reached');
    expect(ids('17^12')).toEqual(expect.arrayContaining(['continue-from-reached', 'earlier-prime-plus-one']));
    expect(ids('37^(22^8)')).toEqual(expect.arrayContaining(['continue-from-reached', 'nested-partner-xor']));
    expect(ids('37^(22^8)')).not.toContain('upper-half');
    expect(ids('64^32^1')).toContain('upper-half');
    expect(ids('64^32^1')).not.toContain('nested-partner-xor');
    expect(ids('64^25')).toContain('three-seven-family');
    expect(ids('16^7')).toEqual(expect.arrayContaining(['opening-block-xor', 'skip-five', 'three-seven-family']));
    expect(ids('2**7 - 1')).toEqual(['mersenne-endpoint']);
    expect(rulesFor(dataset.start.seeds[0]!.ruleInput).map((rule) => rule.id)).toEqual(['starting-numbers']);
  });

  it('records the skips he stated, and still uses 5 where he used it', () => {
    for (const blockBase of blocksThatSkipFive) {
      const opening = dataset.steps.filter(
        (step) => step.blockBase === blockBase && step.left === blockBase && step.partnerFold.length === 1,
      );
      expect(opening.some((step) => step.partner === 5)).toBe(false);
    }
    expect(dataset.steps.some((step) => step.expression === '8^5' && step.partner === 5)).toBe(true);
    expect(dataset.steps.some((step) => step.expression === '32^5' && step.partner === 5)).toBe(true);
    expect(dataset.steps.some((step) => step.blockBase === 64 && step.partner === 21)).toBe(false);
    expect(threeSevenPartners[64]).not.toContain(21);
    expect(threeSevenPartners[64]).not.toContain(5);
    expect(threeSevenSkips.map((skip) => skip.partner)).toEqual(expect.arrayContaining([5, 21]));
  });
});

describe('bit runs', () => {
  it('reads 1111100 as five 1s, then two 0s', () => {
    const runs = runsOf(0b1111100n);
    expect(describeRuns(runs)).toBe('five 1s, then two 0s');
    expect(bitCounts(0b1111100n)).toEqual({ ones: 5, zeros: 2 });
  });

  it('parses words and binary the same way', () => {
    const forms = ['5 ones, 2 zeros', '1111100', 'five 1s, then two 0s', 'binary 1111100', '5 1s, 2 0s'];
    const parsed = forms.map((form) => {
      const result = parsePattern(form);
      expect(result.ok, form).toBe(true);
      return result.ok ? result.pattern.reading : '';
    });
    expect(new Set(parsed).size).toBe(1);
    expect(parsed[0]).toBe('five 1s, then two 0s');
  });

  it('counts primes and non-primes without treating the run as a prime maker', () => {
    const parsed = parsePattern('5 ones, 2 zeros');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(exactValue(parsed.pattern.runs)).toBe(124n);
    const exact = matchPattern(parsed.pattern.runs, 127).filter((hit) => hit.exact);
    expect(exact.map((hit) => hit.n)).toEqual([124n]);
    expect(exact[0]?.prime).toBe('not-prime');
    const wider = matchPattern(parsed.pattern.runs, 255).filter((hit) => hit.contains);
    expect(wider.map((hit) => hit.n)).toEqual([124n, 249n]);
    const tally = tallyHits(wider);
    expect(tally).toEqual({ total: 2, prime: 0, notPrime: 2, unchecked: 0 });
    expect(isPrime(249n)).toBe(false);
  });

  it('finds both a prime and a non-prime for seven 1s once the range is wide enough', () => {
    const parsed = parsePattern('7 ones');
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const hits = matchPattern(parsed.pattern.runs, 255).filter((hit) => hit.contains);
    expect(hits.map((hit) => [hit.n, hit.prime])).toEqual([
      [127n, 'prime'],
      [254n, 'not-prime'],
    ]);
  });
});

describe('notation in the project text', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

  function filesIn(dir: string): string[] {
    const found: string[] = [];
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name === 'dist' || name === '.git') continue;
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) found.push(...filesIn(full));
      else found.push(full);
    }
    return found;
  }

  it('does not write a power with ^, and does not claim a prime formula', () => {
    const textFiles = filesIn(root).filter((file) => {
      if (file.endsWith('.test.ts')) return false;
      return ['.ts', '.tsx', '.json', '.md', '.html', '.css', '.svg'].some((ext) => file.endsWith(ext));
    });
    const combined = textFiles.map((file) => readFileSync(file, 'utf8')).join('\n');
    // A power written as 2^6. XOR such as 22^8 or 32^5 is allowed, so the 2 must not sit after another digit.
    expect(combined).not.toMatch(/(?<!\d)2\s*\^\s*\d/);
    expect(combined).not.toMatch(/guarantees a prime/i);
    expect(combined).not.toMatch(/prime generator/i);
    expect(combined).not.toMatch(/this is a prime test/i);
    expect(combined).not.toMatch(/this is a prime formula/i);
    expect(combined).toMatch(/Not a prime test\. Not a prime formula\./);
    expect(combined).toMatch(/Method by Romansh Sharma/);
    expect(combined).toMatch(/still being developed/);
    expect(combined).toMatch(/2\*\*6 = 64/);
  });
});
