/**
 * health.json - target for Cloudflare's health checks
 *
 * A dedicated path so health-check traffic is easy to filter out of
 * analytics, kept out of robots.txt-allowed paths, the sitemap, and search
 * results (see public/_headers, robots.txt.ts, astro.config.mjs). Static like
 * the rest of the site: a 200 here means the asset layer is serving the build.
 *
 * Field names follow the Health Check Response Format draft
 * (https://datatracker.ietf.org/doc/html/draft-inadarei-api-health-check):
 * releaseId is the full commit, version its short form.
 */

import { siteConfig } from '../config';
import { buildCommit } from '../utils/build-commit';

export function GET() {
  const commit = buildCommit();
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  const run = GITHUB_SERVER_URL && GITHUB_REPOSITORY && GITHUB_RUN_ID
    ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`
    : undefined;

  const body = {
    status: 'pass',
    serviceId: new URL(siteConfig.url).host,
    version: commit.slice(0, 7),
    releaseId: commit,
    builtAt: new Date().toISOString(),
    links: {
      commit: `${siteConfig.githubRepoUrl}/commit/${commit}`,
      ...(run && { build: run }),
    },
  };

  return new Response(`${JSON.stringify(body, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
