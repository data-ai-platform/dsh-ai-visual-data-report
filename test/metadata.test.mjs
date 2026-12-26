import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function readJson(path) {
  return JSON.parse(readFileSync(join(root, path), 'utf8'));
}

test('插件介绍：locale meta、详情文档与动图齐全', () => {
  const manifest = readJson('package.json');
  assert.equal(manifest.files.includes('locale'), true);
  assert.equal(manifest.files.includes('docs'), true);
  assert.equal(manifest.exports['./locale/*.json'], './locale/*.json');
  assert.match(manifest.description, /PPT/);
  assert.match(manifest.description, /HTML/);

  for (const [locale, detail] of [['zh', 'docs/DETAIL.zh.md'], ['en', 'docs/DETAIL.md']]) {
    const meta = readJson(`locale/${locale}.json`).meta;
    assert.equal(typeof meta.title, 'string');
    assert.ok(meta.title.length > 0);
    assert.equal(typeof meta.description, 'string');
    assert.ok(meta.description.length > 0);
    assert.equal(meta.detail, detail);
    assert.equal(existsSync(join(root, meta.detail)), true);

    const lines = readFileSync(join(root, meta.detail), 'utf8')
      .split(/\r?\n/u)
      .filter((line) => line.trim() !== '');
    assert.equal(lines.length, 1);
    const match = /^!\[(.+)\]\((.+)\)$/u.exec(lines[0]);
    assert.ok(match, `${meta.detail} 应该只有一行 Markdown 图片`);
    assert.ok(match[1].trim().length > 0);
    assert.equal(match[2], 'preview.gif');
  }

  const gif = readFileSync(join(root, 'docs/preview.gif'));
  assert.equal(gif.subarray(0, 6).toString('ascii'), 'GIF89a');
  assert.equal(gif.readUInt16LE(6), 1280);
  assert.equal(gif.readUInt16LE(8), 720);
  assert.ok(gif.length <= 5 * 1024 * 1024, 'detail image must fit the Host 5 MiB limit');
  assert.equal(existsSync(join(root, 'docs/preview.svg')), false);
});

test('客户端只用 DSH 主题 token，保证深色模式可用', () => {
  const source = readFileSync(join(root, 'src/client/index.tsx'), 'utf8');
  for (const legacy of ['--dsw-alias-fill-l1', '--dsw-alias-fill-l2', '--dsw-alias-border-l3', '--dsw-alias-link', '--dsw-alias-label-tertiary', '--dsw-alias-label-danger']) {
    assert.equal(source.includes(legacy), false, `不要使用不存在的 token ${legacy}`);
  }
  for (const token of ['--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-border-l1', '--dsw-alias-border-l2', '--dsw-alias-label-primary', '--dsw-alias-brand-primary']) {
    assert.ok(source.includes(token), `应使用主题 token ${token}`);
  }
});

test('国际化字典：zh / en 键一致且登录状态、卡片文案齐全', () => {
  const zh = readJson('locale/zh.json').messages;
  const en = readJson('locale/en.json').messages;
  assert.equal(Object.keys(zh).length > 50, true);
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
  for (const [key, value] of Object.entries(zh)) {
    assert.equal(typeof value, 'string', key);
    assert.ok(value.length > 0, key);
    assert.equal(typeof en[key], 'string', key);
    assert.ok(en[key].length > 0, key);
  }
  for (const key of [
    'loginSignedIn',
    'loginSignedOut',
    'loginSignIn',
    'loginReauthorize',
    'loginOpenAuthorize',
    'oauthPending',
    'titleRepos',
    'titlePoll',
    'viewKnowledgeBase',
  ]) {
    assert.equal(typeof zh[key], 'string', key);
    assert.equal(typeof en[key], 'string', key);
  }
  assert.match(zh.titleRepos, /\{total\}/);
  assert.match(en.titleRepos, /\{total\}/);
  assert.equal(zh.viewOnPlatform, '查看 →');
  assert.equal(en.viewOnPlatform, 'View →');
  assert.equal(zh.artifactOpenInPlatform, '查看/编辑');
  assert.equal(en.artifactOpenInPlatform, 'View / edit');
});

test('报告样式选择器与左侧「报告产物」面板：客户端注册与本地化文案齐全', () => {
  const source = readFileSync(join(root, 'src/client/index.tsx'), 'utf8');
  assert.match(source, /name: 'conversation\.input\.left'/, '报告样式选择器必须注册到聊天框输入区');
  assert.match(source, /id: 'ai-visual-data-report-report-style'/);
  assert.match(source, /function ReportStyleSelect/);
  assert.match(source, /REPORT_STYLES\.map/);
  assert.match(source, /t\(item\.id\)/, '选择器选项文案应跟随界面语言');
  assert.match(source, /\/api\/ai-visual-data-report\/style/);
  assert.match(source, /const PANEL_ID = 'ai-visual-data-report'/, '左侧面板 id');
  assert.match(source, /name: 'main', key: PANEL_ID/, '必须注册左侧面板对应的主面板');
  assert.match(source, /name: 'sidebar\.panellist',[\s\S]*?id: PANEL_ID/, '必须注册左侧栏入口');
  assert.match(source, /function ArtifactsPanelIcon[\s\S]*?<svg[\s\S]*?<\/svg>/, '左侧栏入口必须有图标');
  assert.match(source, /ArtifactPreviewView/, '面板内预览应复用 ArtifactPreviewView');
  assert.match(source, /t\('artifactsTabOverview'\)/, '面板顶部必须有「总览」tab');
  assert.match(source, /setActiveTab\(artifactTabKey\(item\)\)/, '每个产物应有自己的 tab，点击直接预览');
  assert.match(source, /\/api\/ai-visual-data-report\/artifacts/, '面板读取产物列表接口');

  const zh = readJson('locale/zh.json').messages;
  const en = readJson('locale/en.json').messages;
  const pairs = [
    ['styleTechBlue', '科技蓝风', 'Tech Blue'],
    ['styleAcademicReport', '学术报告风', 'Academic Report'],
    ['styleBlackGoldBusiness', '黑金商务风', 'Black Gold Business'],
    ['styleDataDashboard', '数据看板风', 'Data Dashboard'],
    ['styleComic', '漫画风', 'Comic'],
    ['styleIvoryBusiness', '象牙白商务风', 'Ivory Business'],
    ['styleCyberpunk', '赛博朋克风', 'Cyberpunk'],
  ];
  for (const [id, zhLabel, enLabel] of pairs) {
    assert.equal(zh[id], zhLabel, id);
    assert.equal(en[id], enLabel, id);
  }
  for (const key of ['panelLabel', 'artifactsPageTitle', 'artifactsRefresh', 'artifactsLoading', 'artifactsEmpty',
    'artifactsLoadError', 'artifactsRemove', 'artifactsCount', 'artifactsTabOverview', 'styleLabel', 'styleDefault', 'styleSelectHint']) {
    assert.ok(zh[key], `zh.${key}`);
    assert.ok(en[key], `en.${key}`);
  }
  assert.equal(zh.panelLabel, '报告产物');
});
