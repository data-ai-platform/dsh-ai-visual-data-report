import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cacheSemanticRepos,
  getCachedSemanticRepos,
  invalidateSemanticRepoCache,
  isSemanticRepoCacheFresh,
  refreshSemanticRepoCache,
  startSemanticRepoPreload,
  SEMANTIC_DATA_PLAZA_CACHE_TTL_MS,
  SEMANTIC_REPO_CACHE_TTL_MS,
  SEMANTIC_REPO_PRELOAD_INTERVAL_MS,
} from '../src/repo-cache.ts';

function repo(repoId, repoType) {
  return {
    repoId,
    name: repoId,
    description: '',
    repoType,
    owner: '',
    createdAt: '',
    updatedAt: '',
    raw: {},
  };
}

test('语义库列表缓存：我的 10 分钟、数据广场 2 小时，失效后保留旧列表供先渲染', () => {
  const userRepo = repo('repo-1', 'user');
  const plazaRepo = repo('market-1', 'install');
  cacheSemanticRepos([userRepo, plazaRepo]);
  assert.equal(SEMANTIC_REPO_CACHE_TTL_MS, 10 * 60_000);
  assert.equal(SEMANTIC_DATA_PLAZA_CACHE_TTL_MS, 2 * 60 * 60_000);
  assert.equal(SEMANTIC_REPO_PRELOAD_INTERVAL_MS, 10 * 60_000);
  assert.deepEqual(getCachedSemanticRepos(), [userRepo, plazaRepo]);
  assert.equal(isSemanticRepoCacheFresh(Date.now() + SEMANTIC_REPO_CACHE_TTL_MS - 1000), true);
  assert.equal(isSemanticRepoCacheFresh(Date.now() + SEMANTIC_REPO_CACHE_TTL_MS + 1000), false);

  invalidateSemanticRepoCache();
  assert.deepEqual(getCachedSemanticRepos(), [userRepo, plazaRepo]);
});

test('refreshSemanticRepoCache：分组拉取、数据广场 2 小时内不重复请求', async () => {
  const originalFetch = globalThis.fetch;
  const urls = [];
  globalThis.fetch = async (url) => {
    const text = String(url);
    urls.push(text);
    if (text.includes('repoType=user')) {
      return new Response(JSON.stringify({
        data: { list: [{ repoId: 'r-1', name: '经营分析', repoType: 'user' }] },
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return new Response(JSON.stringify({
      data: { list: [{ repoId: 'market-1', name: '数据广场库', repoType: 'install' }] },
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    cacheSemanticRepos([]);
    const first = await refreshSemanticRepoCache({ forceUser: true });
    assert.equal(urls.filter((url) => url.includes('repoType=user')).length, 1);
    assert.equal(urls.filter((url) => url.includes('repoType=install')).length, 1);
    assert.deepEqual(first.map((item) => item.repoId), ['r-1', 'market-1']);
    assert.equal(isSemanticRepoCacheFresh(), true);

    // 10 分钟预加载再次强制刷新我的语义库，但数据广场仍在 2 小时缓存期内，不重复请求。
    await refreshSemanticRepoCache({ forceUser: true });
    assert.equal(urls.filter((url) => url.includes('repoType=user')).length, 2);
    assert.equal(urls.filter((url) => url.includes('repoType=install')).length, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('数据广场为空时不缓存，下次刷新会重新请求', async () => {
  const originalFetch = globalThis.fetch;
  let installCalls = 0;
  let hasMarket = false;
  globalThis.fetch = async (url) => {
    const text = String(url);
    if (text.includes('repoType=user')) {
      return new Response(JSON.stringify({
        data: { list: [{ repoId: 'r-1', name: '经营分析', repoType: 'user' }] },
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    installCalls += 1;
    return new Response(JSON.stringify({
      data: {
        list: hasMarket ? [{ repoId: 'market-1', name: '数据广场库', repoType: 'install' }] : [],
      },
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    cacheSemanticRepos([repo('r-1', 'user'), repo('market-1', 'install')]);
    invalidateSemanticRepoCache();

    const empty = await refreshSemanticRepoCache();
    assert.equal(installCalls, 1);
    assert.deepEqual(empty.map((item) => item.repoId), ['r-1']);
    assert.equal(isSemanticRepoCacheFresh(), false, '数据广场为空时不应被视为已缓存');

    hasMarket = true;
    const next = await refreshSemanticRepoCache();
    assert.equal(installCalls, 2);
    assert.deepEqual(next.map((item) => item.repoId), ['r-1', 'market-1']);
    assert.equal(isSemanticRepoCacheFresh(), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('startSemanticRepoPreload：立即预加载并按间隔刷新，可停止', async () => {
  let calls = 0;
  const stop = startSemanticRepoPreload({
    intervalMs: 20,
    preload: async () => { calls += 1; },
  });
  await new Promise((resolve) => setTimeout(resolve, 80));
  stop();
  const afterStop = calls;
  assert.ok(calls >= 2, `应至少执行 2 次预加载，实际 ${calls}`);
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(calls, afterStop, '停止后不应继续预加载');
});
