import { alignedBits, binaryLabel, bitLength, decimalLabel, type Bit } from '../lib/bits.ts';

type Row = {
  label: string;
  value: bigint;
  mask: bigint | null;
};

function placeValues(width: number): bigint[] {
  const values: bigint[] = [];
  for (let place = width - 1; place >= 0; place -= 1) values.push(1n << BigInt(place));
  return values;
}

function BitCells({
  bits,
  mask,
  compact,
}: {
  bits: Bit[];
  mask: bigint | null;
  compact: boolean;
}) {
  const firstOne = bits.indexOf(1);
  const significantStart = firstOne === -1 ? bits.length - 1 : firstOne;
  return (
    <span className={compact ? 'bits bits-compact' : 'bits'} aria-hidden="true">
      {bits.map((bit, index) => {
        const place = bits.length - 1 - index;
        const flips = mask !== null && ((mask >> BigInt(place)) & 1n) === 1n;
        const dim = index < significantStart && !flips;
        return (
          <span key={place} className={flips ? 'bit bit-flip' : dim ? 'bit bit-dim' : 'bit'}>
            {bit}
          </span>
        );
      })}
    </span>
  );
}

export function XorDiagram({
  left,
  partner,
  result,
  minWidth,
}: {
  left: bigint | null;
  partner: bigint | null;
  result: bigint;
  minWidth: number;
}) {
  const width = Math.max(
    minWidth,
    bitLength(result),
    left === null ? 1 : bitLength(left),
    partner === null ? 1 : bitLength(partner),
  );
  const flipMask = left === null ? null : left ^ result;
  const rows: Row[] = [];
  if (left !== null) rows.push({ label: `left ${decimalLabel(left)}`, value: left, mask: flipMask });
  if (partner !== null) rows.push({ label: `partner ${decimalLabel(partner)}`, value: partner, mask: partner });
  rows.push({ label: `result ${decimalLabel(result)}`, value: result, mask: flipMask });
  const compact = width > 10;
  const showPlaces = width <= 8;
  const described = rows.map((row) => `${row.label}, ${binaryLabel(row.value)}`).join('. ');

  return (
    <div className="xor-diagram" role="img" aria-label={`${described}. Yellow bits flip.`}>
      {showPlaces && (
        <div className="bit-row">
          <span className="bit-row-label">place value</span>
          <span className={compact ? 'bits bits-compact' : 'bits'} aria-hidden="true">
            {placeValues(width).map((place) => (
              <span key={place.toString()} className="place">
                {place.toString()}
              </span>
            ))}
          </span>
        </div>
      )}
      {rows.map((row) => (
        <div className="bit-row" key={row.label}>
          <span className="bit-row-label">{row.label}</span>
          <BitCells bits={alignedBits(row.value, width)} mask={row.mask} compact={compact} />
        </div>
      ))}
    </div>
  );
}
