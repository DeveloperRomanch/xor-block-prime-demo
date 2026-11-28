import { useEffect, useMemo, useState } from 'react';
import { About } from './components/About.tsx';
import { PatternSearch } from './components/PatternSearch.tsx';
import { PrimeAnswer, NumberFacts } from './components/NumberFacts.tsx';
import { PrimeGrid } from './components/PrimeGrid.tsx';
import { RulesList } from './components/RulesList.tsx';
import { BlockSteps, RangeCard } from './components/StepSection.tsx';
import { TryStep } from './components/TryStep.tsx';
import { Button } from './components/ui/button.tsx';
import { datasetResult, type ResolvedDataset } from './lib/dataset.ts';
import { decimalLabel } from './lib/bits.ts';
import { cn } from '@/lib/utils';
import { toneFor } from './lib/blockTone.ts';
import { summarizeDataset } from './lib/summary.ts';
import { verifyDataset, type VerifyReport } from './lib/verify.ts';
import { rulesFor } from './patterns/registry.ts';
import type { PatternRule } from './patterns/types.ts';

const NAV = [
  ['#steps', 'Steps'],
  ['#try', 'Try a step'],
  ['#patterns', 'Bit patterns'],
  ['#grid', 'Prime grid'],
  ['#rules', 'Pattern rules'],
  ['#about', 'About'],
] as const;

