import test from "node:test";
import assert from "node:assert/strict";
import { poseAt } from "../lib/pose";
import type { Action, Pose } from "../lib/pose";

const ACTIONS: Action[] = ["hello", "print", "point", "cheer"];
const DUR: Record<Action, number> = { hello: 2, print: 1.5, point: 1.7, cheer: 1.8 };
const NUM: (keyof Pose)[] = ["lift", "bend", "swing", "nod", "lean", "hop", "gaze"];

function sweep(action: Action): Array<{ t: number; p: Pose }> {
  const rows: Array<{ t: number; p: Pose }> = [];
  for (let i = 0; i <= 250; i++) rows.push({ t: i / 100, p: poseAt(action, i / 100) });
  return rows;
}

function rest(p: Pose, done: boolean): void {
  assert.equal(p.lift, 0.2);
  assert.equal(p.bend, 0);
  assert.equal(p.swing, 0);
  assert.equal(p.nod, 0);
  assert.equal(p.lean, 0);
  assert.equal(p.hop, 0);
  assert.equal(p.gaze, 0);
  assert.equal(p.done, done);
}

function inRange(v: number, lo: number, hi: number): void {
  assert.ok(Number.isFinite(v) && v >= lo - 1e-6 && v <= hi + 1e-6, `${v} not in [${lo}, ${hi}]`);
}

function peaks(xs: number[], sign: 1 | -1, gate: number): number {
  let n = 0;
  for (let i = 1; i < xs.length - 1; i++) {
    const v = xs[i] * sign;
    if (v < gate) continue;
    if (v >= xs[i - 1] * sign && v > xs[i + 1] * sign) n++;
  }
  return n;
}

test("boundaries: rest before and at zero, done rest at end and after", () => {
  for (const action of ACTIONS) {
    for (const t of [-10, -0.001, -0, 0]) rest(poseAt(action, t), false);
    rest(poseAt(action, DUR[action]), true);
    rest(poseAt(action, DUR[action] + 1e-9), true);
    rest(poseAt(action, 2.5), true);
    rest(poseAt(action, 10), true);
    assert.equal(poseAt(action, DUR[action] - 1e-9).done, false);
    const early = poseAt(action, 0.04);
    assert.equal(early.done, false);
    assert.ok(early.lift < 0.45);
    assert.ok(Math.abs(early.swing) < 0.2);
    const late = poseAt(action, DUR[action] - 0.05);
    assert.equal(late.done, false);
    assert.ok(late.lift < 0.45, `${action} lift ${late.lift} still posed at the end`);
    for (const key of NUM) if (key !== "lift") assert.ok(Math.abs(late[key] as number) < 0.12);
  }
});

test("done stays false inside the clip and true through 2.5", () => {
  for (const action of ACTIONS) {
    const dur = DUR[action];
    for (let i = 0; i < 50; i++) {
      const t = (i / 50) * dur;
      assert.ok(t < dur);
      assert.equal(poseAt(action, t).done, false);
    }
    for (const t of [dur, 2, 2.5]) if (t >= dur) assert.equal(poseAt(action, t).done, true);
  }
});

test("sampled channels stay in rig range and move smoothly", () => {
  for (const action of ACTIONS) {
    const rows = sweep(action);
    let prev = poseAt(action, 0);
    for (const { p } of rows) {
      inRange(p.lift, 0.2, 2.25);
      inRange(p.bend, 0, 0.9);
      inRange(p.swing, -0.5, 0.5);
      inRange(p.nod, -0.4, 0.5);
      inRange(p.lean, -0.12, 0.12);
      inRange(p.hop, 0, 0.05);
      inRange(p.gaze, -0.32, 0.32);
      if (Math.abs(p.swing) > 0.3) assert.ok(p.lift > 1.5);
      for (const key of NUM) assert.ok(Math.abs((p[key] as number) - (prev[key] as number)) <= 0.2);
      prev = p;
    }
  }
});

test("hello is an exaggerated double wrist wave, then eases home", () => {
  const rows = sweep("hello").filter((row) => row.t <= 2);
  const swing = rows.map((row) => row.p.swing);
  assert.equal(peaks(swing, 1, 0.35), 2);
  assert.equal(peaks(swing, -1, 0.35), 2);
  assert.ok(Math.max(...swing) > 0.45);
  assert.ok(Math.min(...swing) < -0.45);
  assert.ok(Math.max(...rows.map((row) => row.p.lift)) > 2.2);
  assert.ok(Math.max(...rows.map((row) => row.p.bend)) > 0.8);
  for (const row of rows) assert.equal(row.p.hop, 0);
  const waving = rows.filter((row) => Math.abs(row.p.swing) > 0.35);
  assert.ok(waving.length > 4);
  for (const row of waving) assert.ok(row.p.lift > 2);
});

test("print taps levers, looks down, then looks up, feet planted", () => {
  const rows = sweep("print").filter((row) => row.t <= 1.5);
  const lift = rows.map((row) => row.p.lift);
  assert.equal(peaks(lift, 1, 0.9), 2);
  let down = rows[0];
  let up = rows[0];
  for (const row of rows) {
    if (row.p.nod > down.p.nod) down = row;
    if (row.p.nod < up.p.nod) up = row;
  }
  assert.ok(down.p.nod > 0.35);
  assert.ok(up.p.nod < -0.15);
  assert.ok(down.t < up.t);
  for (const row of rows) assert.equal(row.p.hop, 0);
});

test("point raises toward a postcard above without hopping", () => {
  const rows = sweep("point").filter((row) => row.t <= 1.7);
  let aimed = rows[0];
  for (const row of rows) if (row.p.lift > aimed.p.lift) aimed = row;
  assert.ok(aimed.p.lift > 2.1);
  assert.ok(aimed.p.nod < 0);
  assert.ok(Math.min(...rows.map((row) => row.p.nod)) < -0.25);
  assert.ok(Math.max(...rows.map((row) => row.p.gaze)) > 0.25);
  assert.ok(Math.max(...rows.map((row) => row.p.bend)) < 0.4);
  for (const row of rows) assert.equal(row.p.hop, 0);
});

test("cheer hops a little while waving; other actions stay planted", () => {
  const rows = sweep("cheer").filter((row) => row.t <= 1.8);
  const hop = rows.map((row) => row.p.hop);
  assert.ok(Math.max(...hop) >= 0.04);
  assert.ok(Math.max(...hop) <= 0.05 + 1e-6);
  assert.equal(peaks(hop, 1, 0.03), 2);
  const air = rows.filter((row) => row.p.hop > 0.03);
  assert.ok(air.length > 0);
  for (const row of air) assert.ok(row.p.lift > 1.5);
  assert.ok(Math.max(...rows.map((row) => row.p.swing)) > 0.3);
  assert.ok(Math.min(...rows.map((row) => row.p.swing)) < -0.3);
  for (const action of ["hello", "print", "point"] as Action[]) {
    for (const row of sweep(action)) assert.equal(row.p.hop, 0);
  }
});

test("pose is a fresh finite object and does not share state", () => {
  const first = poseAt("cheer", 0.4);
  const keys = Object.keys(first);
  assert.deepEqual(keys, ["lift", "bend", "swing", "nod", "lean", "hop", "gaze", "done"]);
  first.lift = 99;
  first.done = true;
  const second = poseAt("cheer", 0.4);
  assert.notEqual(second.lift, 99);
  assert.equal(second.done, false);
  assert.ok(second.hop > 0);
});
