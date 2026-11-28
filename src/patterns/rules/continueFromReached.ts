import { xorAll } from '../../lib/bits.ts';
import type { PatternRule } from '../types.ts';

/** A later step XORs a number the same block already reached. */
export const continueFromReached: PatternRule = {
  id: 'continue-from-reached',
  name: 'Continue from a reached number',
  author: 'Romansh Sharma',
  description:
    'After a number is reached in a block, a later step XORs that number with a partner. Examples: 17^12 and 37^14. The left number is not the block base. It is a result from earlier in the same block.',
  test(step) {
    if (step.kind !== 'xor' || step.blockBase === null || step.left === null || step.partner === null) {
      return false;
    }
    if (step.left === step.blockBase) return false;
    if (!step.earlierResults.includes(step.left)) return false;
    return xorAll([step.left, step.partner]) === BigInt(step.result);
  },
};
