import { createActivity } from '@data-ai-platform/dsh-plugin-sdk/host';
import { domeryMetaFrom } from './fragment.ts';
import type { JsonValue } from '@deepseek-ai/dsh-util-values';

// Only identifiers are retained between tools. Generation may continue beyond a poll timeout.
export function reportActivity(maxWaitMs: number, now = Date.now) {
  const activity = createActivity(now);
  const ttl = Math.max(60_000, maxWaitMs + 60_000);
  const key = (id: string, message = '') => JSON.stringify([id, message]);
  // A poll without message_id follows the latest generation of the conversation.
  const latest = new Map<string, { job: string; expires: number }>();
  const artifact = (id: string) => 'artifact:' + id;
  async function run<T extends { payload: JsonValue }>(
    step: 'generate' | 'poll' | 'artifact' | 'read',
    args: { conversation_id?: string; message_id?: string },
    work: () => Promise<T>,
    signal?: AbortSignal,
  ): Promise<T> {
    return activity.during(async () => {
      const id = args.conversation_id?.trim() ?? '';
      const message = args.message_id?.trim();
      for (const [conversation, record] of latest) {
        if (record.expires <= now()) latest.delete(conversation);
      }
      const job = message ? key(id, message) : latest.get(id)?.job ?? key(id);

      let pending = false;
      try {
        const value = await work();
        const meta = domeryMetaFrom(value.payload);
        if (step === 'generate' && (meta?.kind === 'domery-artifact-request' || meta?.kind === 'domery-ask')) {
          const generated = key(meta.conversationId, meta.messageId);
          activity.hold(generated, ttl);
          latest.set(meta.conversationId, { job: generated, expires: now() + ttl });
        } else if (step === 'poll' && meta?.kind === 'domery-poll') {
          pending = !signal?.aborted && (meta.status === 'pending' || meta.status === 'timeout');
          if (pending) {
            activity.hold(job, ttl);
            if (latest.get(id)?.job === job) latest.set(id, { job, expires: now() + ttl });
          }
          if (meta.status === 'complete') activity.hold(artifact(id), 60_000);
        }
        return value;
      } finally {
        if (step === 'poll' && !pending) {
          activity.release(job);
          if (latest.get(id)?.job === job) latest.delete(id);
        }
        if (step === 'artifact') activity.release(artifact(id));
      }
    });
  }
  return { busy: activity.busy, run };
}
