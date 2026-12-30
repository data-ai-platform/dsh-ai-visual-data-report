import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readBestToken, readTokenCandidates, saveToken, withTokenFallback } from '../src/token-store.ts';
import { DomeryApiError } from '../src/api.ts';

test('共享 token：优先最新写入，并同步写入共享文件、本插件和其它插件 token 文件', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'domery-shared-token-'));
  try {
    const primary = join(dir, 'primary-token');
    const shared = join(dir, 'shared-token');
    const sibling = join(dir, 'sibling-token');
    const config = { tokenFile: primary, sharedTokenFile: shared, tokenFallbackFiles: [sibling] };
    await writeFile(primary, 'old-token');
    await writeFile(sibling, 'new-token');
    await utimes(primary, new Date(Date.now() - 2000), new Date(Date.now() - 2000));
    await utimes(sibling, new Date(Date.now() - 1000), new Date(Date.now() - 1000));

    assert.equal(await readBestToken(config), 'new-token');
    assert.deepEqual((await readTokenCandidates(config)).map((item) => item.token), ['new-token', 'old-token']);

    await saveToken(config, 'fresh-token');
    for (const file of [primary, shared, sibling]) {
      assert.equal((await readFile(file, 'utf8')).trim(), 'fresh-token');
    }
    assert.equal(await readBestToken(config), 'fresh-token');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('共享 token：鉴权失败时依次尝试候选并同步可用 token', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'domery-shared-token-fallback-'));
  try {
    const primary = join(dir, 'primary-token');
    const shared = join(dir, 'shared-token');
    const sibling = join(dir, 'sibling-token');
    const config = { tokenFile: primary, sharedTokenFile: shared, tokenFallbackFiles: [sibling] };
    await writeFile(primary, 'bad-token');
    await writeFile(sibling, 'good-token');
    await utimes(primary, new Date(Date.now() - 1000), new Date(Date.now() - 1000));
    await utimes(sibling, new Date(Date.now() - 2000), new Date(Date.now() - 2000));

    const attempted = [];
    const result = await withTokenFallback(config, async (token) => {
      attempted.push(token);
      if (token === 'bad-token') {
        throw new DomeryApiError('auth', 'code=131202, message=Authentication token is invalid or expired');
      }
      return 'ok';
    });
    assert.equal(result, 'ok');
    assert.deepEqual(attempted, ['bad-token', 'good-token']);
    for (const file of [primary, shared, sibling]) {
      assert.equal((await readFile(file, 'utf8')).trim(), 'good-token');
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
