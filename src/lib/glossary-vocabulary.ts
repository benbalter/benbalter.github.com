/**
 * Builds the Vale vocabulary for the acronym glossary.
 *
 * Every acronym in src/data/acronyms.yml gets a tooltip on first use, so
 * BenBalter.Acronyms should treat it as defined. Vale reads that from a
 * vocabulary, which lists the acronyms the rule can match (2–5 capitals),
 * with hyphenated ones like DPUB-ARIA split into their parts.
 *
 * The vocabulary is committed rather than generated at lint time because Vale
 * refuses to run when a named vocabulary is missing. Regenerate it with
 * `npm run glossary-vocab`; acronyms-vocabulary.test.ts fails when it drifts.
 */

import { load } from 'js-yaml';

export const GLOSSARY_PATH = 'src/data/acronyms.yml';
export const VOCABULARY_PATH = '.github/styles/config/vocabularies/Glossary/accept.txt';

/** The accept.txt contents for a glossary's YAML. */
export function glossaryVocabulary(glossaryYaml: string): string {
  const entries = load(glossaryYaml) as { acronym: string }[];
  const acronyms = entries
    .flatMap((entry) => entry.acronym.split('-'))
    .filter((acronym) => /^[A-Z]{2,5}$/.test(acronym))
    .sort();
  return `${acronyms.join('\n')}\n`;
}
