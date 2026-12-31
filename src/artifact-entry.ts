/** 会话内产物深链：把待打开的具体产物交给「动态看板」页面消费。 */
export interface ArtifactEntryRequest {
  conversationId: string;
  /** 省略时打开该会话在产物列表中的第一个 HTML 产物。 */
  fileName?: string;
  /** 请求令牌，避免旧的一次性清理误清新请求。 */
  token: number;
}

let pending: ArtifactEntryRequest | undefined;
let nextToken = 0;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of [...listeners]) listener();
}

export function requestArtifactEntry(
  input: { conversationId: string; fileName?: string },
): ArtifactEntryRequest | undefined {
  const conversationId = input.conversationId.trim();
  const fileName = input.fileName?.trim();
  if (!conversationId) return undefined;
  nextToken += 1;
  pending = {
    conversationId,
    ...(fileName ? { fileName } : {}),
    token: nextToken,
  };
  notify();
  return pending;
}

export function getArtifactEntryRequest(): ArtifactEntryRequest | undefined {
  return pending;
}

export function subscribeArtifactEntryRequests(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function clearArtifactEntryRequest(token?: number): void {
  if (!pending) return;
  if (token !== undefined && pending.token !== token) return;
  pending = undefined;
  notify();
}
