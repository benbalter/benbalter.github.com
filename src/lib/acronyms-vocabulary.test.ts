/**
 * The glossary's Vale vocabulary must list exactly the acronyms (and the parts of hyphenated ones, like DPUB-ARIA) in
 * src/data/acronyms.yml that BenBalter.Acronyms can match (2–5 capitals).
 * Those acronyms get a tooltip on first use, so the vocabulary tells Vale
 * they're defined. Regenerate the file from the YAML when this fails.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';

describe('acronym glossary vocabulary', () => {
  it('matches src/data/acronyms.yml', () => {
    const entries = load(readFileSync(join(process.cwd(), 'src/data/acronyms.yml'), 'utf-8')) as {
      acronym: string;
    }[];
    const expected = entries
      .flatMap((entry) => entry.acronym.split('-'))
      .filter((acronym) => /^[A-Z]{2,5}$/.test(acronym))
      .sort();
    const vocab = readFileSync(
      join(process.cwd(), '.github/styles/config/vocabularies/Glossary/accept.txt'),
      'utf-8',
    )
      .split('\n')
      .filter(Boolean);
    expect(vocab).toEqual(expected);
  });
});
