import { useState } from 'react';
import { decimalLabel } from '../lib/bits.ts';
import {
  exactValue,
  matchPattern,
  parsePattern,
  tallyHits,
  type PatternHit,
} from '../lib/patternQuery.ts';
import { Button } from './ui/button.tsx';
import { Input } from './ui/input.tsx';
import { NumberFacts } from './NumberFacts.tsx';

const RANGES = [127, 255, 1023, 4095] as const;
const SHOW_LIMIT = 40;

const examples: Array<{ label: string; query: string; max: number }> = [
  { label: '5 ones, 2 zeros', query: '5 ones, 2 zeros', max: 127 },
  { label: '1111100', query: '1111100', max: 255 },
  { label: '7 ones', query: '7 ones', max: 255 },
];

function Counts({ label, hits }: { label: string; hits: readonly PatternHit[] }) {
  const tally = tallyHits(hits);
  return (
    <p>
      <span className="font-bold">{label}.</span> {tally.total} {tally.total === 1 ? 'number' : 'numbers'}.{' '}
      {tally.prime} prime. {tally.notPrime} not prime.
      {tally.unchecked > 0 ? ` ${tally.unchecked} not checked.` : ''}
    </p>
  );
}

function HitList({ hits, demoPrimes }: { hits: readonly PatternHit[]; demoPrimes: ReadonlySet<number> }) {
  const shown = hits.slice(0, SHOW_LIMIT);
  if (hits.length === 0) return null;
  return (
    <ul className="mt-3 grid gap-3">
      {shown.map((hit) => {
        const value = Number(hit.n);
        const inDemo = demoPrimes.has(value);
        return (
          <li key={hit.n.toString()} className="rounded-xl border-2 border-line bg-white p-3">
            <NumberFacts n={hit.n} />
            <p className="mt-1 font-bold">
              {hit.prime === 'prime' && 'This match: prime.'}
              {hit.prime === 'not-prime' && 'This match: not prime.'}
              {hit.prime === 'too-big' && 'This match: prime check not run.'}
            </p>
            {inDemo && <p>This number is in the demo list of primes below 128.</p>}
          </li>
        );
      })}
      {hits.length > SHOW_LIMIT && (
        <li>Showing the first {SHOW_LIMIT} of {hits.length}. The counts above include every match.</li>
      )}
    </ul>
  );
}

export function PatternSearch({ demoPrimes }: { demoPrimes: ReadonlySet<number> }) {
  const [query, setQuery] = useState('');
  const [max, setMax] = useState<number>(127);
  const parsed = query.trim() === '' ? null : parsePattern(query);

  let body = <p>Type a run pattern to see which numbers match.</p>;
  if (parsed && !parsed.ok) {
    body = (
      <p role="alert" className="text-bad">
        {parsed.error}
      </p>
    );
  } else if (parsed?.ok) {
    const { runs, reading, binary } = parsed.pattern;
    const patternCounts = {
      ones: runs.filter((run) => run.bit === 1).reduce((sum, run) => sum + run.length, 0),
      zeros: runs.filter((run) => run.bit === 0).reduce((sum, run) => sum + run.length, 0),
    };
    const hits = matchPattern(runs, max);
    const exactHits = hits.filter((hit) => hit.exact);
    const containHits = hits.filter((hit) => hit.contains);
    const exactNumber = exactValue(runs);
    const same =
      exactHits.length === containHits.length && exactHits.every((hit, index) => hit.n === containHits[index]?.n);

    body = (
      <div>
        <p>
          Read in order as: {reading}. binary {binary}. 1s: {patternCounts.ones}. 0s: {patternCounts.zeros}.
        </p>
        <p className="mt-2">These matches are only a list. A run pattern does not mean a number is prime.</p>
        <div className="mt-4">
          <h3 className="text-xl font-bold">Exact pattern</h3>
          <p>The whole binary, with no zeros added on the left, is this run.</p>
          {exactNumber === null && (
            <p className="mt-2">
              A whole binary does not start with 0, except {decimalLabel(0)}. This pattern starts with 0, so there is
              no exact match.
            </p>
          )}
          {exactNumber !== null && exactNumber > BigInt(max) && (
            <p className="mt-2">
              The exact number is {decimalLabel(exactNumber)}. It is past this range. Raise the range to see it.
            </p>
          )}
          <div className="mt-2">
            <Counts label="Counts for the exact match" hits={exactHits} />
          </div>
          {exactHits.length === 0 && exactNumber !== null && exactNumber <= BigInt(max) && (
            <p>No number in this range has this exact binary.</p>
          )}
          <HitList hits={exactHits} demoPrimes={demoPrimes} />
        </div>
        <div className="mt-6">
          <h3 className="text-xl font-bold">Contains this run</h3>
          <p>The run shows up in order inside a longer binary. Counts of 1s and 0s still skip zeros on the left.</p>
          <div className="mt-2">
            <Counts label="Counts for contains" hits={containHits} />
          </div>
          {containHits.length === 0 && (
            <p>
              No number from {decimalLabel(0)} through {decimalLabel(max)} has this run.
            </p>
          )}
          {same && containHits.length > 0 && (
            <p>Contains finds the same numbers as the exact match. No other number in this range has this run inside it.</p>
          )}
          {!same && <HitList hits={containHits} demoPrimes={demoPrimes} />}
        </div>
      </div>
    );
  }

  return (
    <section id="patterns" className="mt-14 scroll-mt-24" aria-labelledby="patterns-title">
      <h2 id="patterns-title" className="text-3xl font-bold">
        Bit pattern search
      </h2>
      <p className="mt-2">
        binary 1111100 = five 1s, then two 0s. That number is {decimalLabel(124)}. You can search with those words, or
        with the binary run string.
      </p>
      <p className="mt-2">
        Runs are exact. A run of five 1s does not match a run of three 1s. Commas, then, and and are read in order.
        Two runs of the same bit in a row are joined.
      </p>
      <p className="mt-2 font-bold">A run pattern does not mean a number is prime. The list below only counts matches.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {examples.map((example) => (
          <Button
            key={example.label}
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery(example.query);
              setMax(example.max);
            }}
          >
            {example.label}
          </Button>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
        <div>
          <label htmlFor="pattern-query" className="mb-1 block font-bold">
            Run pattern
          </label>
          <Input
            id="pattern-query"
            value={query}
            placeholder="5 ones, 2 zeros"
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value.slice(0, 200))}
          />
        </div>
        <div>
          <label htmlFor="pattern-range" className="mb-1 block font-bold">
            Search range
          </label>
          <select
            id="pattern-range"
            className="h-12 rounded-xl border-2 border-line bg-white px-3 font-sans text-base"
            value={max}
            onChange={(event) => setMax(Number(event.target.value))}
          >
            {RANGES.map((range) => (
              <option key={range} value={range}>
                {decimalLabel(0)} through {decimalLabel(range)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-4 rounded-2xl border-2 border-line bg-card p-4" aria-live="polite">
        {body}
      </div>
    </section>
  );
}
