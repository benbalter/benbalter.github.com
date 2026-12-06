/**
 * Shared Markdown Processing Pipeline
 * 
 * This module exports the shared remark and rehype plugin configurations
 * used across the site (astro.config.mjs), the RSS feed (feed.xml.ts), and
 * email broadcasts (script/email-broadcast.mjs).
 * 
 * Keeping the configuration in one place ensures consistency and prevents drift.
 */

import type { RehypePlugin, RehypePlugins, RemarkPlugin, RemarkPlugins, ShikiConfig } from '@astrojs/markdown-remark';
import remarkEmoji from 'remark-emoji';
import remarkGfm from 'remark-gfm';
import { remarkHeadingIds } from './remark-heading-ids';
import remarkSmartypantsPlugin from 'remark-smartypants';
import remarkTextr from 'remark-textr';
import remarkDirective from 'remark-directive';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeRaw from 'rehype-raw';
import { rehypeAccessibleEmojis as rehypeAccessibleEmojisPlugin } from 'rehype-accessible-emojis';
import { remarkGitHubMentions } from './remark-github-mentions';
import { remarkCalloutDirectives } from './remark-callout-directives';
import { remarkObjectionDirectives } from './remark-objection-directives';
import { remarkQuoteDirective } from './remark-quote-directive';
import { remarkDirectiveFallback } from './remark-directive-fallback';
import { rehypeRelativeUrls } from './rehype-relative-urls';
import { rehypeTailwindTables } from './rehype-tailwind-tables';
import { rehypeImageLoading } from './rehype-image-loading';
import { rehypeImageDimensions } from './rehype-image-dimensions';
import { rehypeFigure } from './rehype-figure';
import { rehypeFootnoteA11y } from './rehype-footnote-a11y';
import { rehypeAcronyms } from './rehype-acronyms';
import { rehypeTkHighlight } from './rehype-tk-highlight';
import { rehypeEmailQuotePlain } from './rehype-email-quote-plain';
import { rehypeEmailMediaFallback } from './rehype-email-media-fallback';
import { rehypeAbsoluteUrls } from './rehype-absolute-urls';

// Typography plugins for remark-textr
import typographicArrows from 'typographic-arrows';
import typographicEmDashes from 'typographic-em-dashes';
import typographicEnDashes from 'typographic-en-dashes';
import typographicMathSymbols from 'typographic-math-symbols';
import typographicRegisteredTrademark from 'typographic-registered-trademark';
import typographicSingleSpaces from 'typographic-single-spaces';
import typographicTrademark from 'typographic-trademark';

// These two packages declare their transformers over a generic unist tree
// (`Node` / `NodeWithChildren`) instead of mdast/hast `Root`, so their
// published types don't line up with Astro's plugin types even though they
// run fine on real trees. Assert the plugin type once here, not at every use.
const remarkSmartypants = remarkSmartypantsPlugin as RemarkPlugin;
const rehypeAccessibleEmojis = rehypeAccessibleEmojisPlugin as RehypePlugin;

// Shared rehype plugin configurations
// No `noreferrer`: the site-wide Referrer-Policy (strict-origin-when-cross-origin)
// already limits other sites to the bare origin, and keeping it lets word2md,
// md2word, and the book site attribute clicks from posts.
const rehypeExternalLinksConfig = [rehypeExternalLinks, {
  target: '_blank',
  rel: ['noopener'],
}] satisfies [RehypePlugin, unknown];

const rehypeAutolinkHeadingsConfig = [rehypeAutolinkHeadings, {
  behavior: 'append',
  // Decorative for assistive tech: inside the heading, an announced link made
  // every heading's accessible name end in "Link to this section" and added an
  // identically named tab stop per section. Mouse users still get the "#"
  // permalink; keyboard and screen-reader users get section links from the TOC.
  properties: {
    className: ['anchor-link'],
    ariaHidden: 'true',
    tabIndex: -1,
  },
  content: {
    type: 'element',
    tagName: 'span',
    properties: { className: ['anchor-icon'] },
    children: [{ type: 'text', value: '#' }]
  }
}] satisfies [RehypePlugin, unknown];

// typographic-en-dashes turns any digit-hyphen-digit into a range ("10-22" →
// "10–22"), which corrupts document identifiers like OMB memo "M-10-22".
// Restore the hyphens when the run is a letter-prefixed identifier, or a
// FAR/DFARS clause number ("52.227-14"). Decimal ranges ("1.5\u20132") stay ranges.
export const restoreIdentifierHyphens = (text: string): string =>
  text
    .replace(/\b([A-Z]+-\d+)\u2013(\d+)\b/g, '$1-$2')
    .replace(/\b(\d{2,3}\.\d{3})\u2013(\d+)\b/g, '$1-$2');

