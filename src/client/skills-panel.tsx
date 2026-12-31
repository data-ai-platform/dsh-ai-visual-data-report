import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  asRecord,
  asString,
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
  REPO_TYPES,
  type ConnectionEngine,
  type DataConnection,
  type DatabaseNode,
  type DatasourceRegisterResult,
  type EngineField,
  type KnowledgeItem,
  type RepoType,
  type RecommendedQuestion,
  type SemanticRepo,
  type TableNode,
  type VerifyResult,
} from '../skills.ts';
import { classifyMessage } from '../fragment.ts';
import { FETCH_MAX_RETRIES, fetchWithRetry, isRetryableHttpStatus } from '../fetch-retry.ts';
import {
  getCachedSemanticRepos,
  invalidateSemanticRepoCache,
  isSemanticRepoCacheFresh,
  refreshSemanticRepoCache,
} from '../repo-cache.ts';

export type Translate = (key: string, params?: Record<string, unknown>) => string;

/** 登录状态从「未登录」变为「已登录」时广播，供侧边栏页面自动重新拉取数据。 */
export const PLATFORM_SIGNED_IN_EVENT = 'ai-visual-data-report:platform-signed-in';

const REPO_PAGE_SIZE = 20;

const colors = {
  text: 'var(--dsw-alias-label-primary, #1f2329)',
  muted: 'var(--dsw-alias-label-secondary, #6b7280)',
  border: 'var(--dsw-alias-border-l1)',
  borderStrong: 'var(--dsw-alias-border-l2)',
  layer1: 'var(--dsw-alias-bg-layer-1)',
  layer2: 'var(--dsw-alias-bg-layer-2)',
  brand: 'var(--dsw-alias-brand-primary)',
  error: 'var(--dsw-alias-state-error-primary, #dc2626)',
  success: 'var(--dsw-alias-state-success-primary, #15803d)',
  radius: 'var(--dsw-radius-md, 10px)',
};

const styles = {
  page: {
    boxSizing: 'border-box',
    height: '100%',
    minHeight: 0,
    overflowY: 'auto',
    padding: '18px 24px 40px',
    color: colors.text,
  } as CSSProperties,
  inner: { maxWidth: 1080, margin: '0 auto' } as CSSProperties,
  sectionHead: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 14,
  } as CSSProperties,
  h2: { margin: '0 0 4px', fontSize: 19, fontWeight: 600 } as CSSProperties,
  hint: { margin: 0, fontSize: 12, lineHeight: '18px', color: colors.muted } as CSSProperties,
  actions: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as CSSProperties,
  toolbar: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 } as CSSProperties,
  card: {
    border: `1px solid ${colors.border}`,
    borderRadius: colors.radius,
    background: colors.layer1,
    padding: '12px 14px',
    fontSize: 13,
    lineHeight: 1.55,
  } as CSSProperties,
  itemCard: {
    border: `1px solid ${colors.border}`,
    borderRadius: colors.radius,
    background: colors.layer1,
    padding: '12px 14px',
    marginBottom: 10,
    fontSize: 13,
    lineHeight: 1.5,
  } as CSSProperties,
  itemCardActive: {
    borderColor: colors.brand,
    boxShadow: 'inset 3px 0 0 var(--dsw-alias-brand-primary)',
  } as CSSProperties,
  row: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as CSSProperties,
  between: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' } as CSSProperties,
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    borderRadius: 999,
    padding: '1px 8px',
    fontSize: 11,
    lineHeight: '18px',
    background: colors.layer2,
    color: colors.muted,
    whiteSpace: 'nowrap',
  } as CSSProperties,
  mono: {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    wordBreak: 'break-all',
  } as CSSProperties,
  desc: { margin: '6px 0 0', color: colors.muted, fontSize: 12.5, lineHeight: '19px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' } as CSSProperties,
  meta: { marginTop: 6, display: 'flex', gap: '4px 12px', flexWrap: 'wrap', color: colors.muted, fontSize: 11.5 } as CSSProperties,
  button: {
    border: `0.5px solid ${colors.borderStrong}`,
    borderRadius: 999,
    background: colors.layer2,
    color: colors.text,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 12,
    lineHeight: '20px',
    padding: '3px 11px',
    whiteSpace: 'nowrap',
  } as CSSProperties,
  primaryButton: {
    border: '0.5px solid var(--ai-primary-button-border, transparent)',
    borderRadius: 7,
    background: 'var(--ai-primary-button-bg, var(--dsw-alias-brand-primary))',
    color: 'var(--ai-primary-button-fg, var(--dsw-alias-label-primary-foreground, #fff))',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 12,
    lineHeight: '20px',
    padding: '5px 12px',
    whiteSpace: 'nowrap',
  } as CSSProperties,
  dangerButton: {
    border: '0.5px solid var(--dsw-alias-state-error-primary, #dc2626)',
    borderRadius: 7,
    background: 'transparent',
    color: colors.error,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 12,
    lineHeight: '20px',
    padding: '5px 12px',
    whiteSpace: 'nowrap',
  } as CSSProperties,
  outlineButton: {
    border: `0.5px solid ${colors.borderStrong}`,
    background: 'transparent',
    color: 'inherit',
    borderRadius: 7,
    padding: '4px 10px',
    fontSize: 12,
    lineHeight: '20px',
    cursor: 'pointer',
    textDecoration: 'none',
    flex: 'none',
    whiteSpace: 'nowrap',
  } as CSSProperties,
  input: {
    boxSizing: 'border-box',
    width: '100%',
    border: `1px solid ${colors.borderStrong}`,
    borderRadius: 7,
    background: colors.layer1,
    color: colors.text,
    fontFamily: 'inherit',
    fontSize: 13,
    lineHeight: '20px',
    padding: '6px 9px',
    outline: 'none',
  } as CSSProperties,
  inlineInput: {
    boxSizing: 'border-box',
    width: 220,
    maxWidth: '100%',
    border: `1px solid ${colors.borderStrong}`,
    borderRadius: 7,
    background: colors.layer1,
    color: colors.text,
    fontFamily: 'inherit',
    fontSize: 13,
    lineHeight: '20px',
    padding: '5px 9px',
    outline: 'none',
  } as CSSProperties,
  select: {
    border: `1px solid ${colors.borderStrong}`,
    borderRadius: 7,
    background: colors.layer1,
    color: colors.text,
    fontFamily: 'inherit',
    fontSize: 13,
    lineHeight: '20px',
    padding: '5px 8px',
    outline: 'none',
    maxWidth: '100%',
  } as CSSProperties,
  textarea: {
    boxSizing: 'border-box',
    width: '100%',
    minHeight: 90,
    border: `1px solid ${colors.borderStrong}`,
    borderRadius: 7,
    background: colors.layer1,
    color: colors.text,
    fontFamily: 'inherit',
    fontSize: 13,
    lineHeight: '20px',
    padding: '7px 9px',
    resize: 'vertical',
    outline: 'none',
  } as CSSProperties,
  codeArea: {
    boxSizing: 'border-box',
    width: '100%',
    minHeight: 110,
    border: `1px solid ${colors.borderStrong}`,
    borderRadius: 7,
    background: colors.layer2,
    color: colors.text,
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    lineHeight: '18px',
    padding: '7px 9px',
    resize: 'vertical',
    outline: 'none',
  } as CSSProperties,
  errorBox: {
    border: `1px solid color-mix(in srgb, ${colors.error} 35%, transparent)`,
    borderRadius: 8,
    padding: '8px 11px',
    color: colors.error,
    fontSize: 12.5,
    lineHeight: '19px',
    background: 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #dc2626) 7%, transparent)',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  } as CSSProperties,
  noticeBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderRadius: 8,
    padding: '8px 11px',
    marginBottom: 12,
    fontSize: 12.5,
    lineHeight: '19px',
    border: `1px solid ${colors.borderStrong}`,
    background: colors.layer2,
  } as CSSProperties,
  empty: {
    border: `1px dashed ${colors.borderStrong}`,
    borderRadius: colors.radius,
    padding: '30px 20px',
    textAlign: 'center',
    color: colors.muted,
    fontSize: 13,
  } as CSSProperties,
  tableHead: {
    display: 'grid',
    gridTemplateColumns: 'minmax(120px, 1fr) 100px minmax(120px, 1.1fr) minmax(140px, 1.6fr)',
    gap: 10,
    padding: '6px 10px',
    color: colors.muted,
    fontSize: 11.5,
    borderBottom: `1px solid ${colors.border}`,
  } as CSSProperties,
  tableRow: {
    display: 'grid',
    gridTemplateColumns: 'minmax(120px, 1fr) 100px minmax(120px, 1.1fr) minmax(140px, 1.6fr)',
    gap: 10,
    alignItems: 'center',
    padding: '8px 10px',
    borderBottom: `1px solid ${colors.border}`,
    fontSize: 12.5,
  } as CSSProperties,
  field: { display: 'grid', gap: 4, marginBottom: 12 } as CSSProperties,
  label: { fontSize: 12.5, fontWeight: 500 } as CSSProperties,
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
    background: 'color-mix(in srgb, var(--dsw-alias-bg-base) 68%, transparent)',
    backdropFilter: 'blur(3px)',
  } as CSSProperties,
  modal: {
    boxSizing: 'border-box',
    width: 'min(560px, 100%)',
    maxHeight: 'min(86vh, 820px)',
    overflowY: 'auto',
    border: `1px solid ${colors.borderStrong}`,
    borderRadius: 12,
    background: colors.layer1,
    color: colors.text,
    padding: '16px 18px',
    boxShadow: '0 12px 40px rgba(0,0,0,.18)',
  } as CSSProperties,
  modalWide: { width: 'min(720px, 100%)' } as CSSProperties,
  modalHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14 } as CSSProperties,
  modalTitle: { margin: 0, fontSize: 15, fontWeight: 600 } as CSSProperties,
  modalClose: {
    width: 28,
    height: 28,
    border: 'none',
    borderRadius: 6,
    background: 'transparent',
    color: colors.muted,
    cursor: 'pointer',
    fontSize: 18,
    lineHeight: '24px',
  } as CSSProperties,
  modalFoot: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap', marginTop: 16 } as CSSProperties,
  tabBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    padding: '0 20px',
    borderBottom: `1px solid ${colors.border}`,
    overflowX: 'auto',
    flex: 'none',
    background: colors.layer1,
  } as CSSProperties,
  tab: {
    border: 'none',
    borderBottom: '2px solid transparent',
    background: 'transparent',
    color: colors.muted,
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: 13,
    lineHeight: '20px',
    padding: '9px 12px',
    whiteSpace: 'nowrap',
  } as CSSProperties,
  tabActive: {
    borderBottomColor: colors.brand,
    color: colors.text,
    fontWeight: 600,
  } as CSSProperties,
  pager: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginTop: 12, color: colors.muted, fontSize: 12 } as CSSProperties,
  accountBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    padding: '8px 20px',
    borderBottom: `1px solid ${colors.border}`,
    background: colors.layer1,
    color: colors.text,
    fontSize: 12.5,
    flex: 'none',
  } as CSSProperties,
};

