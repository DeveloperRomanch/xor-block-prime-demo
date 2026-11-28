import type { PatternRule } from './types.ts';
import { continueFromReached } from './rules/continueFromReached.ts';
import { earlierPrimePlusOne } from './rules/earlierPrimePlusOne.ts';
import { mersenneEndpoint } from './rules/mersenneEndpoint.ts';
import { nestedPartnerXor } from './rules/nestedPartnerXor.ts';
import { openingBlockXor } from './rules/openingBlockXor.ts';
import { skipFive } from './rules/skipFive.ts';
import { startingNumbers } from './rules/startingNumbers.ts';
import { threeSevenFamily } from './rules/threeSevenFamily.ts';
import { upperHalf } from './rules/upperHalf.ts';

/**
 * Every pattern the page knows about.
 * To add one: create a file in ./rules and add it to this list.
 * The page layout does not need a change.
 */
export const patternRules: readonly PatternRule[] = [
  startingNumbers,
  openingBlockXor,
  threeSevenFamily,
  skipFive,
  continueFromReached,
  earlierPrimePlusOne,
  nestedPartnerXor,
  upperHalf,
  mersenneEndpoint,
];

export function rulesFor(step: Parameters<PatternRule['test']>[0]): PatternRule[] {
  return patternRules.filter((rule) => rule.test(step));
}
