/**
 * version.txt - the commit this build came from
 *
 * The deploy workflow polls this after `wrangler deploy` until it serves the
 * commit it just shipped (script/smoke-deploy), so a green deploy means the
 * live site is serving the new build, not just that the upload ran.
 */

import { buildCommit } from '../utils/build-commit';

export function GET() {
  return new Response(`${buildCommit()}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
