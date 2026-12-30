/**
 * Axirow OpenAPI（语义库 / 数据连接 / 数据库与表）的响应归一化与校验。
 *
 * 这里只做纯数据处理，同时被 Host、浏览器端与测试使用，因此不能引入 Node 内置模块。
 * Axirow不同版本的字段命名不完全一致，归一化层负责兼容常见别名，并把连接参数中的密钥字段剔除。
 */

export interface PageInfo {
  pageNo?: number;
  pageSize?: number;
  total?: number;
  hasMore?: boolean;
}

export interface ListResult<T> extends PageInfo {
  items: T[];
}

export interface SemanticRepo {
  repoId: string;
  name: string;
  description: string;
  repoType: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
  raw: Record<string, unknown>;
}

export interface KnowledgeItem {
  itemId: string;
  name: string;
  description: string;
  fields: KnowledgeItemField[];
}

export interface KnowledgeItemField {
  name: string;
  type: string;
  description: string;
}

export interface RecommendedQuestion {
  id: string;
  repoId: string;
  name: string;
  description: string;
  userId: string;
  userName: string;
  createdAt: string;
  updatedAt: string;
}

export interface DataConnection {
  connectionId: string;
  name: string;
  description: string;
  engineCode: string;
  authType: string;
  params: Record<string, unknown>;
  hasPassword: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EngineFieldOption {
  value: string;
  label: string;
}

export interface EngineField {
  key: string;
  label: string;
  type: 'STRING' | 'INT' | 'BOOL' | 'PASSWORD' | 'TEXTAREA' | 'ENUM';
  required: boolean;
  defaultValue: unknown;
  options: EngineFieldOption[];
  placeholder: string;
  tips: string;
  advanced: boolean;
  secret: boolean;
  validation?: {
    maxLength?: number;
    min?: number;
    max?: number;
    pattern?: string;
  };
}

export interface EngineAuth {
  type: string;
  label: string;
  tips: string;
  fields: EngineField[];
}

export interface ConnectionEngine {
  code: string;
  name: string;
  category: string;
  authTypes: string[];
  auth: EngineAuth[];
  fields: EngineField[];
  defaultPort?: number;
  raw: Record<string, unknown>;
}

export interface DatabaseNode {
  key: string;
  name: string;
  path: string[];
  type: string;
  comment: string;
  raw: Record<string, unknown>;
}

export interface TableNode {
  key: string;
  name: string;
  tableName: string;
  path: string[];
  type: string;
  comment: string;
  fields: KnowledgeItemField[];
  raw: Record<string, unknown>;
}

export interface VerifyResult {
  ok: boolean;
  message: string;
  latencyMs?: number;
  raw: unknown;
}

export interface DatasourceRegisterSuccess {
  tableId: string;
  itemId: string;
}

export interface DatasourceRegisterFailure {
  tableId: string;
  errorMsg: string;
}

export interface DatasourceRegisterResult {
  successList: DatasourceRegisterSuccess[];
  failList: DatasourceRegisterFailure[];
  successCount: number;
  failCount: number;
}

export const REPO_TYPES = ['all', 'user', 'install'] as const;
export type RepoType = (typeof REPO_TYPES)[number];

export function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

export function asString(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return '';
}

function firstString(obj: Record<string, unknown>, keys: readonly string[]): string {
  for (const key of keys) {
    const value = asString(obj[key]);
    if (value) return value;
  }
  return '';
}

function firstNumber(obj: Record<string, unknown>, keys: readonly string[]): number | undefined {
  for (const key of keys) {
    const raw = obj[key];
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    if (typeof raw === 'string' && raw.trim() !== '') {
      const value = Number(raw);
      if (Number.isFinite(value)) return value;
    }
  }
  return undefined;
}

function firstBoolean(obj: Record<string, unknown>, keys: readonly string[]): boolean | undefined {
  for (const key of keys) {
    const value = obj[key];
    if (typeof value === 'boolean') return value;
    if (value === 1 || value === '1' || value === 'true') return true;
    if (value === 0 || value === '0' || value === 'false') return false;
  }
  return undefined;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

const SECRET_PARAM_KEY = /(?:password|passwd|pwd|secret|token|credential|private[_-]?key|access[_-]?key|api[_-]?key)/i;
const NON_SECRET_FLAG_KEY = /^(?:hasPassword|has_password|passwordSet|password_set|hasSecret|has_secret|secretConfigured|secret_configured)$/i;

/** 递归剔除连接参数里的密钥字段；列表和详情都不应把密钥回传给浏览器或 Agent。 */
export function sanitizeParams(value: unknown): Record<string, unknown> {
  const input = asRecord(value);
  const out: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(input)) {
    if (SECRET_PARAM_KEY.test(key)) continue;
    if (Array.isArray(entry)) {
      out[key] = entry.map((item) => sanitizeParamsOrValue(item));
    } else if (entry !== null && typeof entry === 'object') {
      out[key] = sanitizeParams(entry);
    } else {
      out[key] = entry;
    }
  }
  return out;
}

function sanitizeParamsOrValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitizeParamsOrValue);
  if (value !== null && typeof value === 'object') return sanitizeParams(value);
  return value;
}

