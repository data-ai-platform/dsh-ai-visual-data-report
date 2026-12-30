import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchWithRetry, isRetryableHttpStatus } from '../src/fetch-retry.ts';

test('fetchWithRetry：网络异常与 5xx/429 最多重试 3 次，401 不重试', async () => {
  assert.equal(isRetryableHttpStatus(429), true);
  assert.equal(isRetryableHttpStatus(500), true);
  assert.equal(isRetryableHttpStatus(503), true);
  assert.equal(isRetryableHttpStatus(401), false);
  assert.equal(isRetryableHttpStatus(400), false);

  let calls = 0;
  const eventuallyOk = await fetchWithRetry('https://example.test/api', undefined, {
    delayMs: 1,
    fetchImpl: async () => {
      calls += 1;
      return new Response('retry', { status: calls < 3 ? 503 : 200 });
    },
  });
  assert.equal(eventuallyOk.status, 200);
  assert.equal(calls, 3);

  calls = 0;
  const alwaysBusy = await fetchWithRetry('https://example.test/api', undefined, {
    delayMs: 1,
    fetchImpl: async () => {
      calls += 1;
      return new Response('busy', { status: 429 });
    },
  });
  assert.equal(alwaysBusy.status, 429);
  assert.equal(calls, 4, '1 次请求 + 3 次重试');

  calls = 0;
  const unauthorized = await fetchWithRetry('https://example.test/api', undefined, {
    delayMs: 1,
    fetchImpl: async () => {
      calls += 1;
      return new Response('unauthorized', { status: 401 });
    },
  });
  assert.equal(unauthorized.status, 401);
  assert.equal(calls, 1);

  calls = 0;
  await assert.rejects(
    () => fetchWithRetry('https://example.test/api', undefined, {
      delayMs: 1,
      fetchImpl: async () => {
        calls += 1;
        throw new TypeError('Failed to fetch');
      },
    }),
    /请求失败（已重试 3 次）/,
  );
  assert.equal(calls, 4);
});

test('fetchWithRetry：外部中止后不再重试', async () => {
  const controller = new AbortController();
  let calls = 0;
  await assert.rejects(
    () => fetchWithRetry('https://example.test/api', { signal: controller.signal }, {
      delayMs: 50,
      fetchImpl: async () => {
        calls += 1;
        controller.abort(new Error('stop'));
        throw new TypeError('Failed to fetch');
      },
    }),
    /stop/,
  );
  assert.equal(calls, 1);
});
