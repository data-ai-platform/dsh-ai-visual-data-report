import { chmod, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { DomeryApiError } from './api.ts';

/** 所有 AI 报告类 DSH 插件共享的 Axirow token 文件。 */
export const DEFAULT_SHARED_TOKEN_FILE = '~/.dsh/ai-shared/token';

export interface TokenConfig {
  tokenFile: string;
  /** 共享 token 文件；未配置时仅使用本插件自己的 token 文件（便于测试隔离）。 */
  sharedTokenFile?: string;
  /** 同一账号在其他 DSH 插件里保存的 token 文件（兜底，也会参与 token 同步）。 */
  tokenFallbackFiles?: string[];
}

export interface TokenCandidate {
  token: string;
  file: string;
  primary: boolean;
  shared: boolean;
}

/** 还没有任何可用的 token（主 token、共享 token 和其他插件 token 都缺失）。 */
export class TokenMissingError extends Error {
  constructor() {
    super('还没有登录，请先登录后重试。');
    this.name = 'TokenMissingError';
  }
}

function expandHome(path: string): string {
  if (path === '~') return homedir();
  if (path.startsWith('~/')) return join(homedir(), path.slice(2));
  return resolve(path);
}

export async function readTokenFile(path: string): Promise<string> {
  try {
    return (await readFile(expandHome(path), 'utf8')).trim();
  } catch {
    return '';
  }
}

export async function writeTokenFile(path: string, token: string): Promise<void> {
  const file = expandHome(path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, token, { encoding: 'utf8', mode: 0o600 });
  await chmod(file, 0o600).catch(() => undefined);
}

function tokenFileEntries(
  config: TokenConfig,
): { file: string; primary: boolean; shared: boolean }[] {
  const sharedRaw = config.sharedTokenFile?.trim();
  const sharedFile = sharedRaw ? expandHome(sharedRaw) : undefined;
  const primaryFile = expandHome(config.tokenFile);
  const entries: { file: string; primary: boolean; shared: boolean }[] = [];
  const seen = new Set<string>();
  const push = (file: string, primary: boolean, shared: boolean): void => {
    if (seen.has(file)) return;
    seen.add(file);
    entries.push({ file, primary, shared });
  };
  if (sharedFile) push(sharedFile, sharedFile === primaryFile, true);
  push(primaryFile, true, sharedFile === primaryFile);
  for (const raw of config.tokenFallbackFiles ?? []) {
    const trimmed = raw.trim();
    if (trimmed) push(expandHome(trimmed), false, false);
  }
  return entries;
}

/**
 * 所有候选 token 按最近写入时间排序，共享 token / 本插件 token / 其它插件 token 都参与。
 * 旧版本多个插件各存一份 token，重新登录可能让旧 token 失效；按最近写入优先可以
 * 让升级后的插件自动采用最新登录结果，并在鉴权失败时继续尝试下一个候选。
 */
export async function readTokenCandidates(config: TokenConfig): Promise<TokenCandidate[]> {
  const infos: (TokenCandidate & { mtime: number })[] = [];
  for (const entry of tokenFileEntries(config)) {
    const token = await readTokenFile(entry.file);
    if (!token) continue;
    const info = await stat(entry.file).catch(() => undefined);
    infos.push({
      token,
      file: entry.file,
      primary: entry.primary,
      shared: entry.shared,
      mtime: info?.mtimeMs ?? 0,
    });
  }
  infos.sort((a, b) => b.mtime - a.mtime
    || Number(b.shared) - Number(a.shared)
    || Number(b.primary) - Number(a.primary));
  const seenTokens = new Set<string>();
  const candidates: TokenCandidate[] = [];
  for (const info of infos) {
    if (seenTokens.has(info.token)) continue;
    seenTokens.add(info.token);
    candidates.push({
      token: info.token,
      file: info.file,
      primary: info.primary,
      shared: info.shared,
    });
  }
  return candidates;
}

/** 当前最应该使用的 token：最近的共享 token，或迁移场景下最近写入的旧 token。 */
export async function readBestToken(config: TokenConfig): Promise<string> {
  return (await readTokenCandidates(config))[0]?.token ?? '';
}

/** 把同一份 token 同步写入共享文件、本插件 token 文件以及其他插件 token 文件。 */
export async function saveToken(config: TokenConfig, token: string): Promise<void> {
  const trimmed = token.trim();
  if (!trimmed) return;
  await Promise.allSettled(
    tokenFileEntries(config).map((entry) => writeTokenFile(entry.file, trimmed)),
  );
}

export async function hasAnyToken(config: TokenConfig): Promise<boolean> {
  return (await readTokenCandidates(config)).length > 0;
}

/**
 * 用候选 token 调用接口；鉴权失败时依次尝试其他候选（共享 token / 其它插件 token），
 * 成功后把可用 token 同步到所有候选文件。其他错误立即抛出，不重试写操作。
 */
export async function withTokenFallback<T>(
  config: TokenConfig,
  run: (token: string) => Promise<T>,
): Promise<T> {
  const candidates = await readTokenCandidates(config);
  if (candidates.length === 0) throw new TokenMissingError();
  let lastAuthError: DomeryApiError | undefined;
  for (const candidate of candidates) {
    try {
      const result = await run(candidate.token);
      if (!candidate.shared || candidates.length > 1) {
        await saveToken(config, candidate.token).catch(() => undefined);
      }
      return result;
    } catch (error) {
      if (error instanceof DomeryApiError && error.kind === 'auth') {
        lastAuthError = error;
        continue;
      }
      throw error;
    }
  }
  throw lastAuthError ?? new TokenMissingError();
}
