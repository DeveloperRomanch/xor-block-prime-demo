# Reaching primes, block by block

Method by Romansh Sharma.

This is a small static web page. It shows his block-by-block XOR partner steps. The sign `^` means XOR. It does not mean "to the power". Powers are written with `**`, as in `2**6 = 64`. Remainders are written with `%`.

This page is not a prime test. It is not a prime formula. Partners are currently chosen by his rules, as shown. A rule for choosing partners in advance is still being developed.

## Run it

```bash
npm install
npm run dev
```

Open http://127.0.0.1:4738

```bash
npm test
npm run build
npm run preview
```

`npm run build` writes a static site in `dist/`. `npm run preview` serves that build on http://127.0.0.1:4738

## GitHub Pages

Method by Romansh Sharma. The public site is meant to live at https://developerromanch.github.io/xor-block-prime-demo/

The workflow `.github/workflows/pages.yml` builds this site and deploys it to GitHub Pages on every push to `main`. In that build, Vite uses the base path `/xor-block-prime-demo/` so scripts and styles load from the Pages subpath. A local `npm run dev` still uses `/`.

Pages must use the GitHub Actions source (not a branch). The repository is `DeveloperRomanch/xor-block-prime-demo`.

## Notation

- `^` is XOR only. Example: `4^1` is decimal 4 XOR decimal 1, which is decimal 5.
- `**` is a power. Example: `2**6 = 64`.
- `%` is a remainder. Example: `10 % 4 = 2`.

When the page shows a number both ways, it says which is which: "decimal 37" and "binary 100101".

## What the page does

- Steps for blocks 4, 8, 16, 32, and 64, or all of them at once.
- Each step shows the block base, the partner, the XOR expression, the result, the binary with flipped bits marked, the runs of 1s and 0s, and Prime? from a separate division check.
- A summary for each block: primes in that range, primes the steps reach, and any missed primes.
- A box to try your own base and partner.
- A search for a run pattern, such as `5 ones, 2 zeros` or `1111100`. It lists matches and counts how many are prime and how many are not. A run pattern does not mean a number is prime.
- A grid of the primes below 128, colored by block.
- A short About section.

The check at the top of the page is computed when the page loads. It passes only when every XOR matches the file, every result is prime, every step fits a pattern rule, and the reached primes are all the primes below 128.

## Add a block or a step

Edit `src/data/blocks.json`. You do not change the page layout.

A block looks like this:

```json
{
  "id": "block-4",
  "base": 4,
  "power": { "base": 2, "exp": 2 },
  "low": 4,
  "high": 7,
  "note": "Partners 1 and 3.",
  "steps": []
}
```

`power` is optional. If you include it, `base**exp` must equal the block base. Write powers with `base` and `exp` fields. Do not write a power with `^`.

An XOR step looks like this:

```json
{
  "id": "b4-5",
  "expression": "4^1",
  "fold": [4, 1],
  "partner": { "expression": "1", "fold": [1] },
  "expected": 5
}
```

`fold` is the numbers XORed from left to right. `expected` is the result you want the check to confirm. The page computes the XOR itself.

For a partner that is itself an XOR, put every number in `fold`, and put the partner's own numbers in `partner.fold`:

```json
{
  "id": "b32-59",
  "expression": "37^(22^8)",
  "fold": [37, 22, 8],
  "partner": { "expression": "22^8", "fold": [22, 8] },
  "expected": 59,
  "note": "22^8 = 30."
}
```

A Mersenne note looks like this. The expression must use `**`:

```json
{
  "id": "b64-127",
  "kind": "mersenne",
  "expression": "2**7 - 1",
  "power": { "base": 2, "exp": 7 },
  "expected": 127,
  "note": "A Mersenne prime. Not an XOR step."
}
```

`below` in the file is the exclusive top of the prime check. The demo uses 128, so the check looks at primes below 128.

Numbers in the file must be whole numbers from 0 up to `2**53 - 1`.

After you edit the file, run `npm test`. The test fails if an XOR does not match `expected`, if a result is not prime, if a prime below `below` is missed, or if a step fits no pattern rule.

## Add a pattern rule

1. Create a file in `src/patterns/rules/`.
2. Export one rule.
3. Add that rule to the list in `src/patterns/registry.ts`.

The page reads the registry. You do not change the page layout.

```ts
import type { PatternRule } from '../types.ts';

export const myRule: PatternRule = {
  id: 'my-rule',
  name: 'My pattern',
  author: 'Romansh Sharma',
  description:
    'Say what the pattern is, in plain sentences. Do not say it always makes a prime.',
  test(step) {
    return step.kind === 'xor' && step.partner === 9;
  },
};
```

Then in `src/patterns/registry.ts`:

```ts
import { myRule } from './rules/myRule.ts';

export const patternRules = [
  // ...the rules already there
  myRule,
];
```

Each rule needs:

- `id`: a short unique name
- `name`: words shown on the page
- `author`: who the rule is by
- `description`: plain sentences
- `test`: a function. It returns true when a step fits the pattern. It is not a prime test.

`step` includes `kind` (`seed`, `xor`, or `mersenne`), `blockBase`, `expression`, `fold`, `partnerFold`, `left`, `partner`, `result`, `earlierResults`, and `primesReachedBefore`.

Some rules keep a small list in their own file, such as the partners in the 3, 7 pattern. Extend that list when he shows a new partner. Do not invent partners.

## Checks

`npm test` checks the recorded steps, the pattern rules, the run search, and the notation. The same step check runs on the page.

## Publishing from the repository root

Edit app.html for the main page template and public/ for the articles and project pages.
The repository root also contains the production build for branch-based Pages hosting.
After a change, run `GITHUB_ACTIONS=true npm run build` and copy the contents
of dist/ into the root. Commit the refreshed index.html, assets and static files together.
The Actions workflow can still publish dist/ directly.
