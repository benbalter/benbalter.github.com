/**
 * The committed glossary vocabulary must match src/data/acronyms.yml.
 * When this fails, run `npm run glossary-vocab` and commit the result.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { GLOSSARY_PATH, VOCABULARY_PATH, glossaryVocabulary } from './glossary-vocabulary';

describe('acronym glossary vocabulary', () => {
  it('matches src/data/acronyms.yml (run `npm run glossary-vocab` to fix)', () => {
    expect(readFileSync(VOCABULARY_PATH, 'utf-8')).toBe(
      glossaryVocabulary(readFileSync(GLOSSARY_PATH, 'utf-8')),
    );
  });

  it('keeps 2–5 capital acronyms and splits hyphenated ones', () => {
    const yaml = [
      '- acronym: OKR',
      '- acronym: DPUB-ARIA',
      '- acronym: WordPress',
      '- acronym: M-10-22',
    ].join('\n');
    expect(glossaryVocabulary(yaml)).toBe('ARIA\nDPUB\nOKR\n');
  });
});