function hasSecretParam(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasSecretParam);
  const record = asRecord(value);
  return Object.entries(record).some(([key, entry]) => SECRET_PARAM_KEY.test(key) || hasSecretParam(entry));
}

/** 通用响应脱敏：去掉密码/密钥字段，但保留 hasPassword、passwordSet 这类状态标记。 */
export function redactSensitive(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactSensitive);
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SECRET_PARAM_KEY.test(key) && !NON_SECRET_FLAG_KEY.test(key)) continue;
      out[key] = redactSensitive(entry);
    }
    return out;
  }
  return value;
}

function pickContainer(raw: unknown, entityKeys: readonly string[], wrappers: readonly string[]): Record<string, unknown> {
  let node = asRecord(raw);
  const hasEntity = (value: Record<string, unknown>) =>
    entityKeys.some((key) => asString(value[key]) !== '' || typeof value[key] === 'number');
  if (!hasEntity(node) && node.data !== undefined) {
    const data = asRecord(node.data);
    if (hasEntity(data) || Object.keys(data).length > 0) node = data;
  }
  if (!hasEntity(node)) {
    for (const wrapper of wrappers) {
      const nested = asRecord(node[wrapper]);
      if (hasEntity(nested)) {
        node = nested;
        break;
      }
    }
  }
  return node;
}

function listKeysOf(keys: readonly string[]): readonly string[] {
  return keys;
}

/** 列表接口可能直接回数组、`{ list, total }`，或在 `data` / `result` 下再包一层。 */
export function extractList(raw: unknown, keys: readonly string[]): ListResult<unknown> {
  const outer = asRecord(raw);
  const root = outer.data !== undefined ? outer.data : raw;
  let container = asRecord(root);
  let list: unknown[] | undefined;

  if (Array.isArray(root)) {
    list = root;
  } else {
    for (const key of listKeysOf([...keys, 'list', 'records', 'rows', 'items', 'nodes', 'resultList'])) {
      if (Array.isArray(container[key])) {
        list = container[key] as unknown[];
        break;
      }
    }
    if (!list) {
      for (const nestedKey of ['result', 'page', 'pageData', 'payload', 'data']) {
        const nested = container[nestedKey];
        if (Array.isArray(nested)) {
          list = nested;
          break;
        }
        if (nested !== null && typeof nested === 'object') {
          const nestedRecord = asRecord(nested);
          for (const key of listKeysOf([...keys, 'list', 'records', 'rows', 'items', 'nodes', 'resultList'])) {
            if (Array.isArray(nestedRecord[key])) {
              list = nestedRecord[key] as unknown[];
              container = nestedRecord;
              break;
            }
          }
          if (list) break;
        }
      }
    }
  }

  const total = firstNumber(container, ['total', 'totalCount', 'total_count', 'totalNum', 'total_num', 'count', 'recordsTotal'])
    ?? firstNumber(asRecord(container.page), ['total', 'totalCount', 'total_count']);
  const pageNo = firstNumber(container, ['pageNo', 'pageNum', 'page', 'pageIndex', 'current'])
    ?? firstNumber(asRecord(container.page), ['pageNo', 'pageNum', 'page', 'current']);
  const pageSize = firstNumber(container, ['pageSize', 'size', 'limit'])
    ?? firstNumber(asRecord(container.page), ['pageSize', 'size', 'limit']);
  const explicitHasMore = firstBoolean(container, ['hasMore', 'has_more', 'more']);
  const items = list ?? [];
  const hasMore = explicitHasMore
    ?? (total !== undefined && pageNo !== undefined && pageSize !== undefined
      ? pageNo * pageSize < total
      : undefined);
  return {
    items,
    ...(total !== undefined ? { total } : {}),
    ...(pageNo !== undefined ? { pageNo } : {}),
    ...(pageSize !== undefined ? { pageSize } : {}),
    ...(hasMore !== undefined ? { hasMore } : {}),
  };
}

