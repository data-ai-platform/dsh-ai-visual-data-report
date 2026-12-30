import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanRepoType,
  connectionIdParam,
  isDataPlazaRepoId,
  normalizeConnection,
  normalizeConnectionList,
  normalizeDatabaseList,
  normalizeDatasourceRegisterResult,
  normalizeEngines,
  normalizeKnowledgeItemsByRepo,
  normalizeRepo,
  normalizeRepoList,
  normalizeRecommendedQuestionList,
  normalizeTableList,
  normalizeVerifyResult,
  positiveInt,
  redactSensitive,
  sanitizeParams,
} from '../src/skills.ts';

test('normalizeRepoList：兼容数组、data.list 与字段别名', () => {
  const fromArray = normalizeRepoList({ code: 0, data: [
    { repo_id: 'r-1', repo_name: '销售库', repo_desc: '用于销售分析', repo_type: 'user' },
    { id: 'r-2', name: '无描述库' },
  ] });
  assert.deepEqual(fromArray.items.map((repo) => [repo.repoId, repo.name, repo.description]), [
    ['r-1', '销售库', '用于销售分析'],
    ['r-2', '无描述库', ''],
  ]);

  const fromList = normalizeRepoList({
    code: 0,
    data: {
      total: 30,
      pageNo: 1,
      pageSize: 20,
      list: [
        { repoId: 'r-3', name: '库存库', description: '库存' },
        { name: '没有 id 的脏数据' },
      ],
    },
  });
  assert.equal(fromList.total, 30);
  assert.equal(fromList.pageNo, 1);
  assert.equal(fromList.pageSize, 20);
  assert.ok(fromList.hasMore);
  assert.deepEqual(fromList.items.map((repo) => repo.repoId), ['r-3']);
});

test('normalizeRepo：详情支持 repo 包装与时间字段', () => {
  const repo = normalizeRepo({
    code: 0,
    data: { repo: { repoId: 'r-9', name: '经营分析', desc: '口径库', repoType: 'user', ownerName: 'alice', updateTime: '2026-12-23 10:00:00' } },
  });
  assert.equal(repo.repoId, 'r-9');
  assert.equal(repo.name, '经营分析');
  assert.equal(repo.owner, 'alice');
  assert.equal(repo.updatedAt, '2026-12-23 10:00:00');
});

test('normalizeRecommendedQuestionList：兼容 data.list 与字段别名', () => {
  const result = normalizeRecommendedQuestionList({
    code: 0,
    data: {
      pageNum: 1,
      pageSize: 20,
      total: 2,
      list: [
        {
          id: 10001,
          repoId: 'repo-1',
          name: '这个知识库包含哪些核心指标？',
          description: '推荐问题描述',
          userId: 'u-1',
          userName: '张三',
          createdAt: '2026-12-29T10:00:00',
          updatedAt: '2026-12-29T10:00:00',
        },
        { question_id: 'q-2', repo_id: 'repo-1', question: '别名问题', desc: '别名描述' },
        { repoId: 'repo-1', description: '缺少问题文本的脏数据' },
      ],
    },
  });
  assert.equal(result.pageNo, 1);
  assert.equal(result.pageSize, 20);
  assert.equal(result.total, 2);
  assert.deepEqual(result.items.map((item) => [item.id, item.name, item.description]), [
    ['10001', '这个知识库包含哪些核心指标？', '推荐问题描述'],
    ['q-2', '别名问题', '别名描述'],
  ]);
  assert.equal(result.items[0].userName, '张三');
});

test('normalizeRepo：repoType 归一化为小写，并按分组/市场来源区分已安装库', () => {
  assert.equal(normalizeRepo({ repoId: 'r-1', name: '自建库', repo_type: 'USER' }).repoType, 'user');
  assert.equal(normalizeRepo({ repoId: 'r-2', name: '安装库', repo_type: 'user', market_repo_id: 'market-1' }).repoType, 'install');
  assert.equal(normalizeRepo({
    repoId: 'r-2', name: '安装库', repo_type: 'user', market_repo_id: 'market-1', repoGroup: 'install',
  }).repoType, 'install');
  assert.equal(normalizeRepo({
    repoId: 'r-3', name: '数据广场库', repo_type: 'user', repoGroup: 'install',
  }).repoType, 'install');
});

