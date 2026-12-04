import { execFileSync } from 'node:child_process';

/**
 * The commit this build came from: GITHUB_SHA in Actions, else `git rev-parse`.
 */
export function buildCommit(): string {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}