export function normalizeRepo(raw: unknown): SemanticRepo {
  const node = pickContainer(
    raw,
    ['repoId', 'repo_id', 'id', 'repoName', 'repo_name', 'name'],
    ['repo', 'library', 'knowledgeRepo'],
  );
  const repoGroup = firstString(node, ['repoGroup', 'repo_group']).toLowerCase();
  const rawType = firstString(node, ['repoType', 'repo_type', 'type']).toLowerCase();
  const repoType = repoGroup || (
    rawType === 'user' && firstString(node, ['marketRepoId', 'market_repo_id']) ? 'install' : rawType
  );
  return {
    repoId: firstString(node, ['repoId', 'repo_id', 'id', 'knowledgeRepoId', 'uuid']),
    name: firstString(node, ['name', 'repoName', 'repo_name', 'title', 'label']) || '未命名语义库',
    description: firstString(node, ['desc', 'description', 'repoDesc', 'repo_desc', 'remark']),
    repoType,
    owner: firstString(node, ['owner', 'ownerName', 'createUser', 'creator', 'userName', 'uname']),
    createdAt: firstString(node, ['createdAt', 'createTime', 'gmtCreate', 'ctime']),
    updatedAt: firstString(node, ['updatedAt', 'updateTime', 'gmtModified', 'mtime']),
    raw: node,
  };
}

export function normalizeRepoList(raw: unknown): ListResult<SemanticRepo> {
  const result = extractList(raw, ['repos', 'repoList', 'repo_list', 'libraries', 'knowledgeRepos']);
  return {
    ...result,
    items: result.items
      .map(normalizeRepo)
      .filter((repo) => repo.repoId !== ''),
  };
}

export function normalizeRecommendedQuestion(raw: unknown): RecommendedQuestion {
  const node = asRecord(raw);
  return {
    id: firstString(node, ['id', 'queryId', 'query_id', 'questionId', 'question_id']),
    repoId: firstString(node, ['repoId', 'repo_id']),
    name: firstString(node, ['name', 'question', 'query', 'content', 'title']),
    description: firstString(node, ['description', 'desc', 'remark']),
    userId: firstString(node, ['userId', 'user_id']),
    userName: firstString(node, ['userName', 'user_name', 'username']),
    createdAt: firstString(node, ['createdAt', 'created_at', 'createTime', 'ctime']),
    updatedAt: firstString(node, ['updatedAt', 'updated_at', 'updateTime', 'mtime']),
  };
}

export function normalizeRecommendedQuestionList(raw: unknown): ListResult<RecommendedQuestion> {
  const result = extractList(raw, ['questions', 'recommendedQueries', 'recommended_questions', 'queries']);
  return {
    ...result,
    items: result.items
      .map(normalizeRecommendedQuestion)
      .filter((item) => item.name !== ''),
  };
}