/** DSH 在 body[data-ds-dark-theme] 上切换暗色主题；「去对话」按钮在暗色下改用柔和的中性填充。 */
function useDarkTheme(): boolean {
  const read = () => typeof document !== 'undefined' && document.body.hasAttribute('data-ds-dark-theme');
  const [dark, setDark] = useState(read);
  useEffect(() => {
    const target = document.body;
    const update = () => setDark(target.hasAttribute('data-ds-dark-theme'));
    update();
    const observer = new MutationObserver(update);
    observer.observe(target, { attributes: true, attributeFilter: ['data-ds-dark-theme'] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

function GoConversationButton({ t, onClick }: { t: Translate; onClick: () => void }) {
  return (
    <button
      type="button"
      style={styles.primaryButton}
      title={t('repoGoConversationHint')}
      onClick={onClick}
    >
      {t('repoGoConversation')}
    </button>
  );
}

class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

const loginRequiredMessages = new Set<string>();

function errorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (error instanceof ApiRequestError
    && (error.status === 401 || error.code === 'NO_TOKEN' || error.code === 'DOMERY_AUTH')) {
    loginRequiredMessages.add(message);
  }
  return message;
}

function isLoginRequiredMessage(message: string): boolean {
  return loginRequiredMessages.has(message) || classifyMessage(message) === 'auth';
}

async function skillsRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    query?: Record<string, string | number | undefined>;
    body?: unknown;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value === undefined || value === '') continue;
    params.set(key, String(value));
  }
  const queryText = params.toString();
  const method = options.method ?? 'GET';
  const response = await fetchWithRetry(`/api/ai-visual-data-report/skills/${path}${queryText ? `?${queryText}` : ''}`, {
    method,
    headers: options.body !== undefined ? { 'content-type': 'application/json' } : undefined,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const root = asRecord(payload);
    const error = asRecord(root.error);
    const message = asString(error.message) || asString(root.message) || `HTTP ${response.status}`;
    throw new ApiRequestError(
      isRetryableHttpStatus(response.status)
        ? `${message}（已自动重试 ${FETCH_MAX_RETRIES} 次）`
        : message,
      response.status,
      asString(error.code),
    );
  }
  return asRecord(payload).data as T;
}

function skillsQuery<T>(path: string, query: Record<string, string | number | undefined>, signal?: AbortSignal): Promise<T> {
  return skillsRequest<T>(path, { query, signal });
}

async function skillsUploadRequest<T>(
  path: string,
  file: File,
  fields: Record<string, string>,
): Promise<T> {
  const form = new FormData();
  form.append('file', file, file.name);
  for (const [key, value] of Object.entries(fields)) {
    if (value) form.append(key, value);
  }
  const response = await fetchWithRetry(`/api/ai-visual-data-report/skills/${path}`, { method: 'POST', body: form });
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const root = asRecord(payload);
    const error = asRecord(root.error);
    const message = asString(error.message) || asString(root.message) || `HTTP ${response.status}`;
    throw new ApiRequestError(
      isRetryableHttpStatus(response.status)
        ? `${message}（已自动重试 ${FETCH_MAX_RETRIES} 次）`
        : message,
      response.status,
      asString(error.code),
    );
  }
  return asRecord(payload).data as T;
}

type LoginStatus = 'signed_in' | 'signed_out' | 'pending' | 'failed' | 'expired';
type LoginState = {
  signedIn: boolean;
  status: LoginStatus;
  authorizeUrl?: string;
  detail?: string;
};

async function platformLoginApi(action: 'start' | 'check', locale?: string): Promise<LoginState> {
  const response = await fetchWithRetry('/api/ai-visual-data-report/oauth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(locale ? { action, locale } : { action }),
  });
  const payload = await response.json().catch(() => null) as Record<string, unknown> | null;
  if (!response.ok) {
    const error = asString(payload?.error);
    const message = error || `HTTP ${response.status}`;
    throw new Error(isRetryableHttpStatus(response.status)
      ? `${message}（已自动重试 ${FETCH_MAX_RETRIES} 次）`
      : message);
  }
  const status = asString(payload?.status);
  return {
    signedIn: payload?.signedIn === true,
    status: status === 'signed_in' || status === 'signed_out' || status === 'pending'
      || status === 'failed' || status === 'expired' ? status : 'signed_out',
    authorizeUrl: typeof payload?.authorizeUrl === 'string' ? payload.authorizeUrl : undefined,
    detail: typeof payload?.detail === 'string' ? payload.detail : undefined,
  };
}

function loginStatusText(state: LoginState | undefined, t: Translate): string {
  if (!state) return t('loginCheckingStatus');
  if (state.status === 'pending') return state.signedIn ? t('loginReauthorizing') : t('loginWaiting');
  if (state.status === 'signed_in' || state.signedIn) return t('loginSignedIn');
  if (state.status === 'failed') return t('loginFailed');
  if (state.status === 'expired') return t('loginExpired');
  return t('loginSignedOut');
}

function loginStatusColor(state: LoginState | undefined): string {
  if (!state) return 'var(--dsw-alias-state-idle-primary, #9ca3af)';
  if (state.status === 'failed' || state.status === 'expired') return colors.error;
  if (state.signedIn) return colors.success;
  return 'var(--dsw-alias-state-idle-primary, #9ca3af)';
}

function usePlatformLogin(getLocaleId?: () => string | undefined) {
  const [state, setState] = useState<LoginState>();
  const [error, setError] = useState('');
  const [starting, setStarting] = useState(false);

  const check = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await platformLoginApi('check', getLocaleId?.());
      if (!signal?.aborted) {
        setState(result);
        setError('');
      }
    } catch (reason) {
      if (!signal?.aborted) setError(errorMessage(reason));
    }
  }, [getLocaleId]);

  useEffect(() => {
    const controller = new AbortController();
    void check(controller.signal);
    const recheck = () => {
      if (document.visibilityState === 'visible') void check(controller.signal);
    };
    window.addEventListener('focus', recheck);
    document.addEventListener('visibilitychange', recheck);
    return () => {
      controller.abort();
      window.removeEventListener('focus', recheck);
      document.removeEventListener('visibilitychange', recheck);
    };
  }, [check]);

  useEffect(() => {
    if (state?.status !== 'pending') return undefined;
    const controller = new AbortController();
    const timer = window.setInterval(() => { void check(controller.signal); }, 2000);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [state?.status, check]);

  async function startLogin() {
    const desktop = 'dshDesktop' in window;
    const tab = desktop ? null : window.open('about:blank', '_blank');
    if (tab) tab.opener = null;
    setStarting(true);
    setError('');
    try {
      const result = await platformLoginApi('start', getLocaleId?.());
      setState(result);
      if (!result.authorizeUrl) {
        tab?.close();
        setError('no_authorize_url');
        return;
      }
      if (desktop) {
        window.open(result.authorizeUrl, '_blank', 'noopener,noreferrer');
      } else if (tab && !tab.closed) {
        tab.location.replace(result.authorizeUrl);
      } else {
        window.open(result.authorizeUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (reason) {
      tab?.close();
      setError(errorMessage(reason));
    } finally {
      setStarting(false);
    }
  }

  return { state, error, starting, startLogin, recheck: () => { void check(); } };
}

/** 直接打开 OAuth 授权页，不离开当前侧边栏，也不跳转到插件详情页。 */
async function openPlatformLoginUrl(): Promise<boolean> {
  const desktop = 'dshDesktop' in window;
  const tab = desktop ? null : window.open('about:blank', '_blank');
  if (tab) tab.opener = null;
  try {
    const result = await platformLoginApi('start');
    if (!result.authorizeUrl) {
      tab?.close();
      return false;
    }
    if (desktop) {
      window.open(result.authorizeUrl, '_blank', 'noopener,noreferrer');
    } else if (tab && !tab.closed) {
      tab.location.replace(result.authorizeUrl);
    } else {
      window.open(result.authorizeUrl, '_blank', 'noopener,noreferrer');
    }
    return true;
  } catch {
    tab?.close();
    return false;
  }
}

export function PlatformAccountBar({
  t,
  getLocaleId,
  onlyWhenSignedOut = false,
}: {
  t: Translate;
  getLocaleId?: () => string | undefined;
  /** 只在未登录、授权过期或等待授权时显示（用于侧栏预览等没有固定账号栏的页面）。 */
  onlyWhenSignedOut?: boolean;
}) {
  const { state, error, starting, startLogin } = usePlatformLogin(getLocaleId);
  const signedIn = state?.signedIn === true;
  const previousSignedIn = useRef<boolean | undefined>(undefined);
  useEffect(() => {
    const previous = previousSignedIn.current;
    previousSignedIn.current = signedIn;
    if (previous === false && signedIn) {
      window.dispatchEvent(new Event(PLATFORM_SIGNED_IN_EVENT));
    }
  }, [signedIn]);
  if (onlyWhenSignedOut && (!state || state.signedIn)) return null;
  const pending = state?.status === 'pending' && !!state.authorizeUrl;
  return (
    <div style={styles.accountBar} aria-label={t('accountLabel')}>
      <span
        role="status"
        aria-live="polite"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: colors.muted }}
      >
        <span style={{
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: loginStatusColor(state),
          flex: 'none',
        }} />
        {loginStatusText(state, t)}
      </span>
      {state?.signedIn ? null : pending ? (
        <a style={styles.outlineButton} href={state?.authorizeUrl} target="_blank" rel="noopener noreferrer">
          {t('loginOpenAuthorize')}
        </a>
      ) : (
        <button
          type="button"
          style={styles.button}
          disabled={starting || !state}
          onClick={() => { void startLogin(); }}
        >
          {!state
            ? t('loginChecking')
            : starting
              ? t('loginStarting')
              : t('loginSignIn')}
        </button>
      )}
      {error && (
        <span role="alert" style={{ color: colors.error }}>
          {error === 'no_authorize_url' ? t('loginNoAuthorizeUrl') : t('loginFailed')}
        </span>
      )}
    </div>
  );
}

function Modal({
  title,
  onClose,
  t,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  t: Translate;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      style={styles.overlay}
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={{ ...styles.modal, ...(wide ? styles.modalWide : {}) }}
      >
        <div style={styles.modalHead}>
          <h3 style={styles.modalTitle}>{title}</h3>
          <button type="button" style={styles.modalClose} aria-label={t('commonClose')} onClick={onClose}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  required = false,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label style={styles.field}>
      <span style={styles.label}>{label}{required ? ' *' : ''}</span>
      {children}
      {hint && <span style={{ fontSize: 11.5, lineHeight: '17px', color: colors.muted }}>{hint}</span>}
    </label>
  );
}

function NoticeBar({ notice, onClose, t }: { notice: { tone: 'ok' | 'error'; text: string }; onClose: () => void; t: Translate }) {
  return (
    <div
      role={notice.tone === 'error' ? 'alert' : 'status'}
      style={{
        ...styles.noticeBar,
        ...(notice.tone === 'error' ? { color: colors.error } : {}),
      }}
    >
      <span style={{ minWidth: 0, wordBreak: 'break-word' }}>{notice.text}</span>
      {notice.tone === 'error' && isLoginRequiredMessage(notice.text) && <LoginEntryButton t={t} />}
      <button type="button" style={{ ...styles.button, flex: 'none' }} onClick={onClose}>{t('commonDismiss')}</button>
    </div>
  );
}

/** 统一的「去登录」入口：点击后跳到插件详情页的账号设置。 */
export function LoginEntryButton({ t, style }: { t: Translate; style?: CSSProperties }) {
  const [starting, setStarting] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      style={{ ...styles.outlineButton, ...style, ...(starting ? { opacity: 0.6 } : {}) }}
      disabled={starting}
      onClick={() => {
        if (starting) return;
        setStarting(true);
        setFailed(false);
        void openPlatformLoginUrl().then((started) => {
          if (!started) setFailed(true);
          setStarting(false);
        });
      }}
    >
      {starting ? t('loginStarting') : failed ? t('loginFailed') : t('goLogin')}
    </button>
  );
}

/** 错误提示；鉴权失败时附带「去登录」入口，业务失败保持原样。 */
function ErrorNotice({
  error,
  t,
  style,
  children,
}: {
  error: string;
  t: Translate;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const needsLogin = isLoginRequiredMessage(error);
  return (
    <div role="alert" style={{ ...styles.errorBox, ...style }}>
      <div style={{ minWidth: 0, wordBreak: 'break-word' }}>{error}</div>
      {(children || needsLogin) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          {children}
          {needsLogin && <LoginEntryButton t={t} />}
        </div>
      )}
    </div>
  );
}

function Pagination({
  pageNo,
  total,
  hasMore,
  onPage,
  t,
}: {
  pageNo: number;
  total?: number;
  hasMore: boolean;
  onPage: (next: number) => void;
  t: Translate;
}) {
  return (
    <div style={styles.pager}>
      {total !== undefined && <span>{t('paginationTotal', { total })}</span>}
      <button type="button" style={styles.button} disabled={pageNo <= 1} onClick={() => onPage(pageNo - 1)}>
        {t('paginationPrev')}
      </button>
      <span>{t('paginationPage', { page: pageNo })}</span>
      <button type="button" style={styles.button} disabled={!hasMore} onClick={() => onPage(pageNo + 1)}>
        {t('paginationNext')}
      </button>
    </div>
  );
}

function DetailRow({ label, children, mono = false }: { label: string; children: ReactNode; mono?: boolean }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '110px minmax(0, 1fr)', gap: 10, padding: '5px 0', borderBottom: `1px solid ${colors.border}`, fontSize: 12.5 }}>
      <span style={{ color: colors.muted }}>{label}</span>
      <span style={mono ? styles.mono : { wordBreak: 'break-word' }}>{children}</span>
    </div>
  );
}

function repoTypeLabel(type: string, t: Translate): string {
  switch (type) {
    case 'user': return t('repoTypeUser');
    case 'install': return t('repoTypeInstall');
    case 'all': return t('repoTypeAll');
    default: return type || t('repoTypeUnknown');
  }
}

function formatTime(value: string): string {
  if (!value) return '';
  const text = value.trim();
  let date: Date;
  if (/^\d{10,13}$/.test(text)) {
    const timestamp = Number(text);
    date = new Date(text.length === 10 ? timestamp * 1000 : timestamp);
  } else {
    date = new Date(text);
  }
  if (Number.isNaN(date.getTime())) return value;
  try {
    return date.toLocaleString();
  } catch {
    return value;
  }
}

