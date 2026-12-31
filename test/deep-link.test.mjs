import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDashboardDeepLinkTarget } from '../src/deep-link.ts';

test('会话内产物链接：接受 axirow.ai 并兼容旧 domery.ai 链接', () => {
  assert.deepEqual(
    parseDashboardDeepLinkTarget('https://axirow.ai/ai-chat?conversation=conv-1'),
    { kind: 'artifact', artifact: { conversationId: 'conv-1', artifactType: 'html' } },
  );
  assert.deepEqual(
    parseDashboardDeepLinkTarget('https://domery.ai/ai-chat?conversation=conv-1'),
    { kind: 'artifact', artifact: { conversationId: 'conv-1', artifactType: 'html' } },
  );
  for (const url of [
    'http://axirow.ai/ai-chat?conversation=conv-1',
    'http://domery.ai/ai-chat?conversation=conv-1',
    'https://www.axirow.ai/ai-chat?conversation=conv-1',
    'https://www.domery.ai/ai-chat?conversation=conv-1',
    'https://axirow.ai.evil.test/ai-chat?conversation=conv-1',
    'https://example.com/ai-chat?conversation=conv-1',
    'https://axirow.ai/other?conversation=conv-1',
    'https://axirow.ai/ai-chat/?conversation=conv-1',
    'https://axirow.ai/ai-chat',
    'https://axirow.ai/ai-chat?conversation=%20%20',
    'https://axirow.ai/ai-chat?conversation=conv-1&from=reply',
    'https://axirow.ai/ai-chat?conversation=conv-1&conversation=conv-2',
    'https://axirow.ai/ai-chat?conversation=conv-1#section',
    'https://axirow.ai:8443/ai-chat?conversation=conv-1',
    'https://user@axirow.ai/ai-chat?conversation=conv-1',
    'https://axirow.ai/ai-chat?ai-dashboard=artifact&conversationId=conv-1',
    'https://axirow.ai/ai-chat?conversationId=conv-1',
    'https://axirow.ai/ai-chat?conversation=conv-1&ai-dashboard=semantic',
    'https://axirow.ai/ai-chat?conversation=conv-1&ai-dashboard=dynamic',
    'dsh://open?ai-dashboard=artifact&conversationId=conv-1&fileName=report.html',
    'dsh://open?ai-dashboard=dynamic',
    'not a url',
  ]) {
    assert.equal(parseDashboardDeepLinkTarget(url), undefined, url);
  }
});