export function normalizeKnowledgeField(raw: unknown): KnowledgeItemField {
  const node = asRecord(raw);
  return {
    name: firstString(node, ['name', 'fieldName', 'field_name', 'colName', 'columnName', 'column_name', 'key', 'field'])
      || '未命名字段',
    type: firstString(node, ['type', 'dataType', 'data_type', 'colType', 'columnType', 'fieldType', 'field_type']),
    description: firstString(node, ['description', 'desc', 'comment', 'remark', 'label', 'title']),
  };
}

export function normalizeKnowledgeItem(raw: unknown): KnowledgeItem {
  const node = asRecord(raw);
  return {
    itemId: firstString(node, ['item_id', 'itemId', 'knowledge_id', 'knowledgeId', 'id', 'uuid']),
    name: firstString(node, ['item_name', 'itemName', 'name', 'title', 'label']) || '未命名知识项',
    description: firstString(node, ['description', 'desc', 'remark']),
    fields: asArray(node.fields ?? node.columns ?? node.fieldList ?? node.field_list)
      .map(normalizeKnowledgeField)
      .filter((field) => field.name !== '未命名字段' || field.type !== '' || field.description !== ''),
  };
}

/**
 * 将 repo_list（按语义库分组返回 items 的只读接口）归一化为 repoId → 知识项列表。
 * 知识项始终归属于语义库，而不是数据连接。
 */
export function normalizeKnowledgeItemsByRepo(raw: unknown): Record<string, KnowledgeItem[]> {
  const outer = asRecord(raw);
  const data = outer.data !== undefined ? outer.data : raw;
  const groups = Array.isArray(data) ? data : Object.values(asRecord(data));
  const out: Record<string, KnowledgeItem[]> = {};
  const seen: Record<string, Set<string>> = {};
  for (const group of groups) {
    const repos = Array.isArray(group)
      ? group
      : Array.isArray(asRecord(group).list)
        ? asRecord(group).list as unknown[]
        : [];
    for (const entry of repos) {
      const repo = asRecord(entry);
      const repoId = firstString(repo, ['repo_id', 'repoId', 'id']);
      if (!repoId) continue;
      const items = asArray(repo.items ?? repo.item_list ?? repo.knowledge_list ?? repo.knowledge ?? repo.children)
        .map(normalizeKnowledgeItem)
        .filter((item) => item.itemId !== '' || item.name !== '未命名知识项');
      const target = out[repoId] ?? (out[repoId] = []);
      const keys = seen[repoId] ?? (seen[repoId] = new Set());
      for (const item of items) {
        const key = `${item.itemId}\u0000${item.name}`;
        if (keys.has(key)) continue;
        keys.add(key);
        target.push(item);
      }
    }
  }
  return out;
}

export function normalizeConnection(raw: unknown): DataConnection {
  const node = pickContainer(
    raw,
    ['connectionId', 'connection_id', 'id', 'datasourceId', 'engineCode', 'engine_code', 'datasourceType', 'name'],
    ['connection', 'datasource', 'connectionInfo'],
  );
  const rawParams = asRecord(node.params ?? node.connectionParams);
  const maskedParams = sanitizeParams(rawParams);
  const hasPassword = firstBoolean(node, ['hasPassword', 'passwordSet', 'has_password', 'password_set'])
    ?? hasSecretParam(rawParams)
    ?? hasSecretParam(node);
  return {
    connectionId: firstString(node, ['connectionId', 'connection_id', 'id', 'datasourceId', 'datasource_id']),
    name: firstString(node, ['name', 'connectionName', 'connection_name', 'title']) || '未命名数据连接',
    description: firstString(node, ['description', 'desc', 'remark']),
    engineCode: firstString(node, ['engineCode', 'engine_code', 'datasourceType', 'datasource_type', 'engine', 'type']),
    authType: firstString(node, ['authType', 'auth_type']),
    params: maskedParams,
    hasPassword,
    createdAt: firstString(node, ['createdAt', 'createTime', 'gmtCreate', 'ctime']),
    updatedAt: firstString(node, ['updatedAt', 'updateTime', 'gmtModified', 'mtime']),
  };
}