function RepoDialog({
  t,
  mode,
  initial,
  onClose,
  onSubmit,
}: {
  t: Translate;
  mode: 'create' | 'edit';
  initial?: SemanticRepo;
  onClose: () => void;
  onSubmit: (values: { repoId?: string; name: string; desc: string }) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [desc, setDesc] = useState(initial?.description ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t('validationNameRequired'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit({ ...(initial?.repoId ? { repoId: initial.repoId } : {}), name: trimmed, desc: desc.trim() });
      onClose();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={t(mode === 'create' ? 'repoDialogCreate' : 'repoDialogEdit')} onClose={onClose} t={t}>
      <form onSubmit={(event) => { void submit(event); }}>
        <Field label={t('repoNameLabel')} required>
          <input
            style={styles.input}
            value={name}
            autoFocus
            maxLength={128}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('repoNamePlaceholder')}
          />
        </Field>
        <Field label={t('repoDescLabel')}>
          <textarea
            style={styles.textarea}
            value={desc}
            rows={4}
            onChange={(event) => setDesc(event.target.value)}
            placeholder={t('repoDescPlaceholder')}
          />
        </Field>
        {error && <ErrorNotice error={error} t={t} />}
        <div style={styles.modalFoot}>
          <button type="button" style={styles.outlineButton} onClick={onClose} disabled={busy}>{t('commonCancel')}</button>
          <button type="submit" style={styles.primaryButton} disabled={busy}>
            {busy ? t('commonSaving') : t(mode === 'create' ? 'commonCreate' : 'commonSave')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function fieldsFor(engine: ConnectionEngine | undefined, authType: string): EngineField[] {
  if (!engine) return [];
  const group = engine.auth.find((item) => item.type === authType);
  const merged = [...engine.fields, ...(group?.fields ?? [])];
  const seen = new Set<string>();
  const out: EngineField[] = [];
  for (const field of merged) {
    if (!field.key || seen.has(field.key)) continue;
    seen.add(field.key);
    out.push(field);
  }
  return out;
}

function fieldDefault(field: EngineField): unknown {
  if (field.type === 'BOOL') {
    if (field.defaultValue === true || field.defaultValue === 'true' || field.defaultValue === 1) return true;
    return false;
  }
  if (field.type === 'INT') {
    if (field.defaultValue === null || field.defaultValue === undefined || field.defaultValue === '') return '';
    const number = Number(field.defaultValue);
    return Number.isFinite(number) ? number : '';
  }
  if (field.defaultValue === null || field.defaultValue === undefined) return '';
  return field.defaultValue;
}

function fieldValidationMessage(field: EngineField, value: unknown, t: Translate): string {
  const validation = field.validation;
  if (!validation) return '';
  if (value === undefined || value === null || value === '') return '';
  if (validation.maxLength !== undefined && String(value).length > validation.maxLength) {
    return t('validationFieldMaxLength', { name: field.label, max: validation.maxLength });
  }
  if (field.type === 'INT') {
    const number = Number(value);
    if (Number.isFinite(number)) {
      if (validation.min !== undefined && number < validation.min) {
        return t('validationFieldRange', {
          name: field.label,
          min: validation.min,
          max: validation.max ?? '∞',
        });
      }
      if (validation.max !== undefined && number > validation.max) {
        return t('validationFieldRange', {
          name: field.label,
          min: validation.min ?? '-∞',
          max: validation.max,
        });
      }
    }
  }
  if (validation.pattern) {
    try {
      if (!new RegExp(validation.pattern).test(String(value))) {
        return `${t('validationFieldPattern', { name: field.label })}${field.tips ? `：${field.tips}` : ''}`;
      }
    } catch {
      // Axirow返回了非法正则时不让本地校验阻塞提交。
    }
  }
  return '';
}

function defaultParams(fields: EngineField[], existing: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...existing };
  for (const field of fields) {
    if (out[field.key] === undefined) out[field.key] = fieldDefault(field);
  }
  return out;
}

function ConnectionDialog({
  t,
  mode,
  initial,
  engines,
  enginesLoading,
  enginesError,
  onRetryEngines,
  onClose,
  onSubmit,
  onTest,
  requestId,
}: {
  t: Translate;
  mode: 'create' | 'edit';
  initial?: DataConnection;
  engines: ConnectionEngine[];
  enginesLoading: boolean;
  enginesError: string;
  onRetryEngines: () => void;
  onClose: () => void;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
  onTest: (payload: Record<string, unknown>) => Promise<VerifyResult>;
  requestId?: string;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [engineCode, setEngineCode] = useState(initial?.engineCode ?? '');
  const [authType, setAuthType] = useState(initial?.authType ?? '');
  const [params, setParams] = useState<Record<string, unknown>>(initial?.params ?? {});
  const [paramsText, setParamsText] = useState(JSON.stringify(initial?.params ?? {}, null, 2));
  const [editParams, setEditParams] = useState(mode === 'create');
  const [engineChanged, setEngineChanged] = useState(false);
  const [authChanged, setAuthChanged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState('');
  const [testError, setTestError] = useState('');
  const [testResult, setTestResult] = useState<VerifyResult>();
  const initializedRef = useRef(false);

  const selectedEngine = useMemo(
    () => engines.find((engine) => engine.code === engineCode) ?? (mode === 'create' ? engines[0] : undefined),
    [engines, engineCode, mode],
  );
  const activeFields = useMemo(() => fieldsFor(selectedEngine, authType), [selectedEngine, authType]);

  useEffect(() => {
    if (!engineCode && engines.length > 0) setEngineCode(engines[0].code);
  }, [engines, engineCode]);

  useEffect(() => {
    if (!selectedEngine) return;
    if (selectedEngine.authTypes.length === 0) return;
    if (!authType || !selectedEngine.authTypes.includes(authType)) {
      setAuthType(initial?.authType || selectedEngine.authTypes[0]);
    }
  }, [selectedEngine, authType, initial?.authType]);

  useEffect(() => {
    if (initializedRef.current || !selectedEngine) return;
    initializedRef.current = true;
    const fields = fieldsFor(selectedEngine, authType || selectedEngine.authTypes[0] || '');
    setParams((current) => defaultParams(fields, { ...(initial?.params ?? {}), ...current }));
    if (!authType && selectedEngine.authTypes[0]) setAuthType(selectedEngine.authTypes[0]);
  }, [selectedEngine, authType, initial?.params]);

  function changeEngine(nextCode: string) {
    setEngineCode(nextCode);
    setEngineChanged(true);
    setTestResult(undefined);
    setTestError('');
    const engine = engines.find((item) => item.code === nextCode);
    const nextAuth = engine?.authTypes[0] ?? '';
    setAuthType(nextAuth);
    setParams(defaultParams(fieldsFor(engine, nextAuth), {}));
    setParamsText(JSON.stringify(defaultParams(fieldsFor(engine, nextAuth), {}), null, 2));
    setEditParams(true);
  }

  function changeAuth(nextAuth: string) {
    setAuthType(nextAuth);
    setAuthChanged(true);
    setTestResult(undefined);
    setTestError('');
    setParams((current) => defaultParams(fieldsFor(selectedEngine, nextAuth), current));
    setEditParams(true);
  }

  function setParam(key: string, value: unknown) {
    setParams((current) => ({ ...current, [key]: value }));
  }

  function builtPayload(forTest: boolean): { payload?: Record<string, unknown>; error?: string } {
    if (!forTest || !(mode === 'edit' && !editParams && initial?.connectionId)) {
      // 继续校验
    } else {
      return { payload: { connectionId: initial.connectionId } };
    }
    const trimmedName = name.trim();
    const trimmedCode = engineCode.trim() || selectedEngine?.code || '';
    if (!trimmedName) return { error: t('validationNameRequired') };
    if (!trimmedCode) return { error: t('validationEngineRequired') };

    let builtParams: Record<string, unknown> | undefined;
    if (editParams) {
      if (activeFields.length > 0) {
        builtParams = {};
        for (const field of activeFields) {
          const value = params[field.key];
          const blank = value === undefined || value === null || value === '';
          if (blank) {
            if (field.type === 'PASSWORD' || field.secret) {
              if (mode === 'create' && field.required) {
                return { error: t('validationParamRequired', { name: field.label }) };
              }
              delete builtParams[field.key];
              continue;
            }
            if (field.required) return { error: t('validationParamRequired', { name: field.label }) };
            delete builtParams[field.key];
            continue;
          }
          if (field.type === 'INT') {
            const number = Number(value);
            if (!Number.isFinite(number)) return { error: t('validationParamNumber', { name: field.label }) };
            builtParams[field.key] = number;
          } else if (field.type === 'BOOL') {
            builtParams[field.key] = Boolean(value);
          } else {
            builtParams[field.key] = value;
          }
          const validationError = fieldValidationMessage(field, builtParams[field.key], t);
          if (validationError) return { error: validationError };
        }
      } else {
        let parsed: unknown;
        try {
          parsed = paramsText.trim() ? JSON.parse(paramsText) : {};
        } catch {
          return { error: t('validationParamsJson') };
        }
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return { error: t('validationParamsObject') };
        }
        builtParams = parsed as Record<string, unknown>;
      }
    }

    if (forTest) {
      return {
        payload: {
          name: trimmedName,
          engineCode: trimmedCode,
          ...(authType.trim() ? { authType: authType.trim() } : {}),
          ...(builtParams !== undefined ? { params: builtParams } : {}),
        },
      };
    }

    if (mode === 'create') {
      return {
        payload: {
          name: trimmedName,
          ...(description.trim() ? { description: description.trim() } : {}),
          engineCode: trimmedCode,
          ...(authType.trim() ? { authType: authType.trim() } : {}),
          ...(builtParams !== undefined ? { params: builtParams } : {}),
          ...(requestId ? { requestId } : {}),
        },
      };
    }

    return {
      payload: {
        connectionId: initial?.connectionId,
        name: trimmedName,
        description: description.trim(),
        engineCode: trimmedCode,
        ...(authType.trim() ? { authType: authType.trim() } : {}),
        ...(editParams && builtParams !== undefined ? { params: builtParams } : {}),
        ...(engineChanged || authChanged ? { confirm: true } : {}),
      },
    };
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const built = builtPayload(false);
    if (built.error || !built.payload) {
      setError(built.error || t('commonRequestFailed'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit(built.payload);
      onClose();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  async function testConnection() {
    const built = builtPayload(true);
    if (built.error || !built.payload) {
      setTestError(built.error || t('commonRequestFailed'));
      return;
    }
    setTesting(true);
    setTestError('');
    setTestResult(undefined);
    try {
      const result = await onTest(built.payload);
      setTestResult(result);
    } catch (reason) {
      setTestError(errorMessage(reason));
    } finally {
      setTesting(false);
    }
  }

  const hasSchema = activeFields.length > 0;
  const authChoices = selectedEngine?.authTypes ?? [];

  return (
    <Modal title={t(mode === 'create' ? 'connDialogCreate' : 'connDialogEdit')} onClose={onClose} t={t} wide>
      <form onSubmit={(event) => { void submit(event); }}>
        <Field label={t('connNameLabel')} required>
          <input
            style={styles.input}
            value={name}
            autoFocus
            maxLength={128}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('connNamePlaceholder')}
          />
        </Field>
        <Field label={t('connDescLabel')}>
          <textarea
            style={styles.textarea}
            value={description}
            rows={2}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t('connDescPlaceholder')}
          />
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 12 }}>
          <Field label={t('connEngineLabel')} required hint={enginesError ? t('connEnginesErrorHint') : undefined}>
            {engines.length > 0 && !enginesError ? (
              <select
                style={styles.select}
                value={engineCode}
                onChange={(event) => changeEngine(event.target.value)}
              >
                {!engineCode && <option value="">{t('connEnginePlaceholder')}</option>}
                {engines.map((engine) => (
                  <option key={engine.code} value={engine.code}>{engine.name} ({engine.code})</option>
                ))}
              </select>
            ) : (
              <input
                style={styles.input}
                value={engineCode}
                onChange={(event) => {
                  setEngineCode(event.target.value);
                  setEngineChanged(true);
                }}
                placeholder={t('connEngineCodePlaceholder')}
              />
            )}
          </Field>
          <Field label={t('connAuthLabel')}>
            {authChoices.length > 0 ? (
              <select
                style={styles.select}
                value={authType}
                onChange={(event) => changeAuth(event.target.value)}
              >
                {authChoices.map((auth) => {
                  const group = selectedEngine?.auth.find((item) => item.type === auth);
                  return <option key={auth} value={auth}>{group?.label || auth}</option>;
                })}
              </select>
            ) : (
              <input
                style={styles.input}
                value={authType}
                onChange={(event) => {
                  setAuthType(event.target.value);
                  setAuthChanged(true);
                }}
                placeholder={t('connAuthPlaceholder')}
              />
            )}
          </Field>
        </div>

        {enginesLoading && <div style={{ ...styles.hint, marginBottom: 10 }}>{t('connEnginesLoading')}</div>}
        {enginesError && (
          <ErrorNotice error={enginesError} t={t} style={{ marginBottom: 12 }}>
            <button type="button" style={styles.outlineButton} onClick={onRetryEngines}>
              {t('commonRetry')}
            </button>
          </ErrorNotice>
        )}
        {selectedEngine?.auth.find((item) => item.type === authType)?.tips && (
          <div style={{ ...styles.hint, marginBottom: 10 }}>{selectedEngine.auth.find((item) => item.type === authType)?.tips}</div>
        )}

        {mode === 'edit' && (
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, margin: '10px 0 12px', fontSize: 12.5 }}>
            <input type="checkbox" checked={editParams} onChange={(event) => setEditParams(event.target.checked)} style={{ marginTop: 3 }} />
            <span>
              {t('connEditParamsLabel')}
              <span style={{ display: 'block', color: colors.muted, fontSize: 11.5 }}>{t('connEditParamsHint')}</span>
            </span>
          </label>
        )}

        {(mode === 'create' || editParams) && (
          hasSchema ? (
            <div>
              {activeFields.filter((field) => !field.advanced).map((field) => (
                <ConnectionField
                  key={field.key}
                  t={t}
                  mode={mode}
                  field={field}
                  value={params[field.key]}
                  onChange={(value) => setParam(field.key, value)}
                />
              ))}
              {activeFields.some((field) => field.advanced) && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ ...styles.hint, marginBottom: 8 }}>{t('connAdvancedFields')}</div>
                  {activeFields.filter((field) => field.advanced).map((field) => (
                    <ConnectionField
                      key={field.key}
                      t={t}
                      mode={mode}
                      field={field}
                      value={params[field.key]}
                      onChange={(value) => setParam(field.key, value)}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <Field
              label={t('connParamsJsonLabel')}
              hint={t('connParamsJsonHint')}
            >
              <textarea
                style={styles.codeArea}
                value={paramsText}
                onChange={(event) => setParamsText(event.target.value)}
                spellCheck={false}
              />
            </Field>
          )
        )}

        {engineChanged && mode === 'edit' && (
          <div style={{ ...styles.hint, marginBottom: 10 }}>{t('connEngineChangeHint')}</div>
        )}

        {testResult && (
          <div style={{
            ...styles.noticeBar,
            marginBottom: 10,
            marginTop: 10,
            ...(testResult.ok ? { color: colors.success } : { color: colors.error }),
          }}>
            <span>
              {testResult.ok ? t('connTestSuccess') : t('connTestFailed')}
              {testResult.latencyMs !== undefined ? ` · ${testResult.latencyMs} ms` : ''}
              {testResult.message ? ` · ${testResult.message}` : ''}
            </span>
          </div>
        )}
        {testError && <ErrorNotice error={testError} t={t} style={{ marginTop: 10 }} />}
        {error && <ErrorNotice error={error} t={t} style={{ marginTop: 10 }} />}

        <div style={styles.modalFoot}>
          <div style={{ marginInlineEnd: 'auto', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" style={styles.outlineButton} disabled={busy || testing} onClick={() => { void testConnection(); }}>
              {testing ? t('connTesting') : t('connTestButton')}
            </button>
          </div>
          <button type="button" style={styles.outlineButton} onClick={onClose} disabled={busy || testing}>{t('commonCancel')}</button>
          <button type="submit" style={styles.primaryButton} disabled={busy || testing}>
            {busy ? t('commonSaving') : t(mode === 'create' ? 'commonCreate' : 'commonSave')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ConnectionField({
  t,
  mode,
  field,
  value,
  onChange,
}: {
  t: Translate;
  mode: 'create' | 'edit';
  field: EngineField;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const label = `${field.label}${field.required ? ' *' : ''}`;
  const hint = field.tips || undefined;
  const placeholder = field.placeholder || (
    field.secret || field.type === 'PASSWORD'
      ? (mode === 'edit' ? t('connSecretEditPlaceholder') : t('connSecretCreatePlaceholder'))
      : undefined
  );
  const validationError = fieldValidationMessage(field, value, t);
  const errorNode = validationError
    ? <span role="alert" style={{ color: colors.error, fontSize: 11.5, lineHeight: '17px' }}>{validationError}</span>
    : null;

  if (field.type === 'BOOL') {
    return (
      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10, fontSize: 12.5 }}>
        <input
          type="checkbox"
          checked={value === true || value === 'true' || value === 1}
          onChange={(event) => onChange(event.target.checked)}
          style={{ marginTop: 3 }}
        />
        <span>
          {label}
          {hint && <span style={{ display: 'block', color: colors.muted, fontSize: 11.5 }}>{hint}</span>}
        </span>
      </label>
    );
  }

  if (field.type === 'ENUM') {
    const options = field.options.length > 0
      ? field.options
      : [{ value: String(value ?? ''), label: String(value ?? '') }];
    return (
      <Field label={field.label} required={field.required} hint={hint}>
        <select style={styles.select} value={String(value ?? '')} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        {errorNode}
      </Field>
    );
  }

  if (field.type === 'TEXTAREA') {
    return (
      <Field label={field.label} required={field.required} hint={hint}>
        <textarea
          style={styles.textarea}
          value={String(value ?? '')}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
        {errorNode}
      </Field>
    );
  }

  return (
    <Field label={field.label} required={field.required} hint={hint}>
      <input
        style={styles.input}
        type={field.type === 'PASSWORD' || field.secret ? 'password' : field.type === 'INT' ? 'number' : 'text'}
        value={value === undefined || value === null ? '' : String(value)}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
      />
      {errorNode}
    </Field>
  );
}

function KnowledgeRegisterDialog({
  t,
  repo,
  connections,
  onClose,
  onGoConnections,
  onSubmit,
}: {
  t: Translate;
  repo: SemanticRepo;
  connections: DataConnection[];
  onClose: () => void;
  onGoConnections: () => void;
  onSubmit: (payload: { connectionId: string; tableIds: string[] }) => Promise<DatasourceRegisterResult>;
}) {
  const [connectionId, setConnectionId] = useState(connections[0]?.connectionId ?? '');
  const [dbs, setDbs] = useState<{ items: DatabaseNode[]; loading: boolean; error: string }>({
    items: [], loading: false, error: '',
  });
  const [dbId, setDbId] = useState('');
  const [tables, setTables] = useState<{ items: TableNode[]; loading: boolean; error: string }>({
    items: [], loading: false, error: '',
  });
  const [selectedTableIds, setSelectedTableIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<DatasourceRegisterResult>();
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!connectionId) {
      setDbs({ items: [], loading: false, error: '' });
      return undefined;
    }
    const controller = new AbortController();
    setDbs((current) => ({ ...current, loading: true, error: '' }));
    setDbId('');
    setTables({ items: [], loading: false, error: '' });
    setSelectedTableIds([]);
    void skillsQuery<unknown>('databases', {
      connectionId,
      pageNo: 1,
      pageSize: 200,
    }, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        setDbs({ items: normalizeDatabaseList(raw).items, loading: false, error: '' });
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setDbs((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [connectionId, reload]);

  const selectedDb = dbs.items.find((node) => node.key === dbId);

  useEffect(() => {
    if (!connectionId || !selectedDb) {
      setTables({ items: [], loading: false, error: '' });
      return undefined;
    }
    const controller = new AbortController();
    setTables((current) => ({ ...current, loading: true, error: '' }));
    setSelectedTableIds([]);
    void skillsQuery<unknown>('tables', {
      connectionId,
      ...(selectedDb.path.length > 0 ? { parentPath: JSON.stringify(selectedDb.path) } : {}),
      pageNo: 1,
      pageSize: 200,
    }, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        setTables({ items: normalizeTableList(raw).items, loading: false, error: '' });
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setTables((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [connectionId, dbId, reload]);

  function toggleTable(tableName: string) {
    setSelectedTableIds((current) => (
      current.includes(tableName)
        ? current.filter((entry) => entry !== tableName)
        : [...current, tableName]
    ));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!connectionId) {
      setError(t('knowledgeRegisterNeedConnection'));
      return;
    }
    if (selectedTableIds.length === 0) {
      setError(t('knowledgeRegisterNeedTables'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      const summary = await onSubmit({ connectionId, tableIds: selectedTableIds });
      if (summary.failCount > 0) setResult(summary);
      else onClose();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <Modal title={t('knowledgeRegisterResultTitle')} onClose={onClose} t={t}>
        <div style={{ fontSize: 13, lineHeight: '20px', marginBottom: 10 }}>
          {t('knowledgeRegisterResultSummary', {
            success: result.successCount,
            fail: result.failCount,
          })}
        </div>
        {result.failList.length > 0 && (
          <div style={styles.errorBox}>
            {result.failList.map((item) => (
              <div key={item.tableId}>{item.tableId || '—'}：{item.errorMsg || '—'}</div>
            ))}
            {result.failList.some((item) => isLoginRequiredMessage(item.errorMsg || '')) && (
              <div style={{ marginTop: 8 }}><LoginEntryButton t={t} /></div>
            )}
          </div>
        )}
        <div style={styles.modalFoot}>
          <button type="button" style={styles.primaryButton} onClick={onClose}>{t('commonClose')}</button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={t('knowledgeRegisterTitle')} onClose={onClose} t={t} wide>
      <form onSubmit={(event) => { void submit(event); }}>
        <div style={{ ...styles.hint, marginBottom: 12 }}>
          {t('knowledgeRegisterRepo', { name: repo.name })}
        </div>
        {connections.length === 0 ? (
          <div style={styles.empty}>
            <div>{t('knowledgeRegisterNeedConnection')}</div>
            <button
              type="button"
              style={{ ...styles.primaryButton, marginTop: 10 }}
              onClick={() => { onGoConnections(); onClose(); }}
            >
              {t('knowledgeGoConnections')}
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 12 }}>
              <Field label={t('knowledgeRegisterConnection')} required>
                <select
                  style={styles.select}
                  value={connectionId}
                  onChange={(event) => setConnectionId(event.target.value)}
                >
                  {connections.map((conn) => (
                    <option key={conn.connectionId} value={conn.connectionId}>
                      {conn.name} ({conn.engineCode || '—'})
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={t('knowledgeRegisterDatabase')} required>
                <select
                  style={styles.select}
                  value={dbId}
                  disabled={dbs.loading || dbs.items.length === 0}
                  onChange={(event) => setDbId(event.target.value)}
                >
                  <option value="">{dbs.loading ? t('commonLoading') : t('knowledgeRegisterSelectDatabase')}</option>
                  {dbs.items.map((node) => (
                    <option key={node.key} value={node.key}>
                      {node.path.length > 0 ? node.path.join(' / ') : node.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {dbs.error && <ErrorNotice error={dbs.error} t={t} style={{ marginBottom: 10 }} />}
            {tables.error && <ErrorNotice error={tables.error} t={t} style={{ marginBottom: 10 }} />}
            {!selectedDb && !dbs.loading && dbs.items.length > 0 && (
              <div style={{ ...styles.hint, marginBottom: 10 }}>{t('knowledgeRegisterSelectDatabase')}</div>
            )}
            {selectedDb && (
              <div style={{ marginTop: 6 }}>
                <div style={{ ...styles.hint, marginBottom: 6 }}>
                  {t('knowledgeRegisterTablesTitle')} · {t('knowledgeRegisterSelectedCount', { count: selectedTableIds.length })}
                </div>
                {tables.loading && <div style={styles.hint}>{t('commonLoading')}</div>}
                {!tables.loading && tables.items.length === 0 && (
                  <div style={styles.empty}>{t('knowledgeRegisterTablesEmpty')}</div>
                )}
                {!tables.loading && tables.items.length > 0 && (
                  <div style={{
                    border: `1px solid ${colors.border}`,
                    borderRadius: 8,
                    maxHeight: 280,
                    overflowY: 'auto',
                  }}>
                    {tables.items.map((table) => {
                      const checked = selectedTableIds.includes(table.tableName);
                      return (
                        <label
                          key={table.key}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 8,
                            padding: '7px 10px',
                            borderBottom: `1px solid ${colors.border}`,
                            fontSize: 12.5,
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleTable(table.tableName)}
                            style={{ marginTop: 3 }}
                          />
                          <span style={{ minWidth: 0 }}>
                            <span style={styles.mono}>{table.tableName}</span>
                            {table.type && <span style={{ ...styles.badge, marginInlineStart: 6 }}>{table.type}</span>}
                            {table.comment && (
                              <span style={{ display: 'block', color: colors.muted }}>{table.comment}</span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
        {error && <ErrorNotice error={error} t={t} style={{ marginTop: 10 }} />}
        <div style={styles.modalFoot}>
          <button type="button" style={styles.outlineButton} onClick={onClose} disabled={busy}>{t('commonCancel')}</button>
          {connections.length > 0 && (
            <button type="submit" style={styles.primaryButton} disabled={busy || !selectedDb || selectedTableIds.length === 0}>
              {busy ? t('commonSaving') : t('knowledgeRegisterSubmit')}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}

function KnowledgeUploadDialog({
  t,
  repo,
  onClose,
  onSubmit,
}: {
  t: Translate;
  repo: SemanticRepo;
  onClose: () => void;
  onSubmit: (file: File, name: string, description: string) => Promise<void>;
}) {
  const [file, setFile] = useState<File>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!file) {
      setError(t('knowledgeUploadNeedFile'));
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError(t('knowledgeUploadTooLarge'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit(file, name.trim(), description.trim());
      onClose();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={t('knowledgeUploadTitle')} onClose={onClose} t={t}>
      <form onSubmit={(event) => { void submit(event); }}>
        <div style={{ ...styles.hint, marginBottom: 12 }}>
          {t('knowledgeUploadRepo', { name: repo.name })}
        </div>
        <Field label={t('knowledgeUploadFileLabel')} required hint={t('knowledgeUploadFileHint')}>
          <input
            style={styles.input}
            type="file"
            accept=".md,.csv,.txt,.docx,.pdf,.ppt,.pptx,.jpg,.jpeg,.png,.svg,.js,.ts,.tsx,.jsx,.html,.css,.scss,.less,.py,.java,.go,.cpp,.c,.rs,.rb,.php,.json,.xml,.yaml,.yml,.toml,.env"
            onChange={(event) => {
              const next = event.target.files?.[0];
              setFile(next);
              if (next && !name) setName(next.name.replace(/\.[^.]+$/, ''));
            }}
          />
        </Field>
        <Field label={t('knowledgeUploadNameLabel')} hint={t('knowledgeUploadNameHint')}>
          <input
            style={styles.input}
            value={name}
            maxLength={200}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label={t('knowledgeUploadDescLabel')}>
          <textarea
            style={styles.textarea}
            value={description}
            rows={3}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        {error && <ErrorNotice error={error} t={t} />}
        <div style={styles.modalFoot}>
          <button type="button" style={styles.outlineButton} onClick={onClose} disabled={busy}>{t('commonCancel')}</button>
          <button type="submit" style={styles.primaryButton} disabled={busy}>
            {busy ? t('commonSaving') : t('knowledgeUploadSubmit')}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ConnectionExplorer({
  t,
  connection,
  onGoRepos,
  onCreated,
}: {
  t: Translate;
  connection: DataConnection;
  onGoRepos: () => void;
  onCreated: () => void;
}) {
  const [databases, setDatabases] = useState<{ items: DatabaseNode[]; loading: boolean; error: string }>({
    items: [], loading: false, error: '',
  });
  const [dbId, setDbId] = useState('');
  const [tables, setTables] = useState<{ items: TableNode[]; loading: boolean; error: string }>({
    items: [], loading: false, error: '',
  });
  const [selectedTableIds, setSelectedTableIds] = useState<string[]>([]);
  const [tableKeyword, setTableKeyword] = useState('');
  const [repos, setRepos] = useState<{ items: SemanticRepo[]; loading: boolean; error: string }>({
    items: [], loading: false, error: '',
  });
  const [repoId, setRepoId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<DatasourceRegisterResult>();
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setDatabases((current) => ({ ...current, loading: true, error: '' }));
    void skillsQuery<unknown>('databases', {
      connectionId: connection.connectionId,
      pageNo: 1,
      pageSize: 200,
    }, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        const items = normalizeDatabaseList(raw).items;
        setDatabases({ items, loading: false, error: '' });
        setDbId((current) => (
          current && items.some((node) => node.key === current)
            ? current
            : (items[0]?.key ?? '')
        ));
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setDatabases((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [connection.connectionId, reload]);

  useEffect(() => {
    const controller = new AbortController();
    setRepos((current) => ({ ...current, loading: true, error: '' }));
    void skillsQuery<unknown>('repos', {
      repoType: 'user',
      pageNo: 1,
      pageSize: 500,
    }, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        const items = normalizeRepoList(raw).items.filter((repo) => repo.repoType !== 'install');
        setRepos({ items, loading: false, error: '' });
        setRepoId((current) => (
          current && items.some((repo) => repo.repoId === current)
            ? current
            : (items[0]?.repoId ?? '')
        ));
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setRepos((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [reload]);

  const selectedDb = databases.items.find((node) => node.key === dbId);

  useEffect(() => {
    if (!selectedDb) {
      setTables({ items: [], loading: false, error: '' });
      setSelectedTableIds([]);
      return undefined;
    }
    const controller = new AbortController();
    setTables((current) => ({ ...current, loading: true, error: '' }));
    setSelectedTableIds([]);
    void skillsQuery<unknown>('tables', {
      connectionId: connection.connectionId,
      ...(selectedDb.path.length > 0 ? { parentPath: JSON.stringify(selectedDb.path) } : {}),
      pageNo: 1,
      pageSize: 200,
    }, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        setTables({ items: normalizeTableList(raw).items, loading: false, error: '' });
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setTables((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [connection.connectionId, dbId, reload]);

  function toggleTable(tableName: string) {
    setSelectedTableIds((current) => (
      current.includes(tableName)
        ? current.filter((entry) => entry !== tableName)
        : [...current, tableName]
    ));
  }

  async function createItems() {
    if (!repoId) {
      setError(t('connExplorerNeedRepo'));
      return;
    }
    if (selectedTableIds.length === 0) {
      setError(t('connExplorerNeedTables'));
      return;
    }
    setBusy(true);
    setError('');
    setResult(undefined);
    try {
      const raw = await skillsRequest<unknown>('knowledge-item-register', {
        method: 'POST',
        body: {
          repoId,
          connectionId: connection.connectionId,
          tables: selectedTableIds.map((tableId) => ({ tableId })),
        },
      });
      const summary = normalizeDatasourceRegisterResult(raw);
      setResult(summary);
      if (summary.failCount === 0) setSelectedTableIds([]);
      onCreated();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  const filteredTables = tableKeyword.trim()
    ? tables.items.filter((table) => (
      `${table.tableName} ${table.comment}`.toLowerCase().includes(tableKeyword.trim().toLowerCase())
    ))
    : tables.items;

  return (
    <div style={{ ...styles.card, marginTop: -4, marginBottom: 12 }}>
      <div style={styles.between}>
        <div>
          <strong style={{ fontSize: 13.5 }}>{t('connExplorerTitle')}</strong>
          <div style={{ ...styles.hint, marginTop: 3 }}>
            {t('connExplorerConnection', { name: connection.name })}
          </div>
        </div>
        <button
          type="button"
          style={styles.outlineButton}
          disabled={databases.loading || tables.loading || repos.loading}
          onClick={() => setReload((value) => value + 1)}
        >
          {databases.loading || tables.loading ? t('commonLoading') : t('commonRefresh')}
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(160px, 1fr) minmax(160px, 1fr)', gap: 10, marginTop: 10 }}>
        <Field label={t('connExplorerDatabase')}>
          <select
            style={styles.select}
            value={dbId}
            disabled={databases.loading || databases.items.length === 0}
            onChange={(event) => setDbId(event.target.value)}
          >
            {databases.items.length === 0 && <option value="">{t('knowledgeRegisterSelectDatabase')}</option>}
            {databases.items.map((node) => (
              <option key={node.key} value={node.key}>{node.name}</option>
            ))}
          </select>
        </Field>
        <Field label={t('connExplorerTableSearch')}>
          <input
            style={styles.input}
            value={tableKeyword}
            onChange={(event) => setTableKeyword(event.target.value)}
          />
        </Field>
      </div>
      {databases.error && <ErrorNotice error={databases.error} t={t} style={{ marginBottom: 10 }} />}
      {tables.error && <ErrorNotice error={tables.error} t={t} style={{ marginBottom: 10 }} />}
      {!tables.loading && !tables.error && filteredTables.length === 0 && (
        <div style={{ ...styles.hint, marginBottom: 10 }}>{t('connExplorerTablesEmpty')}</div>
      )}
      {filteredTables.length > 0 && (
        <div style={{ border: `1px solid ${colors.border}`, borderRadius: 8, overflow: 'hidden', maxHeight: 320, overflowY: 'auto' }}>
          {filteredTables.map((table) => {
            const checked = selectedTableIds.includes(table.tableName);
            return (
              <label
                key={table.key}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '7px 10px',
                  borderBottom: `1px solid ${colors.border}`,
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleTable(table.tableName)}
                  style={{ marginTop: 3 }}
                />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ ...styles.mono, fontWeight: 500 }}>{table.tableName}</span>
                  {table.type && <span style={{ ...styles.badge, marginInlineStart: 6 }}>{table.type}</span>}
                  {table.comment && (
                    <span style={{ display: 'block', color: colors.muted, wordBreak: 'break-word' }}>{table.comment}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      )}
      <div style={{ marginTop: 8, ...styles.hint }}>
        {t('connExplorerSelectedCount', { count: selectedTableIds.length })}
      </div>
      {repos.error && <ErrorNotice error={repos.error} t={t} style={{ marginTop: 10 }} />}
      {!repos.loading && !repos.error && repos.items.length === 0 && (
        <div style={{ ...styles.empty, marginTop: 10 }}>
          <div>{t('connExplorerNeedRepo')}</div>
          <button type="button" style={{ ...styles.primaryButton, marginTop: 10 }} onClick={onGoRepos}>
            {t('knowledgeGoRepos')}
          </button>
        </div>
      )}
      {repos.items.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
          <label style={{ display: 'grid', gap: 4, flex: '1 1 220px', fontSize: 12.5 }}>
            <span style={{ color: colors.muted }}>{t('connExplorerTargetRepo')}</span>
            <select style={styles.select} value={repoId} onChange={(event) => setRepoId(event.target.value)}>
              {repos.items.map((repo) => (
                <option key={repo.repoId} value={repo.repoId}>{repo.name}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            style={styles.primaryButton}
            disabled={busy || !repoId || selectedTableIds.length === 0}
            onClick={() => { void createItems(); }}
          >
            {busy ? t('commonSaving') : t('connExplorerCreate', { count: selectedTableIds.length })}
          </button>
        </div>
      )}
      {error && <ErrorNotice error={error} t={t} style={{ marginTop: 10 }} />}
      {result && (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 12.5, color: result.failCount > 0 ? colors.error : colors.success }}>
            {t('knowledgeRegisterResultSummary', {
              success: result.successCount,
              fail: result.failCount,
            })}
          </div>
          {result.failList.length > 0 && (
            <div style={{ ...styles.errorBox, marginTop: 8 }}>
              {result.failList.map((item) => (
                <div key={item.tableId}>{item.tableId || '—'}：{item.errorMsg || '—'}</div>
              ))}
              {result.failList.some((item) => isLoginRequiredMessage(item.errorMsg || '')) && (
                <div style={{ marginTop: 8 }}><LoginEntryButton t={t} /></div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ConfirmDialog({
  t,
  title,
  message,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  t: Translate;
  title: string;
  message: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={title} onClose={onClose} t={t}>
      <p style={{ margin: '0 0 12px', fontSize: 13, lineHeight: '20px', color: colors.muted }}>{message}</p>
      {error && <ErrorNotice error={error} t={t} />}
      <div style={styles.modalFoot}>
        <button type="button" style={styles.outlineButton} onClick={onClose} disabled={busy}>{t('commonCancel')}</button>
        <button type="button" style={styles.dangerButton} onClick={() => { void confirm(); }} disabled={busy}>
          {busy ? t('commonDeleting') : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function SkillsPanel({
  t,
  getLocaleId: _getLocaleId,
  section,
  active,
  onSectionChange,
  onGoConversation,
  onAskRecommended,
}: {
  t: Translate;
  getLocaleId?: () => string | undefined;
  section: 'repos' | 'connections' | 'knowledge';
  active: boolean;
  onSectionChange?: (section: 'repos' | 'connections' | 'knowledge') => void;
  onGoConversation?: (repoId: string) => void;
  onAskRecommended?: (repoId: string, question: string) => void;
}) {
  const dark = useDarkTheme();
  const themeVars = dark ? {
    '--ai-primary-button-bg': 'var(--dsw-alias-button-primary-dimmed)',
    '--ai-primary-button-fg': 'var(--dsw-alias-label-primary)',
    '--ai-primary-button-border': 'var(--dsw-alias-border-l2)',
  } : {};
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string }>();
  const [repos, setRepos] = useState<{
    items: SemanticRepo[]; total?: number; hasMore: boolean; loading: boolean; error: string;
  }>({ items: [], hasMore: false, loading: false, error: '' });
  const [repoType, setRepoType] = useState<RepoType>('all');
  const [repoPage, setRepoPage] = useState(1);
  const [reposReload, setReposReload] = useState(0);

  const [connections, setConnections] = useState<{
    items: DataConnection[]; loading: boolean; error: string;
  }>({ items: [], loading: false, error: '' });
  const [connectionsReload, setConnectionsReload] = useState(0);
  const [connKeywordInput, setConnKeywordInput] = useState('');
  const [connKeyword, setConnKeyword] = useState('');
  const [connTest, setConnTest] = useState<Record<string, { loading?: boolean; result?: VerifyResult; error?: string }>>({});
  const [expandedConnectionId, setExpandedConnectionId] = useState('');

  const [knowledgeLibs, setKnowledgeLibs] = useState<{
    items: SemanticRepo[]; loading: boolean; error: string;
  }>({ items: [], loading: false, error: '' });
  const [knowledgeLibId, setKnowledgeLibId] = useState('');
  const [knowledgeItems, setKnowledgeItems] = useState<{
    map: Record<string, KnowledgeItem[]>; loading: boolean; error: string;
  }>({ map: {}, loading: false, error: '' });
  const [knowledgeReload, setKnowledgeReload] = useState(0);
  const [authRevision, setAuthRevision] = useState(0);
  const [itemKeywordInput, setItemKeywordInput] = useState('');
  const [itemKeyword, setItemKeyword] = useState('');
  const [knowledgeDetail, setKnowledgeDetail] = useState<KnowledgeItem>();
  const [knowledgeCreateDialog, setKnowledgeCreateDialog] = useState<'register' | 'upload'>();

  const [engines, setEngines] = useState<{
    items: ConnectionEngine[]; loading: boolean; error: string; loaded: boolean;
  }>({ items: [], loading: false, error: '', loaded: false });
  const [repoDialog, setRepoDialog] = useState<{ mode: 'create' | 'edit'; repo?: SemanticRepo }>();
  const [connDialog, setConnDialog] = useState<{ mode: 'create' | 'edit'; conn?: DataConnection; requestId?: string }>();
  const [confirmDelete, setConfirmDelete] = useState<{ kind: 'repo' | 'connection'; id: string; name: string }>();
  const [detail, setDetail] = useState<{
    kind: 'repo' | 'connection'; loading: boolean; error: string; repo?: SemanticRepo; conn?: DataConnection;
  }>();
  const detailSeq = useRef(0);
  const [recommendedRepoId, setRecommendedRepoId] = useState('');
  const [recommendedState, setRecommendedState] = useState<{
    items: RecommendedQuestion[];
    loading: boolean;
    error: string;
    pageNo: number;
    pageSize: number;
    total?: number;
    hasMore?: boolean;
  }>({ items: [], loading: false, error: '', pageNo: 1, pageSize: 3 });
  const recommendedSeq = useRef(0);

  useEffect(() => {
    const onSignedIn = () => setAuthRevision((value) => value + 1);
    window.addEventListener(PLATFORM_SIGNED_IN_EVENT, onSignedIn);
    return () => window.removeEventListener(PLATFORM_SIGNED_IN_EVENT, onSignedIn);
  }, []);

  useEffect(() => {
    if (authRevision > 0 && recommendedRepoId) {
      void loadRecommendedQuestions(recommendedRepoId, 1);
    }
  }, [authRevision]);

  useEffect(() => {
    if (!active || section !== 'repos') return undefined;
    const controller = new AbortController();
    const show = (all: SemanticRepo[], loading: boolean, error = ''): void => {
      const filtered = repoType === 'all'
        ? all
        : all.filter((repo) => repo.repoType === repoType);
      const start = (repoPage - 1) * REPO_PAGE_SIZE;
      const items = filtered.slice(start, start + REPO_PAGE_SIZE);
      setRepos({
        items,
        total: filtered.length,
        hasMore: start + items.length < filtered.length,
        loading,
        error,
      });
    };
    const cached = getCachedSemanticRepos();
    if (cached) {
      const fresh = isSemanticRepoCacheFresh();
      show(cached, !fresh);
      if (fresh) return () => controller.abort();
    } else {
      setRepos((current) => ({ ...current, loading: true, error: '' }));
    }
    void refreshSemanticRepoCache()
      .then((all) => {
        if (controller.signal.aborted) return;
        show(all, false);
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setRepos((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [active, section, repoType, repoPage, reposReload, authRevision]);

  useEffect(() => {
    if (!active) return undefined;
    const controller = new AbortController();
    setConnections((current) => ({ ...current, loading: true, error: '' }));
    void skillsQuery<unknown>('connections', connKeyword ? { keyword: connKeyword } : {}, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        setConnections({ items: normalizeConnectionList(raw).items, loading: false, error: '' });
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setConnections((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [active, connKeyword, connectionsReload, authRevision]);

  useEffect(() => {
    if (!active || section !== 'knowledge') return undefined;
    const controller = new AbortController();
    setKnowledgeLibs((current) => ({ ...current, loading: true, error: '' }));
    void skillsQuery<unknown>('repos', {
      repoType: 'all',
      pageNo: 1,
      pageSize: 500,
    }, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        setKnowledgeLibs({ items: normalizeRepoList(raw).items, loading: false, error: '' });
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setKnowledgeLibs((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [active, section, knowledgeReload, authRevision]);

  useEffect(() => {
    if (!active || section !== 'knowledge') return undefined;
    const controller = new AbortController();
    setKnowledgeItems((current) => ({ ...current, loading: true, error: '' }));
    void skillsQuery<unknown>('knowledge-items', {}, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        setKnowledgeItems({
          map: normalizeKnowledgeItemsByRepo(raw),
          loading: false,
          error: '',
        });
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        setKnowledgeItems((current) => ({ ...current, loading: false, error: errorMessage(reason) }));
      });
    return () => controller.abort();
  }, [active, section, knowledgeReload, authRevision]);

  useEffect(() => {
    if (knowledgeLibs.items.length === 0) return;
    if (!knowledgeLibId || !knowledgeLibs.items.some((item) => item.repoId === knowledgeLibId)) {
      setKnowledgeLibId(knowledgeLibs.items[0].repoId);
    }
  }, [knowledgeLibs.items, knowledgeLibId]);

  useEffect(() => {
    setItemKeyword('');
    setItemKeywordInput('');
    setKnowledgeDetail(undefined);
    setKnowledgeCreateDialog(undefined);
  }, [knowledgeLibId]);

  const loadEngines = useCallback(async (force = false) => {
    if (!force && (engines.loading || engines.loaded)) return;
    setEngines((current) => ({ ...current, loading: true, error: '' }));
    try {
      const raw = await skillsQuery<unknown>('connection-engines', {});
      setEngines({ items: normalizeEngines(raw), loading: false, error: '', loaded: true });
    } catch (reason) {
      setEngines((current) => ({ ...current, loading: false, error: errorMessage(reason), loaded: false }));
    }
  }, [engines.loading, engines.loaded]);

  const reloadRepos = () => {
    invalidateSemanticRepoCache();
    setReposReload((value) => value + 1);
  };
  const reloadConnections = () => setConnectionsReload((value) => value + 1);

  async function loadRecommendedQuestions(repoId: string, pageNo = 1): Promise<void> {
    const seq = ++recommendedSeq.current;
    setRecommendedState((current) => ({
      ...current,
      ...(pageNo === 1 ? { items: [] } : {}),
      loading: true,
      error: '',
      pageNo,
    }));
    try {
      const raw = await skillsQuery<unknown>('recommended-queries', {
        repoId,
        pageNo,
        pageSize: 3,
      });
      if (seq !== recommendedSeq.current) return;
      const list = normalizeRecommendedQuestionList(raw);
      setRecommendedState({
        items: list.items,
        loading: false,
        error: '',
        pageNo: list.pageNo ?? pageNo,
        pageSize: list.pageSize ?? 20,
        ...(list.total !== undefined ? { total: list.total } : {}),
        ...(list.hasMore !== undefined ? { hasMore: list.hasMore } : {}),
      });
    } catch (reason) {
      if (seq !== recommendedSeq.current) return;
      setRecommendedState((current) => ({
        ...current,
        ...(pageNo === 1 ? { items: [] } : {}),
        loading: false,
        error: errorMessage(reason),
        pageNo,
      }));
    }
  }

  function toggleRecommendedQuestions(repoId: string): void {
    if (recommendedRepoId === repoId) {
      recommendedSeq.current += 1;
      setRecommendedRepoId('');
      return;
    }
    setRecommendedRepoId(repoId);
    void loadRecommendedQuestions(repoId, 1);
  }

  function openEngineDialog(mode: 'create' | 'edit', conn?: DataConnection) {
    setConnDialog({
      mode,
      ...(conn ? { conn } : {}),
      ...(mode === 'create'
        ? {
            requestId: typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
              ? `visual-report-${crypto.randomUUID()}`
              : `visual-report-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
          }
        : {}),
    });
    void loadEngines();
  }

  async function openRepoDetail(repo: SemanticRepo) {
    const seq = ++detailSeq.current;
    setDetail({ kind: 'repo', loading: true, error: '' });
    try {
      const raw = await skillsQuery<unknown>('repo', { repoId: repo.repoId });
      if (detailSeq.current !== seq) return;
      setDetail({ kind: 'repo', loading: false, error: '', repo: { ...normalizeRepo(raw), repoId: repo.repoId } });
    } catch (reason) {
      if (detailSeq.current !== seq) return;
      setDetail({ kind: 'repo', loading: false, error: errorMessage(reason) });
    }
  }

  async function openConnectionDetail(conn: DataConnection) {
    const seq = ++detailSeq.current;
    setDetail({ kind: 'connection', loading: true, error: '' });
    try {
      const raw = await skillsQuery<unknown>('connection', { connectionId: conn.connectionId });
      if (detailSeq.current !== seq) return;
      setDetail({ kind: 'connection', loading: false, error: '', conn: { ...normalizeConnection(raw), connectionId: conn.connectionId } });
    } catch (reason) {
      if (detailSeq.current !== seq) return;
      setDetail({ kind: 'connection', loading: false, error: errorMessage(reason) });
    }
  }

  function closeDetail() {
    detailSeq.current += 1;
    setDetail(undefined);
  }

  async function createRepo(values: { name: string; desc: string }) {
    await skillsRequest('repos', { method: 'POST', body: values });
    setNotice({ tone: 'ok', text: t('repoCreatedNotice', { name: values.name }) });
    reloadRepos();
  }

  async function updateRepo(values: { repoId?: string; name: string; desc: string }) {
    await skillsRequest('repo', {
      method: 'PATCH',
      body: { repoId: values.repoId, name: values.name, desc: values.desc },
    });
    setNotice({ tone: 'ok', text: t('repoUpdatedNotice', { name: values.name }) });
    reloadRepos();
  }

  async function submitConnection(mode: 'create' | 'edit', payload: Record<string, unknown>) {
    if (mode === 'create') {
      await skillsRequest('connections', { method: 'POST', body: payload });
      setNotice({ tone: 'ok', text: t('connCreatedNotice', { name: asString(payload.name) }) });
    } else {
      await skillsRequest('connection', { method: 'PATCH', body: payload });
      setNotice({ tone: 'ok', text: t('connUpdatedNotice', { name: asString(payload.name) }) });
    }
    reloadConnections();
  }

  async function testConnection(payload: Record<string, unknown>): Promise<VerifyResult> {
    const raw = await skillsRequest<unknown>('connection-verify', { method: 'POST', body: payload });
    return normalizeVerifyResult(raw);
  }

  async function testSavedConnection(connectionId: string) {
    setConnTest((current) => ({ ...current, [connectionId]: { loading: true } }));
    try {
      const raw = await skillsRequest<unknown>('connection-verify', {
        method: 'POST',
        body: { connectionId },
      });
      const result = normalizeVerifyResult(raw);
      setConnTest((current) => ({ ...current, [connectionId]: { result } }));
      setNotice({
        tone: result.ok ? 'ok' : 'error',
        text: result.ok ? t('connTestSuccess') : t('connTestFailed'),
      });
    } catch (reason) {
      const message = errorMessage(reason);
      setConnTest((current) => ({ ...current, [connectionId]: { error: message } }));
      setNotice({ tone: 'error', text: message });
    }
  }

  async function deleteTarget() {
    if (!confirmDelete) return;
    if (confirmDelete.kind === 'repo') {
      await skillsRequest('repo', { method: 'DELETE', query: { repoId: confirmDelete.id } });
      setNotice({ tone: 'ok', text: t('repoDeletedNotice', { name: confirmDelete.name }) });
      reloadRepos();
    } else {
      await skillsRequest('connection', { method: 'DELETE', query: { connectionId: confirmDelete.id } });
      setNotice({ tone: 'ok', text: t('connDeletedNotice', { name: confirmDelete.name }) });
      reloadConnections();
    }
  }

  function renderRepos() {
    return (
      <div>
        <div style={styles.sectionHead}>
          <div>
            <h2 style={styles.h2}>{t('reposTitle')}</h2>
            <p style={styles.hint}>{t('reposHint')}</p>
          </div>
          <div style={styles.actions}>
            <button type="button" style={styles.outlineButton} onClick={reloadRepos} disabled={repos.loading}>
              {repos.loading ? t('commonLoading') : t('commonRefresh')}
            </button>
            <button type="button" style={styles.primaryButton} onClick={() => setRepoDialog({ mode: 'create' })}>
              {t('repoCreateButton')}
            </button>
          </div>
        </div>
        <div
          role="tablist"
          aria-label={t('repoTypeLabel')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            marginBottom: 12,
            borderBottom: `1px solid ${colors.border}`,
            overflowX: 'auto',
          }}
        >
          {REPO_TYPES.map((type) => {
            const isActive = repoType === type;
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={isActive}
                style={{
                  ...styles.tab,
                  borderBottom: `2px solid ${isActive ? colors.brand : 'transparent'}`,
                  color: isActive ? colors.text : colors.muted,
                  fontWeight: isActive ? 600 : 400,
                }}
                onClick={() => {
                  if (repoType === type) {
                    reloadRepos();
                  } else {
                    setRepoType(type);
                  }
                  setRepoPage(1);
                }}
              >
                {repoTypeLabel(type, t)}
              </button>
            );
          })}
        </div>
        {repos.error && <ErrorNotice error={repos.error} t={t} style={{ marginBottom: 10 }} />}
        {repos.loading && repos.items.length === 0 && <div style={{ ...styles.empty, marginBottom: 10 }}>{t('commonLoading')}</div>}
        {!repos.loading && !repos.error && repos.items.length === 0 && (
          <div style={styles.empty}>{t('reposEmpty')}</div>
        )}
        {repos.items.map((repo) => (
          <div
            key={repo.repoId}
            style={{ ...styles.itemCard, display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={styles.row}>
                <strong style={{ fontSize: 14, wordBreak: 'break-word' }}>{repo.name}</strong>
                <span style={styles.badge}>{repoTypeLabel(repo.repoType, t)}</span>
              </div>
              {repo.description && <p style={styles.desc}>{repo.description}</p>}
              {(repo.owner || repo.updatedAt) && (
                <div style={styles.meta}>
                  {repo.owner && <span>{t('repoOwner', { owner: repo.owner })}</span>}
                  {repo.updatedAt && <span>{t('repoUpdated', { time: formatTime(repo.updatedAt) })}</span>}
                </div>
              )}
            </div>
            <div style={{ ...styles.actions, justifyContent: 'flex-start', width: '100%' }}>
              {onGoConversation && (
                <GoConversationButton t={t} onClick={() => onGoConversation(repo.repoId)} />
              )}
              <button
                type="button"
                style={styles.outlineButton}
                onClick={() => {
                  setKnowledgeLibId(repo.repoId);
                  onSectionChange?.('knowledge');
                }}
              >
                {t('repoViewItems')}
              </button>
              <button type="button" style={styles.outlineButton} onClick={() => { void openRepoDetail(repo); }}>
                {t('commonDetail')}
              </button>
              {onAskRecommended && repo.repoType === 'install' && (
                <button
                  type="button"
                  style={styles.outlineButton}
                  aria-expanded={recommendedRepoId === repo.repoId}
                  onClick={() => toggleRecommendedQuestions(repo.repoId)}
                >
                  {recommendedRepoId === repo.repoId
                    ? t('recommendedQuestionsCollapse')
                    : t('recommendedQuestionsButton')}
                </button>
              )}
              {repo.repoType !== 'install' && (
                <>
                  <button type="button" style={styles.outlineButton} onClick={() => setRepoDialog({ mode: 'edit', repo })}>
                    {t('commonEdit')}
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.outlineButton, color: colors.error }}
                    onClick={() => setConfirmDelete({ kind: 'repo', id: repo.repoId, name: repo.name })}
                  >
                    {t('commonDelete')}
                  </button>
                </>
              )}
            </div>
            {onAskRecommended && repo.repoType === 'install' && recommendedRepoId === repo.repoId && (
              <div style={{ marginTop: 2, paddingTop: 10, borderTop: `1px solid ${colors.border}` }}>
                <div style={styles.between}>
                  <strong style={{ fontSize: 12.5 }}>{t('recommendedQuestionsTitle')}</strong>
                  <button
                    type="button"
                    style={styles.outlineButton}
                    disabled={recommendedState.loading}
                    onClick={() => {
                      void loadRecommendedQuestions(repo.repoId, recommendedState.pageNo);
                    }}
                  >
                    {recommendedState.loading ? t('commonLoading') : t('commonRefresh')}
                  </button>
                </div>
                <div style={{ ...styles.hint, marginTop: 4 }}>{t('recommendedQuestionsHint')}</div>
                {recommendedState.error && (
                  <div style={{ marginTop: 8 }}>
                    <ErrorNotice error={recommendedState.error} t={t} />
                    <div style={{ marginTop: 8 }}>
                      <button
                        type="button"
                        style={styles.primaryButton}
                        onClick={() => { void loadRecommendedQuestions(repo.repoId, 1); }}
                      >
                        {t('commonRefresh')}
                      </button>
                    </div>
                  </div>
                )}
                {recommendedState.loading && recommendedState.items.length === 0 && (
                  <div style={{ ...styles.hint, marginTop: 8 }}>{t('recommendedQuestionsLoading')}</div>
                )}
                {!recommendedState.loading && !recommendedState.error && recommendedState.items.length === 0 && (
                  <div style={{ ...styles.hint, marginTop: 8 }}>{t('recommendedQuestionsEmpty')}</div>
                )}
                {recommendedState.items.length > 0 && (
                  <div style={{ display: 'grid', gap: 6, marginTop: 8 }}>
                    {recommendedState.items.slice(0, 3).map((question, index) => (
                      <button
                        key={`${question.id || index}:${question.name}`}
                        type="button"
                        title={question.description || question.name}
                        onClick={() => onAskRecommended(repo.repoId, question.name)}
                        style={{
                          textAlign: 'left',
                          border: `1px solid ${colors.border}`,
                          borderRadius: 8,
                          background: colors.layer2,
                          color: colors.text,
                          padding: '8px 10px',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        <div style={{ fontSize: 12.5, lineHeight: '19px', fontWeight: 500, wordBreak: 'break-word' }}>
                          {question.name}
                        </div>
                        {question.description && question.description.trim() !== question.name.trim() && (
                          <div style={{ ...styles.hint, marginTop: 2, wordBreak: 'break-word' }}>
                            {question.description}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {(repos.items.length > 0 || (repos.total ?? 0) > 0) && (
          <Pagination
            t={t}
            pageNo={repoPage}
            {...(repos.total !== undefined ? { total: repos.total } : {})}
            hasMore={repos.hasMore}
            onPage={(next) => setRepoPage(next)}
          />
        )}
      </div>
    );
  }

  function renderConnections() {
    return (
      <div>
        <div style={styles.sectionHead}>
          <div>
            <h2 style={styles.h2}>{t('connectionsTitle')}</h2>
            <p style={styles.hint}>{t('connectionsHint')}</p>
          </div>
          <div style={styles.actions}>
            <button type="button" style={styles.outlineButton} onClick={reloadConnections} disabled={connections.loading}>
              {connections.loading ? t('commonLoading') : t('commonRefresh')}
            </button>
            <button type="button" style={styles.primaryButton} onClick={() => openEngineDialog('create')}>
              {t('connCreateButton')}
            </button>
          </div>
        </div>
        <div style={styles.toolbar}>
          <input
            style={styles.inlineInput}
            value={connKeywordInput}
            placeholder={t('connSearchPlaceholder')}
            onChange={(event) => setConnKeywordInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                setConnKeyword(connKeywordInput.trim());
                reloadConnections();
              }
            }}
          />
          <button
            type="button"
            style={styles.outlineButton}
            onClick={() => {
              setConnKeyword(connKeywordInput.trim());
              reloadConnections();
            }}
          >
            {t('commonSearch')}
          </button>
          {connKeyword && (
            <button
              type="button"
              style={styles.button}
              onClick={() => {
                setConnKeywordInput('');
                setConnKeyword('');
                reloadConnections();
              }}
            >
              {t('commonClear')}
            </button>
          )}
        </div>
        {connections.error && <ErrorNotice error={connections.error} t={t} style={{ marginBottom: 10 }} />}
        {connections.loading && connections.items.length === 0 && <div style={{ ...styles.empty, marginBottom: 10 }}>{t('commonLoading')}</div>}
        {!connections.loading && !connections.error && connections.items.length === 0 && (
          <div style={styles.empty}>{t('connectionsEmpty')}</div>
        )}
        {connections.items.map((conn) => {
          const test = connTest[conn.connectionId];
          const expanded = expandedConnectionId === conn.connectionId;
          return (
            <div key={conn.connectionId}>
              <div style={{ ...styles.itemCard, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={styles.row}>
                    <button
                      type="button"
                      style={{
                        ...styles.outlineButton,
                        border: 'none',
                        padding: 0,
                        fontFamily: 'inherit',
                        fontSize: 14,
                        fontWeight: 600,
                        lineHeight: '21px',
                        whiteSpace: 'normal',
                        textAlign: 'start',
                      }}
                      onClick={() => setExpandedConnectionId(expanded ? '' : conn.connectionId)}
                    >
                      {conn.name}
                    </button>
                    {conn.engineCode && <span style={styles.badge}>{conn.engineCode}</span>}
                    {conn.authType && <span style={styles.badge}>{conn.authType}</span>}
                    {conn.hasPassword && <span style={styles.badge}>{t('connSecretBadge')}</span>}
                  </div>
                  {conn.description && <p style={styles.desc}>{conn.description}</p>}
                  <div style={styles.meta}>
                    <span style={styles.mono}>{conn.connectionId}</span>
                    {conn.updatedAt && <span>{t('repoUpdated', { time: formatTime(conn.updatedAt) })}</span>}
                  </div>
                </div>
                {test?.result && (
                  <div style={{ fontSize: 12, color: test.result.ok ? colors.success : colors.error }}>
                    {test.result.ok ? t('connTestSuccess') : t('connTestFailed')}
                    {test.result.latencyMs !== undefined ? ` · ${test.result.latencyMs} ms` : ''}
                    {test.result.message ? ` · ${test.result.message}` : ''}
                  </div>
                )}
                {test?.error && <div style={{ fontSize: 12, color: colors.error }}>{test.error}</div>}
                {test?.error && isLoginRequiredMessage(test.error) && (
                  <div><LoginEntryButton t={t} /></div>
                )}
                <div style={{ ...styles.actions, justifyContent: 'flex-start', width: '100%' }}>
                  <button
                    type="button"
                    style={styles.outlineButton}
                    onClick={() => setExpandedConnectionId(expanded ? '' : conn.connectionId)}
                  >
                    {expanded ? t('connExplorerCollapse') : t('connExplorerExpand')}
                  </button>
                  <button type="button" style={styles.outlineButton} onClick={() => { void openConnectionDetail(conn); }}>
                    {t('commonDetail')}
                  </button>
                  <button
                    type="button"
                    style={styles.outlineButton}
                    disabled={test?.loading}
                    onClick={() => { void testSavedConnection(conn.connectionId); }}
                  >
                    {test?.loading ? t('connTesting') : t('connTestButton')}
                  </button>
                  <button type="button" style={styles.outlineButton} onClick={() => openEngineDialog('edit', conn)}>
                    {t('commonEdit')}
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.outlineButton, color: colors.error }}
                    onClick={() => setConfirmDelete({ kind: 'connection', id: conn.connectionId, name: conn.name })}
                  >
                    {t('commonDelete')}
                  </button>
                </div>
              </div>
              {expanded && (
                <ConnectionExplorer
                  t={t}
                  connection={conn}
                  onGoRepos={() => onSectionChange?.('repos')}
                  onCreated={() => setKnowledgeReload((value) => value + 1)}
                />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  function renderKnowledge() {
    const selectedLib = knowledgeLibs.items.find((repo) => repo.repoId === knowledgeLibId);
    const allItems = knowledgeLibId ? (knowledgeItems.map[knowledgeLibId] ?? []) : [];
    const needle = itemKeyword.toLowerCase();
    const visibleItems = needle
      ? allItems.filter((item) => `${item.name} ${item.itemId} ${item.description}`.toLowerCase().includes(needle))
      : allItems;
    return (
      <div>
        <div style={styles.sectionHead}>
          <div>
            <h2 style={styles.h2}>{t('knowledgeTitle')}</h2>
            <p style={styles.hint}>{t('knowledgeHint')}</p>
          </div>
          <div style={styles.actions}>
            {selectedLib && onGoConversation && (
              <GoConversationButton t={t} onClick={() => onGoConversation(selectedLib.repoId)} />
            )}
            {selectedLib && selectedLib.repoType !== 'install' && (
              <>
                <button
                  type="button"
                  style={styles.outlineButton}
                  onClick={() => setKnowledgeCreateDialog('register')}
                >
                  {t('knowledgeRegisterButton')}
                </button>
              </>
            )}
            <button
              type="button"
              style={styles.outlineButton}
              onClick={() => setKnowledgeReload((value) => value + 1)}
              disabled={knowledgeLibs.loading || knowledgeItems.loading}
            >
              {knowledgeLibs.loading || knowledgeItems.loading ? t('commonLoading') : t('commonRefresh')}
            </button>
          </div>
        </div>
        <div style={styles.toolbar}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
            <span style={{ color: colors.muted }}>{t('knowledgeLibraryLabel')}</span>
            <select
              style={styles.select}
              value={knowledgeLibId}
              onChange={(event) => setKnowledgeLibId(event.target.value)}
            >
              {knowledgeLibs.items.length === 0 && <option value="">{t('knowledgeLibraryPlaceholder')}</option>}
              {knowledgeLibs.items.map((repo) => (
                <option key={repo.repoId} value={repo.repoId}>
                  {repo.name}（{repoTypeLabel(repo.repoType, t)}）
                </option>
              ))}
            </select>
          </label>
        </div>
        {knowledgeLibs.error && <ErrorNotice error={knowledgeLibs.error} t={t} style={{ marginBottom: 10 }} />}
        {knowledgeLibs.items.length === 0 && !knowledgeLibs.loading && (
          <div style={styles.empty}>
            <div>{t('knowledgeNeedLibrary')}</div>
            {onSectionChange && (
              <button type="button" style={{ ...styles.primaryButton, marginTop: 10 }} onClick={() => onSectionChange('repos')}>
                {t('knowledgeGoRepos')}
              </button>
            )}
          </div>
        )}
        {knowledgeLibs.items.length > 0 && (
          <div style={styles.card}>
            <div style={styles.between}>
              <div>
                <strong style={{ fontSize: 13.5 }}>{t('knowledgeItemsTitle')}</strong>
                {selectedLib && (
                  <div style={{ ...styles.hint, marginTop: 3 }}>
                    {t('knowledgeSelectedLibrary', { name: selectedLib.name, type: repoTypeLabel(selectedLib.repoType, t) })}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <input
                  style={styles.inlineInput}
                  value={itemKeywordInput}
                  placeholder={t('knowledgeSearchPlaceholder')}
                  onChange={(event) => setItemKeywordInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') setItemKeyword(itemKeywordInput.trim());
                  }}
                />
                <button type="button" style={styles.outlineButton} onClick={() => setItemKeyword(itemKeywordInput.trim())}>
                  {t('commonSearch')}
                </button>
                {itemKeyword && (
                  <button
                    type="button"
                    style={styles.button}
                    onClick={() => {
                      setItemKeywordInput('');
                      setItemKeyword('');
                    }}
                  >
                    {t('commonClear')}
                  </button>
                )}
              </div>
            </div>
            {selectedLib?.description && <p style={{ ...styles.desc, marginTop: 6 }}>{selectedLib.description}</p>}
            {selectedLib?.repoType === 'install' && (
              <div style={{ ...styles.hint, marginTop: 6 }}>{t('knowledgeDataPlazaReadonly')}</div>
            )}
            {knowledgeItems.error && <ErrorNotice error={knowledgeItems.error} t={t} style={{ marginTop: 10 }} />}
            {(knowledgeItems.loading || knowledgeLibs.loading) && (
              <div style={{ ...styles.hint, marginTop: 10 }}>{t('commonLoading')}</div>
            )}
            {!knowledgeItems.loading && !knowledgeItems.error && visibleItems.length === 0 && (
              <div style={{ ...styles.hint, marginTop: 10 }}>{t('knowledgeEmpty')}</div>
            )}
            {!knowledgeItems.loading && visibleItems.length > 0 && (
              <>
                <div style={{ ...styles.hint, marginTop: 8 }}>{t('knowledgeCount', { total: visibleItems.length })}</div>
                <div style={{ marginTop: 8, border: `1px solid ${colors.border}`, borderRadius: 8, overflow: 'hidden' }}>
                  <div style={{ ...styles.tableHead, gridTemplateColumns: 'minmax(150px, 1.2fr) minmax(160px, 1.4fr) auto' }}>
                    <span>{t('knowledgeColName')}</span>
                    <span>{t('knowledgeColDescription')}</span>
                    <span />
                  </div>
                  {visibleItems.map((item) => (
                    <div
                      key={`${item.itemId}:${item.name}`}
                      style={{ ...styles.tableRow, gridTemplateColumns: 'minmax(150px, 1.2fr) minmax(160px, 1.4fr) auto' }}
                    >
                      <span style={{ fontWeight: 500, wordBreak: 'break-word' }}>{item.name}</span>
                      <span style={{ color: colors.muted, wordBreak: 'break-word' }}>{item.description || '—'}</span>
                      <span style={{ textAlign: 'end' }}>
                        <button
                          type="button"
                          style={styles.outlineButton}
                          onClick={() => setKnowledgeDetail(item)}
                        >
                          {t('commonDetail')}
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  const selectedKnowledgeLib = knowledgeLibs.items.find((repo) => repo.repoId === knowledgeLibId);

  return (
    <div style={{ ...styles.page, ...themeVars } as CSSProperties}>
      <div style={styles.inner}>
        {notice && <NoticeBar notice={notice} t={t} onClose={() => setNotice(undefined)} />}
        {section === 'repos' && renderRepos()}
        {section === 'connections' && renderConnections()}
        {section === 'knowledge' && renderKnowledge()}
      </div>

      {repoDialog && (
        <RepoDialog
          t={t}
          mode={repoDialog.mode}
          {...(repoDialog.repo ? { initial: repoDialog.repo } : {})}
          onClose={() => setRepoDialog(undefined)}
          onSubmit={async (values) => {
            if (repoDialog.mode === 'create') await createRepo(values);
            else await updateRepo(values);
          }}
        />
      )}

      {connDialog && (
        <ConnectionDialog
          t={t}
          mode={connDialog.mode}
          {...(connDialog.conn ? { initial: connDialog.conn } : {})}
          {...(connDialog.requestId ? { requestId: connDialog.requestId } : {})}
          engines={engines.items}
          enginesLoading={engines.loading}
          enginesError={engines.error}
          onRetryEngines={() => { void loadEngines(true); }}
          onClose={() => setConnDialog(undefined)}
          onSubmit={(payload) => submitConnection(connDialog.mode, payload)}
          onTest={testConnection}
        />
      )}

      {confirmDelete && (
        <ConfirmDialog
          t={t}
          title={confirmDelete.kind === 'repo' ? t('repoDeleteTitle') : t('connDeleteTitle')}
          message={confirmDelete.kind === 'repo'
            ? t('repoDeleteBody', { name: confirmDelete.name })
            : t('connDeleteBody', { name: confirmDelete.name })}
          confirmLabel={t('commonDelete')}
          onClose={() => setConfirmDelete(undefined)}
          onConfirm={deleteTarget}
        />
      )}

      {detail && (
        <Modal
          title={detail.kind === 'repo' ? t('repoDetailTitle') : t('connDetailTitle')}
          onClose={closeDetail}
          t={t}
        >
          {detail.loading && <div style={styles.hint}>{t('commonLoading')}</div>}
          {detail.error && <ErrorNotice error={detail.error} t={t} />}
          {detail.kind === 'repo' && detail.repo && !detail.loading && (
            <div>
              <DetailRow label={t('repoNameLabel')}>{detail.repo.name}</DetailRow>
              <DetailRow label={t('repoDescLabel')}>{detail.repo.description || '—'}</DetailRow>
              <DetailRow label={t('repoTypeLabel')}>{repoTypeLabel(detail.repo.repoType, t)}</DetailRow>
              <DetailRow label={t('repoOwnerLabel')}>{detail.repo.owner || '—'}</DetailRow>
              <DetailRow label={t('repoCreatedLabel')}>{formatTime(detail.repo.createdAt) || '—'}</DetailRow>
              <DetailRow label={t('repoUpdatedLabel')}>{formatTime(detail.repo.updatedAt) || '—'}</DetailRow>
              {onGoConversation && (
                <div style={styles.modalFoot}>
                  <GoConversationButton
                    t={t}
                    onClick={() => {
                      const repoId = detail.repo!.repoId;
                      closeDetail();
                      onGoConversation(repoId);
                    }}
                  />
                </div>
              )}
            </div>
          )}
          {detail.kind === 'connection' && detail.conn && !detail.loading && (
            <div>
              <DetailRow label={t('connIdLabel')} mono>{detail.conn.connectionId}</DetailRow>
              <DetailRow label={t('connNameLabel')}>{detail.conn.name}</DetailRow>
              <DetailRow label={t('connDescLabel')}>{detail.conn.description || '—'}</DetailRow>
              <DetailRow label={t('connEngineLabel')} mono>{detail.conn.engineCode || '—'}</DetailRow>
              <DetailRow label={t('connAuthLabel')}>{detail.conn.authType || '—'}</DetailRow>
              <DetailRow label={t('connSecretLabel')}>{detail.conn.hasPassword ? t('connSecretConfigured') : t('connSecretNotConfigured')}</DetailRow>
              <DetailRow label={t('connCreatedLabel')}>{formatTime(detail.conn.createdAt) || '—'}</DetailRow>
              <DetailRow label={t('connUpdatedLabel')}>{formatTime(detail.conn.updatedAt) || '—'}</DetailRow>
              <div style={{ marginTop: 12 }}>
                <div style={{ ...styles.hint, marginBottom: 4 }}>{t('connParamsNonSecretLabel')}</div>
                <pre style={{ ...styles.codeArea, margin: 0, whiteSpace: 'pre-wrap' }}>
                  {JSON.stringify(detail.conn.params, null, 2)}
                </pre>
              </div>
              {(() => {
                const test = connTest[detail.conn!.connectionId];
                if (!test?.result && !test?.error) return null;
                return (
                  <div style={{
                    marginTop: 10,
                    fontSize: 12,
                    lineHeight: '19px',
                    color: test?.result?.ok ? colors.success : colors.error,
                  }}>
                    {test?.result
                      ? `${test.result.ok ? t('connTestSuccess') : t('connTestFailed')}`
                        + `${test.result.latencyMs !== undefined ? ` · ${test.result.latencyMs} ms` : ''}`
                        + `${test.result.message ? ` · ${test.result.message}` : ''}`
                      : test?.error}
                  </div>
                );
              })()}
              {(() => {
                const message = connTest[detail.conn!.connectionId]?.error;
                return message && isLoginRequiredMessage(message)
                  ? <div style={{ marginTop: 8 }}><LoginEntryButton t={t} /></div>
                  : null;
              })()}
              <div style={styles.modalFoot}>
                <button
                  type="button"
                  style={styles.outlineButton}
                  onClick={() => { void testSavedConnection(detail.conn!.connectionId); }}
                >
                  {t('connTestButton')}
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {knowledgeDetail && (
        <Modal
          title={t('knowledgeDetailTitle')}
          onClose={() => setKnowledgeDetail(undefined)}
          t={t}
          wide
        >
          <DetailRow label={t('knowledgeColName')}>{knowledgeDetail.name}</DetailRow>
          <DetailRow label={t('knowledgeColDescription')}>{knowledgeDetail.description || '—'}</DetailRow>
          <DetailRow label={t('knowledgeFieldCount')}>{String(knowledgeDetail.fields.length)}</DetailRow>
          <div style={{ marginTop: 14 }}>
            <div style={{ ...styles.hint, marginBottom: 6 }}>{t('knowledgeFieldsTitle')}</div>
            {knowledgeDetail.fields.length === 0 ? (
              <div style={styles.empty}>{t('knowledgeFieldsEmpty')}</div>
            ) : (
              <div style={{ border: `1px solid ${colors.border}`, borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ ...styles.tableHead, gridTemplateColumns: 'minmax(120px, 1fr) 100px minmax(160px, 1.6fr)' }}>
                  <span>{t('knowledgeFieldName')}</span>
                  <span>{t('knowledgeFieldType')}</span>
                  <span>{t('knowledgeFieldDescription')}</span>
                </div>
                {knowledgeDetail.fields.map((field, index) => (
                  <div
                    key={`${field.name}:${index}`}
                    style={{ ...styles.tableRow, gridTemplateColumns: 'minmax(120px, 1fr) 100px minmax(160px, 1.6fr)' }}
                  >
                    <span style={styles.mono}>{field.name}</span>
                    <span>{field.type || '—'}</span>
                    <span style={{ color: colors.muted, wordBreak: 'break-word' }}>{field.description || '—'}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}

      {knowledgeCreateDialog === 'register' && selectedKnowledgeLib && selectedKnowledgeLib.repoType !== 'install' && (
        <KnowledgeRegisterDialog
          t={t}
          repo={selectedKnowledgeLib}
          connections={connections.items}
          onClose={() => setKnowledgeCreateDialog(undefined)}
          onGoConnections={() => onSectionChange?.('connections')}
          onSubmit={async ({ connectionId, tableIds }) => {
            const raw = await skillsRequest<unknown>('knowledge-item-register', {
              method: 'POST',
              body: {
                repoId: selectedKnowledgeLib.repoId,
                connectionId,
                tables: tableIds.map((tableId) => ({ tableId })),
              },
            });
            const summary = normalizeDatasourceRegisterResult(raw);
            setNotice({
              tone: summary.failCount > 0 || summary.successCount === 0 ? 'error' : 'ok',
              text: t('knowledgeRegisterResultSummary', {
                success: summary.successCount,
                fail: summary.failCount,
              }),
            });
            setKnowledgeReload((value) => value + 1);
            return summary;
          }}
        />
      )}

      {knowledgeCreateDialog === 'upload' && selectedKnowledgeLib && selectedKnowledgeLib.repoType !== 'install' && (
        <KnowledgeUploadDialog
          t={t}
          repo={selectedKnowledgeLib}
          onClose={() => setKnowledgeCreateDialog(undefined)}
          onSubmit={async (file, name, description) => {
            await skillsUploadRequest('knowledge-item-upload', file, {
              repoId: selectedKnowledgeLib.repoId,
              name,
              description,
            });
            setNotice({
              tone: 'ok',
              text: t('knowledgeUploadedNotice', { name: name || file.name }),
            });
            setKnowledgeReload((value) => value + 1);
          }}
        />
      )}
    </div>
  );
}
