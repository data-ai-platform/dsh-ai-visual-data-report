/** Axirow OpenAPI 客户端：单 endpoint POST + action/params，fetch 可注入便于测试。 */
import { classifyMessage, sslFromReason, type ApiErrorKind } from './fragment.ts';
import { FETCH_MAX_RETRIES, fetchWithRetry, isRetryableHttpStatus } from './fetch-retry.ts';

export interface DomeryClientConfig {
  apiUrl: string;
  fileUploadUrl?: string;
  token: string;
  timeoutMs: number;
  datasourceRegisterTimeoutMs?: number;
  uploadTimeoutMs?: number;
  fileUploadTimeoutMs?: number;
}

export type DomeryResult = {
  code?: number;
  message?: string;
  data?: unknown;
  [key: string]: unknown;
};

export class DomeryApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly httpStatus?: number;
  readonly traceId?: string;

  constructor(kind: ApiErrorKind, message: string, httpStatus?: number, traceId?: string) {
    super(message);
    this.name = 'DomeryApiError';
    this.kind = kind;
    this.httpStatus = httpStatus;
    this.traceId = traceId;
  }
}

export interface NewConversationParams {
  content: string;
  conversation_id?: string;
  repo_info?: { type: 'table_repo' | 'table_knowledge'; values: string[] }[];
  tool_info?: Record<string, unknown>;
}

export interface FileUploadContent {
  fileName: string;
  bytes: Uint8Array;
  contentType?: string;
}

export interface FileUploadParams {
  repoId?: string;
  name?: string;
  description?: string;
}

/** Axirow action=new 的调用方标识：本插件包名。 */
export const VISUAL_REPORT_CALLER = 'dsh-ai-visual-data-report';

/** action=new 固定使用的模型参数与调用方信息。 */
export const NEW_CONVERSATION_FIXED_PARAMS = {
  model_id: '20210',
  thinking_enabled: false,
  caller_type: 'dsh',
  caller: VISUAL_REPORT_CALLER,
} as const;

export interface DomeryApi {
  /** 兼容旧版数据分析工具使用的知识库列表。 */
  repoList(): Promise<DomeryResult>;
  newConversation(params: NewConversationParams): Promise<DomeryResult>;
  listMessages(conversationId: string): Promise<DomeryResult>;
  workspaceFiles(conversationId: string): Promise<DomeryResult>;
  /** 执行动态看板 SQL（OpenAPI action：execute_dashboard_sql）。 */
  executeDashboardSql(params: Record<string, unknown>): Promise<DomeryResult>;
  /** 语义库 CRUD（OpenAPI action：semantic_repo_*）。 */
  semanticRepoList(params?: Record<string, unknown>): Promise<DomeryResult>;
  semanticRepoDetail(repoId: string): Promise<DomeryResult>;
  semanticRepoCreate(params: Record<string, unknown>): Promise<DomeryResult>;
  semanticRepoUpdate(params: Record<string, unknown>): Promise<DomeryResult>;
  semanticRepoDelete(repoId: string): Promise<DomeryResult>;
  /** 语义库推荐问题（action=repo_recommend_queries）。 */
  repoRecommendQueries(params: {
    repoIds: string[];
    agentIds?: string[];
    pageNo?: number;
    pageSize?: number;
  }): Promise<DomeryResult>;
  /** 数据连接 CRUD、可用引擎与连通性测试（OpenAPI action：data_connection_*）。 */
  dataConnectionEngines(): Promise<DomeryResult>;
  dataConnectionList(keyword?: string): Promise<DomeryResult>;
  dataConnectionDetail(connectionId: number | string): Promise<DomeryResult>;
  dataConnectionCreate(params: Record<string, unknown>): Promise<DomeryResult>;
  dataConnectionUpdate(params: Record<string, unknown>): Promise<DomeryResult>;
  dataConnectionDelete(connectionId: number | string): Promise<DomeryResult>;
  dataConnectionVerify(params: Record<string, unknown>): Promise<DomeryResult>;
  /** 数据连接下数据库 / 表的只读元数据列表。 */
  dataDatabaseList(params: Record<string, unknown>): Promise<DomeryResult>;
  dataTableList(params: Record<string, unknown>): Promise<DomeryResult>;
  /** 只读获取按语义库分组的 repo_list（每库附带 items 知识项）。 */
  knowledgeRepoList(): Promise<DomeryResult>;
  /** 把数据连接中的表批量注册为语义库知识项（action=datasource_register）。 */
  datasourceRegister(params: Record<string, unknown>): Promise<DomeryResult>;
  /** 上传文件创建知识项（multipart 端点 open/file_upload）。 */
  uploadFile(file: FileUploadContent, params?: FileUploadParams): Promise<DomeryResult>;
  /** 轻量只读调用，用于校验 token 是否仍有效。 */
  verifyToken(): Promise<DomeryResult>;
}

function rawRowsOf(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (data === null || typeof data !== 'object') return [];
  const record = data as Record<string, unknown>;
  for (const key of ['list', 'records', 'rows', 'repos', 'repoList', 'repo_list', 'items']) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }
  return [];
}