export function normalizeConnectionList(raw: unknown): ListResult<DataConnection> {
  const result = extractList(raw, ['connections', 'connectionList', 'connection_list', 'datasources', 'datasourceList']);
  return {
    ...result,
    items: result.items
      .map(normalizeConnection)
      .filter((connection) => connection.connectionId !== ''),
  };
}

function normalizeFieldType(value: unknown): EngineField['type'] {
  const type = asString(value).toUpperCase();
  if (['INT', 'INTEGER', 'NUMBER', 'NUMERIC', 'LONG'].includes(type)) return 'INT';
  if (['BOOL', 'BOOLEAN', 'SWITCH'].includes(type)) return 'BOOL';
  if (['PASSWORD', 'SECRET'].includes(type)) return 'PASSWORD';
  if (['TEXTAREA', 'TEXT', 'MULTILINE'].includes(type)) return 'TEXTAREA';
  if (['ENUM', 'SELECT', 'OPTION'].includes(type)) return 'ENUM';
  return 'STRING';
}

function normalizeOptions(field: Record<string, unknown>): EngineFieldOption[] {
  const rawOptions = Array.isArray(field.optionItems)
    ? field.optionItems
    : Array.isArray(field.options)
      ? field.options
      : [];
  const out: EngineFieldOption[] = [];
  for (const entry of rawOptions) {
    if (entry !== null && typeof entry === 'object') {
      const item = asRecord(entry);
      const value = firstString(item, ['value', 'key', 'id', 'name']);
      if (!value) continue;
      out.push({ value, label: firstString(item, ['label', 'title', 'name']) || value });
    } else {
      const value = asString(entry);
      if (value) out.push({ value, label: value });
    }
  }
  return out;
}

export function normalizeEngineField(raw: unknown, fallbackKey = ''): EngineField {
  const field = asRecord(raw);
  const key = firstString(field, ['key', 'name', 'field', 'fieldName', 'code', 'id']) || fallbackKey;
  const label = firstString(field, ['label', 'title', 'displayName', 'desc']) || key;
  const validationRaw = asRecord(field.validation);
  const maxLength = firstNumber(validationRaw, ['maxLength', 'max_length']);
  const min = firstNumber(validationRaw, ['min', 'minValue', 'minimum']);
  const max = firstNumber(validationRaw, ['max', 'maxValue', 'maximum']);
  const pattern = firstString(validationRaw, ['pattern', 'regex', 'regexp']);
  const validation = {
    ...(maxLength !== undefined ? { maxLength } : {}),
    ...(min !== undefined ? { min } : {}),
    ...(max !== undefined ? { max } : {}),
    ...(pattern !== '' ? { pattern } : {}),
  };
  return {
    key,
    label,
    type: normalizeFieldType(field.type ?? field.valueType ?? field.dataType),
    required: firstBoolean(field, ['required', 'isRequired', 'must']) ?? false,
    defaultValue: field.defaultValue ?? field.default ?? null,
    options: normalizeOptions(field),
    placeholder: firstString(field, ['placeholder', 'hint']),
    tips: firstString(field, ['tips', 'tip', 'description', 'help', 'remark']),
    advanced: firstBoolean(field, ['advanced', 'isAdvanced']) ?? false,
    secret: firstBoolean(field, ['secret', 'isSecret', 'password']) ?? false,
    ...(Object.keys(validation).length > 0 ? { validation } : {}),
  };
}

function fieldsFrom(raw: unknown): EngineField[] {
  if (Array.isArray(raw)) {
    return raw.map((entry, index) => normalizeEngineField(entry, String(index))).filter((field) => field.key !== '');
  }
  if (raw !== null && typeof raw === 'object') {
    return Object.entries(asRecord(raw)).map(([key, entry]) => normalizeEngineField(entry, key))
      .filter((field) => field.key !== '');
  }
  return [];
}