// Typography plugin configuration for remark-textr
const remarkTextrConfig = [remarkTextr, {
  options: {
    locale: 'en-us',
  },
  plugins: [
    typographicArrows,
    // typographic-copyright intentionally omitted: it rewrites "(c)"/"(C)" to
    // "©", which mangles lettered lists ("(A) (B) (C) (D)") and legal citations
    // ("§3544(a)(2)(C)"). Ben types © directly where a copyright symbol is meant.
    typographicEmDashes,
    typographicEnDashes,
    restoreIdentifierHyphens,
    typographicMathSymbols,
    typographicRegisteredTrademark,
    typographicSingleSpaces,
    typographicTrademark,
  ],
}] satisfies [RemarkPlugin, unknown];

// Shared remark plugins list
export const sharedRemarkPlugins = [
  // Pinned heading anchors: ## Heading {#id}
  remarkHeadingIds,
  remarkGfm,
  remarkEmoji,
  remarkSmartypants,
  remarkGitHubMentions,
  // Directive syntax (:::note, :::warning, etc.) and callout transformer
  remarkDirective,
  remarkCalloutDirectives,
  // Objection/rebuttal blocks: :::objection[Question?]
  remarkObjectionDirectives,
  // Inline shareable pull-quotes: :quote[text]{#id}
  remarkQuoteDirective,
  // Revert stray text/leaf directives (e.g. "1:1", "3:00") back to literal text
  remarkDirectiveFallback,
  remarkTextrConfig,
] satisfies RemarkPlugins;

// Shared rehype plugins list
export const sharedRehypePlugins = [
  rehypeSlug,
  rehypeAutolinkHeadingsConfig,
  rehypeAccessibleEmojis,
  rehypeRaw,
  // After rehypeRaw, so raw HTML links and images (old posts have plenty) are
  // real elements by now; otherwise they stay absolute and rehypeExternalLinks
  // opens the site's own pages in a new tab.
  rehypeRelativeUrls,
  rehypeTailwindTables,
  rehypeFigure,
  rehypeFootnoteA11y,
  rehypeImageLoading,
  rehypeImageDimensions,
  rehypeExternalLinksConfig,
  // Wrap first occurrence of listed acronyms in a tooltip <abbr>. Runs last so
  // links (rehypeExternalLinks) and other elements it must skip already exist.
  rehypeAcronyms,
  // Highlight "TK" (to come) placeholders in bright yellow. Dev server only:
  // a no-op in production builds, and absent from the syndication pipeline.
  rehypeTkHighlight,
] satisfies RehypePlugins;

/**
 * Rehype plugins for off-site rendering (RSS feed and email broadcasts).
 *
 * Omits web-only transforms: heading anchor links, absolute→relative URL
 * rewriting (it absolutizes root-relative URLs instead, since feed readers and
 * mail clients need absolute URLs), and CSS-sized
 * affordances like the :quote share icon, which render as giant graphics
 * without site CSS.
 */
export function syndicationRehypePlugins(siteUrl: string) {
  return [
    rehypeSlug,
    rehypeAccessibleEmojis,
    rehypeRaw,
    rehypeTailwindTables,
    rehypeFigure,
    rehypeImageLoading,
    // Degrade web-only media (<style>, <video>, <audio>) to email-safe fallbacks.
    // Runs after rehypeRaw so the raw HTML is real hast by now. Without this, Kit
    // rejects the whole broadcast with a generic 422 and the email never sends.
    [rehypeEmailMediaFallback, { siteUrl }],
    // Flatten the web-only :quote share affordance to plain highlighted text. Its
    // inline share-icon SVG has no width/height and is CSS-sized on the web; email
    // clients and feed readers drop that CSS, so it otherwise renders as a giant graphic.
    rehypeEmailQuotePlain,
    rehypeExternalLinksConfig,
    // Last: feed readers and mail clients have no base URL, so root-relative
    // links and images break. Must follow rehypeExternalLinks, which treats any
    // http(s) URL as external and would open internal links in a new tab.
    [rehypeAbsoluteUrls, { siteUrl }],
  ] satisfies RehypePlugins;
}

// Shared Shiki configuration for syntax highlighting
export const sharedShikiConfig = {
  themes: {
    light: 'github-light',
    dark: 'github-dark',
  },
  wrap: true,
} satisfies ShikiConfig;
