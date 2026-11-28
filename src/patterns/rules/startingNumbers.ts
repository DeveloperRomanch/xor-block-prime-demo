import type { PatternRule } from '../types.ts';

/** The demo starts from numbers that are not XOR steps. */
export const startingNumbers: PatternRule = {
  id: 'starting-numbers',
  name: 'Starting numbers',
  author: 'Romansh Sharma',
  description:
    'The demo starts from decimal 2 and decimal 3. They are the 2-bit primes. A starting number is written down as is. It is not an XOR step. This rule matches every starting number in the data file.',
  test(step) {
    return step.kind === 'seed';
  },
};
