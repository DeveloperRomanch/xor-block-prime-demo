import { useState } from 'react';
import { xorAll } from '../lib/bits.ts';
import { NumberFacts, PrimeAnswer } from './NumberFacts.tsx';
import { XorDiagram } from './XorDiagram.tsx';
import { Input } from './ui/input.tsx';

type Parsed = { ok: true; value: bigint } | { ok: false; error: string };

function parseWhole(raw: string): Parsed | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  if (trimmed.includes('^')) {
    return {
      ok: false,
      error: 'The ^ sign is XOR. Type the base in the first box and the partner in the second box.',
    };
  }
  if (trimmed.includes('*')) {
    return {
      ok: false,
      error: 'This box wants a whole number. A power uses **, but type the number itself. For 2**3, type 8.',
    };
  }
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, error: 'Use a whole number, 0 or greater. No letters, no decimal point, no minus sign.' };
  }
  if (trimmed.length > 18) {
    return { ok: false, error: 'Use a whole number of up to 18 digits.' };
  }
  return { ok: true, value: BigInt(trimmed.replace(/^0+/, '') || '0') };
}

export function TryStep() {
  const [baseText, setBaseText] = useState('');
  const [partnerText, setPartnerText] = useState('');
  const base = parseWhole(baseText);
  const partner = parseWhole(partnerText);
  const error = (base && !base.ok ? base.error : null) ?? (partner && !partner.ok ? partner.error : null);
  const ready = base?.ok === true && partner?.ok === true;
  const result = ready ? xorAll([base.value, partner.value]) : null;

  return (
    <section id="try" className="mt-14 scroll-mt-24" aria-labelledby="try-title">
      <h2 id="try-title" className="text-3xl font-bold">
        Try your own step
      </h2>
      <p className="mt-2">
        Type a base and a partner. The page shows base^partner in decimal and in binary, the runs of 1s and 0s, and
        whether the result is prime.
      </p>
      <p className="mt-2">This box only does the XOR, then a separate prime check. It does not choose a partner for you.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="xor-base" className="mb-1 block font-bold">
            Base
          </label>
          <Input
            id="xor-base"
            inputMode="numeric"
            autoComplete="off"
            placeholder="8"
            value={baseText}
            onChange={(event) => setBaseText(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="xor-partner" className="mb-1 block font-bold">
            Partner
          </label>
          <Input
            id="xor-partner"
            inputMode="numeric"
            autoComplete="off"
            placeholder="3"
            value={partnerText}
            onChange={(event) => setPartnerText(event.target.value)}
          />
        </div>
      </div>
      <div className="mt-4 rounded-2xl border-2 border-line bg-card p-4" aria-live="polite">
        {!base && !partner && <p>Enter a base and a partner. Example: base 8 and partner 3, which is 8^3.</p>}
        {(base || partner) && !ready && !error && <p>Enter both a base and a partner.</p>}
        {error && (
          <p role="alert" className="text-bad">
            {error}
          </p>
        )}
        {ready && result !== null && (
          <div>
            <p className="font-mono text-xl">
              {base.value.toString()}^{partner.value.toString()}
            </p>
            <div className="mt-3 grid gap-4 lg:grid-cols-3">
              <div>
                <p className="font-bold">Base</p>
                <NumberFacts n={base.value} />
              </div>
              <div>
                <p className="font-bold">Partner</p>
                <NumberFacts n={partner.value} />
              </div>
              <div>
                <p className="font-bold">Result</p>
                <NumberFacts n={result} />
              </div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <XorDiagram left={base.value} partner={partner.value} result={result} minWidth={1} />
            </div>
            <div className="mt-4">
              <PrimeAnswer n={result} />
            </div>
            <p className="mt-2 text-muted">Prime? uses a division check (with %). It is separate from the XOR.</p>
          </div>
        )}
      </div>
    </section>
  );
}
