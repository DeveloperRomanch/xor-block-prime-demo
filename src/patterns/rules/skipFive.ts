import type { PatternRule } from '../types.ts';

/** Blocks whose opening list skips partner 5. Add a base here when he skips 5 on a new block. */
export const blocksThatSkipFive = [16, 64] as const;

export const skipFive: PatternRule = {
  id: 'skip-five',
  name: 'Partner 5 is skipped',
  author: 'Romansh Sharma',
  description:
    'On block 16 and block 64, the opening list does not use partner 5. Block 16 uses 1, 3, and 7. Block 8 does use 5, in 8^5. Block 32 opens with 5, in 32^5. Skipping 5 is his choice on the blocks where he says so. It is not a rule about primes. To mark another block, add its base to the list in this file.',
  test(step) {
    if (step.kind !== 'xor' || step.blockBase === null || step.partner === null || step.left === null) {
      return false;
    }
    if (!(blocksThatSkipFive as readonly number[]).includes(step.blockBase)) return false;
    if (step.left !== step.blockBase || step.partnerFold.length !== 1) return false;
    return step.partner !== 5;
  },
};
