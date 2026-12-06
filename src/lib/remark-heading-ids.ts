/**
 * Remark Heading IDs Plugin
 *
 * Lets a heading pin its anchor with a trailing `{#id}`:
 *
 *   ## Use your own data {#2-eat-your-own-dog-food}
 *
 * The id is removed from the heading text and set on the element, and
 * rehype-slug leaves headings that already have an id alone. Rewording an old
 * heading can then keep the anchor that outside links already point to.
 *
 * In MDX, braces start a JavaScript expression, so escape the first one:
 * `## Heading \{#id}`.
 *
 * Runs first among the remark plugins, before the typographic transforms
 * touch the heading text.
 */

import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';

// Any characters but whitespace and the closing brace: old emoji headings left
// ids like "\uFE0F-contact-preferences" that links still point to.
const HEADING_ID = /\s*\{#([^\s}]+)\}\s*$/;

export function remarkHeadingIds() {
  return (tree: Root) => {
    visit(tree, 'heading', (node) => {
      const last = node.children.at(-1);
      if (last?.type !== 'text') return;
      const match = HEADING_ID.exec(last.value);
      if (!match) return;
      last.value = last.value.slice(0, match.index);
      node.data = {
        ...node.data,
        hProperties: { ...node.data?.hProperties, id: match[1] },
      };
    });
  };
}
