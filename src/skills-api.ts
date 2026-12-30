/**
 * 浏览器端通过同源 /api/ai-visual-data-report/skills/* 路由访问Axirow OpenAPI。
 *
 * 这些路由注册在 Host 的 connection.fetch 上，只有本机会话所有者能够访问；
 * token 只从配置文件读取，不会发送给浏览器，也不会出现在错误信息中。
 */
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { DomeryApiError, makeDomeryApi, type DomeryResult } from './api.ts';
import type { DomeryConfig } from './config.ts';
import { readBestToken } from './token-store.ts';
import {
  asRecord,
  asString,
  cleanRepoType,
  connectionIdParam,
  isDataPlazaRepoId,
  positiveInt,
  redactSensitive,
} from './skills.ts';

export const SKILLS_API_PREFIX = '/api/ai-visual-data-report/skills';
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const UPLOAD_EXTENSIONS = new Set([
  '.md', '.csv', '.txt', '.docx', '.pdf', '.ppt', '.pptx',
  '.jpg', '.jpeg', '.png', '.svg',
  '.js', '.ts', '.tsx', '.jsx', '.html', '.css', '.scss', '.less',
  '.py', '.java', '.go', '.cpp', '.c', '.rs', '.rb', '.php',
  '.json', '.xml', '.yaml', '.yml', '.toml', '.env',
]);

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

function expandHome(path: string): string {
  if (path === '~') return homedir();
  if (path.startsWith('~/')) return join(homedir(), path.slice(2));
  return resolve(path);
}

async function readToken(config: DomeryConfig): Promise<string> {
  return readBestToken(config);
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const requestUrl = new URL(request.url);
    return new URL(origin).host === requestUrl.host;
  } catch {
    return false;
  }
}

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  const contentType = (request.headers.get('content-type') ?? '').split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    throw Object.assign(new Error('请求体必须是 application/json'), { status: 415, code: 'UNSUPPORTED_MEDIA_TYPE' });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw Object.assign(new Error('请求体不是有效的 JSON'), { status: 400, code: 'INVALID_JSON' });
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw Object.assign(new Error('请求体必须是 JSON 对象'), { status: 400, code: 'INVALID_INPUT' });
  }
  return body as Record<string, unknown>;
}

function fail(status: number, code: string, message: string, extra: Record<string, unknown> = {}): Response {
  return jsonResponse(status, { error: { code, message, ...extra } });
}