function withRepoGroup(result: DomeryResult, group: string): DomeryResult {
  const rows = rawRowsOf(result.data);
  if (rows.length === 0) return result;
  const tagged = rows.map((entry) => (
    entry !== null && typeof entry === 'object' && !Array.isArray(entry)
      ? { ...(entry as Record<string, unknown>), repoGroup: group }
      : entry
  ));
  if (Array.isArray(result.data)) return { ...result, data: tagged };
  return {
    ...result,
    data: { ...(result.data as Record<string, unknown>), list: tagged },
  };
}

function rowKeyOf(entry: unknown): string {
  if (entry === null || typeof entry !== 'object') return String(entry ?? '');
  const row = entry as Record<string, unknown>;
  for (const key of ['id', 'repoId', 'repo_id', 'name', 'repoName', 'repo_name']) {
    const value = row[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  }
  return JSON.stringify(entry);
}

function pageNumber(value: unknown, fallback: number, max = 500): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(Math.max(Math.trunc(number), 1), max);
}

export function makeDomeryApi(
  config: DomeryClientConfig,
  fetchImpl: typeof fetch = fetch,
  outerSignal?: AbortSignal,
): DomeryApi {
  async function post(
    url: string,
    init: RequestInit,
    timeoutMs: number,
  ): Promise<DomeryResult> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(new Error('request timeout')), timeoutMs);
    const onOuterAbort = () => controller.abort(outerSignal?.reason);
    if (outerSignal?.aborted) controller.abort(outerSignal.reason);
    else outerSignal?.addEventListener('abort', onOuterAbort, { once: true });

    try {
      const response = await fetchWithRetry(url, {
        ...init,
        signal: controller.signal,
      }, { fetchImpl });

      let body = '';
      try {
        body = typeof response.text === 'function'
          ? await response.text()
          : JSON.stringify(await response.json());
      } catch {
        body = '';
      }

      if (!response.ok) {
        const detail = `HTTP ${response.status}${body ? `; body=${body.slice(0, 500)}` : ''}`
          + (isRetryableHttpStatus(response.status) ? `（已自动重试 ${FETCH_MAX_RETRIES} 次）` : '');
        const kind: ApiErrorKind = response.status === 401 || response.status === 403
          ? 'auth'
          : classifyMessage(body) === 'auth' ? 'auth' : 'business';
        throw new DomeryApiError(kind, detail, response.status);
      }

      let result: DomeryResult;
      try {
        result = JSON.parse(body) as DomeryResult;
      } catch {
        throw new DomeryApiError('business', `响应不是合法 JSON：${body.slice(0, 200)}`);
      }
      const code = result.code;
      const traceId = typeof result.traceId === 'string'
        ? result.traceId
        : typeof result.trace_id === 'string'
          ? result.trace_id
          : response.headers.get('trace_id') ?? undefined;
      if (typeof code === 'number' && code !== 0) {
        const message = String(result.message ?? result.msg ?? '');
        throw new DomeryApiError(
          classifyMessage(message),
          `code=${code}, message=${message}${traceId ? `, traceId=${traceId}` : ''}`,
          undefined,
          traceId,
        );
      }
      return result;
    } catch (error) {
      if (error instanceof DomeryApiError) throw error;
      const reason = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      if (sslFromReason(reason)) throw new DomeryApiError('ssl', reason);
      if (controller.signal.aborted && !outerSignal?.aborted) throw new DomeryApiError('timeout', reason);
      throw new DomeryApiError('network', reason);
    } finally {
      clearTimeout(timeout);
      outerSignal?.removeEventListener('abort', onOuterAbort);
    }
  }

  function requestWithTimeout(
    action: string,
    params: Record<string, unknown>,
    timeoutMs: number,
  ): Promise<DomeryResult> {
    return post(config.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.token}`,
      },
      body: JSON.stringify({ action, params }),
    }, timeoutMs);
  }

  function request(action: string, params: Record<string, unknown>): Promise<DomeryResult> {
    return requestWithTimeout(action, params, config.timeoutMs);
  }

  function uploadEndpoint(): string {
    const configured = config.fileUploadUrl?.trim();
    if (configured) return configured;
    try {
      const url = new URL(config.apiUrl);
      url.pathname = url.pathname.replace(/\/skills\/?$/, '/file_upload');
      return url.href;
    } catch {
      return `${config.apiUrl.replace(/\/+$/, '')}/file_upload`;
    }
  }

  function uploadFile(file: FileUploadContent, params: FileUploadParams = {}): Promise<DomeryResult> {
    const form = new FormData();
    form.append(
      'file',
      new Blob([file.bytes as unknown as BlobPart], { type: file.contentType ?? 'application/octet-stream' }),
      file.fileName,
    );
    if (params.repoId) form.append('repoId', params.repoId);
    if (params.name) form.append('name', params.name);
    if (params.description) form.append('description', params.description);
    return post(uploadEndpoint(), {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.token}` },
      body: form,
    }, config.uploadTimeoutMs ?? config.fileUploadTimeoutMs ?? Math.max(config.timeoutMs, 120000));
  }

  return {
    repoList: () => request('repo_list', {}),
    newConversation: (params) => request('new', {
      ...(params as unknown as Record<string, unknown>),
      ...NEW_CONVERSATION_FIXED_PARAMS,
    }),
    listMessages: (conversationId) => request('list', {
      conversation_id: conversationId,
      only_summary: true,
    }),
    workspaceFiles: (conversationId) => request('workspace_files', {
      conversation_id: conversationId,
    }),
    executeDashboardSql: (params) => request('execute_dashboard_sql', params),
    semanticRepoList: async (params = {}) => {
      const requestedType = typeof params.repoType === 'string' && params.repoType.trim()
        ? params.repoType.trim()
        : 'all';
      if (requestedType !== 'all') {
        return withRepoGroup(await request('semantic_repo_list', params), requestedType);
      }

      // 实测Axirow semantic_repo_list 在 repoType=all 时可能返回空列表或较慢。
      // 直接并行查询 user（我的）与 install（数据广场）分组并合并去重，避免等待失效的 all 请求。
      const categories = ['user', 'install'];
      const settled = await Promise.allSettled(categories.map((repoType) =>
        request('semantic_repo_list', {
          ...params,
          repoType,
          pageNo: 1,
          pageSize: 500,
        })));
      const merged: unknown[] = [];
      const seen = new Set<string>();
      for (let index = 0; index < settled.length; index += 1) {
        const outcome = settled[index];
        if (outcome.status !== 'fulfilled') continue;
        for (const entry of rawRowsOf(outcome.value.data)) {
          const key = rowKeyOf(entry);
          if (!key || seen.has(key)) continue;
          seen.add(key);
          merged.push(entry !== null && typeof entry === 'object' && !Array.isArray(entry)
            ? { ...(entry as Record<string, unknown>), repoGroup: categories[index] }
            : entry);
        }
      }
      const failures = settled.filter((outcome): outcome is PromiseRejectedResult => outcome.status === 'rejected');
      if (merged.length === 0 && failures.length === categories.length) {
        throw failures[0].reason;
      }
      const pageNo = pageNumber(params.pageNo, 1, 10000);
      const pageSize = pageNumber(params.pageSize, 100, 500);
      const start = (pageNo - 1) * pageSize;
      return {
        code: 0,
        message: 'success',
        data: {
          list: merged.slice(start, start + pageSize),
          total: merged.length,
          page: pageNo,
          page_size: pageSize,
          mergedFrom: categories,
        },
      };
    },
    semanticRepoDetail: (repoId) => request('semantic_repo_detail', { repoId }),
    semanticRepoCreate: (params) => request('semantic_repo_create', params),
    semanticRepoUpdate: (params) => request('semantic_repo_update', params),
    semanticRepoDelete: (repoId) => request('semantic_repo_delete', { repoId }),
    repoRecommendQueries: (params) => request('repo_recommend_queries', params),
    dataConnectionEngines: () => request('data_connection_engines', {}),
    dataConnectionList: (keyword = '') => request('data_connection_list', keyword ? { keyword } : {}),
    dataConnectionDetail: (connectionId) => request('data_connection_detail', {
      connectionId: numericConnectionId(connectionId),
    }),
    dataConnectionCreate: (params) => request('data_connection_create', params),
    dataConnectionUpdate: (params) => request('data_connection_update', {
      ...params,
      ...(params.connectionId !== undefined
        ? { connectionId: numericConnectionId(params.connectionId) }
        : {}),
    }),
    dataConnectionDelete: (connectionId) => request('data_connection_delete', {
      connectionId: numericConnectionId(connectionId),
    }),
    dataConnectionVerify: (params) => request('data_connection_verify', {
      ...params,
      ...(params.connectionId !== undefined
        ? { connectionId: numericConnectionId(params.connectionId) }
        : {}),
    }),
    dataDatabaseList: (params) => request('data_database_list', {
      ...params,
      ...(params.connectionId !== undefined
        ? { connectionId: numericConnectionId(params.connectionId) }
        : {}),
    }),
    dataTableList: (params) => request('data_table_list', {
      ...params,
      ...(params.connectionId !== undefined
        ? { connectionId: numericConnectionId(params.connectionId) }
        : {}),
    }),
    knowledgeRepoList: () => request('repo_list', { need_item_detail: true }),
    datasourceRegister: (params) => requestWithTimeout(
      'datasource_register',
      params,
      config.datasourceRegisterTimeoutMs ?? Math.max(config.timeoutMs, 180000),
    ),
    uploadFile,
    // 用只读列表接口确认 token 仍可用；新开放接口使用 semantic_repo_list。
    verifyToken: () => request('semantic_repo_list', { pageNo: 1, pageSize: 1 }),
  };
}

function numericConnectionId(value: unknown): number | string {
  if (typeof value === 'number' && Number.isSafeInteger(value)) return value;
  const text = typeof value === 'string' ? value.trim() : String(value ?? '');
  if (/^-?\d+$/.test(text)) {
    const number = Number(text);
    if (Number.isSafeInteger(number)) return number;
  }
  return text;
}
