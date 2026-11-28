import { xorAll } from '../../lib/bits.ts';
import type { PatternRule } from '../types.ts';

/** block ^ (block / 2) ^ odd partner. On block 64 this is written 64^32^partner. */
export const upperHalf: PatternRule = {
  id: 'upper-half',
  name: 'Upper half',
  author: 'Romansh Sharma',
  description:
    'The upper half of a block is written block^(half of the block)^partner. On block 64, half of 64 is 32, because 2**5 = 32. The steps are 64^32^1, 64^32^5, 64^32^7, 64^32^11, 64^32^13, and 64^32^17. The small partner is odd and smaller than the block.',
  test(step) {
    if (step.kind !== 'xor' || step.blockBase === null) return false;
    if (step.blockBase % 2 !== 0 || step.fold.length !== 3) return false;
    const half = step.blockBase / 2;
    if (step.fold[0] !== step.blockBase || step.fold[1] !== half) return false;
    const small = step.fold[2];
    if (small === undefined || small % 2 === 0 || small >= step.blockBase) return false;
    return xorAll(step.fold) === BigInt(step.result);
  },
};
