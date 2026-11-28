import { XorDiagram } from './XorDiagram.tsx';

export function About({ author }: { author: string }) {
  return (
    <section id="about" className="mt-14 scroll-mt-24" aria-labelledby="about-title">
      <h2 id="about-title" className="text-3xl font-bold">
        About
      </h2>
      <div className="mt-3 grid max-w-3xl gap-3">
        <p>Method by {author}.</p>
        <p>XOR means exclusive or. On this page it is the ^ sign.</p>
        <p>XOR is addition without carries. Look at one bit at a time.</p>
        <ul className="list-disc pl-6">
          <li>0 and 0 give 0.</li>
          <li>0 and 1 give 1.</li>
          <li>1 and 0 give 1.</li>
          <li>1 and 1 give 0. The two 1s cancel. Nothing is carried into the next bit.</li>
        </ul>
        <p>Here is decimal 4 ^ decimal 1.</p>
        <p>decimal 4 is binary 100. decimal 1 is binary 001. The last bit flips. The result is binary 101, which is decimal 5.</p>
        <p>binary 101 = one 1, then one 0, then one 1. 1s: 2. 0s: 1.</p>
        <div className="overflow-x-auto rounded-2xl border-2 border-line bg-card p-3">
          <XorDiagram left={4n} partner={1n} result={5n} minWidth={3} />
        </div>
        <p>A yellow bit with a dark underline is a bit that flips. On the partner row, a yellow bit is a 1. A 1 in the partner is what flips that bit.</p>
        <p>Dim digits are zeros on the left so the columns line up. Counts of 1s and 0s skip those left zeros.</p>
        <p>The small numbers above the bits are place values. A place value is a power of two, written with **. 2**0 = 1, 2**1 = 2, 2**2 = 4, 2**3 = 8, and so on.</p>
        <p>The blocks in the demo are powers of two: 4, 8, 16, 32, and 64. That is 2**2, 2**3, 2**4, 2**5, and 2**6.</p>
        <p>127 is 2**7 - 1. It is a Mersenne prime. It is listed with block 64. It is not an XOR step.</p>
        <p>
          Prime? on this page is a separate check. The page tries dividing by smaller whole numbers. If n % d = 0, then
          d divides n. If no smaller d greater than 1 divides n, then n is prime. That check is not the XOR method.
        </p>
        <p>These steps reach the primes below 128. That does not make the method a prime test, and it does not make it a prime formula.</p>
        <p>
          Partners are currently chosen by his rules, as shown. A rule for choosing partners in advance is still being
          developed.
        </p>
        <p>A run of 1s and 0s is only a way to look at a binary number. The page lists numbers that match a run. It does not say the run makes a prime.</p>
      </div>
    </section>
  );
}