function CheckBanner({ report }: { report: VerifyReport }) {
  if (!report.ok) {
    return (
      <div className="mt-4 rounded-2xl border-2 border-bad bg-bad-bg p-4 text-bad" role="alert">
        <p className="font-bold">Check failed.</p>
        <ul className="mt-2 list-disc pl-6">
          {report.issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="mt-4 rounded-2xl border-2 border-accent bg-good-bg p-4" role="status">
      <p className="font-bold">Check passed.</p>
      <p className="mt-1">
        Every listed XOR matches the result in the file. Every result is prime. Every step matches at least one
        pattern rule. With the starting numbers, these steps reach all {report.primeCount} primes below {report.below}.
        Missed: none.
      </p>
      <p className="mt-1">The check compares the steps with a separate list of primes. It is not part of the XOR method.</p>
    </div>
  );
}

function StartPanel({
  dataset,
  selectedId,
}: {
  dataset: ResolvedDataset;
  selectedId: string | null;
}) {
  const tone = toneFor('start');
  return (
    <section id="start" className="scroll-mt-24" aria-labelledby="start-title">
      <h3 id="start-title" className="text-2xl font-bold">
        Start
      </h3>
      <p className={cn('mt-2 inline-block rounded-full border-2 px-3 py-1 font-bold', tone.chip)}>{tone.label}</p>
      <p className="mt-3">{dataset.start.note}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {dataset.start.seeds.map((seed) => (
          <article
            key={seed.id}
            id={seed.id}
            className={cn('rounded-2xl border-2 p-3', tone.chip, selectedId === seed.id && 'ring-2 ring-ink ring-offset-2')}
          >
            <NumberFacts n={seed.result} />
            {seed.note && <p>{seed.note}</p>}
            <PrimeAnswer n={seed.result} />
          </article>
        ))}
      </div>
    </section>
  );
}

function Page({ dataset }: { dataset: ResolvedDataset }) {
  const [filter, setFilter] = useState<number | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const summary = useMemo(() => summarizeDataset(dataset), [dataset]);
  const report = useMemo(() => verifyDataset(dataset), [dataset]);
  const rulesById = useMemo(() => {
    const map = new Map<string, PatternRule[]>();
    for (const seed of dataset.start.seeds) map.set(seed.id, rulesFor(seed.ruleInput));
    for (const step of dataset.steps) map.set(step.id, rulesFor(step.ruleInput));
    return map;
  }, [dataset]);
  const demoPrimes = useMemo(() => new Set(summary.overall.reachedBelow), [summary]);

  useEffect(() => {
    if (!selectedId) return;
    document.getElementById(selectedId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [selectedId, filter]);

  const blocks = filter === 'all' ? dataset.blocks : dataset.blocks.filter((block) => block.base === filter);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a href="#steps" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:bg-card focus:px-3 focus:py-2">
        Skip to steps
      </a>
      <header className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <p className="text-sm font-bold tracking-wide text-accent">Demonstration</p>
        <h1 className="mt-1 text-4xl font-bold leading-tight sm:text-5xl">Reaching primes, block by block</h1>
        <p className="mt-2 text-2xl font-bold text-accent">Method by {dataset.author}</p>
        <p className="mt-3 max-w-3xl rounded-2xl border-2 border-ink px-4 py-3 text-lg font-bold">
          Not a prime test. Not a prime formula.
        </p>
        <div className="mt-4 max-w-3xl rounded-2xl border-2 border-line bg-card p-4">
          <p>
            ^ means XOR. It does not mean to the power. A power is written with **. Example: 2**6 = 64. A remainder is
            written with %.
          </p>
          <p className="mt-2">4^1 means XOR. 2**2 = 4 is a power.</p>
        </div>
        <p className="mt-4 max-w-3xl">
          Partners are currently chosen by his rules, as shown on each block. A rule for choosing partners in advance
          is still being developed.
        </p>
        <CheckBanner report={report} />
      </header>

      <nav className="sticky top-0 z-20 mt-6 border-y-2 border-line bg-paper/95 backdrop-blur" aria-label="Page">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} className="font-bold underline decoration-2 underline-offset-4">
              {label}
            </a>
          ))}
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <section id="steps" className="scroll-mt-24" aria-labelledby="steps-title">
          <h2 id="steps-title" className="text-3xl font-bold">
            Steps
          </h2>
          <p className="mt-2 max-w-3xl">
            Pick a block, or All. Each row is one recorded step. The bits line up. A yellow bit with a dark underline
            flips. On the partner row, a yellow bit is a 1, and that 1 is what flips the bit. Dim digits are zeros on
            the left so the columns line up. 1s and 0s skip those left zeros.
          </p>
          <p className="mt-2">
            Primes below {summary.overall.below}: {summary.overall.primes.length}. Reached: {summary.overall.reachedBelow.length}.
            Missed: {summary.overall.missed.length === 0 ? 'none' : summary.overall.missed.map((n) => decimalLabel(n)).join(', ')}.
          </p>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose a block">
            <Button variant={filter === 'all' ? 'default' : 'outline'} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
              All
            </Button>
            {dataset.blocks.map((block) => (
              <Button
                key={block.id}
                variant={filter === block.base ? 'default' : 'outline'}
                aria-pressed={filter === block.base}
                onClick={() => setFilter(block.base)}
              >
                {block.base}
              </Button>
            ))}
          </div>
          <div className="mt-6" aria-live="polite">
            {filter === 'all' ? (
              <>
                <StartPanel dataset={dataset} selectedId={selectedId} />
                <div className="mt-4">
                  <RangeCard summary={summary.start} />
                </div>
              </>
            ) : (
              <p className="mt-4">
                Starts from {dataset.start.seeds.map((seed) => decimalLabel(seed.decimal)).join(', ')}.
              </p>
            )}
          </div>
          {blocks.map((block) => {
            const blockSummary = summary.blocks.find((item) => item.id === block.id);
            if (!blockSummary) return null;
            return (
              <BlockSteps
                key={block.id}
                block={block}
                summary={blockSummary}
                selectedId={selectedId}
                rulesById={rulesById}
              />
            );
          })}
        </section>

        <TryStep />
        <PatternSearch demoPrimes={demoPrimes} />
        <PrimeGrid
          dataset={dataset}
          primes={summary.overall.primes}
          selectedId={selectedId}
          onPick={(id, blockBase) => {
            setFilter(blockBase);
            setSelectedId(id);
          }}
        />
        <RulesList dataset={dataset} />
        <About author={dataset.author} />
      </main>
      <footer className="border-t-2 border-line px-4 py-6 text-center sm:px-6">
        <p className="font-bold">Method by {dataset.author}</p>
        <p>Not a prime test. Not a prime formula.</p>
      </footer>
    </div>
  );
}

export default function App() {
  if (!datasetResult.ok) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">The step data could not be read</h1>
        <p className="mt-3" role="alert">
          {datasetResult.message}
        </p>
      </main>
    );
  }
  return <Page dataset={datasetResult.dataset} />;
}
