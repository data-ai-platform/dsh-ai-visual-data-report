import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  artifactsFileFor,
  artifactTypeFromFileName,
  extractHtmlTitle,
  fallbackArtifactTitle,
  handleDomeryArtifactsApi,
  hasHtmlExtension,
  readStoredArtifacts,
  recordArtifact,
  removeArtifact,
} from '../src/artifacts-store.ts';

const dir = await mkdtemp(join(tmpdir(), 'domery-artifacts-test-'));
const tokenFile = join(dir, 'token');
const file = artifactsFileFor(tokenFile);

test.after(async () => {
  await rm(dir, { recursive: true, force: true });
});

test('artifactsFileFor：记录文件与 token 放在同一个插件目录', () => {
  assert.equal(file, join(dir, 'artifacts.json'));
});

test('extractHtmlTitle / fallbackArtifactTitle / hasHtmlExtension：可读报告名', () => {
  assert.equal(
    extractHtmlTitle('<!doctype html><html><head><title>  2025 美股科技七巨头表现分析 &amp; 展望 </title></head></html>'),
    '2025 美股科技七巨头表现分析 & 展望',
  );
  assert.equal(extractHtmlTitle('<html><body>no title</body></html>'), '');
  assert.equal(extractHtmlTitle('<TITLE data-x="1">Quiet &lt;Report&gt;</TITLE>'), 'Quiet <Report>');
  assert.equal(fallbackArtifactTitle('mag7_2025_performance.html'), 'mag7 2025 performance');
  assert.equal(fallbackArtifactTitle('dir/季度销售报告.pptx'), '季度销售报告');
  assert.equal(fallbackArtifactTitle('report-final.PPTX'), 'report final');
  assert.equal(hasHtmlExtension('report.html'), true);
  assert.equal(hasHtmlExtension('report.HTM?x=1'), true);
  assert.equal(hasHtmlExtension('slides.pptx'), false);
  assert.equal(artifactTypeFromFileName('dir/report.pptx?v=1'), 'ppt');
  assert.equal(artifactTypeFromFileName('legacy-deck.PPT'), 'ppt');
  assert.equal(artifactTypeFromFileName('illustration.png'), 'illustration');
  assert.equal(artifactTypeFromFileName('dir/picture.jpeg'), 'illustration');
  assert.equal(artifactTypeFromFileName('legacy_dashboard.html'), 'html');
});

test('recordArtifact：title / artifactType 落盘，缺失时用文件名兜底；旧记录读取时也补上兜底名', async () => {
  await rm(file, { force: true });
  await recordArtifact(file, {
    conversationId: 'c-title',
    fileName: 'sales_dashboard.html',
    sourcePath: 'sales_dashboard.html',
    platformUrl: 'u',
    artifactType: 'html',
    title: '2025 销售总览',
  });
  const stored = await readStoredArtifacts(file);
  assert.equal(stored[0].title, '2025 销售总览');
  assert.equal(stored[0].artifactType, 'html');

  await recordArtifact(file, {
    conversationId: 'c-notitle',
    fileName: 'deck_2025.pptx',
    sourcePath: 'deck_2025.pptx',
    platformUrl: 'u',
    artifactType: 'ppt',
  });
  const withFallback = await readStoredArtifacts(file);
  assert.equal(withFallback[0].title, 'deck 2025');
  assert.equal(withFallback[0].artifactType, 'ppt');

  await recordArtifact(file, {
    conversationId: 'c-illu',
    fileName: 'illustration.png',
    sourcePath: 'illustration.png',
    platformUrl: 'u',
    artifactType: 'illustration',
  });
  const illu = await readStoredArtifacts(file);
  assert.equal(illu[0].artifactType, 'illustration');
  assert.equal(illu[0].title, 'illustration');

  // 旧版本写入的记录没有 title / artifactType：读取时给出兜底值。
  await writeFile(file, JSON.stringify({
    version: 1,
    artifacts: [{ conversationId: 'c-old', fileName: 'legacy_dashboard.html', sourcePath: 'legacy_dashboard.html', platformUrl: 'u', createdAt: 't' }],
  }), 'utf8');
  const legacy = await readStoredArtifacts(file);
  assert.equal(legacy[0].title, 'legacy dashboard');
  assert.equal(legacy[0].artifactType, 'html');

  // 更早的记录缺少 artifactType 时，按文件名扩展名判断 PPT / 插画 / HTML。
  await writeFile(file, JSON.stringify({
    version: 1,
    artifacts: [
      { conversationId: 'c-old-ppt', fileName: 'legacy_deck.PPTX', sourcePath: 'legacy_deck.PPTX', platformUrl: 'u', createdAt: 't1' },
      { conversationId: 'c-old-illu', fileName: 'legacy_illustration.png', sourcePath: 'legacy_illustration.png', platformUrl: 'u', createdAt: 't2' },
      { conversationId: 'c-invalid-type', fileName: 'drawing.webp', sourcePath: 'drawing.webp', platformUrl: 'u', artifactType: 'unknown', createdAt: 't3' },
    ],
  }), 'utf8');
  const legacyByExtension = await readStoredArtifacts(file);
  assert.deepEqual(legacyByExtension.map((item) => item.artifactType), ['ppt', 'illustration', 'illustration']);
});

