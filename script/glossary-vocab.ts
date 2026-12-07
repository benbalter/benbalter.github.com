/**
 * Regenerates the glossary's Vale vocabulary from src/data/acronyms.yml.
 * See src/lib/glossary-vocabulary.ts for why the file exists.
 *
 * Usage: npm run glossary-vocab
 */

import { readFileSync, writeFileSync } from 'node:fs';
import {
  GLOSSARY_PATH,
  VOCABULARY_PATH,
  glossaryVocabulary,
} from '../src/lib/glossary-vocabulary';

writeFileSync(VOCABULARY_PATH, glossaryVocabulary(readFileSync(GLOSSARY_PATH, 'utf-8')));