test('normalizeConnection / sanitizeParams：剔除密钥并标记 hasPassword', () => {
  assert.deepEqual(
    sanitizeParams({
      host: '10.0.0.1',
      port: 3306,
      username: 'readonly',
      password: 'p@ss',
      nested: { secret: 's', ok: 1 },
      list: [{ token: 't', name: 'n' }],
    }),
    {
      host: '10.0.0.1',
      port: 3306,
      username: 'readonly',
      nested: { ok: 1 },
      list: [{ name: 'n' }],
    },
  );

  const connection = normalizeConnection({
    data: {
      connectionId: 1001,
      name: '销售库',
      description: '生产只读',
      engineCode: 'MYSQL',
      authType: 'PASSWORD',
      params: { host: '10.0.0.1', port: 3306, username: 'readonly', password: 'p@ss' },
    },
  });
  assert.equal(connection.connectionId, '1001');
  assert.equal(connection.engineCode, 'MYSQL');
  assert.equal(connection.hasPassword, true);
  assert.deepEqual(Object.keys(connection.params).sort(), ['host', 'port', 'username']);
  assert.equal(JSON.stringify(connection).includes('p@ss'), false);

  const redacted = redactSensitive({
    name: 'x',
    password: 'plain',
    hasPassword: true,
    passwordSet: true,
    nested: { apiKey: 'k', keep: 'v' },
  });
  assert.deepEqual(redacted, {
    name: 'x',
    hasPassword: true,
    passwordSet: true,
    nested: { keep: 'v' },
  });

  const list = normalizeConnectionList({
    code: 0,
    data: { connections: [{ id: 7, name: '旧字段', datasourceType: 'HIVE', passwordSet: true }] },
  });
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0].connectionId, '7');
  assert.equal(list.items[0].engineCode, 'HIVE');
  assert.equal(list.items[0].hasPassword, true);
});

test('normalizeEngines：支持引擎表单结构、auth 分组与对象映射', () => {
  const engines = normalizeEngines({
    code: 0,
    data: {
      engines: [{
        code: 'MYSQL',
        displayName: 'MySQL',
        category: 'OLTP',
        authTypes: ['PASSWORD'],
        defaultPort: 3306,
        fields: [
          { key: 'host', label: 'Host', type: 'STRING', required: true, defaultValue: null, validation: {
            maxLength: 255, pattern: '^[^\\s:/]+$',
          } },
          { key: 'port', label: 'Port', type: 'INT', defaultValue: '3306' },
          { key: 'ssl', label: 'SSL', type: 'BOOL', defaultValue: 'true' },
        ],
        auth: [{
          type: 'PASSWORD',
          label: '账号密码',
          fields: [
            { key: 'username', label: '用户名', required: true },
            { key: 'password', type: 'PASSWORD', secret: true, required: true },
          ],
        }],
      }],
    },
  });
  assert.equal(engines.length, 1);
  const [mysql] = engines;
  assert.equal(mysql.code, 'MYSQL');
  assert.equal(mysql.name, 'MySQL');
  assert.equal(mysql.defaultPort, 3306);
  assert.deepEqual(mysql.authTypes, ['PASSWORD']);
  assert.equal(mysql.fields.find((field) => field.key === 'port')?.type, 'INT');
  assert.equal(mysql.fields.find((field) => field.key === 'ssl')?.type, 'BOOL');
  assert.deepEqual(mysql.fields.find((field) => field.key === 'host')?.validation, {
    maxLength: 255,
    pattern: '^[^\\s:/]+$',
  });
  assert.equal(mysql.auth[0].label, '账号密码');
  assert.equal(mysql.auth[0].fields.find((field) => field.key === 'password')?.secret, true);

  const mapped = normalizeEngines({
    data: {
      HIVE: { name: 'Hive', fields: [{ key: 'host' }] },
      PRESTO: { displayName: 'Presto' },
    },
  });
  assert.deepEqual(mapped.map((engine) => engine.code).sort(), ['HIVE', 'PRESTO']);
});

test('normalizeDatabaseList / normalizeTableList：path 与分页字段', () => {
  const dbs = normalizeDatabaseList({
    code: 0,
    data: { total: 2, list: [
      { name: 'sales_db', path: ['sales_db'], nodeType: 'DATABASE', comment: '销售库' },
      { schema: 'dw', path: ['sales_db', 'dw'], type: 'SCHEMA' },
    ] },
  });
  assert.equal(dbs.items.length, 2);
  assert.deepEqual(dbs.items[0].path, ['sales_db']);
  assert.deepEqual(dbs.items[1].path, ['sales_db', 'dw']);
  assert.equal(dbs.items[1].name, 'dw');
  assert.equal(dbs.total, 2);

  const tables = normalizeTableList({
    code: 0,
    data: { list: [
      { tableName: 'orders', tableType: 'TABLE', tableComment: '订单表', path: ['sales_db'], fields: [
        { colName: 'order_id', colType: 'BIGINT', comment: '订单 ID' },
      ] },
      { name: 'order_view', type: 'VIEW', id: 'v-1' },
    ] },
  });
  assert.deepEqual(tables.items.map((table) => table.tableName), ['orders', 'order_view']);
  assert.equal(tables.items[0].comment, '订单表');
  assert.deepEqual(tables.items[0].path, ['sales_db']);
  assert.deepEqual(tables.items[0].fields, [
    { name: 'order_id', type: 'BIGINT', description: '订单 ID' },
  ]);
  assert.deepEqual(tables.items[1].fields, []);
  assert.equal(tables.items[1].key, 'v-1');
});

