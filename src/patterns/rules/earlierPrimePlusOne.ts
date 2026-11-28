import { xorAll } from '../../lib/bits.ts';
import type { PatternRule } from '../types.ts';

/**
 * Partner = an earlier prime plus 1.
 * He wrote this for 17^12 and 17^14. The same shape also fits some later steps.
 */
export const earlierPrimePlusOne: PatternRule = {
  id: 'earlier-prime-plus-one',
  name: 'Earlier prime plus 1',
  author: 'Romansh Sharma',
  description:
    'The partner is an earlier prime plus 1. He wrote this for block 16: earlier primes 11 and 13 plus 1 give partners 12 and 14, so 17^12 and 17^14. Some later partners have this same shape. This is not yet a rule for choosing every partner ahead of time.',
  test(step) {
    if (step.kind !== 'xor' || step.blockBase === null || step.left === null || step.partner === null) {
      return false;
    }
    if (step.partnerFold.length !== 1) return false;
    if (step.left === step.blockBase) return false;
    if (step.partner < 1) return false;
    if (!step.primesReachedBefore.includes(step.partner - 1)) return false;
    return xorAll([step.left, step.partner]) === BigInt(step.result);
  },
};
