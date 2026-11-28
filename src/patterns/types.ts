export type StepKind = 'seed' | 'xor' | 'mersenne';

/** One step, or a starting number, in the shape a pattern rule can test. */
export type RuleInput = {
  kind: StepKind;
  blockBase: number | null;
  expression: string;
  fold: number[];
  partnerFold: number[];
  left: number | null;
  partner: number | null;
  result: number;
  earlierResults: number[];
  primesReachedBefore: number[];
  indexInBlock: number;
};

/**
 * A pluggable pattern. Add a new file, export one of these, and register it.
 * The test must not be treated as a prime test. It only says whether a step fits the pattern.
 */
export type PatternRule = {
  id: string;
  name: string;
  author: string;
  description: string;
  test: (step: RuleInput) => boolean;
};
