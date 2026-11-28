import rawJson from '../data/blocks.json' with { type: 'json' };
import { xorAll } from './bits.ts';
import { isPrime } from './primes.ts';
import type { RuleInput, StepKind } from '../patterns/types.ts';

export type Power = { base: number; exp: number };

export type ResolvedSeed = {
  id: string;
  decimal: number;
  note?: string;
  result: bigint;
  ruleInput: RuleInput;
};

export type ResolvedStep = {
  id: string;
  blockId: string;
  blockBase: number;
  expression: string;
  kind: 'xor' | 'mersenne';
  fold: number[];
  left: number | null;
  partner: number | null;
  partnerExpression: string | null;
  partnerFold: number[];
  result: bigint;
  expected: number;
  note?: string;
  mersenne: boolean;
  ruleInput: RuleInput;
};

export type ResolvedBlock = {
  id: string;
  base: number;
  power: Power | null;
  low: number;
  high: number;
  note: string;
  steps: ResolvedStep[];
};

export type ResolvedDataset = {
  author: string;
  below: number;
  start: {
    id: string;
    low: number;
    high: number;
    note: string;
    seeds: ResolvedSeed[];
  };
  blocks: ResolvedBlock[];
  steps: ResolvedStep[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function needRecord(value: unknown, where: string): Record<string, unknown> {
  if (!isRecord(value)) throw new Error(`${where} must be a group of fields.`);
  return value;
}

function needString(obj: Record<string, unknown>, key: string, where: string): string {
  const value = obj[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${where} needs text in "${key}".`);
  }
  return value;
}

function optionalString(obj: Record<string, unknown>, key: string, where: string): string | undefined {
  if (obj[key] === undefined) return undefined;
  return needString(obj, key, where);
}

function needInt(obj: Record<string, unknown>, key: string, where: string): number {
  const value = obj[key];
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error(`${where} field "${key}" must be a whole number, 0 or more.`);
  }
  return value;
}

function needIntArray(obj: Record<string, unknown>, key: string, where: string): number[] {
  const value = obj[key];
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`${where} needs a list of whole numbers in "${key}".`);
  }
  return value.map((item, index) => {
    if (typeof item !== 'number' || !Number.isSafeInteger(item) || item < 0) {
      throw new Error(`${where} list "${key}" item ${index + 1} must be a whole number, 0 or more.`);
    }
    return item;
  });
}

function needPower(value: unknown, where: string): Power {
  const power = needRecord(value, `${where} power`);
  const base = needInt(power, 'base', `${where} power`);
  const exp = needInt(power, 'exp', `${where} power`);
  if (base < 2) throw new Error(`${where} power base must be 2 or more.`);
  return { base, exp };
}

function asResult(value: bigint, where: string): number {
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error(`${where} is larger than 2**53 - 1. Keep data-file numbers at or below that.`);
  }
  return Number(value);
}

function ruleInput(parts: {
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
}): RuleInput {
  return {
    kind: parts.kind,
    blockBase: parts.blockBase,
    expression: parts.expression,
    fold: parts.fold,
    partnerFold: parts.partnerFold,
    left: parts.left,
    partner: parts.partner,
    result: parts.result,
    earlierResults: [...parts.earlierResults],
    primesReachedBefore: [...parts.primesReachedBefore],
    indexInBlock: parts.indexInBlock,
  };
}

export function resolveDataset(raw: unknown): ResolvedDataset {
  const root = needRecord(raw, 'The data file');
  const author = needString(root, 'author', 'The data file');
  const below = needInt(root, 'below', 'The data file');
  if (below < 2) throw new Error('The data file field "below" must be 2 or more.');

  const startRaw = needRecord(root.start, 'Start');
  const startLow = needInt(startRaw, 'low', 'Start');
  const startHigh = needInt(startRaw, 'high', 'Start');
  if (startLow > startHigh) throw new Error('Start low must be less than or equal to high.');
  const seedsRaw = startRaw.seeds;
  if (!Array.isArray(seedsRaw) || seedsRaw.length === 0) {
    throw new Error('Start needs at least one starting number.');
  }

  const ids = new Set<string>();
  const claimId = (id: string, where: string) => {
    if (ids.has(id)) throw new Error(`${where} repeats id "${id}".`);
    ids.add(id);
  };

  const primesReached: number[] = [];
  const seeds: ResolvedSeed[] = seedsRaw.map((item, index) => {
    const seed = needRecord(item, `Starting number ${index + 1}`);
    const id = needString(seed, 'id', `Starting number ${index + 1}`);
    claimId(id, 'Starting number');
    const decimal = needInt(seed, 'decimal', `Starting number ${id}`);
    const input = ruleInput({
      kind: 'seed',
      blockBase: null,
      expression: `decimal ${decimal}`,
      fold: [],
      partnerFold: [],
      left: null,
      partner: null,
      result: decimal,
      earlierResults: [],
      primesReachedBefore: primesReached,
      indexInBlock: index,
    });
    if (isPrime(BigInt(decimal))) primesReached.push(decimal);
    return {
      id,
      decimal,
      note: optionalString(seed, 'note', `Starting number ${id}`),
      result: BigInt(decimal),
      ruleInput: input,
    };
  });

  const blocksRaw = root.blocks;
  if (!Array.isArray(blocksRaw) || blocksRaw.length === 0) {
    throw new Error('The data file needs at least one block.');
  }

  const blocks: ResolvedBlock[] = [];
  const steps: ResolvedStep[] = [];

  for (const item of blocksRaw) {
    const blockRaw = needRecord(item, 'A block');
    const id = needString(blockRaw, 'id', 'A block');
    claimId(id, 'Block');
    const base = needInt(blockRaw, 'base', `Block ${id}`);
    const low = needInt(blockRaw, 'low', `Block ${id}`);
    const high = needInt(blockRaw, 'high', `Block ${id}`);
    if (low > high) throw new Error(`Block ${id}: low must be less than or equal to high.`);
    const note = needString(blockRaw, 'note', `Block ${id}`);
    let power: Power | null = null;
    if (blockRaw.power !== undefined) {
      power = needPower(blockRaw.power, `Block ${id}`);
      const value = BigInt(power.base) ** BigInt(power.exp);
      if (value !== BigInt(base)) {
        throw new Error(`Block ${id}: ${power.base}**${power.exp} is ${value.toString()}, not the block base.`);
      }
    }
    const stepsRaw = blockRaw.steps;
    if (!Array.isArray(stepsRaw)) throw new Error(`Block ${id} needs a steps list.`);

    const earlierInBlock: number[] = [];
    const resolvedSteps: ResolvedStep[] = stepsRaw.map((stepItem, index) => {
      const stepRaw = needRecord(stepItem, `A step in block ${id}`);
      const stepId = needString(stepRaw, 'id', `A step in block ${id}`);
      claimId(stepId, 'Step');
      const where = `Step ${stepId}`;
      const expected = needInt(stepRaw, 'expected', where);
      const kindValue = stepRaw.kind === undefined ? 'xor' : stepRaw.kind;
      if (kindValue !== 'xor' && kindValue !== 'mersenne') {
        throw new Error(`${where} kind must be "xor" or "mersenne".`);
      }
      const kind = kindValue;
      const noteText = optionalString(stepRaw, 'note', where);

      let expression: string;
      let fold: number[] = [];
      let partnerFold: number[] = [];
      let partnerExpression: string | null = null;
      let left: number | null = null;
      let partner: number | null = null;
      let result: bigint;

      if (kind === 'mersenne') {
        const powerOfStep = needPower(stepRaw.power, where);
        result = BigInt(powerOfStep.base) ** BigInt(powerOfStep.exp) - 1n;
        if (result < 0n) throw new Error(`${where} Mersenne value is below 0.`);
        expression = `${powerOfStep.base}**${powerOfStep.exp} - 1`;
        const written = needString(stepRaw, 'expression', where);
        if (written !== expression) {
          throw new Error(`${where} must be written as ${expression}. The ^ sign is XOR, not a power.`);
        }
      } else {
        expression = needString(stepRaw, 'expression', where);
        fold = needIntArray(stepRaw, 'fold', where);
        if (fold.length < 2) throw new Error(`${where} needs at least two numbers in "fold".`);
        const partnerRaw = needRecord(stepRaw.partner, `${where} partner`);
        partnerFold = needIntArray(partnerRaw, 'fold', `${where} partner`);
        partnerExpression = needString(partnerRaw, 'expression', `${where} partner`);
        left = fold[0] ?? null;
        partner = asResult(xorAll(partnerFold), `${where} partner`);
        result = xorAll(fold);
      }

      const resultNumber = asResult(result, where);
      const input = ruleInput({
        kind,
        blockBase: base,
        expression,
        fold,
        partnerFold,
        left,
        partner,
        result: resultNumber,
        earlierResults: earlierInBlock,
        primesReachedBefore: primesReached,
        indexInBlock: index,
      });
      earlierInBlock.push(resultNumber);
      if (isPrime(result)) primesReached.push(resultNumber);

      const resolved: ResolvedStep = {
        id: stepId,
        blockId: id,
        blockBase: base,
        expression,
        kind,
        fold,
        left,
        partner,
        partnerExpression,
        partnerFold,
        result,
        expected,
        note: noteText,
        mersenne: kind === 'mersenne',
        ruleInput: input,
      };
      steps.push(resolved);
      return resolved;
    });

    blocks.push({ id, base, power, low, high, note, steps: resolvedSteps });
  }

  return {
    author,
    below,
    start: {
      id: needString(startRaw, 'id', 'Start'),
      low: startLow,
      high: startHigh,
      note: needString(startRaw, 'note', 'Start'),
      seeds,
    },
    blocks,
    steps,
  };
}

function load(): { ok: true; dataset: ResolvedDataset } | { ok: false; message: string } {
  try {
    return { ok: true, dataset: resolveDataset(rawJson) };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'The data file could not be read.',
    };
  }
}

export const datasetResult = load();

export function getDataset(): ResolvedDataset {
  if (!datasetResult.ok) throw new Error(datasetResult.message);
  return datasetResult.dataset;
}
