/**
 * Tests for the remark-heading-ids plugin: a trailing `{#id}` pins a heading's
 * anchor, and headings without one still get rehype-slug's generated id.
 */

import { describe, it, expect } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import { remarkHeadingIds } from './remark-heading-ids';

const render = (markdown: string) =>
  unified()
    .use(remarkParse)
    .use(remarkHeadingIds)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeStringify)
    .process(markdown)
    .then(String);

describe('remarkHeadingIds', () => {
  it('uses a trailing {#id} as the anchor and drops it from the text', async () => {
    expect(await render('## Use your own data {#2-eat-your-own-dog-food}')).toBe(
      '<h2 id="2-eat-your-own-dog-food">Use your own data</h2>',
    );
  });

  it('keeps ids an emoji heading left behind', async () => {
    expect(await render('### Contact preferences {#️-contact-preferences}')).toBe(
      '<h3 id="️-contact-preferences">Contact preferences</h3>',
    );
  });

  it('leaves other headings to rehype-slug', async () => {
    expect(await render('## Content is king')).toBe('<h2 id="content-is-king">Content is king</h2>');
  });

  it('ignores braces that are not at the end of the heading', async () => {
    expect(await render('## The {#x} syntax explained')).toBe(
      '<h2 id="the-x-syntax-explained">The {#x} syntax explained</h2>',
    );
  });
});