function requestId(): string {
  const crypto = globalThis.crypto as { randomUUID?: () => string } | undefined;
  const uuid = typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : '';
  return uuid ? `visual-report-${uuid}` : `visual-report-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

function optionalParams(value: unknown): Record<string, unknown> | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'object' || Array.isArray(value)) {
    throw Object.assign(new Error('params 必须是 JSON 对象'), { status: 400, code: 'INVALID_INPUT' });
  }
  return value as Record<string, unknown>;
}

function parseParentPath(query: URLSearchParams): string[] | undefined {
  const raw = query.get('parentPath');
  if (!raw) return undefined;
  const text = raw.trim();
  if (!text) return undefined;
  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text) as unknown;
      if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== 'string')) {
        throw new Error('invalid parentPath');
      }
      return parsed as string[];
    } catch {
      throw Object.assign(new Error('parentPath 必须是字符串数组'), { status: 400, code: 'INVALID_INPUT' });
    }
  }
  return query.getAll('parentPath').map((item) => item.trim()).filter(Boolean);
}

function apiStatusOf(error: DomeryApiError): number {
  switch (error.kind) {
    case 'auth': return 401;
    case 'auth-service': return 503;
    case 'timeout': return 504;
    case 'network':
    case 'ssl': return 502;
    default: return 400;
  }
}

function errorResponse(error: unknown): Response {
  if (error instanceof DomeryApiError) {
    return fail(apiStatusOf(error), `DOMERY_${error.kind.toUpperCase()}`, error.message, {
      ...(error.traceId ? { traceId: error.traceId } : {}),
      ...(error.httpStatus ? { httpStatus: error.httpStatus } : {}),
    });
  }
  const value = asRecord(error);
  const status = typeof value.status === 'number' ? value.status : 500;
  const code = asString(value.code) || 'INTERNAL';
  const message = error instanceof Error ? error.message : String(error);
  return fail(status, code, message);
}

function dataResponse(result: DomeryResult): Response {
  return jsonResponse(200, {
    data: redactSensitive(result.data ?? {}),
    ...(typeof result.traceId === 'string' ? { traceId: result.traceId } : {}),
    ...(typeof result.trace_id === 'string' ? { traceId: result.trace_id } : {}),
  });
}

/**
 * 处理 /api/ai-visual-data-report/skills 下的所有 CRUD 路由。
 * 路由使用 query/body 传 id，而不使用路径参数，以便注册到 connection.fetch 的 exact route。
 */
export function createSkillsApiHandler(config: DomeryConfig) {
  return async function handleSkillsApi(request: Request): Promise<Response> {
    try {
      if (request.method !== 'GET' && !sameOrigin(request)) {
        return fail(403, 'FORBIDDEN', '拒绝跨站修改Axirow资产');
      }
      const url = new URL(request.url);
      if (url.pathname !== SKILLS_API_PREFIX && !url.pathname.startsWith(`${SKILLS_API_PREFIX}/`)) {
        return fail(404, 'NOT_FOUND', '接口不存在');
      }
      const route = url.pathname.slice(SKILLS_API_PREFIX.length).replace(/^\/+/, '');
      const method = request.method.toUpperCase();
      const query = url.searchParams;
      const token = await readToken(config);
      if (!token) {
        return fail(401, 'NO_TOKEN', '请点击下方按钮登录');
      }
      const api = makeDomeryApi({
        apiUrl: config.apiUrl,
        token,
        timeoutMs: config.requestTimeoutMs,
      }, fetch, request.signal);

      if (route === 'repos') {
        if (method === 'GET') {
          const repoType = cleanRepoType(query.get('repoType'));
          const pageNo = positiveInt(query.get('pageNo'), 1, 10000);
          const pageSize = positiveInt(query.get('pageSize'), 100, 500);
          return dataResponse(await api.semanticRepoList({ repoType, pageNo, pageSize }));
        }
        if (method === 'POST') {
          const body = await readJsonBody(request);
          const name = optionalString(body.name);
          if (!name) return fail(400, 'INVALID_INPUT', '语义库名称 name 不能为空');
          const desc = typeof body.desc === 'string' ? body.desc.trim() : undefined;
          return dataResponse(await api.semanticRepoCreate({
            name,
            ...(desc !== undefined ? { desc } : {}),
          }));
        }
        return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
      }

      if (route === 'repo') {
        if (method === 'GET') {
          const repoId = asString(query.get('repoId'));
          if (!repoId) return fail(400, 'INVALID_INPUT', 'repoId 不能为空');
          return dataResponse(await api.semanticRepoDetail(repoId));
        }
        if (method === 'PATCH') {
          const body = await readJsonBody(request);
          const repoId = asString(body.repoId);
          if (!repoId) return fail(400, 'INVALID_INPUT', 'repoId 不能为空');
          if (isDataPlazaRepoId(repoId)) {
            return fail(403, 'READ_ONLY', '数据广场语义库不支持编辑');
          }
          const patch: Record<string, unknown> = { repoId };
          if (body.name !== undefined) {
            const name = optionalString(body.name);
            if (!name) return fail(400, 'INVALID_INPUT', '语义库名称 name 不能为空');
            patch.name = name;
          }
          if (body.desc !== undefined) {
            if (typeof body.desc !== 'string') return fail(400, 'INVALID_INPUT', 'desc 必须是字符串');
            patch.desc = body.desc.trim();
          }
          if (patch.name === undefined && patch.desc === undefined) {
            return fail(400, 'INVALID_INPUT', 'name 与 desc 至少传一个');
          }
          return dataResponse(await api.semanticRepoUpdate(patch));
        }
        if (method === 'DELETE') {
          const repoId = asString(query.get('repoId'));
          if (!repoId) return fail(400, 'INVALID_INPUT', 'repoId 不能为空');
          if (isDataPlazaRepoId(repoId)) {
            return fail(403, 'READ_ONLY', '数据广场语义库不支持删除');
          }
          return dataResponse(await api.semanticRepoDelete(repoId));
        }
        return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
      }

      if (route === 'recommended-queries' || route === 'repo-recommend-queries') {
        if (method !== 'GET') return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
        const collect = (names: readonly string[]): string[] => {
          const values = names.flatMap((name) => query.getAll(name))
            .flatMap((value) => value.split(','))
            .map((value) => value.trim())
            .filter(Boolean);
          return [...new Set(values)];
        };
        const repoIds = collect(['repoId', 'repoIds']);
        if (repoIds.length === 0) return fail(400, 'INVALID_INPUT', 'repoId 不能为空');
        const agentIds = collect(['agentId', 'agentIds']);
        const pageNo = positiveInt(query.get('pageNo'), 1, 10000);
        const pageSize = positiveInt(query.get('pageSize'), 20, 100);
        return dataResponse(await api.repoRecommendQueries({ repoIds, agentIds, pageNo, pageSize }));
      }

      if (route === 'connection-engines') {
        if (method !== 'GET') return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
        return dataResponse(await api.dataConnectionEngines());
      }

      if (route === 'connections') {
        if (method === 'GET') {
          const keyword = asString(query.get('keyword'));
          return dataResponse(await api.dataConnectionList(keyword));
        }
        if (method === 'POST') {
          const body = await readJsonBody(request);
          const name = optionalString(body.name);
          const engineCode = optionalString(body.engineCode);
          if (!name) return fail(400, 'INVALID_INPUT', '数据连接名称 name 不能为空');
          if (!engineCode) return fail(400, 'INVALID_INPUT', '引擎编码 engineCode 不能为空');
          const params = optionalParams(body.params);
          return dataResponse(await api.dataConnectionCreate({
            name,
            ...(body.description !== undefined && typeof body.description === 'string'
              ? { description: body.description.trim() }
              : {}),
            engineCode,
            ...(body.authType !== undefined && typeof body.authType === 'string' && body.authType.trim()
              ? { authType: body.authType.trim() }
              : {}),
            ...(params !== undefined ? { params } : {}),
            requestId: optionalString(body.requestId) ?? requestId(),
          }));
        }
        return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
      }

      if (route === 'connection') {
        if (method === 'GET') {
          const connectionId = asString(query.get('connectionId'));
          if (!connectionId) return fail(400, 'INVALID_INPUT', 'connectionId 不能为空');
          return dataResponse(await api.dataConnectionDetail(connectionIdParam(connectionId)));
        }
        if (method === 'PATCH') {
          const body = await readJsonBody(request);
          const connectionId = asString(body.connectionId);
          if (!connectionId) return fail(400, 'INVALID_INPUT', 'connectionId 不能为空');
          const patch: Record<string, unknown> = { connectionId: connectionIdParam(connectionId) };
          if (body.name !== undefined) {
            const name = optionalString(body.name);
            if (!name) return fail(400, 'INVALID_INPUT', '数据连接名称 name 不能为空');
            patch.name = name;
          }
          if (body.description !== undefined) {
            if (typeof body.description !== 'string') return fail(400, 'INVALID_INPUT', 'description 必须是字符串');
            patch.description = body.description.trim();
          }
          for (const key of ['engineCode', 'authType'] as const) {
            if (body[key] !== undefined) {
              const value = optionalString(body[key]);
              if (!value) return fail(400, 'INVALID_INPUT', `${key} 不能为空`);
              patch[key] = value;
            }
          }
          const params = optionalParams(body.params);
          if (params !== undefined) patch.params = params;
          if (typeof body.confirm === 'boolean') patch.confirm = body.confirm;
          if (Object.keys(patch).length === 1) {
            return fail(400, 'INVALID_INPUT', '至少提供一个要修改的字段');
          }
          return dataResponse(await api.dataConnectionUpdate(patch));
        }
        if (method === 'DELETE') {
          const connectionId = asString(query.get('connectionId'));
          if (!connectionId) return fail(400, 'INVALID_INPUT', 'connectionId 不能为空');
          return dataResponse(await api.dataConnectionDelete(connectionIdParam(connectionId)));
        }
        return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
      }

      if (route === 'connection-verify') {
        if (method !== 'POST') return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
        const body = await readJsonBody(request);
        const connectionId = asString(body.connectionId);
        if (connectionId) {
          return dataResponse(await api.dataConnectionVerify({ connectionId: connectionIdParam(connectionId) }));
        }
        const name = optionalString(body.name);
        const engineCode = optionalString(body.engineCode);
        if (!name || !engineCode) {
          return fail(400, 'INVALID_INPUT', '测试未保存连接需要 name 与 engineCode');
        }
        const params = optionalParams(body.params);
        return dataResponse(await api.dataConnectionVerify({
          name,
          engineCode,
          ...(body.authType !== undefined && typeof body.authType === 'string' && body.authType.trim()
            ? { authType: body.authType.trim() }
            : {}),
          ...(params !== undefined ? { params } : {}),
        }));
      }

      if (route === 'databases') {
        if (method !== 'GET') return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
        const connectionId = asString(query.get('connectionId'));
        if (!connectionId) return fail(400, 'INVALID_INPUT', 'connectionId 不能为空');
        return dataResponse(await api.dataDatabaseList({
          connectionId: connectionIdParam(connectionId),
          ...(query.get('keyword') ? { keyword: query.get('keyword')?.trim() } : {}),
          pageNo: positiveInt(query.get('pageNo'), 1, 10000),
          pageSize: positiveInt(query.get('pageSize'), 100, 500),
        }));
      }

      if (route === 'tables') {
        if (method !== 'GET') return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
        const connectionId = asString(query.get('connectionId'));
        if (!connectionId) return fail(400, 'INVALID_INPUT', 'connectionId 不能为空');
        const parentPath = parseParentPath(query);
        return dataResponse(await api.dataTableList({
          connectionId: connectionIdParam(connectionId),
          ...(parentPath && parentPath.length > 0 ? { parentPath } : {}),
          ...(query.get('keyword') ? { keyword: query.get('keyword')?.trim() } : {}),
          pageNo: positiveInt(query.get('pageNo'), 1, 10000),
          pageSize: positiveInt(query.get('pageSize'), 100, 500),
        }));
      }

      if (route === 'knowledge-items') {
        if (method !== 'GET') return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
        // 开放文档没有知识项 CRUD action；这里复用只读 repo_list，按语义库返回 items。
        return dataResponse(await api.knowledgeRepoList());
      }

      if (route === 'knowledge-item-register') {
        if (method !== 'POST') return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
        const body = await readJsonBody(request);
        const repoId = asString(body.repoId);
        const connectionId = asString(body.connectionId);
        if (!repoId) return fail(400, 'INVALID_INPUT', 'repoId 不能为空');
        if (isDataPlazaRepoId(repoId)) {
          return fail(403, 'READ_ONLY', '数据广场语义库不支持添加知识项');
        }
        if (!connectionId) return fail(400, 'INVALID_INPUT', 'connectionId 不能为空');
        const rawTables = Array.isArray(body.tables) ? body.tables : [];
        const tables: Record<string, string>[] = [];
        for (const entry of rawTables) {
          const node = typeof entry === 'string' ? { tableId: entry } : asRecord(entry);
          const tableId = asString(node.tableId ?? node.table_id);
          if (!tableId) continue;
          const table: Record<string, string> = { tableId };
          for (const [fromKey, toKey] of [
            ['name', 'name'],
            ['description', 'description'],
            ['tableStorageType', 'tableStorageType'],
            ['tableStorageGranularity', 'tableStorageGranularity'],
          ] as const) {
            const value = asString(node[fromKey]);
            if (value) table[toKey] = value;
          }
          tables.push(table);
        }
        if (tables.length === 0) return fail(400, 'INVALID_INPUT', '至少选择一张表（tables 不能为空）');
        return dataResponse(await api.datasourceRegister({
          repoId,
          datasourceConnectionId: connectionIdParam(connectionId),
          tables,
        }));
      }

      if (route === 'knowledge-item-upload') {
        if (method !== 'POST') return fail(405, 'METHOD_NOT_ALLOWED', '不支持的请求方法');
        const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
        if (!contentType.startsWith('multipart/form-data')) {
          return fail(415, 'UNSUPPORTED_MEDIA_TYPE', '上传文件必须使用 multipart/form-data');
        }
        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return fail(400, 'INVALID_FORM', '无法解析上传表单');
        }
        const fileEntry = form.get('file');
        if (!fileEntry || typeof fileEntry === 'string') {
          return fail(400, 'INVALID_INPUT', 'file 不能为空');
        }
        const file = fileEntry as Blob & { name?: string };
        const fileName = typeof file.name === 'string' && file.name.trim() ? file.name.trim() : 'upload.bin';
        const extension = fileName.toLowerCase().slice(fileName.lastIndexOf('.'));
        if (!UPLOAD_EXTENSIONS.has(extension)) {
          return fail(400, 'UNSUPPORTED_FILE_TYPE', `不支持的文件类型：${extension || '未知'}`);
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (bytes.byteLength === 0) return fail(400, 'INVALID_INPUT', '文件内容不能为空');
        if (bytes.byteLength > MAX_UPLOAD_BYTES) {
          return fail(413, 'PAYLOAD_TOO_LARGE', '文件过大，单次上传不能超过 25MB');
        }
        const repoId = asString(form.get('repoId'));
        if (!repoId) return fail(400, 'INVALID_INPUT', 'repoId 不能为空');
        if (isDataPlazaRepoId(repoId)) {
          return fail(403, 'READ_ONLY', '数据广场语义库不支持添加知识项');
        }
        const name = asString(form.get('name'));
        const description = asString(form.get('description'));
        return dataResponse(await api.uploadFile(
          { fileName, bytes, contentType: file.type || undefined },
          {
            repoId,
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
          },
        ));
      }

      return fail(404, 'NOT_FOUND', '接口不存在');
    } catch (error) {
      return errorResponse(error);
    }
  };
}
