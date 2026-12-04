/**
 * Homepage Markdown representation, emitted at `/index.md` and linked from
 * llms.txt and the homepage's `<link rel="alternate">`. (Accept: text/markdown
 * on `/` gets Cloudflare's Markdown for Agents conversion instead.) The homepage has no single
 * Markdown source, so this composes a concise overview — site description,
 * primary pages, and recent posts — rather than converting the rendered HTML.
 */

import type { APIRoute } from 'astro';
import { getPublishedPosts } from '../utils/posts';
import { isInternalPost } from '../utils/post-filtering';
import { getPostUrl } from '../utils/post-urls';
import { siteConfig } from '../config';

const PRIMARY_PAGES: Array<{ title: string; path: string }> = [
  { title: 'About', path: '/about/' },
  { title: 'Résumé', path: '/resume/' },
  { title: 'Posts', path: '/posts/' },
  { title: 'Contact', path: '/contact/' },
];

const RECENT_POST_COUNT = 20;

export const GET: APIRoute = async () => {
  const posts = (await getPublishedPosts({ sorted: true })).filter(isInternalPost);
  const recent = posts.slice(0, RECENT_POST_COUNT);

  const lines: string[] = [
    `# ${siteConfig.name}`,
    '',
    siteConfig.description,
    '',
    '## Pages',
    '',
    ...PRIMARY_PAGES.map((p) => `- [${p.title}](${siteConfig.url}${p.path})`),
    '',
    '## Recent posts',
    '',
    ...recent.map((post) => `- [${post.data.title}](${siteConfig.url}${getPostUrl(post.id)})`),
    '',
    `See [all posts](${siteConfig.url}/posts/) or the [RSS feed](${siteConfig.url}/feed.xml).`,
    '',
  ];

  const markdown = lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';

  return new Response(markdown, {
    status: 200,
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
