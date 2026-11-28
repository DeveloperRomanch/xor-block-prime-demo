import type { PatternRule } from '../types.ts';

/**
 * Opening partners he has shown for this pattern.
 * Add a number to the right list when he shows a new one. Do not invent partners here.
 */
export const threeSevenPartners: Readonly<Record<number, readonly number[]>> = {
  16: [1, 3, 7],
  64: [3, 7, 9, 15, 19, 25],
};

export const threeSevenSkips = [
  { block: 16, partner: 5, because: '5 is skipped.' },
  { block: 64, partner: 5, because: '5 is skipped.' },
  { block: 64, partner: 21, because: '21 is skipped because 7 was already used.' },
] as const;

export const threeSevenFamily: PatternRule = {
  id: 'three-seven-family',
  name: 'The 3, 7 pattern',
  author: 'Romansh Sharma',
  description:
    'Block 16 uses opening partners 1, 3, and 7, and skips 5. Block 64 follows the 3, 7 pattern, with 5 skipped. The opening partners shown are 3, 7, 9, 15, 19, and 25. 21 is skipped because 7 was already used. This rule matches those recorded partners. It does not choose new partners by itself.',
  test(step) {
    if (step.kind !== 'xor' || step.blockBase === null || step.partner === null || step.left === null) {
      return false;
    }
    if (step.left !== step.blockBase || step.partnerFold.length !== 1) return false;
    const partners = threeSevenPartners[step.blockBase];
    if (!partners) return false;
    return partners.includes(step.partner);
  },
};
