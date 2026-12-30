/** 通用接口请求重试：网络异常与临时性 HTTP 状态最多重试 3 次。 */

export const FETCH_MAX_RETRIES = 3;
export const FETCH_RETRY_BASE_DELAY_MS = 100;

export interface FetchRetryOptions {
  /** 额外重试次数；默认 3，即最多请求 4 次。 */
  retries?: number;
  /** 首次重试等待时间，之后指数退避。 */
  delayMs?: number;
  fetchImpl?: typeof fetch;
}

export function isRetryableHttpStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

function isNonRetryableFetchError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /self[- ]signed certificate|certificate|SSL|TLS/i.test(message);
}

function wait(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new Error('Aborted'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(signal?.reason ?? new Error('Aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export async function fetchWithRetry(
  input: Parameters<typeof fetch>[0],
  init?: RequestInit,
  options: FetchRetryOptions = {},
): Promise<Response> {
  const retries = Math.max(0, Math.trunc(options.retries ?? FETCH_MAX_RETRIES));
  const delayMs = Math.max(0, options.delayMs ?? FETCH_RETRY_BASE_DELAY_MS);
  const fetchImpl = options.fetchImpl ?? fetch;
  const signal = init?.signal;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    if (signal?.aborted) throw signal.reason ?? new Error('Aborted');
    try {
      const response = await fetchImpl(input, init);
      if (!isRetryableHttpStatus(response.status) || attempt === retries) return response;
      try {
        await response.body?.cancel();
      } catch {
        // 忽略响应体取消失败，继续重试。
      }
    } catch (error) {
      if (signal?.aborted) throw signal.reason ?? error;
      if (isNonRetryableFetchError(error)) throw error;
      lastError = error;
      if (attempt === retries) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(`请求失败（已重试 ${retries} 次）：${detail}`);
      }
    }
    await wait(delayMs * (2 ** attempt), signal);
  }
  throw lastError instanceof Error ? lastError : new Error('请求失败');
}
