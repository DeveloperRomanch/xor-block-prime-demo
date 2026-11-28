import { isOneLessThanPowerOfTwo } from '../../lib/bits.ts';
import type { PatternRule } from '../types.ts';

/** A noted value of the shape 2**k - 1. This does not say every such number is prime. */
export const mersenneEndpoint: PatternRule = {
  id: 'mersenne-endpoint',
  name: 'Mersenne endpoint',
  author: 'Romansh Sharma',
  description:
    '127 = 2**7 - 1. That shape is called a Mersenne number. 127 is prime, so it is a Mersenne prime. It is noted at the end of the range below 128. It is not written as a block XOR step. This rule checks the shape 2**k - 1. It does not say every number of that shape is prime.',
  test(step) {
    return step.kind === 'mersenne' && isOneLessThanPowerOfTwo(BigInt(step.result));
  },
};
