import { xorAll } from '../../lib/bits.ts';
import type { PatternRule } from '../types.ts';

/** The partner is itself written as an XOR, and it is not the upper-half shape. */
export const nestedPartnerXor: PatternRule = {
  id: 'nested-partner-xor',
  name: 'Nested partner XOR',
  author: 'Romansh Sharma',
  description:
    'The partner is written as its own XOR. In the steps, 22^8 = 30, and then 37^(22^8) = 59. The upper-half steps, such as 64^32^1, are a different rule.',
  test(step) {
    if (step.kind !== 'xor' || step.blockBase === null || step.partner === null) return false;
    if (step.partnerFold.length < 2) return false;
    const half = step.blockBase / 2;
    const upperHalf =
      step.blockBase % 2 === 0 &&
      step.fold.length === 3 &&
      step.fold[0] === step.blockBase &&
      step.fold[1] === half;
    if (upperHalf) return false;
    return xorAll(step.partnerFold) === BigInt(step.partner);
  },
};
