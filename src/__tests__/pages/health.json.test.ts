import { describe, it, expect, vi, afterEach } from 'vitest';
import { GET } from '../../pages/health.json';

describe('health.json', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('reports the build commit, time, and CI run', async () => {
    vi.stubEnv('GITHUB_SHA', 'abc1234def5678');
    vi.stubEnv('GITHUB_SERVER_URL', 'https://github.com');
    vi.stubEnv('GITHUB_REPOSITORY', 'benbalter/benbalter.github.com');
    vi.stubEnv('GITHUB_RUN_ID', '42');

    const body = await GET().json();

    expect(body).toMatchObject({
      status: 'pass',
      serviceId: 'ben.balter.com',
      version: 'abc1234',
      releaseId: 'abc1234def5678',
      links: {
        commit: 'https://github.com/benbalter/benbalter.github.com/commit/abc1234def5678',
        build: 'https://github.com/benbalter/benbalter.github.com/actions/runs/42',
      },
    });
    expect(Number.isNaN(Date.parse(body.builtAt))).toBe(false);
  });

  it('omits the run link outside CI', async () => {
    vi.stubEnv('GITHUB_RUN_ID', '');
    expect((await GET().json()).links.build).toBeUndefined();
  });
});
