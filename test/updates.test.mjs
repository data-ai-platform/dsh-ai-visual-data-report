import test from 'node:test';
import assert from 'node:assert/strict';
import { reportActivity } from '../src/activity.ts';
import { guardUpdates, maintenance } from '@data-ai-platform/dsh-plugin-sdk/host';

const args = { conversation_id: 'c', message_id: 'm' };
const generate = async () => ({ payload: {
  kind: 'domery-artifact-request', artifactType: 'html', conversationId: 'c', messageId: 'm',
} });
const poll = status => async () => ({ payload: { kind: 'domery-poll', conversationId: 'c', status } });
test('shared update guard covers generation, poll timeout, continuation and artifact handoff', async t => {
  let now = 0;
  const activity = reportActivity(1000, () => now);
  const off = guardUpdates(activity.busy);
  t.after(off);
  const other = maintenance('another-plugin', process.env.DSH_HOME);
  await activity.run('generate', {}, async () => {
    assert.equal((await other({})).busy, true);
    return generate();
  });
  assert.equal((await other({})).busy, true);
  now += 50000;
  await activity.run('poll', args, poll('timeout'));
  now += 50000;
  assert.equal(activity.busy(), true);
  await activity.run('poll', {conversation_id:'c'}, poll('complete'));
  assert.equal(activity.busy(), true);
  await activity.run('artifact', args, async () => ({payload: {}}));
  assert.equal((await other({})).busy, false);
});
test('cancel and error release only their own generation, abandoned tasks expire', async () => {
  let now = 0;
  const activity = reportActivity(1000, () => now);
  await activity.run('generate', {}, generate);
  await activity.run('poll', {...args, message_id:'other'}, poll('error'));
  assert.equal(activity.busy(), true);
  await assert.rejects(activity.run('poll', args, async () => { throw Error('cancel'); }));
  assert.equal(activity.busy(), false);
  await activity.run('generate', {}, generate);
  now += 62000;
  assert.equal(activity.busy(), false);
});
test('poll returning pending after explicit cancellation does not keep a stale lease', async () => {
  const activity = reportActivity(1800000);
  await activity.run('generate', {}, generate);
  await activity.run('poll', args, poll('pending'), AbortSignal.abort());
  assert.equal(activity.busy(), false);
});
test('a plain data question also protects the gap before polling', async () => {
  const activity = reportActivity(30000);
  await activity.run('generate', {}, async () => ({ payload: {
    kind: 'domery-ask', conversationId: 'c', messageId: 'm', question: 'test',
  } }));
  assert.equal(activity.busy(), true);
  await activity.run('poll', args, poll('error'));
  assert.equal(activity.busy(), false);
});
