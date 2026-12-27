import test from 'node:test';
import assert from 'node:assert/strict';
import { duration, initialState, jobs, progress, reducer } from '../lib/simulation';

test('catalog order and independent durations', () => {
  assert.deepEqual(jobs, ['agents', 'payments', 'vpn']);
  assert.equal(duration.agents, 4400);
  assert.equal(duration.payments, 5350);
  assert.equal(duration.vpn, 6050);
});

test('initial tasks are idle and progress stays zero', () => {
  const state = initialState();
  for (const job of jobs) {
    assert.deepEqual(state.tasks[job], { phase: 'idle', started: 0, run: 0 });
    assert.equal(progress(state, job, 1e9), 0);
  }
});

test('three jobs run concurrently on independent clocks', () => {
  let state = initialState();
  state = reducer(state, { type: 'start', job: 'agents', now: 0 });
  state = reducer(state, { type: 'start', job: 'payments', now: 1000 });
  state = reducer(state, { type: 'start', job: 'vpn', now: 2000 });

  assert.equal(state.tasks.agents.phase, 'running');
  assert.equal(state.tasks.payments.phase, 'running');
  assert.equal(state.tasks.vpn.phase, 'running');
  assert.equal(progress(state, 'agents', 2200), 0.5);
  assert.equal(progress(state, 'payments', 2200), 1200 / duration.payments);
  assert.equal(progress(state, 'vpn', 2200), 200 / duration.vpn);

  const atAgents = reducer(state, { type: 'tick', now: duration.agents });
  assert.equal(atAgents.tasks.agents.phase, 'done');
  assert.equal(atAgents.tasks.payments.phase, 'running');
  assert.equal(atAgents.tasks.vpn.phase, 'running');
  assert.equal(atAgents.tasks.payments, state.tasks.payments);
  assert.equal(atAgents.tasks.vpn, state.tasks.vpn);

  const atPayments = reducer(atAgents, { type: 'tick', now: 1000 + duration.payments });
  assert.equal(atPayments.tasks.payments.phase, 'done');
  assert.equal(atPayments.tasks.vpn.phase, 'running');
  assert.equal(atPayments.tasks.agents, atAgents.tasks.agents);
  assert.equal(atPayments.tasks.vpn, atAgents.tasks.vpn);

  const atVpn = reducer(atPayments, { type: 'tick', now: 2000 + duration.vpn });
  assert.equal(atVpn.tasks.vpn.phase, 'done');
  assert.equal(atVpn.tasks.vpn.started, 2000);
  assert.equal(atVpn.tasks.vpn.run, 1);
  assert.equal(progress(atVpn, 'agents', 0), 1);
  assert.equal(progress(atVpn, 'payments', 0), 1);
  assert.equal(progress(atVpn, 'vpn', 0), 1);
});

test('repeated start is ignored until the task is done', () => {
  const started = reducer(initialState(), { type: 'start', job: 'payments', now: 40 });
  assert.equal(reducer(started, { type: 'start', job: 'payments', now: 80 }), started);
  assert.deepEqual(started.tasks.payments, { phase: 'running', started: 40, run: 1 });
  assert.equal(reducer(started, { type: 'tick', now: 40 + duration.payments - 1 }), started);

  const done = reducer(started, { type: 'tick', now: 40 + duration.payments });
  assert.equal(done.tasks.payments.phase, 'done');
  assert.equal(done.tasks.agents, started.tasks.agents);
  assert.equal(done.tasks.vpn, started.tasks.vpn);
  assert.equal(reducer(done, { type: 'tick', now: 1e7 }), done);

  const again = reducer(done, { type: 'start', job: 'payments', now: 9000 });
  assert.deepEqual(again.tasks.payments, { phase: 'running', started: 9000, run: 2 });
  assert.equal(again.tasks.agents, done.tasks.agents);
  assert.equal(again.tasks.vpn, done.tasks.vpn);
});

test('all starts idle and done tasks and keeps running ones', () => {
  let state = reducer(initialState(), { type: 'start', job: 'agents', now: 0 });
  state = reducer(state, { type: 'start', job: 'vpn', now: 10 });
  state = reducer(state, { type: 'tick', now: duration.agents });
  assert.equal(state.tasks.agents.phase, 'done');
  assert.equal(state.tasks.payments.phase, 'idle');
  assert.equal(state.tasks.vpn.phase, 'running');

  const next = reducer(state, { type: 'all', now: 5000 });
  assert.deepEqual(next.tasks.agents, { phase: 'running', started: 5000, run: 2 });
  assert.deepEqual(next.tasks.payments, { phase: 'running', started: 5000, run: 1 });
  assert.equal(next.tasks.vpn, state.tasks.vpn);
  assert.equal(reducer(next, { type: 'all', now: 5100 }), next);
});

test('reset returns every task to idle', () => {
  const busy = reducer(initialState(), { type: 'all', now: 12 });
  const done = reducer(busy, { type: 'tick', now: 12 + duration.vpn });
  const reset = reducer(done, { type: 'reset' });
  assert.deepEqual(reset, initialState());
  assert.equal(progress(reset, 'vpn', 12 + duration.vpn), 0);
  assert.notEqual(reset, done);
});

test('progress clamps time to [0,1]', () => {
  const state = reducer(initialState(), { type: 'start', job: 'agents', now: 1000 });
  assert.equal(progress(state, 'agents', -5000), 0);
  assert.equal(progress(state, 'agents', 1000), 0);
  assert.equal(progress(state, 'agents', 1000 + duration.agents / 2), 0.5);
  assert.equal(progress(state, 'agents', 1000 + duration.agents), 1);
  assert.equal(progress(state, 'agents', 1000 + duration.agents + 50), 1);
  assert.equal(progress(state, 'payments', 1e9), 0);
  for (const now of [-1e12, 0, 1000, 9999, 1e12]) {
    const value = progress(state, 'agents', now);
    assert.ok(value >= 0 && value <= 1);
  }
});