test('recordArtifact：去重并移到最前；removeArtifact 按会话 + 文件名移除', async () => {
  await rm(file, { force: true });
  await recordArtifact(file, { conversationId: 'c-1', fileName: 'a.html', sourcePath: 'a.html', platformUrl: 'u', artifactType: 'html', createdAt: 't1' });
  await recordArtifact(file, { conversationId: 'c-2', fileName: 'b.pptx', sourcePath: 'b.pptx', platformUrl: 'u', artifactType: 'ppt', createdAt: 't2' });
  await recordArtifact(file, { conversationId: 'c-1', fileName: 'a.html', sourcePath: 'a-v2.html', platformUrl: 'u', artifactType: 'html', createdAt: 't3' });

  const stored = await readStoredArtifacts(file);
  assert.deepEqual(stored.map((item) => item.fileName), ['a.html', 'b.pptx']);
  assert.equal(stored[0].sourcePath, 'a-v2.html');
  assert.equal(stored[0].createdAt, 't3');
  assert.equal(stored[1].artifactType, 'ppt');

  const left = await removeArtifact(file, 'c-1', 'a.html');
  assert.deepEqual(left.map((item) => item.fileName), ['b.pptx']);

  const raw = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(raw.version, 1);
});

test('handleDomeryArtifactsApi：GET 列表、DELETE 移除、缺参数返回 400', async () => {
  await rm(file, { force: true });
  await recordArtifact(file, { conversationId: 'conv-9', fileName: 'dash.html', sourcePath: 'dash.html', platformUrl: 'u', artifactType: 'html' });

  const list = await handleDomeryArtifactsApi(
    tokenFile,
    new Request('http://127.0.0.1/api/ai-visual-data-report/artifacts'),
    'https://axirow.ai/ai-chat?conversation=',
  );
  assert.equal(list.status, 200);
  const listBody = await list.json();
  assert.equal(listBody.artifacts.length, 1);
  assert.equal(listBody.artifacts[0].fileName, 'dash.html');
  assert.equal(listBody.artifacts[0].platformUrl, 'https://axirow.ai/ai-chat?conversation=conv-9');

  const bad = await handleDomeryArtifactsApi(tokenFile, new Request('http://127.0.0.1/api/ai-visual-data-report/artifacts?conversationId=conv-9', {
    method: 'DELETE',
  }));
  assert.equal(bad.status, 400);

  const removed = await handleDomeryArtifactsApi(tokenFile, new Request(
    'http://127.0.0.1/api/ai-visual-data-report/artifacts?conversationId=conv-9&fileName=dash.html',
    { method: 'DELETE' },
  ));
  assert.equal(removed.status, 200);
  assert.deepEqual((await removed.json()).artifacts, []);
});
