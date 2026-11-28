import type { ResolvedDataset } from '../lib/dataset.ts';
import { toneFor } from '../lib/blockTone.ts';
import { cn } from '@/lib/utils';
import { NumberFacts } from './NumberFacts.tsx';

type Owner = {
  base: number | 'start' | 'missed';
  mersenne: boolean;
  id: string;
  expression: string | null;
};

function ownerOf(n: number, dataset: ResolvedDataset): Owner {
  const seed = dataset.start.seeds.find((item) => item.decimal === n);
  if (seed) return { base: 'start', mersenne: false, id: seed.id, expression: null };
  const step = dataset.steps.find((item) => Number(item.result) === n);
  if (!step) return { base: 'missed', mersenne: false, id: 'steps', expression: null };
  return { base: step.blockBase, mersenne: step.mersenne, id: step.id, expression: step.expression };
}

export function PrimeGrid({
  dataset,
  primes,
  selectedId,
  onPick,
}: {
  dataset: ResolvedDataset;
  primes: readonly number[];
  selectedId: string | null;
  onPick: (id: string, blockBase: number | 'all') => void;
}) {
  const groups: Array<{ key: string; title: string; base: number | 'start'; primes: number[] }> = [
    { key: 'start', title: 'Start', base: 'start', primes: [] },
    ...dataset.blocks.map((block) => ({
      key: block.id,
      title: `Block ${block.base}`,
      base: block.base as number,
      primes: [] as number[],
    })),
  ];
  const missed: number[] = [];
  for (const prime of primes) {
    const owner = ownerOf(prime, dataset);
    if (owner.base === 'missed') {
      missed.push(prime);
      continue;
    }
    const group = groups.find((item) => item.base === owner.base);
    group?.primes.push(prime);
  }

  return (
    <section id="grid" className="mt-14 scroll-mt-24" aria-labelledby="grid-title">
      <h2 id="grid-title" className="text-3xl font-bold">
        Primes below {dataset.below}, in binary
      </h2>
      <p className="mt-2">
        Each prime is colored by the block that reaches it. The run of 1s and 0s is a way to see the bits. It is not
        a reason the number is prime.
      </p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Block colors">
        {groups.map((group) => {
          const tone = toneFor(group.base);
          return (
            <li key={group.key} className={cn('rounded-full border-2 px-3 py-1 font-bold', tone.chip)}>
              {tone.label}: {group.primes.length}
            </li>
          );
        })}
      </ul>
      {groups.map((group) => {
        const tone = toneFor(group.base);
        if (group.primes.length === 0) return null;
        return (
          <div key={group.key} className="mt-6">
            <h3 className="text-xl font-bold">
              {group.title}: {group.primes.length} {group.primes.length === 1 ? 'prime' : 'primes'}
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {group.primes.map((prime) => {
                const owner = ownerOf(prime, dataset);
                return (
                  <li key={prime}>
                    <button
                      type="button"
                      className={cn(
                        'h-full w-full rounded-2xl border-2 p-3 text-left',
                        tone.chip,
                        selectedId === owner.id && 'ring-2 ring-ink ring-offset-2',
                      )}
                      onClick={() => {
                        if (owner.base === 'start') onPick(owner.id, 'all');
                        else if (owner.base !== 'missed') onPick(owner.id, owner.base);
                      }}
                    >
                      <NumberFacts n={BigInt(prime)} />
                      <p className="mt-1 font-bold">Prime? Yes</p>
                      {owner.mersenne && owner.expression && <p>Mersenne. {owner.expression}.</p>}
                      <p className="mt-1">Show the step</p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {missed.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xl font-bold">Not reached by these steps</h3>
          <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {missed.map((prime) => (
              <li key={prime} className="rounded-2xl border-2 border-bad bg-bad-bg p-3 text-bad">
                <NumberFacts n={BigInt(prime)} />
                <p className="font-bold">Not reached</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
