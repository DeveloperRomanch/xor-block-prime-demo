/** Trial division stops after this so a typed number cannot freeze the page. */
export const PRIME_CHECK_LIMIT = 1n << 40n;

export type PrimeCheck = 'prime' | 'not-prime' | 'too-big';

/** Simple deterministic check: try dividing by smaller whole numbers. */
export function isPrime(n: bigint): boolean {
  if (n <= 1n) return false;
  if (n === 2n || n === 3n) return true;
  if (n % 2n === 0n || n % 3n === 0n) return false;
  let divisor = 5n;
  while (divisor * divisor <= n) {
    if (n % divisor === 0n || n % (divisor + 2n) === 0n) return false;
    divisor += 6n;
  }
  return true;
}

export function checkPrime(n: bigint): PrimeCheck {
  if (n > PRIME_CHECK_LIMIT) return 'too-big';
  return isPrime(n) ? 'prime' : 'not-prime';
}

/** Primes strictly below `limit`. */
export function primesBelow(limit: number): number[] {
  if (!Number.isSafeInteger(limit) || limit < 0) {
    throw new Error('The prime list needs a whole-number limit, 0 or more.');
  }
  if (limit > 2_000_000) {
    throw new Error('The prime list on this page stops at 2000000.');
  }
  const composite = new Uint8Array(limit);
  const primes: number[] = [];
  for (let i = 2; i < limit; i += 1) {
    if (composite[i]) continue;
    primes.push(i);
    const start = i * i;
    if (start >= limit) continue;
    for (let j = start; j < limit; j += i) composite[j] = 1;
  }
  return primes;
}
