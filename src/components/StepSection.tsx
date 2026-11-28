import type { ResolvedBlock, ResolvedStep } from '../lib/dataset.ts';
import { bitCounts, decimalLabel } from '../lib/bits.ts';
import { blockTitle, diagramWidth, type RangeSummary } from '../lib/summary.ts';
import type { PatternRule } from '../patterns/types.ts';
import { toneFor } from '../lib/blockTone.ts';
import { cn } from '@/lib/utils';
import { NumberFacts, PrimeAnswer } from './NumberFacts.tsx';
import { XorDiagram } from './XorDiagram.tsx';

function joinDecimals(values: readonly number[]): string {
  if (values.length === 0) return 'none';
  return values.map((value) => decimalLabel(value)).join(', ');
}

export function RangeCard({ summary }: { summary: RangeSummary }) {
  return (
    <div className="rounded-2xl border-2 border-line bg-card p-4">
      <p>
        Numbers from {decimalLabel(summary.low)} through {decimalLabel(summary.high)}.
      </p>
      <p>
        Primes in this range: {summary.primesInRange.length}. Reached here: {summary.reached.length}. Missed:{' '}
        {joinDecimals(summary.missed)}.
      </p>
      <p>Reached: {joinDecimals(summary.reached)}.</p>
      {summary.notPrime.length > 0 && <p>These results are not prime: {joinDecimals(summary.notPrime)}.</p>}
      {summary.outside.length > 0 && <p>Outside this range: {joinDecimals(summary.outside)}.</p>}
    </div>
  );
}

function RuleLine({ rules }: { rules: readonly PatternRule[] }) {
  if (rules.length === 0) return <p>Fits: no pattern rule yet.</p>;
  return <p>Fits: {rules.map((rule) => rule.name).join(' · ')}</p>;
}

function StepRow({
  step,
  width,
  selected,
  rules,
}: {
  step: ResolvedStep;
  width: number;
  selected: boolean;
  rules: readonly PatternRule[];
}) {
  const counts = bitCounts(step.result);
  return (
    <tr id={step.id} className={selected ? 'bg-[#fff4cc]' : undefined}>
      <td>
        <p>{decimalLabel(step.blockBase)}</p>
      </td>
      <td>
        {step.partner === null ? (
          <p>none</p>
        ) : (
          <>
            <NumberFacts n={BigInt(step.partner)} />
            {step.partnerExpression && step.partnerExpression.includes('^') && (
              <p>Made by {step.partnerExpression}.</p>
            )}
          </>
        )}
      </td>
      <td>
        <p className="font-mono text-lg">{step.expression}</p>
        {step.note && <p className="mt-1 text-muted">{step.note}</p>}
        <RuleLine rules={rules} />
      </td>
      <td>
        {step.kind === 'mersenne' ? (
          <p>No bits flip. This row is not an XOR.</p>
        ) : (
          <XorDiagram
            left={step.left === null ? null : BigInt(step.left)}
            partner={step.partner === null ? null : BigInt(step.partner)}
            result={step.result}
            minWidth={width}
          />
        )}
      </td>
      <td>
        <NumberFacts n={step.result} />
        {step.result !== BigInt(step.expected) && (
          <p className="text-bad">
            The file says {decimalLabel(step.expected)}. The computed result is {decimalLabel(step.result)}.
          </p>
        )}
      </td>
      <td>{counts.ones}</td>
      <td>{counts.zeros}</td>
      <td>
        <PrimeAnswer n={step.result} />
      </td>
    </tr>
  );
}

export function BlockSteps({
  block,
  summary,
  selectedId,
  rulesById,
}: {
  block: ResolvedBlock;
  summary: RangeSummary;
  selectedId: string | null;
  rulesById: ReadonlyMap<string, readonly PatternRule[]>;
}) {
  const tone = toneFor(block.base);
  const width = diagramWidth(block);
  return (
    <section id={block.id} className="mt-10 scroll-mt-24" aria-labelledby={`${block.id}-title`}>
      <h3 id={`${block.id}-title`} className="text-2xl font-bold">
        {blockTitle(block)}
      </h3>
      <p className={cn('mt-2 inline-block rounded-full border-2 px-3 py-1 font-bold', tone.chip)}>{tone.label}</p>
      <p className="mt-3">{block.note}</p>
      <div className="mt-3">
        <p className="font-bold">Block base</p>
        <NumberFacts n={BigInt(block.base)} />
        {block.power && (
          <p className="font-mono">
            {block.power.base}**{block.power.exp} = {decimalLabel(block.base)}
          </p>
        )}
      </div>
      <div className="mt-4">
        <RangeCard summary={summary} />
      </div>
      <p className="mt-4 text-muted">The table scrolls sideways if it is wider than the screen.</p>
      <div className="table-scroll mt-2">
        <table className="steps">
          <caption className="sr-only">
            XOR steps for {blockTitle(block)}. The sign ^ means XOR. 1s and 0s are for the result, without zeros on
            the left.
          </caption>
          <thead>
            <tr>
              <th scope="col">Block base</th>
              <th scope="col">Partner</th>
              <th scope="col">XOR expression</th>
              <th scope="col">Bits</th>
              <th scope="col">Result</th>
              <th scope="col">1s</th>
              <th scope="col">0s</th>
              <th scope="col">Prime?</th>
            </tr>
          </thead>
          <tbody>
            {block.steps.map((step) => (
              <StepRow
                key={step.id}
                step={step}
                width={width}
                selected={selectedId === step.id}
                rules={rulesById.get(step.id) ?? []}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