test('normalizeVerifyResult：读取 ok/success/message/latency 与错误', () => {
  assert.equal(normalizeVerifyResult({ code: 0, data: { success: true, message: 'ok', costMs: 12 } }).ok, true);
  assert.equal(normalizeVerifyResult({ data: { ok: false, errorMsg: '密码错误' } }).ok, false);
  assert.match(normalizeVerifyResult({ data: { ok: false, errorMsg: '密码错误' } }).message, /密码错误/);
  assert.equal(normalizeVerifyResult({ data: { status: 'SUCCESS' } }).ok, true);
  assert.equal(normalizeVerifyResult({ data: { status: 'FAILED', message: 'timeout' } }).ok, false);
  assert.equal(normalizeVerifyResult({ data: true }).ok, true);
  assert.equal(normalizeVerifyResult({ data: {} }).ok, true);
});

test('normalizeKnowledgeItemsByRepo：按语义库聚合 repo_list 的知识项并去重', () => {
  const result = normalizeKnowledgeItemsByRepo({
    code: 0,
    data: {
      user: [
        { repo_id: 'r-1', name: '销售语义库', items: [
          { item_id: 'i-1', name: '订单表', description: '订单明细', fields: [
            { name: 'order_id', type: 'BIGINT', comment: '订单 ID' },
          ] },
          { item_id: 'i-2', item_name: '客户表' },
        ] },
        { repo_id: 'r-empty', name: '空库', items: [] },
      ],
      market: [
        { repo_id: 'market-1', name: '美股数据', items: [
          { item_id: 'market-i-1', name: 'EOD 行情', description: '日线' },
        ] },
        { repo_id: 'r-1', name: '重复库', items: [
          { item_id: 'i-1', name: '订单表', description: '订单明细' },
        ] },
      ],
    },
  });
  assert.deepEqual(Object.keys(result).sort(), ['market-1', 'r-1', 'r-empty']);
  assert.deepEqual(result['r-1'].map((item) => item.itemId), ['i-1', 'i-2']);
  assert.equal(result['r-1'][0].description, '订单明细');
  assert.deepEqual(result['r-1'][0].fields, [
    { name: 'order_id', type: 'BIGINT', description: '订单 ID' },
  ]);
  assert.equal(result['r-1'][1].name, '客户表');
  assert.equal(result['market-1'][0].name, 'EOD 行情');
  assert.deepEqual(result['r-empty'], []);
});

test('normalizeDatasourceRegisterResult：读取成功/失败列表与计数', () => {
  const result = normalizeDatasourceRegisterResult({
    code: 0,
    data: {
      success_list: [{ tableId: 'orders', itemId: 'i-1' }],
      fail_list: [{ tableId: 'users', errorMsg: '表不存在' }],
      success_count: 1,
      fail_count: 1,
    },
  });
  assert.deepEqual(result.successList, [{ tableId: 'orders', itemId: 'i-1' }]);
  assert.deepEqual(result.failList, [{ tableId: 'users', errorMsg: '表不存在' }]);
  assert.equal(result.successCount, 1);
  assert.equal(result.failCount, 1);

  const fallback = normalizeDatasourceRegisterResult({
    data: { successList: [{ table_id: 'a', item_id: 'i-a' }] },
  });
  assert.equal(fallback.successCount, 1);
  assert.equal(fallback.failCount, 0);
});

test('参数归一化辅助函数', () => {
  assert.equal(connectionIdParam('1001'), 1001);
  assert.equal(connectionIdParam('001'), 1);
  assert.equal(connectionIdParam('conn-1'), 'conn-1');
  assert.equal(connectionIdParam(12), 12);
  assert.equal(positiveInt('20', 100), 20);
  assert.equal(positiveInt('0', 100), 100);
  assert.equal(positiveInt('9999', 100, 500), 500);
  assert.equal(cleanRepoType('USER'), 'user');
  assert.equal(cleanRepoType('install'), 'install');
  assert.equal(cleanRepoType('biz'), 'all');
  assert.equal(cleanRepoType('org'), 'all');
  assert.equal(cleanRepoType('bad'), 'all');
  assert.equal(isDataPlazaRepoId('market-384b5ed5-f335-c9ce-379f-f2eb4669a191'), true);
  assert.equal(isDataPlazaRepoId('3d625a10-44d4-49a7-bdae-e085aa2a26d8'), false);
});
