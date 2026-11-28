import type { ResolvedDataset } from '../lib/dataset.ts';
import { patternRules } from '../patterns/registry.ts';

export function RulesList({ dataset }: { dataset: ResolvedDataset }) {
  const inputs = [...dataset.start.seeds.map((seed) => seed.ruleInput), ...dataset.steps.map((step) => step.ruleInput)];
  return (
    <section id="rules" className="mt-14 scroll-mt-24" aria-labelledby="rules-title">
      <h2 id="rules-title" className="text-3xl font-bold">
        Pattern rules
      </h2>
      <p className="mt-2">
        Each pattern is a small rule file. The file has a name, a description, the author, and a test. The test says
        whether a step fits that pattern. Adding a rule is a new file plus one line in the registry. The page layout
        stays the same. The README tells you how.
      </p>
      <p className="mt-2 font-bold">Matching a rule does not mean a number is prime.</p>
      <div className="mt-4 grid gap-4">
        {patternRules.map((rule) => {
          const matches = inputs.filter((input) => rule.test(input));
          return (
            <article key={rule.id} className="rounded-2xl border-2 border-line bg-card p-4">
              <h3 className="text-xl font-bold">{rule.name}</h3>
              <p className="font-bold text-accent">Author: {rule.author}</p>
              <p className="mt-2">{rule.description}</p>
              <p className="mt-3">
                Demo steps this rule accepts: {matches.length}.
                {matches.length > 0 && ` ${matches.map((input) => input.expression).join(', ')}.`}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
