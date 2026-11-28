export type Bit = 0 | 1;

export type Run = {
  bit: Bit;
  length: number;
};

const COUNT_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
  'twenty',
] as const;

/** XOR of the values, from left to right. Uses big integers, so it is not limited to 32 bits. */
export function xorAll(values: readonly (number | bigint)[]): bigint {
  let acc = 0n;
  for (const value of values) {
    acc ^= typeof value === 'bigint' ? value : BigInt(value);
  }
  return acc;
}

export function significantBinary(n: bigint): string {
  if (n < 0n) {
    throw new Error('Binary on this page is for 0 and up.');
  }
  return n === 0n ? '0' : n.toString(2);
}

export function bitLength(n: bigint): number {
  return significantBinary(n).length;
}

export function widthFor(values: readonly bigint[]): number {
  let width = 1;
  for (const value of values) {
    width = Math.max(width, bitLength(value));
  }
  return width;
}

export function bitCounts(n: bigint): { ones: number; zeros: number } {
  const binary = significantBinary(n);
  let ones = 0;
  for (const ch of binary) {
    if (ch === '1') ones += 1;
  }
  return { ones, zeros: binary.length - ones };
}

export function runsOf(n: bigint): Run[] {
  const binary = significantBinary(n);
  const runs: Run[] = [];
  for (const ch of binary) {
    const bit: Bit = ch === '1' ? 1 : 0;
    const last = runs.at(-1);
    if (last && last.bit === bit) last.length += 1;
    else runs.push({ bit, length: 1 });
  }
  return runs;
}

/** Runs of a 0/1 string, keeping zeros on the left. A number's own binary does not keep those. */
export function runsFromBinaryString(binary: string): Run[] {
  if (!/^[01]+$/.test(binary)) {
    throw new Error('A binary run string uses only 0 and 1.');
  }
  const runs: Run[] = [];
  for (const ch of binary) {
    const bit: Bit = ch === '1' ? 1 : 0;
    const last = runs.at(-1);
    if (last && last.bit === bit) last.length += 1;
    else runs.push({ bit, length: 1 });
  }
  return runs;
}

export function countWord(n: number): string {
  if (Number.isInteger(n) && n >= 0 && n < COUNT_WORDS.length) return COUNT_WORDS[n];
  return String(n);
}

/** Plain run sentence. Example: five 1s, then two 0s. */
export function describeRuns(runs: readonly Run[]): string {
  return runs
    .map((run, index) => {
      const name = run.bit === 1 ? (run.length === 1 ? '1' : '1s') : run.length === 1 ? '0' : '0s';
      const piece = `${countWord(run.length)} ${name}`;
      return index === 0 ? piece : `then ${piece}`;
    })
    .join(', ');
}

export function runsToBinary(runs: readonly Run[]): string {
  return runs.map((run) => (run.bit === 1 ? '1' : '0').repeat(run.length)).join('');
}

export function decimalLabel(n: bigint | number): string {
  return `decimal ${n.toString()}`;
}

export function binaryLabel(n: bigint): string {
  return `binary ${significantBinary(n)}`;
}

export function powerLabel(base: number, exp: number): string {
  return `${base}**${exp}`;
}

export function alignedBits(n: bigint, width: number): Bit[] {
  const binary = significantBinary(n);
  const size = Math.max(width, binary.length);
  const bits: Bit[] = [];
  for (let i = 0; i < size - binary.length; i += 1) bits.push(0);
  for (const ch of binary) bits.push(ch === '1' ? 1 : 0);
  return bits;
}

export function isPowerOfTwo(n: bigint): boolean {
  return n > 0n && (n & (n - 1n)) === 0n;
}

/** True when n is 2**k - 1 for some k >= 1. */
export function isOneLessThanPowerOfTwo(n: bigint): boolean {
  return isPowerOfTwo(n + 1n);
}

export function runsEqual(a: readonly Run[], b: readonly Run[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((run, index) => run.bit === b[index]?.bit && run.length === b[index]?.length);
}

export function runsContain(haystack: readonly Run[], needle: readonly Run[]): boolean {
  if (needle.length === 0 || haystack.length < needle.length) return false;
  for (let start = 0; start <= haystack.length - needle.length; start += 1) {
    let matches = true;
    for (let offset = 0; offset < needle.length; offset += 1) {
      const left = haystack[start + offset];
      const right = needle[offset];
      if (!left || !right || left.bit !== right.bit || left.length !== right.length) {
        matches = false;
        break;
      }
    }
    if (matches) return true;
  }
  return false;
}