export function normalizeEngine(raw: unknown): ConnectionEngine {
  const node = pickContainer(
    raw,
    ['engineCode', 'engine_code', 'code', 'displayName', 'name'],
    ['engine', 'connectionEngine'],
  );
  const code = firstString(node, ['engineCode', 'engine_code', 'code', 'engine', 'type', 'id'])
    || firstString(node, ['name', 'displayName']);
  const auth = asArray(node.auth).map((entry) => {
    const group = asRecord(entry);
    return {
      type: firstString(group, ['type', 'authType', 'code', 'value']),
      label: firstString(group, ['label', 'name', 'title']) || firstString(group, ['type', 'authType', 'code']),
      tips: firstString(group, ['tips', 'tip', 'description', 'help']),
      fields: fieldsFrom(group.fields ?? group.params ?? group.formFields),
    };
  }).filter((group) => group.type !== '');
  const authTypes = asArray(node.authTypes).map(asString).filter(Boolean);
  for (const group of auth) {
    if (!authTypes.includes(group.type)) authTypes.push(group.type);
  }
  const fields = fieldsFrom(node.fields ?? node.params ?? node.formFields ?? node.configFields ?? node.fieldList);
  const defaultPort = firstNumber(node, ['defaultPort', 'default_port', 'port']);
  return {
    code,
    name: firstString(node, ['displayName', 'name', 'label', 'title']) || code || '未知引擎',
    category: firstString(node, ['category', 'group', 'engineType']),
    authTypes,
    auth,
    fields,
    ...(defaultPort !== undefined ? { defaultPort } : {}),
    raw: node,
  };
}

export function normalizeEngines(raw: unknown): ConnectionEngine[] {
  const result = extractList(raw, ['engines', 'engineList', 'engine_list', 'connectionEngines', 'connection_engines']);
  let entries = result.items;
  if (entries.length === 0) {
    const root = asRecord(asRecord(raw).data !== undefined ? asRecord(raw).data : raw);
    const values = Object.values(root);
    if (values.length > 0 && values.every((value) => value !== null && typeof value === 'object' && !Array.isArray(value))) {
      entries = Object.entries(root).map(([code, value]) => ({ code, ...asRecord(value) }));
    }
  }
  return entries.map(normalizeEngine).filter((engine) => engine.code !== '');
}

function normalizePath(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(asString).filter(Boolean);
  const text = asString(value);
  if (!text) return [];
  return text.includes('/') ? text.split('/').map((part) => part.trim()).filter(Boolean) : [text];
}

export function normalizeDatabase(raw: unknown): DatabaseNode {
  const node = asRecord(raw);
  const name = firstString(node, ['name', 'dbName', 'databaseName', 'database', 'schema', 'label', 'title', 'key']);
  const path = normalizePath(node.path ?? node.parentPath ?? node.fullPath);
  const resolvedPath = path.length > 0 ? path : (name ? [name] : []);
  const key = firstString(node, ['key', 'id', 'nodeId', 'path']) || resolvedPath.join('/') || name;
  return {
    key,
    name: name || resolvedPath[resolvedPath.length - 1] || '未命名数据库',
    path: resolvedPath,
    type: firstString(node, ['nodeType', 'type', 'databaseType', 'objectType']),
    comment: firstString(node, ['comment', 'description', 'remark']),
    raw: node,
  };
}

export function normalizeDatabaseList(raw: unknown): ListResult<DatabaseNode> {
  const result = extractList(raw, ['databases', 'databaseList', 'database_list', 'schemas', 'children']);
  return {
    ...result,
    items: result.items.map(normalizeDatabase).filter((node) => node.name !== ''),
  };
}

export function normalizeTable(raw: unknown): TableNode {
  const node = asRecord(raw);
  const tableName = firstString(node, ['tableName', 'table_name', 'name', 'table', 'label', 'title', 'id', 'key']);
  const path = normalizePath(node.path ?? node.parentPath ?? node.fullPath);
  const key = firstString(node, ['key', 'id', 'tableId', 'fullTableName', 'tableFullName'])
    || [...path, tableName].filter(Boolean).join('/');
  return {
    key,
    name: firstString(node, ['name', 'tableName', 'table_name', 'label', 'title']) || tableName || '未命名表',
    tableName: tableName || '未命名表',
    path,
    type: firstString(node, ['tableType', 'type', 'nodeType', 'objectType']),
    comment: firstString(node, ['comment', 'description', 'remark', 'tableComment']),
    fields: asArray(node.fields ?? node.columns ?? node.columnList ?? node.column_list ?? node.columnInfo)
      .map(normalizeKnowledgeField)
      .filter((field) => field.name !== '未命名字段' || field.type !== '' || field.description !== ''),
    raw: node,
  };
}

