import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSkillsApiHandler, SKILLS_API_PREFIX } from '../src/skills-api.ts';

const dir = await mkdtemp(join(tmpdir(), 'dsh-ai-visual-data-report-api-'));
const tokenFile = join(dir, 'token');
const config = {
  apiUrl: 'https://example.test/skills',
  tokenFile,
  requestTimeoutMs: 1000,
};
const handle = createSkillsApiHandler(config);

after(async () => { await rm(dir, { recursive: true, force: true }); });

let requestLog = [];
let formLog = [];
let responseData = {};
const originalFetch = globalThis.fetch;
globalThis.fetch = async (_url, init) => {
  if (init?.body instanceof FormData) {
    formLog.push(init.body);
    requestLog.push({ formData: true });
  } else {
    const body = init?.body ? JSON.parse(init.body) : undefined;
    requestLog.push(body);
  }
  return new Response(JSON.stringify({ code: 0, message: 'success', data: responseData }), {
    status: 200,
    headers: { 'content-type': 'application/json', trace_id: 'trace-api-1' },
  });
};
after(() => { globalThis.fetch = originalFetch; });

function request(path, { method = 'GET', body, headers = {} } = {}) {
  const hasBody = body !== undefined;
  return new Request(`http://127.0.0.1:63164${SKILLS_API_PREFIX}${path}`, {
    method,
    headers: {
      ...(hasBody ? { 'content-type': 'application/json' } : {}),
      ...headers,
    },
    body: hasBody ? JSON.stringify(body) : undefined,
  });
}

async function json(response) {
  return response.json();
}

async function withToken() {
  await writeFile(tokenFile, 'domery_sk_test_token');
}

test('无 token 时返回 401 NO_TOKEN，且不会调用Axirow', async () => {
  await rm(tokenFile, { force: true });
  requestLog = [];
  const response = await handle(request('/repos'));
  assert.equal(response.status, 401);
  const body = await json(response);
  assert.equal(body.error.code, 'NO_TOKEN');
  assert.equal(body.error.message, '请点击下方按钮登录');
  assert.equal(requestLog.length, 0);
});

