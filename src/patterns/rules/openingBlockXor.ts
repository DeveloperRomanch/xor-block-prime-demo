import { xorAll } from '../../lib/bits.ts';
import type { PatternRule } from '../types.ts';

/** block ^ partner, with one partner smaller than the block. */
export const openingBlockXor: PatternRule = {
  id: 'opening-block-xor',
  name: 'Opening block XOR',
  author: 'Romansh Sharma',
  description:
    'A block opens by XORing the block base with one partner. The partner is smaller than the block. The steps write this as block^partner. Examples: 4^1, 8^5, 16^7, 32^5, and 64^3. Which partner to pick in advance is still being developed. This rule only checks the shape of the step.',
  test(step) {
    if (step.kind !== 'xor' || step.blockBase === null || step.left === null || step.partner === null) {
      return false;
    }
    if (step.fold.length !== 2 || step.partnerFold.length !== 1) return false;
    if (step.left !== step.blockBase) return false;
    if (step.partner >= step.blockBase) return false;
    return xorAll(step.fold) === BigInt(step.result);
  },
};
