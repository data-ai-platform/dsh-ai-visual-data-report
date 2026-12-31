export type DashboardArtifactTarget = {
  conversationId: string;
  artifactType: 'html';
};

export type DashboardDeepLinkTarget = {
  kind: 'artifact';
  artifact: DashboardArtifactTarget;
};

/**
 * 只识别Axirow会话链接：https://axirow.ai/ai-chat?conversation=<id>，并兼容旧消息里保存的
 * https://domery.ai/ai-chat?conversation=<id> 链接。
 * 在 DSH 会话内点击时按 conversationId 打开「动态看板」中的对应产物；
 * 其他 http(s) 地址、dsh:// 伪协议、其他路径或缺少 conversation 的链接都不拦截。
 */
export function parseDashboardDeepLinkTarget(url: string): DashboardDeepLinkTarget | undefined {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return undefined;
  }
  if (parsed.protocol !== 'https:') return undefined;
  if (parsed.hostname !== 'axirow.ai' && parsed.hostname !== 'domery.ai') return undefined;
  if (parsed.pathname !== '/ai-chat') return undefined;
  if (parsed.port !== '' || parsed.username !== '' || parsed.password !== '' || parsed.hash !== '') {
    return undefined;
  }
  const keys = [...parsed.searchParams.keys()];
  if (keys.length !== 1 || keys[0] !== 'conversation') return undefined;
  const values = parsed.searchParams.getAll('conversation');
  if (values.length !== 1) return undefined;
  const conversationId = values[0].trim();
  if (!conversationId) return undefined;
  return {
    kind: 'artifact',
    artifact: { conversationId, artifactType: 'html' },
  };
}