test('语义库 CRUD：action、参数白名单与分页转换', async () => {
  await withToken();
  requestLog = [];
  responseData = { total: 2, list: [{ repoId: 'r-1', name: 'A' }] };

  let response = await handle(request('/repos?repoType=user&pageNo=2&pageSize=20'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[0], {
    action: 'semantic_repo_list',
    params: { repoType: 'user', pageNo: 2, pageSize: 20 },
  });
  assert.equal((await json(response)).data.total, 2);

  responseData = { repoId: 'r-new' };
  response = await handle(request('/repos', { method: 'POST', body: { name: '销售语义库', desc: '销售口径' } }));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[1], {
    action: 'semantic_repo_create',
    params: { name: '销售语义库', desc: '销售口径' },
  });

  responseData = { repoId: 'r-new', name: '销售语义库V2', desc: '' };
  response = await handle(request('/repo', {
    method: 'PATCH',
    body: { repoId: 'r-new', name: '销售语义库V2', desc: '' },
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[2], {
    action: 'semantic_repo_update',
    params: { repoId: 'r-new', name: '销售语义库V2', desc: '' },
  });

  responseData = { repoId: 'r-new' };
  response = await handle(request('/repo?repoId=r-new', { method: 'DELETE' }));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[3], {
    action: 'semantic_repo_delete',
    params: { repoId: 'r-new' },
  });

  responseData = { repoId: 'r-new', name: '详情库' };
  response = await handle(request('/repo?repoId=r-new'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[4], {
    action: 'semantic_repo_detail',
    params: { repoId: 'r-new' },
  });
});

test('聊天框语义库列表只取基础列表，不传 need_item_detail', async () => {
  await withToken();
  requestLog = [];
  responseData = { list: [{ repoId: 'r-1', name: 'A' }] };
  const response = await handle(request('/repos?repoType=all&pageNo=1&pageSize=500'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog, [{
    action: 'semantic_repo_list',
    params: { repoType: 'user', pageNo: 1, pageSize: 500 },
  }, {
    action: 'semantic_repo_list',
    params: { repoType: 'install', pageNo: 1, pageSize: 500 },
  }]);
  assert.equal('need_item_detail' in requestLog[0].params, false);
  assert.equal('need_item_detail' in requestLog[1].params, false);
});

test('语义库参数校验：空名称、空 patch、缺少 repoId', async () => {
  await withToken();
  requestLog = [];
  let response = await handle(request('/repos', { method: 'POST', body: { name: '   ' } }));
  assert.equal(response.status, 400);
  assert.equal((await json(response)).error.code, 'INVALID_INPUT');

  response = await handle(request('/repo', { method: 'PATCH', body: { repoId: 'r-1' } }));
  assert.equal(response.status, 400);
  assert.equal((await json(response)).error.code, 'INVALID_INPUT');

  response = await handle(request('/repo', { method: 'DELETE' }));
  assert.equal(response.status, 400);

  response = await handle(request('/repo', { method: 'GET' }));
  assert.equal(response.status, 400);
  assert.equal(requestLog.length, 0, '校验失败时不应调用Axirow');
});

test('数据广场语义库：更新与删除直接拒绝，不调用Axirow', async () => {
  await withToken();
  requestLog = [];
  const marketId = 'market-384b5ed5-f335-c9ce-379f-f2eb4669a191';
  let response = await handle(request('/repo', {
    method: 'PATCH',
    body: { repoId: marketId, name: '不能改' },
  }));
  assert.equal(response.status, 403);
  assert.equal((await json(response)).error.code, 'READ_ONLY');
  response = await handle(request(`/repo?repoId=${encodeURIComponent(marketId)}`, { method: 'DELETE' }));
  assert.equal(response.status, 403);
  assert.equal((await json(response)).error.code, 'READ_ONLY');
  assert.equal(requestLog.length, 0);
});

test('数据连接 CRUD：connectionId 按 int 传递，创建自动补 requestId', async () => {
  await withToken();
  requestLog = [];
  responseData = { engines: [{ code: 'MYSQL', displayName: 'MySQL' }] };
  let response = await handle(request('/connection-engines'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[0], { action: 'data_connection_engines', params: {} });

  responseData = { list: [{ connectionId: 1001, name: '销售库' }] };
  response = await handle(request('/connections?keyword=%E9%94%80%E5%94%AE'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[1], { action: 'data_connection_list', params: { keyword: '销售' } });

  responseData = {
    connectionId: 1002,
    params: { host: '10.0.0.1', password: 'server-secret' },
    hasPassword: true,
  };
  response = await handle(request('/connections', {
    method: 'POST',
    body: {
      name: '销售库MySQL',
      description: '生产只读',
      engineCode: 'MYSQL',
      authType: 'PASSWORD',
      params: { host: '10.0.0.1', port: 3306, username: 'readonly', password: 'secret' },
    },
  }));
  assert.equal(response.status, 200);
  const createResponseBody = await json(response);
  assert.equal(JSON.stringify(createResponseBody).includes('server-secret'), false);
  assert.equal(createResponseBody.data.hasPassword, true);
  const createCall = requestLog[2];
  assert.equal(createCall.action, 'data_connection_create');
  assert.deepEqual(createCall.params.params, {
    host: '10.0.0.1',
    port: 3306,
    username: 'readonly',
    password: 'secret',
  });
  assert.match(createCall.params.requestId, /^visual-report-/);

  responseData = { connectionId: 1002, name: '销售库MySQL-新' };
  response = await handle(request('/connection', {
    method: 'PATCH',
    body: { connectionId: '1002', name: '销售库MySQL-新', confirm: true },
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[3], {
    action: 'data_connection_update',
    params: { connectionId: 1002, name: '销售库MySQL-新', confirm: true },
  });

  responseData = { connectionId: 1002 };
  response = await handle(request('/connection?connectionId=1002'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[4], {
    action: 'data_connection_detail',
    params: { connectionId: 1002 },
  });

  response = await handle(request('/connection?connectionId=1002', { method: 'DELETE' }));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[5], {
    action: 'data_connection_delete',
    params: { connectionId: 1002 },
  });
});

test('数据连接校验与连通性测试：已保存 / 未保存连接', async () => {
  await withToken();
  requestLog = [];
  responseData = { success: true };

  let response = await handle(request('/connections', { method: 'POST', body: { name: '缺引擎' } }));
  assert.equal(response.status, 400);

  response = await handle(request('/connection', { method: 'PATCH', body: { connectionId: '1' } }));
  assert.equal(response.status, 400);
  assert.equal(requestLog.length, 0);

  response = await handle(request('/connection-verify', {
    method: 'POST',
    body: { connectionId: '1001' },
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[0], {
    action: 'data_connection_verify',
    params: { connectionId: 1001 },
  });

  response = await handle(request('/connection-verify', {
    method: 'POST',
    body: {
      name: '临时',
      engineCode: 'MYSQL',
      authType: 'PASSWORD',
      params: { host: '10.0.0.1', port: 3306 },
    },
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[1], {
    action: 'data_connection_verify',
    params: {
      name: '临时',
      engineCode: 'MYSQL',
      authType: 'PASSWORD',
      params: { host: '10.0.0.1', port: 3306 },
    },
  });

  response = await handle(request('/connection-verify', { method: 'POST', body: { name: '缺引擎' } }));
  assert.equal(response.status, 400);
});

test('数据项只读列表：数据库与表，parentPath 以字符串数组传给 action', async () => {
  await withToken();
  requestLog = [];
  responseData = { total: 1, list: [{ name: 'sales_db', path: ['sales_db'] }] };
  let response = await handle(request('/databases?connectionId=1001&keyword=sales&pageNo=2&pageSize=50'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[0], {
    action: 'data_database_list',
    params: { connectionId: 1001, keyword: 'sales', pageNo: 2, pageSize: 50 },
  });

  responseData = { total: 1, list: [{ tableName: 'orders' }] };
  response = await handle(request(
    `/tables?connectionId=1001&parentPath=${encodeURIComponent(JSON.stringify(['sales_db', 'dw']))}&keyword=order&pageNo=1&pageSize=50`,
  ));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[1], {
    action: 'data_table_list',
    params: {
      connectionId: 1001,
      parentPath: ['sales_db', 'dw'],
      keyword: 'order',
      pageNo: 1,
      pageSize: 50,
    },
  });

  response = await handle(request('/tables?connectionId=1001&parentPath=%5Bbroken'));
  assert.equal(response.status, 400);
  response = await handle(request('/databases'));
  assert.equal(response.status, 400);
});

test('知识项接口：复用只读 repo_list 返回按语义库分组的 items', async () => {
  await withToken();
  requestLog = [];
  responseData = {
    user: [{ repo_id: 'r-1', name: '销售库', items: [{ item_id: 'i-1', name: '订单表' }] }],
    market: [],
  };
  const response = await handle(request('/knowledge-items'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[0], { action: 'repo_list', params: { need_item_detail: true } });
  const body = await json(response);
  assert.equal(body.data.user[0].items[0].item_id, 'i-1');
});

test('知识项创建：从数据连接注册表映射 datasource_register', async () => {
  await withToken();
  requestLog = [];
  responseData = {
    success_list: [{ tableId: 'orders', itemId: 'i-1' }],
    fail_list: [],
    success_count: 1,
    fail_count: 0,
  };
  let response = await handle(request('/knowledge-item-register', {
    method: 'POST',
    body: {
      repoId: 'r-1',
      connectionId: '1001',
      tables: [{ tableId: 'orders' }, { tableId: 'users', description: '用户表' }],
    },
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[0], {
    action: 'datasource_register',
    params: {
      repoId: 'r-1',
      datasourceConnectionId: 1001,
      tables: [{ tableId: 'orders' }, { tableId: 'users', description: '用户表' }],
    },
  });
  assert.equal((await json(response)).data.success_count, 1);

  const blocked = await handle(request('/knowledge-item-register', {
    method: 'POST',
    body: {
      repoId: 'market-3e99134e-0abb-4da7-94fc-5d44a82dd19d',
      connectionId: '1001',
      tables: [{ tableId: 'orders' }],
    },
  }));
  assert.equal(blocked.status, 403);
  assert.equal((await json(blocked)).error.code, 'READ_ONLY');
  assert.equal(requestLog.length, 1, '数据广场不应调用 datasource_register');

  response = await handle(request('/knowledge-item-register', {
    method: 'POST',
    body: { repoId: 'r-1', connectionId: '1001', tables: [] },
  }));
  assert.equal(response.status, 400);
});

test('知识项创建：multipart 文件上传到 file_upload，校验类型与大小', async () => {
  await withToken();
  requestLog = [];
  formLog = [];
  responseData = { itemId: 'i-new', repoId: 'r-1', name: 'notes' };

  const createForm = (file, fields = {}) => {
    const form = new FormData();
    if (file) form.append('file', file, file.name);
    for (const [key, value] of Object.entries(fields)) form.append(key, value);
    return new Request(`http://127.0.0.1:63164${SKILLS_API_PREFIX}/knowledge-item-upload`, {
      method: 'POST',
      body: form,
    });
  };

  const goodFile = new File(['# title\nhello'], 'notes.md', { type: 'text/markdown' });
  let response = await handle(createForm(goodFile, {
    repoId: 'r-1', name: '笔记', description: '测试',
  }));
  assert.equal(response.status, 200);
  assert.equal(formLog.length, 1);
  assert.equal(formLog[0].get('repoId'), 'r-1');
  assert.equal(formLog[0].get('name'), '笔记');
  assert.equal(formLog[0].get('description'), '测试');
  assert.equal(formLog[0].get('file').name, 'notes.md');
  assert.equal((await json(response)).data.itemId, 'i-new');

  const blocked = await handle(createForm(goodFile, {
    repoId: 'market-3e99134e-0abb-4da7-94fc-5d44a82dd19d',
  }));
  assert.equal(blocked.status, 403);
  assert.equal((await json(blocked)).error.code, 'READ_ONLY');
  assert.equal(formLog.length, 1, '数据广场不应调用 file_upload');

  response = await handle(createForm(new File(['x'], 'evil.exe'), { repoId: 'r-1' }));
  assert.equal(response.status, 400);
  assert.equal((await json(response)).error.code, 'UNSUPPORTED_FILE_TYPE');

  response = await handle(createForm(undefined, { repoId: 'r-1' }));
  assert.equal(response.status, 400);
  assert.equal((await json(response)).error.code, 'INVALID_INPUT');
});

test('错误映射、跨站拒绝与路由方法限制', async () => {
  await withToken();
  requestLog = [];

  const previousFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    code: 40001,
    message: 'token expired',
    traceId: 'trace-auth',
  }), { status: 200, headers: { 'content-type': 'application/json' } });
  try {
    let response = await handle(request('/repos'));
    assert.equal(response.status, 401);
    const body = await json(response);
    assert.equal(body.error.code, 'DOMERY_AUTH');
    assert.equal(body.error.traceId, 'trace-auth');
  } finally {
    globalThis.fetch = previousFetch;
  }

  const crossOrigin = await handle(request('/repos', {
    method: 'POST',
    body: { name: '跨站' },
    headers: { origin: 'https://evil.test' },
  }));
  assert.equal(crossOrigin.status, 403);

  const wrongType = await handle(new Request('http://127.0.0.1:63164/api/ai-visual-data-report/skills/repos', {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: '{}',
  }));
  assert.equal(wrongType.status, 415);

  let response = await handle(request('/unknown'));
  assert.equal(response.status, 404);
  response = await handle(request('/connection-engines', { method: 'POST' }));
  assert.equal(response.status, 405);
});

test('推荐问题接口：repo_recommend_queries 参数透传与校验', async () => {
  await withToken();
  requestLog = [];
  responseData = {
    pageNum: 1,
    pageSize: 20,
    total: 1,
    list: [{ id: 10001, repoId: 'repo-1', name: '这个知识库包含哪些核心指标？' }],
  };

  let response = await handle(request('/recommended-queries?repoId=repo-1&pageNo=1&pageSize=20'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[0], {
    action: 'repo_recommend_queries',
    params: { repoIds: ['repo-1'], agentIds: [], pageNo: 1, pageSize: 20 },
  });
  assert.equal((await json(response)).data.total, 1);

  response = await handle(request('/recommended-queries?repoIds=repo-1,repo-2&agentIds=agent-1,agent-2&pageNo=2&pageSize=10'));
  assert.equal(response.status, 200);
  assert.deepEqual(requestLog[1], {
    action: 'repo_recommend_queries',
    params: { repoIds: ['repo-1', 'repo-2'], agentIds: ['agent-1', 'agent-2'], pageNo: 2, pageSize: 10 },
  });

  response = await handle(request('/recommended-queries'));
  assert.equal(response.status, 400);
  response = await handle(request('/recommended-queries?repoId=repo-1', { method: 'POST' }));
  assert.equal(response.status, 405);
});
