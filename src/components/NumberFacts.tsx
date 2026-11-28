import { binaryLabel, bitCounts, decimalLabel, describeRuns, runsOf } from '../lib/bits.ts';
import { checkPrime } from '../lib/primes.ts';

export function NumberFacts({ n, className = '' }: { n: bigint; className?: string }) {
  const counts = bitCounts(n);
  return (
    <div className={className}>
      <p>{decimalLabel(n)}</p>
      <p className="font-mono">{binaryLabel(n)}</p>
      <p>
        {describeRuns(runsOf(n))}. 1s: {counts.ones}. 0s: {counts.zeros}.
      </p>
    </div>
  );
}

export function PrimeAnswer({ n }: { n: bigint }) {
  const check = checkPrime(n);
  if (check === 'too-big') {
    return (
      <p>
        Prime? Not checked. The check on this page stops at 2**40 so the page stays fast. The XOR result is still
        shown.
      </p>
    );
  }
  const yes = check === 'prime';
  return (
    <p>
      Prime?{' '}
      <strong
        className={
          yes
            ? 'inline-block rounded-full bg-good-bg px-3 py-0.5 text-good'
            : 'inline-block rounded-full bg-bad-bg px-3 py-0.5 text-bad'
        }
      >
        {yes ? 'Yes' : 'No'}
      </strong>
    </p>
  );
}
