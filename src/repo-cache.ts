/** 语义库列表缓存：我的语义库 10 分钟，数据广场 2 小时；聊天框与语义库页共用。 */
import { fetchWithRetry } from './fetch-retry.ts';
import { normalizeRepoList, type SemanticRepo } from './skills.ts';

export const SEMANTIC_REPO_CACHE_TTL_MS = 10 * 60_000;
export const SEMANTIC_DATA_PLAZA_CACHE_TTL_MS = 2 * 60 * 60_000;
export const SEMANTIC_REPO_PRELOAD_INTERVAL_MS = 10 * 60_000;

interface RepoCacheEntry {
  items: SemanticRepo[];
  fetchedAt: number;
  ttlMs: number;
}

let userCache: RepoCacheEntry | undefined;
let dataPlazaCache: RepoCacheEntry | undefined;
let inflight: Promise<SemanticRepo[]> | undefined;

function isFresh(entry: RepoCacheEntry | undefined, now: number): boolean {
  return entry !== undefined && now - entry.fetchedAt < entry.ttlMs;
}

function isInstall(repo: SemanticRepo): boolean {
  return repo.repoType === 'install';
}

export function getCachedSemanticRepos(): SemanticRepo[] | undefined {
  if (userCache === undefined && dataPlazaCache === undefined) return undefined;
  return [...(userCache?.items ?? []), ...(dataPlazaCache?.items ?? [])];
}

export function isSemanticRepoCacheFresh(now = Date.now()): boolean {
  if (userCache === undefined && dataPlazaCache === undefined) return false;
  const userFresh = userCache === undefined || isFresh(userCache, now);
  // 数据广场没有数据时不写入缓存，因此没有数据广场缓存视为未命中，下一次继续尝试获取。
  return userFresh && isFresh(dataPlazaCache, now);
}

export function cacheSemanticRepos(
  items: SemanticRepo[],
  options: { preserveFreshDataPlaza?: boolean } = {},
): void {
  const now = Date.now();
  userCache = {
    items: items.filter((repo) => !isInstall(repo)),
    fetchedAt: now,
    ttlMs: SEMANTIC_REPO_CACHE_TTL_MS,
  };
  const dataPlaza = items.filter(isInstall);
  // 数据广场只有返回非空结果时才缓存；空结果不缓存，并清掉旧的数据广场缓存以便下次重试。
  if (dataPlaza.length > 0) {
    if (options.preserveFreshDataPlaza !== true || !isFresh(dataPlazaCache, now)) {
      dataPlazaCache = { items: dataPlaza, fetchedAt: now, ttlMs: SEMANTIC_DATA_PLAZA_CACHE_TTL_MS };
    }
  } else {
    dataPlazaCache = undefined;
  }
}

export function invalidateSemanticRepoCache(): void {
  // 保留旧列表供下一次打开先渲染，同时把 fresh 标记清掉触发后台刷新。
  if (userCache) userCache = { ...userCache, fetchedAt: 0 };
  if (dataPlazaCache) dataPlazaCache = { ...dataPlazaCache, fetchedAt: 0 };
}

async function fetchRepoGroup(repoType: 'user' | 'install'): Promise<void> {
  const response = await fetchWithRetry(
    `/api/ai-visual-data-report/skills/repos?repoType=${repoType}&pageNo=1&pageSize=500`,
  );
  const payload = await response.json().catch(() => null) as { data?: unknown } | null;
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const items = normalizeRepoList(payload?.data ?? {}).items;
  const now = Date.now();
  if (repoType === 'user') {
    userCache = {
      items: items.filter((repo) => !isInstall(repo)),
      fetchedAt: now,
      ttlMs: SEMANTIC_REPO_CACHE_TTL_MS,
    };
  } else {
    const dataPlaza = items.filter(isInstall);
    dataPlazaCache = dataPlaza.length > 0
      ? { items: dataPlaza, fetchedAt: now, ttlMs: SEMANTIC_DATA_PLAZA_CACHE_TTL_MS }
      : undefined;
  }
}

/**
 * 刷新语义库缓存：我的语义库按需刷新，数据广场仅在过期或首次时刷新。
 * 默认只刷新已过期/缺失的缓存；forceUser 用于每 10 分钟的预加载刷新我的语义库。
 */
export async function refreshSemanticRepoCache(options: { forceUser?: boolean } = {}): Promise<SemanticRepo[]> {
  if (inflight) return inflight;
  const task = (async () => {
    const now = Date.now();
    const tasks: Promise<void>[] = [];
    if (options.forceUser === true || userCache === undefined || !isFresh(userCache, now)) {
      tasks.push(fetchRepoGroup('user'));
    }
    if (!isFresh(dataPlazaCache, now)) {
      tasks.push(fetchRepoGroup('install'));
    }
    await Promise.all(tasks);
    return getCachedSemanticRepos() ?? [];
  })();
  inflight = task;
  try {
    return await task;
  } finally {
    if (inflight === task) inflight = undefined;
  }
}

/** 插件加载时立即预加载一次，并按 10 分钟间隔刷新；数据广场缓存 2 小时内不重复请求。 */
export function startSemanticRepoPreload(options: {
  intervalMs?: number;
  preload?: () => Promise<unknown>;
} = {}): () => void {
  const intervalMs = options.intervalMs ?? SEMANTIC_REPO_PRELOAD_INTERVAL_MS;
  const preload = options.preload ?? (() => refreshSemanticRepoCache({ forceUser: true }));
  let stopped = false;
  const run = (): void => {
    if (stopped) return;
    void preload().catch(() => undefined);
  };
  run();
  const timer = setInterval(run, intervalMs);
  return () => {
    stopped = true;
    clearInterval(timer);
  };
}
