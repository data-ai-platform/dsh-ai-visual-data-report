/** 插件界面入口设置：保存在当前浏览器的 localStorage 中。 */
export const VISUAL_REPORT_UI_SETTINGS_KEY = 'ai-visual-data-report.ui-settings.v1';

export interface VisualReportUiSettings {
  /** 左侧边栏「数据语义库」入口。 */
  sidebarSemantic: boolean;
  /** 左侧边栏「看板」入口。 */
  sidebarDynamic: boolean;
}

export const DEFAULT_VISUAL_REPORT_UI_SETTINGS: VisualReportUiSettings = {
  sidebarSemantic: true,
  sidebarDynamic: true,
};

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function normalizeVisualReportUiSettings(value: unknown): VisualReportUiSettings {
  const record = value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
  return {
    sidebarSemantic: booleanOr(record.sidebarSemantic, true),
    sidebarDynamic: booleanOr(record.sidebarDynamic, true),
  };
}

export function parseVisualReportUiSettings(raw: string | null): VisualReportUiSettings {
  if (!raw) return normalizeVisualReportUiSettings(undefined);
  try {
    return normalizeVisualReportUiSettings(JSON.parse(raw));
  } catch {
    return normalizeVisualReportUiSettings(undefined);
  }
}

let cached: VisualReportUiSettings | undefined;
const listeners = new Set<() => void>();

function readSettings(): VisualReportUiSettings {
  if (cached) return cached;
  let raw: string | null = null;
  try {
    if (typeof localStorage !== 'undefined') raw = localStorage.getItem(VISUAL_REPORT_UI_SETTINGS_KEY);
  } catch {
    raw = null;
  }
  cached = parseVisualReportUiSettings(raw);
  return cached;
}

/** React useSyncExternalStore 订阅：返回对象只在设置变化时替换。 */
export function getVisualReportUiSettings(): VisualReportUiSettings {
  return readSettings();
}

export function subscribeVisualReportUiSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function notify(): void {
  for (const listener of [...listeners]) listener();
}

export function updateVisualReportUiSettings(patch: Partial<VisualReportUiSettings>): VisualReportUiSettings {
  const next = normalizeVisualReportUiSettings({ ...readSettings(), ...patch });
  cached = next;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(VISUAL_REPORT_UI_SETTINGS_KEY, JSON.stringify(next));
    }
  } catch {
    // localStorage 不可用时仍更新当前页面内存状态。
  }
  notify();
  return next;
}

export function resetVisualReportUiSettings(): VisualReportUiSettings {
  return updateVisualReportUiSettings(DEFAULT_VISUAL_REPORT_UI_SETTINGS);
}

/** 其他标签页修改设置后重新读取并通知当前页面的插槽同步。 */
export function reloadVisualReportUiSettings(): VisualReportUiSettings {
  cached = undefined;
  const next = readSettings();
  notify();
  return next;
}
