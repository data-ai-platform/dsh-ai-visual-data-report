import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VISUAL_REPORT_UI_SETTINGS,
  VISUAL_REPORT_UI_SETTINGS_KEY,
  getVisualReportUiSettings,
  normalizeVisualReportUiSettings,
  parseVisualReportUiSettings,
  reloadVisualReportUiSettings,
  subscribeVisualReportUiSettings,
  updateVisualReportUiSettings,
} from '../src/ui-settings.ts';

test('界面入口设置：缺省固定侧边栏入口，缺失或损坏字段回落到默认值', () => {
  assert.deepEqual(normalizeVisualReportUiSettings(undefined), DEFAULT_VISUAL_REPORT_UI_SETTINGS);
  assert.deepEqual(parseVisualReportUiSettings(null), DEFAULT_VISUAL_REPORT_UI_SETTINGS);
  assert.deepEqual(parseVisualReportUiSettings('{broken'), DEFAULT_VISUAL_REPORT_UI_SETTINGS);
  assert.deepEqual(
    parseVisualReportUiSettings(JSON.stringify({ sidebarSemantic: false })),
    { ...DEFAULT_VISUAL_REPORT_UI_SETTINGS, sidebarSemantic: false },
  );
  assert.deepEqual(
    normalizeVisualReportUiSettings({ sidebarSemantic: 'no', sidebarDynamic: 0, unknown: false }),
    DEFAULT_VISUAL_REPORT_UI_SETTINGS,
  );
});

test('界面入口设置：变化即时通知并持久化到当前浏览器', () => {
  const previous = globalThis.localStorage;
  const storage = new Map();
  globalThis.localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => { storage.set(key, value); },
    removeItem: (key) => { storage.delete(key); },
  };
  let unsubscribe = () => {};
  try {
    reloadVisualReportUiSettings();
    assert.deepEqual(getVisualReportUiSettings(), DEFAULT_VISUAL_REPORT_UI_SETTINGS);

    let calls = 0;
    unsubscribe = subscribeVisualReportUiSettings(() => { calls += 1; });
    updateVisualReportUiSettings({ sidebarDynamic: false });
    assert.equal(calls, 1);
    assert.equal(getVisualReportUiSettings().sidebarDynamic, false);
    assert.deepEqual(
      JSON.parse(storage.get(VISUAL_REPORT_UI_SETTINGS_KEY)),
      getVisualReportUiSettings(),
    );

    reloadVisualReportUiSettings();
    assert.equal(getVisualReportUiSettings().sidebarDynamic, false);
  } finally {
    unsubscribe();
    if (previous === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous;
    reloadVisualReportUiSettings();
  }
});