export function normalizeTableList(raw: unknown): ListResult<TableNode> {
  const result = extractList(raw, ['tables', 'tableList', 'table_list', 'views', 'children']);
  return {
    ...result,
    items: result.items.map(normalizeTable).filter((node) => node.tableName !== ''),
  };
}

export function normalizeVerifyResult(raw: unknown): VerifyResult {
  const outer = asRecord(raw);
  const data = outer.data !== undefined ? outer.data : raw;
  if (typeof data === 'boolean') return { ok: data, message: '', raw: data };
  const node = asRecord(data);
  let ok = firstBoolean(node, ['ok', 'success', 'passed', 'connected', 'valid', 'available']);
  if (ok === undefined) {
    const status = firstString(node, ['status', 'state', 'result']);
    if (/^(ok|success|succeeded|connected|passed|true|valid)$/i.test(status)) ok = true;
    else if (/fail|error|invalid|disconnect|denied|timeout/i.test(status)) ok = false;
  }
  if (ok === undefined) {
    const error = firstString(node, ['errorMsg', 'error_msg', 'error']);
    ok = error === '';
  }
  const latency = firstNumber(node, ['latencyMs', 'latency_ms', 'costMs', 'cost_ms', 'durationMs', 'duration', 'elapsedMs']);
  return {
    ok,
    message: firstString(node, ['message', 'msg', 'errorMsg', 'error_msg', 'error', 'detail']),
    ...(latency !== undefined ? { latencyMs: latency } : {}),
    raw: data,
  };
}

export function normalizeDatasourceRegisterResult(raw: unknown): DatasourceRegisterResult {
  const outer = asRecord(raw);
  const data = outer.data !== undefined ? outer.data : raw;
  const node = asRecord(data);
  const successList = asArray(node.success_list ?? node.successList).map((entry) => {
    const item = asRecord(entry);
    return {
      tableId: firstString(item, ['tableId', 'table_id']),
      itemId: firstString(item, ['itemId', 'item_id']),
    };
  }).filter((item) => item.tableId !== '' || item.itemId !== '');
  const failList = asArray(node.fail_list ?? node.failList).map((entry) => {
    const item = asRecord(entry);
    return {
      tableId: firstString(item, ['tableId', 'table_id']),
      errorMsg: firstString(item, ['errorMsg', 'error_msg', 'message', 'error']),
    };
  }).filter((item) => item.tableId !== '' || item.errorMsg !== '');
  const successCount = firstNumber(node, ['success_count', 'successCount']) ?? successList.length;
  const failCount = firstNumber(node, ['fail_count', 'failCount']) ?? failList.length;
  return { successList, failList, successCount, failCount };
}

/** connectionId 在文档里是 int，归一化层统一保存为 string，这里在调用前转回数字。 */
export function connectionIdParam(value: unknown): number | string {
  const id = asString(value);
  if (/^-?\d+$/.test(id)) {
    const number = Number(id);
    if (Number.isSafeInteger(number)) return number;
  }
  return id;
}

export function positiveInt(value: unknown, fallback: number, max = 500): number {
  const number = typeof value === 'number' ? value : Number(asString(value));
  if (!Number.isFinite(number)) return fallback;
  const rounded = Math.trunc(number);
  if (rounded < 1) return fallback;
  return Math.min(rounded, max);
}

export function cleanRepoType(value: unknown): RepoType {
  const type = asString(value).toLowerCase();
  return (REPO_TYPES as readonly string[]).includes(type) ? type as RepoType : 'all';
}

/** 数据广场语义库使用 market- 前缀，只支持查看，不支持编辑/删除。 */
export function isDataPlazaRepoId(repoId: unknown): boolean {
  return /^market-/i.test(asString(repoId));
}
